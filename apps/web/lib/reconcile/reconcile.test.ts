import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { guessColumns, parseBankTable, toDeposits, type Deposit } from '@/lib/bank/parse-bank';
import { parseKakaoChat } from '@/lib/chat/parse-kakao';
import { buildOrderSheet, type OrderSheet } from '@/lib/orders/build-order-sheet';
import { parseProductTable } from '@/lib/products/parse-product-table';

import { normalizeName, reconcile, reminderTargets, type OrdererResult } from './reconcile';

function fixture(name: string): string {
  return readFileSync(new URL(`../../test/fixtures/${name}`, import.meta.url), 'utf8');
}

function sampleSheet(): OrderSheet {
  const products = parseProductTable(fixture('products.txt'));
  if (!products.ok) throw new Error('표본 상품표를 읽지 못했다');
  return buildOrderSheet(parseKakaoChat(fixture('chat-android.txt')), products.products);
}

function sampleDeposits(): Deposit[] {
  const parsed = parseBankTable(fixture('bank.csv'), 'csv_file');
  if (!parsed.ok) throw new Error('표본 거래내역을 읽지 못했다');
  const { name, amount, time } = guessColumns(parsed.table.columns);
  if (name === null || amount === null) throw new Error('표본 열을 짐작하지 못했다');
  return toDeposits(parsed.table, name, amount, time);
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

function resultOf(results: OrdererResult[], name: string): OrdererResult {
  const found = results.find((result) => result.name === name);
  if (!found) throw new Error(`${name} 결과가 없다`);
  return found;
}

describe('normalizeName', () => {
  it('NBSP 와 전각 공백을 포함한 모든 공백을 지운다', () => {
    const nbsp = String.fromCharCode(0xa0);
    const ideographic = String.fromCharCode(0x3000);

    expect(normalizeName(` 이${nbsp}하${ideographic}늘 `)).toBe('이하늘');
  });
});

describe('reconcile', () => {
  it('표본 대조가 기대 네 묶음과 같다', () => {
    const result = reconcile(sampleSheet(), sampleDeposits(), {});

    expect(result.orderers.map(({ name, orderTotal, paidTotal, status }) => [name, orderTotal, paidTotal, status])).toEqual([
      ['김민지', 111000, 111000, 'paid'],
      ['박서준', 62000, 40000, 'mismatch'],
      ['이하늘', 105000, 105000, 'paid'],
      ['최유나', 30000, 0, 'unpaid'],
    ]);
    expect(result.unmatched.map(({ name, amount }) => [name, amount])).toEqual([
      ['최유나엄마', 30000],
      ['정도윤', 25000],
    ]);
  });

  it('이름이 완전히 같은 입금만 주문자에게 붙고 이름 일부가 겹치는 입금은 주인 없는 입금이다', () => {
    const result = reconcile(sheetOf(['김민지', 1000]), [depositOf('d1', '김민', 1000), depositOf('d2', '김민지엄마', 1000)], {});

    expect(resultOf(result.orderers, '김민지').paidTotal).toBe(0);
    expect(result.unmatched.map((deposit) => deposit.id)).toEqual(['d1', 'd2']);
  });

  it('입금액이 0 이하인 행은 입금으로 세지 않아 주문자에도 주인 없는 입금에도 없다', () => {
    const result = reconcile(sheetOf(['김민지', 1000]), [depositOf('d1', '김민지', 0), depositOf('d2', '쿠팡', -500)], {});

    expect(resultOf(result.orderers, '김민지')).toMatchObject({ paidTotal: 0, status: 'unpaid' });
    expect(result.unmatched).toEqual([]);
  });

  it('같은 이름으로 여러 번 입금하면 합쳐서 주문 합계와 견준다', () => {
    const result = reconcile(sheetOf(['김민지', 111000]), [depositOf('d1', '김민지', 60000), depositOf('d2', '김 민지', 51000)], {});

    expect(resultOf(result.orderers, '김민지')).toMatchObject({ paidTotal: 111000, status: 'paid' });
  });

  it('주문 합계보다 더 낸 경우도 금액 불일치다', () => {
    const result = reconcile(sheetOf(['김민지', 111000]), [depositOf('d1', '김민지', 120000)], {});

    expect(resultOf(result.orderers, '김민지')).toMatchObject({ paidTotal: 120000, status: 'mismatch' });
  });

  it('같은 이름으로 정규화되는 주문자가 둘이면 입금은 첫 주문자에게만 붙는다', () => {
    const result = reconcile(sheetOf(['김 민지', 1000], ['김민지', 1000]), [depositOf('d1', '김민지', 1000)], {});

    expect(result.orderers.map(({ name, status }) => [name, status])).toEqual([
      ['김 민지', 'paid'],
      ['김민지', 'unpaid'],
    ]);
  });

  it('손으로 이은 입금은 이름이 같은 주문자보다 이은 주문자에게 먼저 더해진다', () => {
    const sheet = sheetOf(['김민지', 1000], ['박서준', 1000]);
    const result = reconcile(sheet, [depositOf('d1', '김민지', 1000)], { d1: '박서준' });

    expect(resultOf(result.orderers, '김민지')).toMatchObject({ paidTotal: 0, status: 'unpaid' });
    expect(resultOf(result.orderers, '박서준')).toMatchObject({ paidTotal: 1000, status: 'paid', manualDepositIds: ['d1'] });
  });

  it('표본에서 최유나엄마 입금을 최유나에게 이으면 최유나는 입금 완료이고 주인 없는 입금은 정도윤뿐이다', () => {
    const result = reconcile(sampleSheet(), sampleDeposits(), { d5: '최유나' });

    expect(resultOf(result.orderers, '최유나')).toMatchObject({ paidTotal: 30000, status: 'paid', manualDepositIds: ['d5'] });
    expect(result.unmatched.map((deposit) => deposit.name)).toEqual(['정도윤']);
  });

  it('표본에서 정도윤 입금을 최유나에게 이으면 최유나는 25,000원만 낸 금액 불일치다', () => {
    const result = reconcile(sampleSheet(), sampleDeposits(), { d6: '최유나' });

    expect(resultOf(result.orderers, '최유나')).toMatchObject({ orderTotal: 30000, paidTotal: 25000, status: 'mismatch', manualDepositIds: ['d6'] });
    expect(result.unmatched.map((deposit) => deposit.name)).toEqual(['최유나엄마']);
  });

  it('주문표에 없는 주문자에게 이은 기록은 무시하고 그 입금은 주인 없는 입금으로 남는다', () => {
    const result = reconcile(sampleSheet(), sampleDeposits(), { d5: '없는사람' });

    expect(result.unmatched.map((deposit) => deposit.name)).toEqual(['최유나엄마', '정도윤']);
    expect(resultOf(result.orderers, '최유나').manualDepositIds).toEqual([]);
  });

  it('합계가 0원인 주문자는 금액 확인 필요이고 이름이 같은 입금은 주인 없는 입금으로 남는다', () => {
    const result = reconcile(sheetOf(['김민지', 50000], ['이하늘', 0]), [depositOf('d1', '이하늘', 5000)], {});

    expect(resultOf(result.orderers, '이하늘')).toEqual({ name: '이하늘', orderTotal: 0, paidTotal: 0, status: 'amount_check', manualDepositIds: [] });
    expect(result.unmatched).toEqual([depositOf('d1', '이하늘', 5000)]);
  });

  it('합계가 0원인 주문자에게 손으로 이은 입금도 주인 없는 입금으로 남는다', () => {
    const result = reconcile(sheetOf(['김민지', 50000], ['이하늘', 0]), [depositOf('d1', '이하늘엄마', 5000)], { d1: '이하늘' });

    expect(resultOf(result.orderers, '이하늘')).toMatchObject({ paidTotal: 0, status: 'amount_check', manualDepositIds: [] });
    expect(result.unmatched.map((deposit) => deposit.id)).toEqual(['d1']);
  });
});

describe('reminderTargets', () => {
  it('미입금을 주문표 순서로 앞에 두고 덜 낸 금액 불일치를 뒤에 둔다', () => {
    const sheet = sheetOf(['박서준', 62000], ['김민지', 111000], ['이하늘', 105000], ['최유나', 30000], ['정도윤', 25000]);
    const deposits = [depositOf('d1', '박서준', 40000), depositOf('d2', '이하늘', 110000), depositOf('d3', '정도윤', 25000)];

    expect(reminderTargets(reconcile(sheet, deposits, {})).map((orderer) => orderer.name)).toEqual(['김민지', '최유나', '박서준']);
  });

  it('금액 확인 필요 주문자는 안내 대상이 아니다', () => {
    expect(reminderTargets(reconcile(sheetOf(['이하늘', 0]), [], {}))).toEqual([]);
  });
});
