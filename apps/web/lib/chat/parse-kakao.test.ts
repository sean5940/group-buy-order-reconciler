import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { parseKakaoChat } from './parse-kakao';

function fixture(name: string): string {
  return readFileSync(new URL(`../../test/fixtures/${name}`, import.meta.url), 'utf8');
}

const KIMS_MESSAGE = {
  format: 'mobile_txt',
  messages: [{ sender: '김민지', sentAt: '2026-11-14T21:14', text: '사과 5kg 부사 1개 더요', line: 1 }],
};

describe('parseKakaoChat', () => {
  it('Android 꼴 줄을 보낸 사람·시각·본문·줄 번호로 읽는다', () => {
    expect(parseKakaoChat('2026년 11월 14일 오후 9:14, 김민지 : 사과 5kg 부사 1개 더요')).toEqual(KIMS_MESSAGE);
  });

  it('iOS 꼴 줄도 같은 결과로 읽는다', () => {
    expect(parseKakaoChat('2026. 11. 14. 오후 9:14, 김민지 : 사과 5kg 부사 1개 더요')).toEqual(KIMS_MESSAGE);
  });

  it('오전 12시는 0시, 오후 12시는 12시, 오후 1시는 13시로 읽는다', () => {
    const text = [
      '2026년 11월 14일 오전 12:05, 가 : 하나',
      '2026년 11월 14일 오후 12:05, 나 : 둘',
      '2026년 11월 14일 오후 1:07, 다 : 셋',
    ].join('\n');
    expect(parseKakaoChat(text).messages.map((m) => m.sentAt)).toEqual([
      '2026-11-14T00:05',
      '2026-11-14T12:05',
      '2026-11-14T13:07',
    ]);
  });

  it('오전·오후가 없는 24시 꼴 시각도 읽는다', () => {
    expect(parseKakaoChat('2026년 11월 14일 21:14, 김민지 : 사과 5kg 부사 1개 더요')).toEqual(KIMS_MESSAGE);
  });

  it('머리 두 줄·날짜 머리·구분선은 건너뛰고 앞 메시지 본문에 잇지 않는다', () => {
    const text = [
      '공구방 님과 카카오톡 대화',
      '저장한 날짜 : 2026-11-14 22:10:00',
      '',
      '--------------- 2026년 11월 14일 금요일 ---------------',
      '2026년 11월 14일 오후 9:02, 김민지 : 사과요',
      '2026년 11월 15일 토요일',
      '2026년 11월 15일 오전 8:00, 박서준 : 홍로요',
    ].join('\n');
    expect(parseKakaoChat(text).messages).toEqual([
      { sender: '김민지', sentAt: '2026-11-14T21:02', text: '사과요', line: 5 },
      { sender: '박서준', sentAt: '2026-11-15T08:00', text: '홍로요', line: 7 },
    ]);
  });

  it('날짜 꼴이 아닌 줄은 앞 메시지 본문에 줄바꿈으로 잇고 끝의 빈 줄은 뺀다', () => {
    const text = '2026년 11월 14일 오후 9:35, 최유나 : 주문할게요\n감귤 3kg 2개\n';
    expect(parseKakaoChat(text).messages[0].text).toBe('주문할게요\n감귤 3kg 2개');
  });

  it('알림 줄은 버리고 그 뒤 줄을 앞 메시지에 잇지 않는다', () => {
    const text = [
      '2026년 11월 14일 오후 9:30, 이하늘 : 입금했어요',
      '2026년 11월 14일 오후 9:31, 최유나님이 들어왔습니다.',
      '환영 안내가 이어지는 줄',
    ].join('\n');
    expect(parseKakaoChat(text).messages).toEqual([
      { sender: '이하늘', sentAt: '2026-11-14T21:30', text: '입금했어요', line: 1 },
    ]);
  });

  it('읽은 메시지가 하나도 없으면 형식은 unknown 이다', () => {
    expect(parseKakaoChat(fixture('not-kakao.txt'))).toEqual({ format: 'unknown', messages: [] });
  });

  it('첫머리 BOM 을 지우고 본문을 NFC 로 맞춘다', () => {
    const text = `﻿2026년 11월 14일 오후 9:14, ${'김민지'.normalize('NFD')} : ${'사과 부사'.normalize('NFD')}`;
    const { messages } = parseKakaoChat(text);
    expect(messages).toHaveLength(1);
    expect(messages[0].sender).toBe('김민지');
    expect(messages[0].text).toBe('사과 부사');
  });

  it('표본 대화 두 파일은 같은 메시지 열두 개를 낸다', () => {
    const android = parseKakaoChat(fixture('chat-android.txt'));
    const ios = parseKakaoChat(fixture('chat-ios.txt'));
    expect(android.format).toBe('mobile_txt');
    expect(android.messages).toHaveLength(12);
    expect(ios).toEqual(android);
    expect(android.messages[1]).toEqual({
      sender: '김민지',
      sentAt: '2026-11-14T21:02',
      text: '사과 5kg 부사 2개요',
      line: 5,
    });
    expect(android.messages[11].text).toBe('주문할게요\n감귤 3kg 2개');
  });
});

const FORMAT_SAMPLES = [
  ['chat-android.txt', 'mobile_txt'],
  ['i2/chat-pc-ko.txt', 'pc_txt'],
  ['i2/chat-pc-ko.csv', 'pc_csv'],
  ['i2/chat-mobile-en.txt', 'en_mobile_txt'],
  ['i2/chat-pc-en.txt', 'en_pc_txt'],
] as const;

describe('parseKakaoChat 다섯 형식', () => {
  it.each(FORMAT_SAMPLES)('%s 는 %s 형식 메시지 12개로 읽는다', (file, format) => {
    const chat = parseKakaoChat(fixture(file));
    expect(chat.format).toBe(format);
    expect(chat.messages).toHaveLength(12);
  });

  it('다섯 표본은 보낸 사람·시각·본문이 모두 같다', () => {
    const [android, ...others] = FORMAT_SAMPLES.map(([file]) =>
      parseKakaoChat(fixture(file)).messages.map(({ sender, sentAt, text }) => ({ sender, sentAt, text })),
    );
    for (const messages of others) expect(messages).toEqual(android);
    expect(android[11]).toEqual({ sender: '최유나', sentAt: '2026-11-14T21:35', text: '주문할게요\n감귤 3kg 2개' });
  });

  it('PC txt 에서 날짜 줄보다 앞선 메시지는 날짜를 0000-00-00 으로 둔다', () => {
    const text = [
      '[김민지] [오후 9:02] 먼저 온 메시지',
      '--------------- 2026년 11월 14일 토요일 ---------------',
      '[박서준] [오전 8:05] 날짜 줄 뒤 메시지',
    ].join('\n');
    expect(parseKakaoChat(text).messages.map((m) => m.sentAt)).toEqual(['0000-00-00T21:02', '2026-11-14T08:05']);
  });

  it('PC txt 날짜 줄의 요일이 달력과 달라도 숫자만 읽어 날짜를 정한다', () => {
    const text = '--------------- 2026년 11월 14일 금요일 ---------------\n[김민지] [오후 9:02] 사과요';
    expect(parseKakaoChat(text).messages[0].sentAt).toBe('2026-11-14T21:02');
  });

  it('영어 모바일 txt 는 날짜 네 꼴과 시각 앞 쉼표 유무를 모두 같은 날짜로 읽는다', () => {
    const text = [
      'November 14, 2026, 9:14 PM, 가 : 하나',
      'Nov 14, 2026 9:14 PM, 나 : 둘',
      '2026. 11. 14., 9:14 PM, 다 : 셋',
      '11/14/26, 9:14 PM, 라 : 넷',
    ].join('\n');
    const chat = parseKakaoChat(text);
    expect(chat.format).toBe('en_mobile_txt');
    expect(chat.messages.map((m) => [m.sender, m.sentAt])).toEqual([
      ['가', '2026-11-14T21:14'],
      ['나', '2026-11-14T21:14'],
      ['다', '2026-11-14T21:14'],
      ['라', '2026-11-14T21:14'],
    ]);
  });

  it('영어 모바일 txt 의 12:05 AM 은 0시, 12:05 PM 은 12시, 1:07 PM 은 13시로 읽는다', () => {
    const text = [
      'November 14, 2026, 12:05 AM, 가 : 하나',
      'November 14, 2026, 12:05 PM, 나 : 둘',
      'November 14, 2026, 1:07 PM, 다 : 셋',
    ].join('\n');
    expect(parseKakaoChat(text).messages.map((m) => m.sentAt)).toEqual([
      '2026-11-14T00:05',
      '2026-11-14T12:05',
      '2026-11-14T13:07',
    ]);
  });

  it('영어 모바일 txt 의 요일 붙은 날짜 머리 줄은 앞 메시지 본문에 잇지 않는다', () => {
    const text = [
      'November 14, 2026, 9:00 PM, 가 : 주문요',
      'Sunday, November 15, 2026',
      'November 15, 2026, 8:00 AM, 나 : 또 주문요',
    ].join('\n');
    expect(parseKakaoChat(text).messages.map((m) => m.text)).toEqual(['주문요', '또 주문요']);
  });

  it.each(['DATE,USER,MESSAGE', '날짜,이름,메시지'])('PC csv 열 제목이 %s 여도 날짜·보낸 사람·본문 열을 찾는다', (header) => {
    const chat = parseKakaoChat(`${header}\n2026-11-14 21:02:00,김민지,사과요`);
    expect(chat).toEqual({
      format: 'pc_csv',
      messages: [{ sender: '김민지', sentAt: '2026-11-14T21:02', text: '사과요', line: 2 }],
    });
  });

  it('메시지를 더 많이 읽은 문법의 형식과 메시지로 정한다', () => {
    const text = [
      '2026년 11월 14일 오후 9:14, 김민지 : 사과요',
      'November 14, 2026, 9:15 PM, 박서준 : 홍로요',
      'November 14, 2026, 9:16 PM, 이하늘 : 배요',
    ].join('\n');
    const chat = parseKakaoChat(text);
    expect(chat.format).toBe('en_mobile_txt');
    expect(chat.messages.map((m) => m.sender)).toEqual(['박서준', '이하늘']);
  });

  it('두 문법이 메시지를 같은 수로 읽으면 앞선 형식인 모바일 txt 로 정한다', () => {
    const text = ['2026년 11월 14일 오후 9:14, 김민지 : 사과요', 'November 14, 2026, 9:15 PM, 박서준 : 홍로요'].join('\n');
    const chat = parseKakaoChat(text);
    expect(chat.format).toBe('mobile_txt');
    expect(chat.messages.map((m) => m.sender)).toEqual(['김민지']);
  });
});
