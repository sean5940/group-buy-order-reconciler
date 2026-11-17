import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { parseProductTable } from './parse-product-table';

const SAMPLE = readFileSync(new URL('../../test/fixtures/products.txt', import.meta.url), 'utf8');

describe('parseProductTable', () => {
  it('쉼표로 나눈 세 칸을 상품명·옵션·단가로 읽는다', () => {
    expect(parseProductTable('사과 5kg, 부사, 32000')).toEqual({
      ok: true,
      products: [{ name: '사과 5kg', option: '부사', unitPrice: 32000 }],
    });
  });

  it('칸이 둘이면 옵션은 빈 문자열이다', () => {
    expect(parseProductTable('감귤 3kg, 15000')).toEqual({
      ok: true,
      products: [{ name: '감귤 3kg', option: '', unitPrice: 15000 }],
    });
  });

  it('탭으로 나눈 줄을 읽는다', () => {
    expect(parseProductTable('사과 5kg\t부사\t32000')).toEqual({
      ok: true,
      products: [{ name: '사과 5kg', option: '부사', unitPrice: 32000 }],
    });
  });

  it('쉼표 없이 공백으로 나눈 줄은 마지막 칸이 단가이고 그 앞 칸이 옵션이다', () => {
    expect(parseProductTable('사과 5kg 부사 32000')).toEqual({
      ok: true,
      products: [{ name: '사과 5kg', option: '부사', unitPrice: 32000 }],
    });
  });

  it('단가의 천 단위 쉼표와 원을 뺀 정수로 읽는다', () => {
    const result = parseProductTable('사과 5kg, 부사, 32,000원\n한라봉 2kg 25,000원');
    expect(result).toEqual({
      ok: true,
      products: [
        { name: '사과 5kg', option: '부사', unitPrice: 32000 },
        { name: '한라봉', option: '2kg', unitPrice: 25000 },
      ],
    });
  });

  it('빈 줄은 건너뛰고 읽지 못한 첫 줄 번호를 1부터 센 값으로 낸다', () => {
    const text = '사과 5kg, 부사, 32000\r\n\r\n감귤 3kg, 가격미정\r\n한라봉, 2kg, 값없음';
    expect(parseProductTable(text)).toEqual({ ok: false, line: 3 });
  });

  it('표본 상품표 네 줄을 읽는다', () => {
    expect(parseProductTable(SAMPLE)).toEqual({
      ok: true,
      products: [
        { name: '사과 5kg', option: '부사', unitPrice: 32000 },
        { name: '사과 5kg', option: '홍로', unitPrice: 30000 },
        { name: '감귤 3kg', option: '', unitPrice: 15000 },
        { name: '한라봉', option: '2kg', unitPrice: 25000 },
      ],
    });
  });

  it('줄이 하나도 없는 입력은 1번째 줄 오류다', () => {
    expect(parseProductTable('')).toEqual({ ok: false, line: 1 });
    expect(parseProductTable('\n  \n')).toEqual({ ok: false, line: 1 });
  });
});
