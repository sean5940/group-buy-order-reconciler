// ADR-0001·0002 6절 시그니처. 카카오톡 대화 내보내기 다섯 형식(모바일 txt·PC txt·PC csv, 영어 모바일 txt·PC txt)을
// 글 내용만 보고 알아내 메시지로 읽는다.
import { parseCsv } from '@/lib/csv/parse-csv';

export type ChatFormat = 'mobile_txt' | 'pc_txt' | 'pc_csv' | 'en_mobile_txt' | 'en_pc_txt' | 'unknown';

export const CHAT_FORMAT_LABEL: Readonly<Record<Exclude<ChatFormat, 'unknown'>, string>> = {
  mobile_txt: '모바일 txt',
  pc_txt: 'PC txt',
  pc_csv: 'PC csv',
  en_mobile_txt: '영어 모바일 txt',
  en_pc_txt: '영어 PC txt',
};

/** 분석 이벤트에 담는 형식 값. 영어 두 형식은 en_txt 하나로 묶는다. */
export type ChatFormatParam = 'mobile_txt' | 'pc_txt' | 'pc_csv' | 'en_txt' | 'unknown';

export function chatFormatParam(format: ChatFormat): ChatFormatParam {
  return format === 'en_mobile_txt' || format === 'en_pc_txt' ? 'en_txt' : format;
}

export interface ChatMessage {
  sender: string;
  /** 'YYYY-MM-DDTHH:mm' 로컬 시각 */
  sentAt: string;
  text: string;
  /** 1부터 센 줄 번호 */
  line: number;
}

export interface ParsedChat {
  format: ChatFormat;
  messages: ChatMessage[];
}

// Android `2026년 11월 14일 오후 9:14, 보낸사람 : 본문` 과 iOS `2026. 11. 14. 오후 9:14, 보낸사람 : 본문`.
const MESSAGE_LINE = /^(\d{4})(?:년 |\. )(\d{1,2})(?:월 |\. )(\d{1,2})(?:일|\.) (?:(오전|오후) )?(\d{1,2}):(\d{2}), (.*)$/;
const DATE_HEADER_LINE = /^\d{4}년 \d{1,2}월 \d{1,2}일 [월화수목금토일]요일$/;
const DIVIDER_LINE = /^-{3,}.*-{3,}$/;
const SENDER_SEPARATOR = ' : ';
// PC txt `--------------- 2026년 11월 14일 토요일 ---------------` 은 이어지는 메시지의 날짜를 정한다. 요일 글자는 보지 않는다.
const PC_DATE_LINE = /^-+\s*(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일(?:\s+\S+)?\s*-+$/;
const PC_MESSAGE_LINE = /^\[([^\]]*)\] \[(?:(오전|오후) )?(\d{1,2}):(\d{2})\](?: (.*))?$/;
// 영어 PC txt `--------------- Saturday, November 14, 2026 ---------------`.
const EN_PC_DATE_LINE = /^-+\s*(?:[A-Za-z]+,\s*)?([A-Za-z]{3,9})\.?\s+(\d{1,2}),\s*(\d{4})\s*-+$/;
const EN_PC_MESSAGE_LINE = /^\[([^\]]*)\] \[(\d{1,2}):(\d{2})\s*(AM|PM)\](?: (.*))?$/i;
// 영어 모바일 txt `November 14, 2026, 9:14 PM, 보낸사람 : 본문`. 날짜는 세 꼴 가운데 하나이고 시각 앞 쉼표는 없어도 된다.
const EN_MOBILE_LINE =
  /^(?:([A-Za-z]{3,9})\.? (\d{1,2}), (\d{4})|(\d{4})\. (\d{1,2})\. (\d{1,2})\.|(\d{1,2})\/(\d{1,2})\/(\d{2,4})),?\s+(\d{1,2}):(\d{2})\s*(AM|PM)(?:,\s?(.*))?$/i;
// 영어 날짜 머리 줄 `Saturday, November 14, 2026`. 대시로 감싸도 된다.
const EN_DATE_HEADER_LINE = /^-*\s*[A-Za-z]+,\s*[A-Za-z]{3,9}\.?\s+\d{1,2},\s*\d{4}\s*-*$/;
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const UNKNOWN_DATE = '0000-00-00';

function twoDigits(value: number | string): string {
  return String(value).padStart(2, '0');
}

function to24Hour(hour: number, meridiem: string | undefined): number {
  if (meridiem === '오전' || meridiem?.toUpperCase() === 'AM') return hour % 12;
  if (meridiem === '오후' || meridiem?.toUpperCase() === 'PM') return (hour % 12) + 12;
  return hour;
}

function monthNumber(name: string): number | null {
  const index = MONTHS.indexOf(name.slice(0, 3).toLowerCase());
  return index < 0 ? null : index + 1;
}

function dateOf(year: string | number, month: string | number, day: string | number): string {
  return `${year}-${twoDigits(month)}-${twoDigits(day)}`;
}

function timeOf(hour: string, minute: string, meridiem: string | undefined): string {
  return `${twoDigits(to24Hour(Number(hour), meridiem))}:${minute}`;
}

// 한 줄을 읽은 결과. message 는 새 메시지, break 는 알림·머리·날짜 줄이라 앞 메시지를 끊고,
// null 은 메시지 줄이 아니라서 앞 메시지 본문에 이어 붙인다.
type LineReading = { kind: 'message'; sender: string; sentAt: string; text: string } | { kind: 'break' } | null;

function readLines(text: string, classify: (line: string) => LineReading): ChatMessage[] {
  const messages: ChatMessage[] = [];
  let current: ChatMessage | null = null;

  text.split(/\r?\n/).forEach((rawLine, index) => {
    const reading = classify(rawLine);
    if (reading?.kind === 'message') {
      current = { sender: reading.sender, sentAt: reading.sentAt, text: reading.text, line: index + 1 };
      messages.push(current);
      return;
    }
    if (reading) {
      current = null;
      return;
    }
    if (current) current.text += `\n${rawLine}`;
  });

  for (const message of messages) message.text = message.text.replace(/\s+$/, '');
  return messages;
}

// 보낸사람 구분(` : `)이 없는 날짜 꼴 줄은 입장·퇴장 같은 알림이라 버린다.
function messageOrNotice(sentAt: string, rest: string | undefined): LineReading {
  const separatorAt = rest?.indexOf(SENDER_SEPARATOR) ?? -1;
  if (rest === undefined || separatorAt < 0) return { kind: 'break' };
  return { kind: 'message', sender: rest.slice(0, separatorAt), sentAt, text: rest.slice(separatorAt + SENDER_SEPARATOR.length) };
}

function readMobileTxt(text: string): ChatMessage[] {
  return readLines(text, (line) => {
    const match = MESSAGE_LINE.exec(line);
    if (match) {
      const [, year, month, day, meridiem, hour, minute, rest] = match;
      return messageOrNotice(`${dateOf(year, month, day)}T${timeOf(hour, minute, meridiem)}`, rest);
    }
    return DATE_HEADER_LINE.test(line) || DIVIDER_LINE.test(line) ? { kind: 'break' } : null;
  });
}

function readPcTxt(text: string): ChatMessage[] {
  let date = UNKNOWN_DATE;
  return readLines(text, (line) => {
    const dateLine = PC_DATE_LINE.exec(line);
    if (dateLine) {
      date = dateOf(dateLine[1], dateLine[2], dateLine[3]);
      return { kind: 'break' };
    }
    const match = PC_MESSAGE_LINE.exec(line);
    if (match) {
      const [, sender, meridiem, hour, minute, body] = match;
      return { kind: 'message', sender, sentAt: `${date}T${timeOf(hour, minute, meridiem)}`, text: body ?? '' };
    }
    return DIVIDER_LINE.test(line) ? { kind: 'break' } : null;
  });
}

function readEnPcTxt(text: string): ChatMessage[] {
  let date = UNKNOWN_DATE;
  return readLines(text, (line) => {
    const dateLine = EN_PC_DATE_LINE.exec(line);
    const month = dateLine ? monthNumber(dateLine[1]) : null;
    if (dateLine && month) {
      date = dateOf(dateLine[3], month, dateLine[2]);
      return { kind: 'break' };
    }
    const match = EN_PC_MESSAGE_LINE.exec(line);
    if (match) {
      const [, sender, hour, minute, meridiem, body] = match;
      return { kind: 'message', sender, sentAt: `${date}T${timeOf(hour, minute, meridiem)}`, text: body ?? '' };
    }
    return DIVIDER_LINE.test(line) ? { kind: 'break' } : null;
  });
}

function readEnMobileTxt(text: string): ChatMessage[] {
  return readLines(text, (line) => {
    const match = EN_MOBILE_LINE.exec(line);
    if (match) {
      const [, monthName, day1, year1, year2, month2, day2, month3, day3, year3, hour, minute, meridiem, rest] = match;
      let date: string | null = null;
      if (monthName) {
        const month = monthNumber(monthName);
        date = month ? dateOf(year1, month, day1) : null;
      } else if (year2) {
        date = dateOf(year2, month2, day2);
      } else {
        date = dateOf(year3.length === 2 ? `20${year3}` : year3, month3, day3);
      }
      return date ? messageOrNotice(`${date}T${timeOf(hour, minute, meridiem)}`, rest) : null;
    }
    return EN_DATE_HEADER_LINE.test(line) || DIVIDER_LINE.test(line) ? { kind: 'break' } : null;
  });
}

// 첫 줄 열 제목에서 날짜·보낸사람·본문 열을 찾는다. 날짜 칸은 `YYYY-MM-DD HH:mm(:ss)` 이다.
function readPcCsv(text: string): ChatMessage[] {
  const [header, ...rows] = parseCsv(text);
  if (!header) return [];
  const columnOf = (names: string[]) => header.findIndex((title) => names.includes(title.trim().toLowerCase()));
  const dateColumn = columnOf(['date', '날짜']);
  const senderColumn = columnOf(['user', '사용자', '이름']);
  const textColumn = columnOf(['message', '메시지']);
  if (dateColumn < 0 || senderColumn < 0 || textColumn < 0) return [];

  const messages: ChatMessage[] = [];
  rows.forEach((row, index) => {
    const date = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})(?::\d{2})?$/.exec((row[dateColumn] ?? '').trim());
    const sender = (row[senderColumn] ?? '').trim();
    if (!date || sender === '') return;
    messages.push({
      sender,
      sentAt: `${date[1]}-${date[2]}-${date[3]}T${twoDigits(date[4])}:${date[5]}`,
      text: (row[textColumn] ?? '').replace(/\r\n?/g, '\n').replace(/\s+$/, ''),
      line: index + 2,
    });
  });
  return messages;
}

// 같은 수일 때 앞선 것이 이긴다.
const GRAMMARS: ReadonlyArray<readonly [Exclude<ChatFormat, 'unknown'>, (text: string) => ChatMessage[]]> = [
  ['mobile_txt', readMobileTxt],
  ['pc_txt', readPcTxt],
  ['pc_csv', readPcCsv],
  ['en_mobile_txt', readEnMobileTxt],
  ['en_pc_txt', readEnPcTxt],
];

export function parseKakaoChat(text: string): ParsedChat {
  const normalized = text.replace(/^﻿/, '').normalize('NFC');
  let best: ParsedChat = { format: 'unknown', messages: [] };
  for (const [format, read] of GRAMMARS) {
    const messages = read(normalized);
    if (messages.length > best.messages.length) best = { format, messages };
  }
  return best;
}
