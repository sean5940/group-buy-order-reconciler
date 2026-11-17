// ADR-0003 2.2절. 은행 앱이 내려주는 거래내역의 열 제목 꼴. 몸은 TASK-1 이 채우고 지금은 타입 기본값만 돌려준다.

export type BankPresetId = 'kakaobank' | 'tossbank' | 'kb' | 'shinhan' | 'woori' | 'hana' | 'nh';

/** 분석 이벤트 매개변수에 싣는 값. 어느 은행 꼴도 아니면 none 이다. */
export type BankPresetParam = BankPresetId | 'none';

export interface BankPreset {
  id: BankPresetId;
  label: string;
  nameHeaders: readonly string[];
  amountHeaders: readonly string[];
}

export const BANK_PRESETS: readonly BankPreset[] = [
  { id: 'kakaobank', label: '카카오뱅크', nameHeaders: ['내용'], amountHeaders: ['거래금액'] },
  { id: 'tossbank', label: '토스뱅크', nameHeaders: ['적요'], amountHeaders: ['거래금액'] },
  { id: 'kb', label: '국민은행', nameHeaders: ['보낸분/받는분', '보낸분'], amountHeaders: ['맡기신금액', '입금액'] },
  { id: 'shinhan', label: '신한은행', nameHeaders: ['내용'], amountHeaders: ['입금(원)', '입금액'] },
  { id: 'woori', label: '우리은행', nameHeaders: ['기재내용'], amountHeaders: ['맡기신금액'] },
  { id: 'hana', label: '하나은행', nameHeaders: ['의뢰인/수취인'], amountHeaders: ['입금'] },
  { id: 'nh', label: '농협은행', nameHeaders: ['거래기록사항'], amountHeaders: ['입금금액'] },
];

export interface BankPresetMatch {
  preset: BankPreset;
  nameColumn: number;
  amountColumn: number;
}

/** 열 제목 한 칸을 견주기 좋게 맞춘다(NFC, 모든 공백 제거). */
export function normalizeHeader(cell: string): string {
  return cell;
}

/** 열 제목 줄이 정확히 한 은행 꼴에만 맞으면 그 꼴과 이름·금액 열 번호를 돌려준다. */
export function matchBankPreset(columns: readonly string[]): BankPresetMatch | null {
  void columns;
  return null;
}

export function bankPresetParam(match: BankPresetMatch | null): BankPresetParam {
  void match;
  return 'none';
}
