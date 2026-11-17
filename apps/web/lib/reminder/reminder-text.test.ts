import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { guessColumns, parseBankTable, toDeposits } from '@/lib/bank/parse-bank';
import { parseKakaoChat } from '@/lib/chat/parse-kakao';
import { buildOrderSheet } from '@/lib/orders/build-order-sheet';
import { parseProductTable } from '@/lib/products/parse-product-table';
import { reconcile, type ReconcileResult } from '@/lib/reconcile/reconcile';

import { buildReminderText, footerLine, hasFooter, setFooter } from './reminder-text';

const ORIGIN = 'https://gonggu.example';
const FOOTER = footerLine(ORIGIN);

function fixture(name: string): string {
  return readFileSync(new URL(`../../test/fixtures/${name}`, import.meta.url), 'utf8');
}

// 1차 표본 대화 주문표에 거래내역 CSV 를 대조한 결과.
function resultOf(bankFile: string): ReconcileResult {
  const products = parseProductTable(fixture('products.txt'));
  if (!products.ok) throw new Error('표본 상품표를 읽지 못했다');
  const sheet = buildOrderSheet(parseKakaoChat(fixture('chat-android.txt')), products.products);
  const parsed = parseBankTable(fixture(bankFile), 'csv_file');
  if (!parsed.ok) throw new Error('표본 거래내역을 읽지 못했다');
  const guess = guessColumns(parsed.table.columns);
  if (guess.name === null || guess.amount === null) throw new Error('표본 열을 짐작하지 못했다');
  return reconcile(sheet, toDeposits(parsed.table, guess.name, guess.amount, guess.time), {});
}

const E5_BODY = [
  '공구 입금 안내드려요.',
  '아래 분들은 아직 입금이 확인되지 않았어요.',
  '김민지 님 111,000원',
  '최유나 님 30,000원',
  '박서준 님 22,000원',
  '입금하신 분은 말씀해 주세요.',
];

describe('buildReminderText', () => {
  it('꼬리말을 켜면 일곱 줄이고 더 낸 이하늘 줄은 없다', () => {
    expect(buildReminderText(resultOf('i2/bank-reminder.csv'), FOOTER).split('\n')).toEqual([
      ...E5_BODY,
      '공구장부로 정리했어요 https://gonggu.example/?utm_source=reminder_footer',
    ]);
  });

  it('꼬리말을 끄면 앞 여섯 줄만 남는다', () => {
    expect(buildReminderText(resultOf('i2/bank-reminder.csv'), null)).toBe(E5_BODY.join('\n'));
  });

  it('안내할 대상이 없으면 빈 글이다', () => {
    expect(buildReminderText({ orderers: [], unmatched: [] }, FOOTER)).toBe('');
  });
});

describe('hasFooter', () => {
  it('꼬리말과 같은 글이 중간에만 있고 마지막 줄이 아니면 없는 것으로 본다', () => {
    expect(hasFooter(`${FOOTER}\n입금하신 분은 말씀해 주세요.`, FOOTER)).toBe(false);
  });
});

describe('setFooter', () => {
  it('켜면 마지막 줄에 꼬리말을 붙인다', () => {
    expect(setFooter('안내', FOOTER, true)).toBe(`안내\n${FOOTER}`);
  });

  it('이미 마지막 줄이 꼬리말이면 켜도 글이 그대로다', () => {
    expect(setFooter(`안내\n${FOOTER}`, FOOTER, true)).toBe(`안내\n${FOOTER}`);
  });

  it('글이 줄바꿈으로 끝나면 줄바꿈을 더하지 않고 바로 이어 붙인다', () => {
    expect(setFooter('안내\n', FOOTER, true)).toBe(`안내\n${FOOTER}`);
  });

  it('끄면 마지막 꼬리말 줄과 그 앞 줄바꿈만 지우고 고친 나머지 글은 그대로 둔다', () => {
    expect(setFooter(`직접 고친 첫 줄\n\n둘째 줄\n${FOOTER}`, FOOTER, false)).toBe('직접 고친 첫 줄\n\n둘째 줄');
  });

  it('끄면 중간에 있는 같은 글은 지우지 않는다', () => {
    const text = `${FOOTER}\n안내`;

    expect(setFooter(text, FOOTER, false)).toBe(text);
  });
});
