// ADR-0002 6절 스텁. 몸은 TASK-1/TASK-2 가 채운다.
import type { OrderSheet } from '@/lib/orders/build-order-sheet';

export const FREE_LIMIT_PEOPLE = 30;

export const LIMIT_PRICING_HREF = '/pricing/?from=limit_30';

/** 주문자가 30명을 넘으면 true. */
export function overFreeLimit(_sheet: OrderSheet): boolean {
  return false;
}
