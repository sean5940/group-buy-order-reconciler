// ADR-0001 6절 시그니처. 스텁이라 몸은 타입 기본값이다. 실제 버킷 계산과 전송은 TASK-2 가 채운다.
import type { ChatFormat } from '@/lib/chat/parse-kakao';
import type { BankInputKind } from '@/lib/bank/parse-bank';

export type CountBucket = '0' | '1-10' | '11-30' | '31+';
export type PeopleBucket = '1-10' | '11-30' | '31+';
/** 백분율 버킷 */
export type RatioBucket = '0' | '1-10' | '11-30' | '31+';
export type UnmatchedBucket = '0' | '1-3' | '4-10' | '11+';

export type AnalyticsEvent =
  | { name: 'chat_parsed'; params: { format: ChatFormat; orders_bucket: CountBucket; needs_check_ratio_bucket: RatioBucket } }
  | { name: 'order_sheet_download'; params: { format: 'csv'; people_bucket: PeopleBucket } }
  | { name: 'reconcile_complete'; params: { bank_format: BankInputKind; unmatched_bucket: UnmatchedBucket } }
  | { name: 'bank_parse_failed'; params: { bank_format: BankInputKind } }
  | { name: 'pricing_view'; params: { trigger: 'nav' } }
  | { name: 'preregister_submit'; params: Record<string, never> };

export const ALLOWED_PARAM_VALUES: Readonly<Record<string, readonly string[]>> = {};

export function countBucket(n: number): CountBucket {
  void n;
  return '0';
}

export function peopleBucket(n: number): PeopleBucket {
  void n;
  return '1-10';
}

export function ratioBucket(part: number, whole: number): RatioBucket {
  void part;
  void whole;
  return '0';
}

export function unmatchedBucket(n: number): UnmatchedBucket {
  void n;
  return '0';
}

/** 동의가 accept 이고 측정 ID 가 있을 때만 gtag 로 보낸다. 스텁은 아무것도 하지 않는다. */
export function track(event: AnalyticsEvent): void {
  void event;
}
