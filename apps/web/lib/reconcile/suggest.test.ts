import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { guessColumns, parseBankTable, toDeposits, type Deposit } from '@/lib/bank/parse-bank';
import { parseKakaoChat } from '@/lib/chat/parse-kakao';
import { buildOrderSheet, type OrderSheet } from '@/lib/orders/build-order-sheet';
import { parseProductTable } from '@/lib/products/parse-product-table';

import { reconcile } from './reconcile';
import { isSimilarName, similarityKey, suggestOrderers } from './suggest';

function fixture(name: string): string {
  return readFileSync(new URL(`../../test/fixtures/${name}`, import.meta.url), 'utf8');
}

function sampleSheet(): OrderSheet {
  const products = parseProductTable(fixture('products.txt'));
  if (!products.ok) throw new Error('표본 상품표를 읽지 못했다');
  return buildOrderSheet(parseKakaoChat(fixture('chat-android.txt')), products.products);
}

function depositsOf(name: string): Deposit[] {
  const parsed = parseBankTable(fixture(name), 'csv_file');
  if (!parsed.ok) throw new Error('표본 거래내역을 읽지 못했다');
  const guess = guessColumns(parsed.table.columns);
  if (guess.name === null || guess.amount === null) throw new Error('표본 열을 짐작하지 못했다');
  return toDeposits(parsed.table, guess.name, guess.amount, guess.time);
}

// 이름과 주문 합계만 가진 작은 주문표.
function sheetOf(...orderers: Array<[string, number]>): OrderSheet {
  return {
    orderers: orderers.map(([name, total]) => ({ name, lines: [], total })),
    optionTotals: [],
    grandTotal: orderers.reduce((sum, [, total]) => sum + total, 0),
    needsCheck: [],
    messageCount: 0,
    productCount: 0,
    confirmedMessageCount: 0,
  };
}

function depositOf(id: string, name: string, amount: number): Deposit {
  return { id, name, amount, at: null };
}

describe('suggestOrderers', () => {
  it('표본 주인 없는 입금 다섯 가운데 앞 네 입금에만 후보를 내고 쿠팡환불은 키가 없다', () => {
    const result = reconcile(sampleSheet(), depositsOf('i2/bank-suggest.csv'), {});

    expect(suggestOrderers(result)).toEqual({
      d1: [{ name: '김민지', remaining: 111000, sameAmount: true }],
      d2: [{ name: '박서준', remaining: 62000, sameAmount: true }],
      d3: [{ name: '최유나', remaining: 30000, sameAmount: true }],
      d4: [{ name: '이하늘', remaining: 105000, sameAmount: false }],
    });
  });

  it('후보가 넷이면 금액이 같은 후보를 앞에 두고 세 명에서 자른다', () => {
    const sheet = sheetOf(['가민지', 1000], ['나민지', 2000], ['다민지', 3000], ['라민지', 4000]);
    const result = reconcile(sheet, [depositOf('d1', '민지', 4000)], {});

    expect(suggestOrderers(result).d1?.map((suggestion) => suggestion.name)).toEqual(['라민지', '가민지', '나민지']);
  });

  it('더 낸 금액 불일치 주문자는 더 낸 금액을 보이지만 입금액과 같아도 금액 같음이 아니다', () => {
    const sheet = sheetOf(['박서준', 62000]);
    const result = reconcile(sheet, [depositOf('d1', '박서준', 70000), depositOf('d2', '서준', 8000)], {});

    expect(suggestOrderers(result)).toEqual({ d2: [{ name: '박서준', remaining: 8000, sameAmount: false }] });
  });

  it('입금 완료 주문자는 이름이 비슷해도 후보가 아니다', () => {
    const sheet = sheetOf(['박서준', 62000]);
    const result = reconcile(sheet, [depositOf('d1', '박서준', 62000), depositOf('d2', '서준', 5000)], {});

    expect(suggestOrderers(result)).toEqual({});
  });
});

describe('similarityKey', () => {
  it('분해형 자모는 완성형 글자로 맞춘다', () => {
    expect(similarityKey('이하늘'.normalize('NFD'))).toBe('이하늘');
  });

  it('전각 괄호와 그 안의 글, 숫자, 이모지는 지운다', () => {
    expect(similarityKey('김민지（301호） 2💙')).toBe('김민지');
  });
});

describe('isSimilarName', () => {
  it('짧은 쪽이 두 글자 이상이고 다른 쪽에 들어 있으면 비슷하다', () => {
    expect(isSimilarName('서준', '박서준')).toBe(true);
  });

  it('한 글자만 다른 같은 길이의 이름은 비슷하다', () => {
    expect(isSimilarName('이하눌', '이하늘')).toBe(true);
  });

  it('한 글자가 다른 이름에 들어 있을 뿐이면 비슷하지 않다', () => {
    expect(isSimilarName('김', '김민지')).toBe(false);
  });

  it('두 글자 이상 다른 같은 길이의 이름은 비슷하지 않다', () => {
    expect(isSimilarName('이하눌', '이도날')).toBe(false);
  });

  it('지우고 남는 글자가 없는 이름은 무엇과도 비슷하지 않다', () => {
    expect(isSimilarName('1234', '1234')).toBe(false);
  });
});
