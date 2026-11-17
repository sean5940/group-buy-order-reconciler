import { describe, expect, it } from 'vitest';

import { formatChatTime, formatDepositTime, formatDiff, formatWon } from './format';

describe('화면 문구 형식', () => {
  it('금액은 천 단위 쉼표 뒤에 원을 붙인다', () => {
    expect(formatWon(51000)).toBe('51,000원');
    expect(formatWon(308000)).toBe('308,000원');
    expect(formatWon(0)).toBe('0원');
  });

  it('대화 시각은 앞자리 0 없는 월·일과 24시 꼴 시각이다', () => {
    expect(formatChatTime('2026-11-14T21:14')).toBe('11월 14일 21:14');
    expect(formatChatTime('2026-03-05T09:07')).toBe('3월 5일 09:07');
  });

  it('날짜 줄 없이 읽은 PC 메시지는 날짜 없이 시각만 보인다', () => {
    expect(formatChatTime('0000-00-00T21:14')).toBe('21:14');
  });

  it('거래내역 시각은 입금 문구로 바꾸고 읽지 못하면 null 이다', () => {
    expect(formatDepositTime('2026-11-14 21:52')).toBe('11월 14일 21:52 입금');
    expect(formatDepositTime('2026.11.14 9:05:30')).toBe('11월 14일 09:05 입금');
    expect(formatDepositTime('어제 저녁')).toBeNull();
    expect(formatDepositTime(null)).toBeNull();
  });

  it('덜 낸 차액과 더 낸 차액을 절댓값으로 적는다', () => {
    expect(formatDiff(62000, 40000)).toBe('22,000원 덜 냄');
    expect(formatDiff(30000, 35000)).toBe('5,000원 더 냄');
  });
});
