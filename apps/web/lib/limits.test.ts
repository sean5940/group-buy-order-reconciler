import { describe, expect, it } from 'vitest';

import type { OrderSheet } from '@/lib/orders/build-order-sheet';

import { overFreeLimit } from './limits';

function sheetOf(people: number): OrderSheet {
  return {
    orderers: Array.from({ length: people }, (_, index) => ({ name: `주문자${index + 1}`, lines: [], total: 0 })),
    optionTotals: [],
    grandTotal: 0,
    needsCheck: [],
    messageCount: people,
    productCount: 0,
    confirmedMessageCount: 0,
  };
}

describe('overFreeLimit', () => {
  it('주문자가 30명이면 한도를 넘지 않았다고 본다', () => {
    expect(overFreeLimit(sheetOf(30))).toBe(false);
  });

  it('주문자가 31명이면 한도를 넘었다고 본다', () => {
    expect(overFreeLimit(sheetOf(31))).toBe(true);
  });
});
