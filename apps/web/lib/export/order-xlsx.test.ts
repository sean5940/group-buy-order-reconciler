import { readFileSync } from 'node:fs';
import { read, utils, type WorkBook, type WorkSheet } from 'xlsx';
import { describe, expect, it } from 'vitest';

import { parseKakaoChat } from '@/lib/chat/parse-kakao';
import { buildOrderSheet, type OrderSheet } from '@/lib/orders/build-order-sheet';
import { parseProductTable } from '@/lib/products/parse-product-table';

import { buildOrderWorkbook } from './order-xlsx';
import { orderSheetTables, type OrderSheetTables } from './order-tables';

function fixture(name: string): string {
  return readFileSync(new URL(`../../test/fixtures/${name}`, import.meta.url), 'utf8');
}

function sampleSheet(): OrderSheet {
  const products = parseProductTable(fixture('products.txt'));
  if (!products.ok) throw new Error('표본 상품표를 읽지 못했다');
  return buildOrderSheet(parseKakaoChat(fixture('chat-android.txt')), products.products);
}

// 서식(z)은 cellNF 를 켜야 읽힌다.
function reopen(tables: OrderSheetTables): WorkBook {
  return read(buildOrderWorkbook(tables), { type: 'array', cellNF: true });
}

function sheetNamed(workbook: WorkBook, name: string): WorkSheet {
  const sheet = workbook.Sheets[name];
  if (!sheet) throw new Error(`시트 ${name} 이 없다`);
  return sheet;
}

// 열 하나의 데이터 칸(머리 아래)을 위에서부터 읽는다.
function column(sheet: WorkSheet, columnIndex: number, rowCount: number) {
  return Array.from({ length: rowCount }, (_, index) => sheet[utils.encode_cell({ r: index + 1, c: columnIndex })]);
}

describe('buildOrderWorkbook', () => {
  it('시트 이름이 사람별 주문표, 상품별 합계 순서로 둘뿐이다', () => {
    const workbook = reopen(orderSheetTables(sampleSheet()));

    expect(workbook.SheetNames).toEqual(['사람별 주문표', '상품별 합계']);
  });

  it('두 시트의 머리 줄 칸은 모두 글자 칸이다', () => {
    const workbook = reopen(orderSheetTables(sampleSheet()));
    const people = sheetNamed(workbook, '사람별 주문표');
    const totals = sheetNamed(workbook, '상품별 합계');

    const headerTypes = [0, 1, 2, 3, 4].map((c) => people[utils.encode_cell({ r: 0, c })]?.t);
    const totalsHeaderTypes = [0, 1, 2].map((c) => totals[utils.encode_cell({ r: 0, c })]?.t);
    expect([...headerTypes, ...totalsHeaderTypes]).toEqual(Array(8).fill('s'));
  });

  it('수량·금액·발주 수량 데이터 칸은 숫자 칸이고 주문자·상품·옵션 데이터 칸은 숫자 칸이 아니다', () => {
    const workbook = reopen(orderSheetTables(sampleSheet()));
    const people = sheetNamed(workbook, '사람별 주문표');
    const totals = sheetNamed(workbook, '상품별 합계');

    expect([3, 4].flatMap((c) => column(people, c, 7).map((cell) => cell?.t))).toEqual(Array(14).fill('n'));
    expect(column(totals, 2, 4).map((cell) => cell?.t)).toEqual(Array(4).fill('n'));
    expect([0, 1, 2].flatMap((c) => column(people, c, 7).map((cell) => cell?.t))).toEqual(Array(21).fill('s'));
  });

  it('금액 칸은 천 단위 쉼표 서식이고 수량·발주 수량 칸은 정수 서식이다', () => {
    const workbook = reopen(orderSheetTables(sampleSheet()));
    const people = sheetNamed(workbook, '사람별 주문표');
    const totals = sheetNamed(workbook, '상품별 합계');

    expect(column(people, 4, 7).map((cell) => cell?.z)).toEqual(Array(7).fill('#,##0'));
    expect(column(people, 3, 7).map((cell) => cell?.z)).toEqual(Array(7).fill('0'));
    expect(column(totals, 2, 4).map((cell) => cell?.z)).toEqual(Array(4).fill('0'));
  });

  it('=·+·-·@ 로 시작하는 글자는 작은따옴표 없이 원래 글 그대로 담긴다', () => {
    const tables: OrderSheetTables = {
      people: {
        header: ['주문자', '상품', '옵션', '수량', '금액'],
        rows: [['=SUM(A1)', '+1', '@옵션', 1, 1000]],
      },
      totals: { header: ['상품', '옵션', '발주 수량'], rows: [] },
    };
    const people = sheetNamed(reopen(tables), '사람별 주문표');

    expect([0, 1, 2].map((c) => people[utils.encode_cell({ r: 1, c })]?.v)).toEqual(['=SUM(A1)', '+1', '@옵션']);
  });

  it('옵션이 없는 칸은 빈 글자 칸으로 남아 숫자 칸으로 읽히지 않는다', () => {
    const workbook = reopen(orderSheetTables(sampleSheet()));
    const people = sheetNamed(workbook, '사람별 주문표');

    // 김민지의 감귤 3kg 줄이 두 번째 데이터 줄이다.
    const optionCell = people[utils.encode_cell({ r: 2, c: 2 })];
    expect(optionCell?.t).toBe('s');
    expect(optionCell?.v).toBe('');
  });

  it('주문이 0건이면 머리 줄만 있는 시트 둘이 나온다', () => {
    const workbook = reopen(
      orderSheetTables({
        orderers: [],
        optionTotals: [],
        grandTotal: 0,
        needsCheck: [],
        messageCount: 0,
        productCount: 0,
        confirmedMessageCount: 0,
      }),
    );

    expect(workbook.SheetNames.map((name) => utils.sheet_to_json(sheetNamed(workbook, name), { header: 1 }))).toEqual([
      [['주문자', '상품', '옵션', '수량', '금액']],
      [['상품', '옵션', '발주 수량']],
    ]);
  });
});
