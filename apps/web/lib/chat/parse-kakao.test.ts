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
