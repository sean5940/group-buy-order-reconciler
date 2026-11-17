import { describe, expect, it } from 'vitest';

import type { OrderSheet } from '@/lib/orders/build-order-sheet';

import { overFreeLimit, preregisterSubmitEvents, pricingViewEvents } from './limits';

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

describe('pricingViewEvents', () => {
  it('머리줄로 들어오면 pricing_view 하나만 보낸다', () => {
    expect(pricingViewEvents('nav')).toEqual([{ name: 'pricing_view', params: { trigger: 'nav' } }]);
  });

  it('30명 안내로 들어오면 pricing_view 뒤에 limit_pricing_view 를 보낸다', () => {
    expect(pricingViewEvents('limit_30')).toEqual([
      { name: 'pricing_view', params: { trigger: 'limit_30' } },
      { name: 'limit_pricing_view', params: {} },
    ]);
  });

  it('구독 안내로 들어오면 pricing_view 뒤에 upsell_pricing_view 를 보낸다', () => {
    expect(pricingViewEvents('sheet_upsell')).toEqual([
      { name: 'pricing_view', params: { trigger: 'sheet_upsell' } },
      { name: 'upsell_pricing_view', params: {} },
    ]);
  });
});

describe('preregisterSubmitEvents', () => {
  it('머리줄로 들어와 등록하면 preregister_submit 하나만 보낸다', () => {
    expect(preregisterSubmitEvents('nav')).toEqual([{ name: 'preregister_submit', params: {} }]);
  });

  it('30명 안내로 들어와 등록하면 preregister_submit 뒤에 limit_preregister_submit 을 보낸다', () => {
    expect(preregisterSubmitEvents('limit_30')).toEqual([
      { name: 'preregister_submit', params: {} },
      { name: 'limit_preregister_submit', params: {} },
    ]);
  });

  it('구독 안내로 들어와 등록하면 preregister_submit 뒤에 upsell_preregister_submit 을 보낸다', () => {
    expect(preregisterSubmitEvents('sheet_upsell')).toEqual([
      { name: 'preregister_submit', params: {} },
      { name: 'upsell_preregister_submit', params: {} },
    ]);
  });
});
