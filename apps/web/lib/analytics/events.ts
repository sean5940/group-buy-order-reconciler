// ADR-0002 6절 시그니처. 분석 이벤트의 매개변수는 고정 값(버킷)으로만 만들고, 동의한 사용자에게만 보낸다.
import type { BankFailReason, BankFormat } from '@/lib/bank/bank-format';
import type { BankPresetId, BankPresetParam } from '@/lib/bank/presets';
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
export type PricingTrigger = 'nav' | 'limit_30' | 'sheet_upsell';

export type AnalyticsEvent =
  | { name: 'order_sheet_download'; params: { format: 'csv' | 'xlsx'; people_bucket: PeopleBucket } }
  | { name: 'order_sheet_xlsx_download'; params: Record<string, never> }
  | { name: 'chat_parsed'; params: { format: ChatFormatParam; orders_bucket: CountBucket; needs_check_ratio_bucket: RatioBucket } }
  | { name: 'form_parsed'; params: { format: 'form_csv' | 'unknown'; orders_bucket: CountBucket } }
  | { name: 'input_processed'; params: { source: InputSource } }
  | { name: 'input_unreadable'; params: { source: InputSource } }
  | { name: 'bank_parsed'; params: { bank_format: Exclude<BankFormat, 'unknown'>; bank_preset: BankPresetParam } }
  | { name: 'bank_preset_recognized'; params: Record<string, never> }
  | { name: 'bank_columns_edit'; params: { bank_preset: BankPresetId } }
  | { name: 'bank_input_attempt'; params: Record<string, never> }
  | { name: 'bank_parse_failed'; params: { bank_format: BankFormat; reason: BankFailReason } }
  | { name: 'bank_encrypted_fail'; params: Record<string, never> }
  | {
      name: 'reconcile_complete';
      params: {
        bank_format: Exclude<BankFormat, 'unknown'>;
        bank_preset: BankPresetParam;
        unmatched_bucket: UnmatchedBucket;
        unpaid_bucket: UnpaidBucket;
      };
    }
  | { name: 'name_suggest_shown'; params: { suggest_bucket: SuggestBucket } }
  | { name: 'name_suggest_accept'; params: Record<string, never> }
  | { name: 'reminder_shown'; params: { unpaid_bucket: Exclude<UnpaidBucket, '0'> } }
  | { name: 'reminder_copy'; params: { footer: 'on' | 'off'; unpaid_bucket: Exclude<UnpaidBucket, '0'> } }
  | { name: 'footer_first_visit'; params: Record<string, never> }
  | { name: 'pricing_view'; params: { trigger: PricingTrigger } }
  | { name: 'limit_pricing_view'; params: Record<string, never> }
  | { name: 'upsell_pricing_view'; params: Record<string, never> }
  // 30명 안내 버튼은 2차대로 매개변수 없이 보내고, xlsx 뒤 구독 안내 줄은 trigger 를 싣는다.
  | { name: 'upgrade_click'; params: Record<string, never> }
  | { name: 'upgrade_click'; params: { trigger: 'sheet_upsell' } }
  | { name: 'preregister_submit'; params: Record<string, never> }
  | { name: 'limit_preregister_submit'; params: Record<string, never> }
  | { name: 'upsell_preregister_submit'; params: Record<string, never> };

const BUCKET_FROM_ZERO = ['0', '1-10', '11-30', '31+'];
const BANK_FORMATS = ['csv', 'xls', 'xlsx', 'paste'];
const BANK_PRESET_IDS = ['kakaobank', 'tossbank', 'kb', 'shinhan', 'woori', 'hana', 'nh'];
const LIST_BUCKET = ['1-3', '4-10', '11+'];

/**
 * 이벤트 이름 → 매개변수 이름 → 그 매개변수가 가질 수 있는 고정 값(analytics-spec 1절).
 * 표에 없는 이름이나 값은 gtagArgs 가 보내지 않는다.
 */
export const ALLOWED_PARAM_VALUES: Readonly<Record<AnalyticsEvent['name'], Readonly<Record<string, readonly string[]>>>> = {
  order_sheet_download: { format: ['csv', 'xlsx'], people_bucket: ['1-10', '11-30', '31+'] },
  order_sheet_xlsx_download: {},
  chat_parsed: {
    format: ['mobile_txt', 'pc_txt', 'pc_csv', 'en_txt', 'unknown'],
    orders_bucket: BUCKET_FROM_ZERO,
    needs_check_ratio_bucket: BUCKET_FROM_ZERO,
  },
  form_parsed: { format: ['form_csv', 'unknown'], orders_bucket: BUCKET_FROM_ZERO },
  input_processed: { source: ['chat', 'form'] },
  input_unreadable: { source: ['chat', 'form'] },
  bank_parsed: { bank_format: BANK_FORMATS, bank_preset: [...BANK_PRESET_IDS, 'none'] },
  bank_preset_recognized: {},
  bank_columns_edit: { bank_preset: BANK_PRESET_IDS },
  bank_input_attempt: {},
  bank_parse_failed: {
    bank_format: [...BANK_FORMATS, 'unknown'],
    reason: ['encrypted', 'no_header', 'no_table', 'extension', 'unreadable'],
  },
  bank_encrypted_fail: {},
  reconcile_complete: {
    bank_format: BANK_FORMATS,
    bank_preset: [...BANK_PRESET_IDS, 'none'],
    unmatched_bucket: ['0', '1-3', '4-10', '11+'],
    unpaid_bucket: ['0', '1-3', '4-10', '11+'],
  },
  name_suggest_shown: { suggest_bucket: LIST_BUCKET },
  name_suggest_accept: {},
  reminder_shown: { unpaid_bucket: LIST_BUCKET },
  reminder_copy: { footer: ['on', 'off'], unpaid_bucket: LIST_BUCKET },
  footer_first_visit: {},
  pricing_view: { trigger: ['nav', 'limit_30', 'sheet_upsell'] },
  limit_pricing_view: {},
  upsell_pricing_view: {},
  upgrade_click: { trigger: ['sheet_upsell'] },
  preregister_submit: {},
  limit_preregister_submit: {},
  upsell_preregister_submit: {},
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
  const from = new URLSearchParams(search).get('from');
  return from === 'limit_30' || from === 'sheet_upsell' ? from : 'nav';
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

export function reconcileCompleteEvent(
  bankFormat: Exclude<BankFormat, 'unknown'>,
  bankPreset: BankPresetParam,
  unmatchedCount: number,
  unpaidCount: number,
): Extract<AnalyticsEvent, { name: 'reconcile_complete' }> {
  return {
    name: 'reconcile_complete',
    params: {
      bank_format: bankFormat,
      bank_preset: bankPreset,
      unmatched_bucket: unmatchedBucket(unmatchedCount),
      unpaid_bucket: unpaidBucket(unpaidCount),
    },
  };
}

export function bankParseFailedEvent(
  bankFormat: BankFormat,
  reason: BankFailReason,
): Extract<AnalyticsEvent, { name: 'bank_parse_failed' }> {
  return { name: 'bank_parse_failed', params: { bank_format: bankFormat, reason } };
}

/**
 * gtag 에 넘길 항목. 동의가 accept 가 아니거나 측정 ID 가 비었으면 null 이다.
 * 매개변수는 이름마다 그 이벤트의 허용 값 표에 있어야 하고 하나라도 표 밖이면 null 이다.
 */
export function gtagArgs(event: AnalyticsEvent, consent: Consent, measurementId: string): ['event', string, Record<string, string>] | null {
  if (consent !== 'accept' || measurementId === '') return null;
  const allowed = ALLOWED_PARAM_VALUES[event.name];
  const params: Record<string, string> = event.params;
  if (!Object.entries(params).every(([key, value]) => allowed[key]?.includes(value) === true)) return null;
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
