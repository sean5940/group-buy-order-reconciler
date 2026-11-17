import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { parseKakaoChat } from '@/lib/chat/parse-kakao';
import { buildOrderSheet, type OrderSheet } from '@/lib/orders/build-order-sheet';
import { parseProductTable } from '@/lib/products/parse-product-table';

import { orderSheetTables } from './order-tables';

function fixture(name: string): string {
  return readFileSync(new URL(`../../test/fixtures/${name}`, import.meta.url), 'utf8');
}

function sampleSheet(): OrderSheet {
  const products = parseProductTable(fixture('products.txt'));
  if (!products.ok) throw new Error('표본 상품표를 읽지 못했다');
  return buildOrderSheet(parseKakaoChat(fixture('chat-android.txt')), products.products);
}

const EMPTY_SHEET: OrderSheet = {
  orderers: [],
  optionTotals: [],
  grandTotal: 0,
  needsCheck: [],
  messageCount: 0,
  productCount: 0,
  confirmedMessageCount: 0,
};

describe('orderSheetTables', () => {
  it('표본 주문표의 사람별 표는 머리 줄과 주문 일곱 행을 수량·금액 숫자 칸으로 낸다', () => {
    const { people } = orderSheetTables(sampleSheet());

    expect([people.header, ...people.rows]).toEqual([
      ['주문자', '상품', '옵션', '수량', '금액'],
      ['김민지', '사과 5kg', '부사', 3, 96000],
      ['김민지', '감귤 3kg', '', 1, 15000],
      ['박서준', '사과 5kg', '홍로', 1, 30000],
      ['박서준', '사과 5kg', '부사', 1, 32000],
      ['이하늘', '한라봉', '2kg', 3, 75000],
      ['이하늘', '감귤 3kg', '', 2, 30000],
      ['최유나', '감귤 3kg', '', 2, 30000],
    ]);
  });

  it('표본 주문표의 합계 표는 머리 줄과 옵션별 발주 수량 네 행을 숫자 칸으로 낸다', () => {
    const { totals } = orderSheetTables(sampleSheet());

    expect(totals.header).toEqual(['상품', '옵션', '발주 수량']);
    expect([...totals.rows].sort()).toEqual(
      [
        ['감귤 3kg', '', 5],
        ['사과 5kg', '부사', 4],
        ['사과 5kg', '홍로', 1],
        ['한라봉', '2kg', 3],
      ].sort(),
    );
  });

  it('주문이 0건이면 두 표 모두 머리만 있다', () => {
    const { people, totals } = orderSheetTables(EMPTY_SHEET);

    expect(people).toEqual({ header: ['주문자', '상품', '옵션', '수량', '금액'], rows: [] });
    expect(totals).toEqual({ header: ['상품', '옵션', '발주 수량'], rows: [] });
  });
});
