// ADR-0002 6절 시그니처. 분석 이벤트의 매개변수는 고정 값(버킷)으로만 만들고, 동의한 사용자에게만 보낸다.
import type { BankFormat } from '@/lib/bank/bank-format';
import type { BankInputKind } from '@/lib/bank/parse-bank';
import { chatFormatParam, type ChatFormat, type ChatFormatParam } from '@/lib/chat/parse-kakao';
import type { OrderSheet } from '@/lib/orders/build-order-sheet';

import { readConsent, type Consent } from './consent';
import { GA4_MEASUREMENT_ID, gtag, loadGa4 } from './ga4';

export type CountBucket = '0' | '1-10' | '11-30' | '31+';
export type PeopleBucket = '1-10' | '11-30' | '31+';
/** 백분율 버킷 */
export type RatioBucket = '0' | '1-10' | '11-30' | '31+';
export type UnmatchedBucket = '0' | '1-3' | '4-10' | '11+';
export type UnpaidBucket = '0' | '1-3' | '4-10' | '11+';
export type SuggestBucket = '1-3' | '4-10' | '11+';
export type InputSource = 'chat' | 'form';
export type PricingTrigger = 'nav' | 'limit_30';

export type AnalyticsEvent =
  | { name: 'order_sheet_download'; params: { format: 'csv'; people_bucket: PeopleBucket } }
  | { name: 'chat_parsed'; params: { format: ChatFormatParam; orders_bucket: CountBucket; needs_check_ratio_bucket: RatioBucket } }
  | { name: 'form_parsed'; params: { format: 'form_csv' | 'unknown'; orders_bucket: CountBucket } }
  | { name: 'input_processed'; params: { source: InputSource } }
  | { name: 'input_unreadable'; params: { source: InputSource } }
  | { name: 'reconcile_complete'; params: { bank_format: Exclude<BankFormat, 'unknown'>; unmatched_bucket: UnmatchedBucket; unpaid_bucket: UnpaidBucket } }
  | { name: 'bank_parse_failed'; params: { bank_format: BankFormat } }
  | { name: 'name_suggest_shown'; params: { suggest_bucket: SuggestBucket } }
  | { name: 'name_suggest_accept'; params: Record<string, never> }
  | { name: 'reminder_shown'; params: { unpaid_bucket: Exclude<UnpaidBucket, '0'> } }
  | { name: 'reminder_copy'; params: { footer: 'on' | 'off'; unpaid_bucket: Exclude<UnpaidBucket, '0'> } }
  | { name: 'footer_first_visit'; params: Record<string, never> }
  | { name: 'pricing_view'; params: { trigger: PricingTrigger } }
  | { name: 'limit_pricing_view'; params: Record<string, never> }
  | { name: 'upgrade_click'; params: Record<string, never> }
  | { name: 'preregister_submit'; params: Record<string, never> }
  | { name: 'limit_preregister_submit'; params: Record<string, never> };

/** 키는 이벤트 이름, 값은 그 이벤트 매개변수가 가질 수 있는 고정 값(analytics-spec 1절). */
export const ALLOWED_PARAM_VALUES: Readonly<Record<string, readonly string[]>> = {
  order_sheet_download: ['csv', '1-10', '11-30', '31+'],
  chat_parsed: ['mobile_txt', 'pc_txt', 'pc_csv', 'en_txt', 'unknown', '0', '1-10', '11-30', '31+'],
  form_parsed: ['form_csv', 'unknown', '0', '1-10', '11-30', '31+'],
  input_processed: ['chat', 'form'],
  input_unreadable: ['chat', 'form'],
  reconcile_complete: ['csv', 'xls', 'xlsx', 'paste', '0', '1-3', '4-10', '11+'],
  bank_parse_failed: ['csv', 'xls', 'xlsx', 'paste', 'unknown'],
  name_suggest_shown: ['1-3', '4-10', '11+'],
  name_suggest_accept: [],
  reminder_shown: ['1-3', '4-10', '11+'],
  reminder_copy: ['on', 'off', '1-3', '4-10', '11+'],
  footer_first_visit: [],
  pricing_view: ['nav', 'limit_30'],
  limit_pricing_view: [],
  upgrade_click: [],
  preregister_submit: [],
  limit_preregister_submit: [],
};

export function countBucket(n: number): CountBucket {
  if (n <= 0) return '0';
  if (n <= 10) return '1-10';
  return n <= 30 ? '11-30' : '31+';
}

export function peopleBucket(n: number): PeopleBucket {
  if (n <= 10) return '1-10';
  return n <= 30 ? '11-30' : '31+';
}

/** part ÷ whole 의 백분율 버킷. 소수 오차를 피하려 나눗셈 없이 정수 곱셈으로 견준다. */
export function ratioBucket(part: number, whole: number): RatioBucket {
  if (part <= 0 || whole <= 0) return '0';
  if (part * 100 <= whole * 10) return '1-10';
  return part * 100 <= whole * 30 ? '11-30' : '31+';
}

export function unmatchedBucket(n: number): UnmatchedBucket {
  if (n <= 0) return '0';
  if (n <= 3) return '1-3';
  return n <= 10 ? '4-10' : '11+';
}

export function unpaidBucket(n: number): UnpaidBucket {
  if (n <= 0) return '0';
  if (n <= 3) return '1-3';
  return n <= 10 ? '4-10' : '11+';
}

/** n >= 1 일 때만 부른다. */
export function suggestBucket(n: number): SuggestBucket {
  if (n <= 3) return '1-3';
  return n <= 10 ? '4-10' : '11+';
}

/** 가격 안내 화면의 쿼리 문자열(앞 '?' 는 있어도 없어도 된다)에서 들어온 길을 읽는다. */
export function pricingTrigger(search: string): PricingTrigger {
  return new URLSearchParams(search).get('from') === 'limit_30' ? 'limit_30' : 'nav';
}

/** 읽은 주문표가 없으면(unknown 형식) sheet 는 null 이다. */
export function chatParsedEvent(format: ChatFormat, sheet: OrderSheet | null): Extract<AnalyticsEvent, { name: 'chat_parsed' }> {
  const orderRows = sheet ? sheet.orderers.reduce((sum, orderer) => sum + orderer.lines.length, 0) : 0;
  const needsCheck = sheet ? sheet.needsCheck.length : 0;
  const confirmed = sheet ? sheet.confirmedMessageCount : 0;
  return {
    name: 'chat_parsed',
    params: {
      format: chatFormatParam(format),
      orders_bucket: countBucket(orderRows),
      needs_check_ratio_bucket: ratioBucket(needsCheck, confirmed + needsCheck),
    },
  };
}

export function orderSheetDownloadEvent(sheet: OrderSheet): Extract<AnalyticsEvent, { name: 'order_sheet_download' }> {
  return { name: 'order_sheet_download', params: { format: 'csv', people_bucket: peopleBucket(sheet.orderers.length) } };
}

// 1차 화면이 쓰는 입력 방식(BankInputKind)을 새 형식 값으로 바꾼다. xls·xlsx 는 구현 task 가 화면에 붙일 때 더한다.
function bankFormatOfKind(kind: BankInputKind): Exclude<BankFormat, 'unknown'> {
  return kind === 'csv_file' ? 'csv' : 'paste';
}

export function reconcileCompleteEvent(
  bankKind: BankInputKind,
  unmatchedCount: number,
  unpaidCount: number,
): Extract<AnalyticsEvent, { name: 'reconcile_complete' }> {
  return {
    name: 'reconcile_complete',
    params: {
      bank_format: bankFormatOfKind(bankKind),
      unmatched_bucket: unmatchedBucket(unmatchedCount),
      unpaid_bucket: unpaidBucket(unpaidCount),
    },
  };
}

export function bankParseFailedEvent(bankKind: BankInputKind): Extract<AnalyticsEvent, { name: 'bank_parse_failed' }> {
  return { name: 'bank_parse_failed', params: { bank_format: bankFormatOfKind(bankKind) } };
}

/** gtag 에 넘길 항목. 동의가 accept 가 아니거나 측정 ID 가 비었거나 값이 허용 값 밖이면 null 이다. */
export function gtagArgs(event: AnalyticsEvent, consent: Consent, measurementId: string): ['event', string, Record<string, string>] | null {
  if (consent !== 'accept' || measurementId === '') return null;
  const allowed = ALLOWED_PARAM_VALUES[event.name] ?? [];
  const params: Record<string, string> = event.params;
  if (!Object.values(params).every((value) => allowed.includes(value))) return null;
  return ['event', event.name, params];
}

/** 동의가 accept 이고 측정 ID 가 있을 때만 gtag 로 보낸다. */
export function track(event: AnalyticsEvent): void {
  const args = gtagArgs(event, readConsent(), GA4_MEASUREMENT_ID);
  if (args === null) return;
  // 이미 동의한 재방문이면 이 호출이 gtag.js 를 처음 넣는다. 이미 넣었으면 아무것도 하지 않는다.
  loadGa4(GA4_MEASUREMENT_ID);
  gtag(...args);
}
