import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { parseProductTable, type ProductRow } from '@/lib/products/parse-product-table';

import { guessNameColumn, guessOrderColumns, parseFormCsv, quantityColumnProduct, type FormTable } from './parse-form';

function fixture(name: string): string {
  return readFileSync(new URL(`../../test/fixtures/${name}`, import.meta.url), 'utf8');
}

function sampleProducts(): ProductRow[] {
  const products = parseProductTable(fixture('products.txt'));
  if (!products.ok) throw new Error('표본 상품표를 읽지 못했다');
  return products.products;
}

function sampleTable(): FormTable {
  const result = parseFormCsv(fixture('i2/form-responses.csv'));
  if (!result.ok) throw new Error('표본 폼 응답을 읽지 못했다');
  return result.table;
}

describe('parseFormCsv', () => {
  it('첫 줄을 열 제목 일곱 개로, 나머지를 응답 다섯 줄로 읽는다', () => {
    const table = sampleTable();
    expect(table.columns).toEqual(['타임스탬프', '이름', '연락처', '배송 주소', '사과 5kg 부사', '감귤 3kg', '기타 주문']);
    expect(table.rows).toHaveLength(5);
    expect(table.rows[4]).toEqual(['2026. 11. 14 오후 9:20:00', '최유나', '010-7777-8888', '광주시 북구 용봉로 9, 2층', '', '', '배 1개']);
  });

  it('첫 줄에 비지 않은 칸이 하나뿐이면 열 제목 줄이 없는 파일이라 읽지 못한다', () => {
    expect(parseFormCsv(fixture('i2/form-noheader.csv'))).toEqual({ ok: false });
  });

  it('열 제목만 있고 응답이 없는 파일은 오류가 아니라 응답 0줄이다', () => {
    expect(parseFormCsv('이름,사과 5kg 부사\n')).toEqual({
      ok: true,
      table: { columns: ['이름', '사과 5kg 부사'], rows: [] },
    });
  });
});

describe('guessNameColumn', () => {
  it('표본 열 제목에서는 두 번째 열(이름)을 짐작한다', () => {
    expect(guessNameColumn(sampleTable().columns)).toBe(1);
  });

  it('대화명·닉네임이 든 열이 여럿이면 왼쪽 첫 열을 짐작한다', () => {
    expect(guessNameColumn(['연락처', '대화명', '닉네임'])).toBe(1);
  });

  it('이름·닉네임·대화명이 든 열이 없으면 null 이다', () => {
    expect(guessNameColumn(['연락처', '주소'])).toBeNull();
  });
});

describe('quantityColumnProduct', () => {
  it('열 제목이 상품명과 옵션을 이은 글과 공백·유니코드 꼴만 달라도 그 상품표 행이다', () => {
    const products = sampleProducts();
    expect(quantityColumnProduct('사과5kg  부사', products)).toEqual(products[0]);
    expect(quantityColumnProduct('사과 5kg 부사'.normalize('NFD'), products)).toEqual(products[0]);
  });

  it('옵션이 빈 상품표 행은 상품명만 견주어 그 행을 돌려준다', () => {
    const products = sampleProducts();
    expect(quantityColumnProduct('감귤 3kg', products)).toEqual(products[2]);
  });

  it('상품표에 없는 열 제목은 null 이다', () => {
    expect(quantityColumnProduct('기타 주문', sampleProducts())).toBeNull();
  });
});

describe('guessOrderColumns', () => {
  it('상품표 행을 가리키는 열 제목만 주문 열로 짐작한다', () => {
    expect(guessOrderColumns(sampleTable().columns, sampleProducts(), 1)).toEqual([4, 5]);
  });

  it('상품표가 비어 있으면 주문 열을 짐작하지 않는다', () => {
    expect(guessOrderColumns(sampleTable().columns, [], 1)).toEqual([]);
  });
});
