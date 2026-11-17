// ADR-0001 6절 시그니처. 카카오톡 모바일 내보내기 txt(Android·iOS, 한국어 설정)를 메시지로 읽는다.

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

function twoDigits(value: number | string): string {
  return String(value).padStart(2, '0');
}

function to24Hour(hour: number, meridiem: string | undefined): number {
  if (meridiem === '오전') return hour % 12;
  if (meridiem === '오후') return (hour % 12) + 12;
  return hour;
}

export function parseKakaoChat(text: string): ParsedChat {
  const normalized = text.replace(/^﻿/, '').normalize('NFC');
  const messages: ChatMessage[] = [];
  let current: ChatMessage | null = null;

  normalized.split(/\r?\n/).forEach((rawLine, index) => {
    const match = MESSAGE_LINE.exec(rawLine);
    if (match) {
      const [, year, month, day, meridiem, hour, minute, rest] = match;
      const separatorAt = rest.indexOf(SENDER_SEPARATOR);
      if (separatorAt < 0) {
        // 입장·퇴장 같은 알림은 버리고, 그 뒤 줄도 앞 메시지에 잇지 않는다.
        current = null;
        return;
      }
      current = {
        sender: rest.slice(0, separatorAt),
        sentAt: `${year}-${twoDigits(month)}-${twoDigits(day)}T${twoDigits(to24Hour(Number(hour), meridiem))}:${minute}`,
        text: rest.slice(separatorAt + SENDER_SEPARATOR.length),
        line: index + 1,
      };
      messages.push(current);
      return;
    }
    if (DATE_HEADER_LINE.test(rawLine) || DIVIDER_LINE.test(rawLine)) {
      current = null;
      return;
    }
    if (current) current.text += `\n${rawLine}`;
  });

  for (const message of messages) message.text = message.text.replace(/\s+$/, '');
  return { format: messages.length > 0 ? 'mobile_txt' : 'unknown', messages };
}
