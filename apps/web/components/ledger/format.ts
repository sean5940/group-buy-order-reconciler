// 화면에 보이는 금액·시각·차액 문구(UX-01 보이는 문구 표).

const WON = new Intl.NumberFormat('ko-KR');

/** 51000 → '51,000원' */
export function formatWon(amount: number): string {
  return `${WON.format(amount)}원`;
}

/** 대화 시각 'YYYY-MM-DDTHH:mm' → '11월 14일 21:14'. 날짜를 모르는 PC 메시지('0000-00-00T…')는 시각만 쓴다. */
export function formatChatTime(sentAt: string): string {
  const month = Number(sentAt.slice(5, 7));
  const day = Number(sentAt.slice(8, 10));
  const time = sentAt.slice(11, 16);
  return month === 0 ? time : `${month}월 ${day}일 ${time}`;
}

// 은행마다 날짜 구분자(-·.·/)와 초 유무가 다르다. 연월일과 시분만 읽는다.
const DEPOSIT_TIME = /(\d{4})\s*[-./]\s*(\d{1,2})\s*[-./]\s*(\d{1,2})\.?\s+(\d{1,2}):(\d{2})/;

/** 거래내역 시각 → '11월 14일 21:52 입금'. 읽지 못하면 null 이고 화면은 그 줄을 뺀다. */
export function formatDepositTime(at: string | null): string | null {
  const match = at === null ? null : DEPOSIT_TIME.exec(at);
  if (match === null) return null;
  const [, , month, day, hour, minute] = match;
  return `${Number(month)}월 ${Number(day)}일 ${hour.padStart(2, '0')}:${minute} 입금`;
}

/** 주문 합계와 입금 합계의 차액 문구. 차액은 절댓값이다. */
export function formatDiff(orderTotal: number, paidTotal: number): string {
  return paidTotal < orderTotal
    ? `${formatWon(orderTotal - paidTotal)} 덜 냄`
    : `${formatWon(paidTotal - orderTotal)} 더 냄`;
}
