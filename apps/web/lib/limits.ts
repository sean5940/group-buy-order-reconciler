// ADR-0002 6절. 무료로 쓰는 주문자 수 한도. 넘어도 막지 않고 안내만 보인다.
import type { AnalyticsEvent, PricingTrigger } from '@/lib/analytics/events';
import type { OrderSheet } from '@/lib/orders/build-order-sheet';

export const FREE_LIMIT_PEOPLE = 30;

export const LIMIT_PRICING_HREF = '/pricing/?from=limit_30';

export const SHEET_UPSELL_PRICING_HREF = '/pricing/?from=sheet_upsell';

/** 주문자가 30명을 넘으면 true. */
export function overFreeLimit(sheet: OrderSheet): boolean {
  return sheet.orderers.length > FREE_LIMIT_PEOPLE;
}

/** 가격 안내를 열 때 보낼 이벤트. pricing_view 가 먼저이고 30명 한도·구독 안내 진입이면 그 진입의 판정용 이벤트가 뒤따른다. */
export function pricingViewEvents(trigger: PricingTrigger): AnalyticsEvent[] {
  const view: AnalyticsEvent = { name: 'pricing_view', params: { trigger } };
  if (trigger === 'limit_30') return [view, { name: 'limit_pricing_view', params: {} }];
  if (trigger === 'sheet_upsell') return [view, { name: 'upsell_pricing_view', params: {} }];
  return [view];
}

/** 사전 등록에 성공했을 때 보낼 이벤트. preregister_submit 은 진입과 상관없이 먼저 보내고 판정용 이벤트가 뒤따른다. */
export function preregisterSubmitEvents(entry: PricingTrigger): AnalyticsEvent[] {
  const submit: AnalyticsEvent = { name: 'preregister_submit', params: {} };
  if (entry === 'limit_30') return [submit, { name: 'limit_preregister_submit', params: {} }];
  if (entry === 'sheet_upsell') return [submit, { name: 'upsell_preregister_submit', params: {} }];
  return [submit];
}
