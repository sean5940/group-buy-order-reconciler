// ADR-0002 6절. 무료로 쓰는 주문자 수 한도. 넘어도 막지 않고 안내만 보인다.
import type { OrderSheet } from '@/lib/orders/build-order-sheet';

export const FREE_LIMIT_PEOPLE = 30;

export const LIMIT_PRICING_HREF = '/pricing/?from=limit_30';

export const SHEET_UPSELL_PRICING_HREF = '/pricing/?from=sheet_upsell';

/** 주문자가 30명을 넘으면 true. */
export function overFreeLimit(sheet: OrderSheet): boolean {
  return sheet.orderers.length > FREE_LIMIT_PEOPLE;
}
