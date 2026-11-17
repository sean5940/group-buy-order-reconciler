import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { bankInputFromText, bankInputFromWorkbook, initialColumns, type BankInputResult } from './bank-input';
import { readBankWorkbook, type WorkbookFailReason } from './read-workbook';

function fixtureData(name: string): Buffer {
  return readFileSync(new URL(`../../test/fixtures/${name}`, import.meta.url));
}

function csvInput(name: string): BankInputResult {
  return bankInputFromText(fixtureData(name).toString('utf8'), 'csv');
}

function xlsxInput(name: string): BankInputResult {
  const data = fixtureData(name);
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  return bankInputFromWorkbook(readBankWorkbook(copy.buffer), 'xlsx');
}

// 은행 꼴과 미리 고른 두 열 제목은 context/TASK-1.md 의 E2 표다.
const SEVEN_SAMPLES: readonly (readonly [string, string, string, string, 'csv' | 'xlsx'])[] = [
  ['i3/bank-kakaobank.csv', 'kakaobank', '내용', '거래금액', 'csv'],
  ['i3/bank-tossbank.csv', 'tossbank', '적요', '거래 금액', 'csv'],
  ['i3/bank-kb.xlsx', 'kb', '보낸분/받는분', '맡기신금액', 'xlsx'],
  ['i3/bank-shinhan.xlsx', 'shinhan', '내용', '입금(원)', 'xlsx'],
  ['i3/bank-woori.xlsx', 'woori', '기재내용', '맡기신금액', 'xlsx'],
  ['i3/bank-hana.xlsx', 'hana', '의뢰인/수취인', '입금', 'xlsx'],
  ['i3/bank-nh.xlsx', 'nh', '거래기록사항', '입금금액', 'xlsx'],
];

describe('bankInput', () => {
  it.each(SEVEN_SAMPLES)('표본 %s 는 %s 꼴이고 미리 고른 두 열 제목이 %s·%s 이다', (name, id, nameHeader, amountHeader, format) => {
    const result = format === 'csv' ? csvInput(name) : xlsxInput(name);
    if (!result.ok) throw new Error(`${name} 를 읽지 못했다`);
    const columns = initialColumns(result.input);

    expect(result.input.preset?.preset.id).toBe(id);
    expect(columns.name === null ? null : result.input.table.columns[columns.name]).toBe(nameHeader);
    expect(columns.amount === null ? null : result.input.table.columns[columns.amount]).toBe(amountHeader);
  });

  it.each(['i3/bank-unknown.csv', 'i3/bank-ambiguous.csv'])('%s 는 은행 꼴이 없고 두 열이 모두 비어 있다', (name) => {
    const result = csvInput(name);
    if (!result.ok) throw new Error(`${name} 를 읽지 못했다`);

    expect(result.input.preset).toBeNull();
    expect(initialColumns(result.input)).toEqual({ name: null, amount: null });
  });

  it('1차 표본 bank.csv 는 국민은행 꼴이고 거래 시각 열은 거래일시다', () => {
    const result = csvInput('bank.csv');
    if (!result.ok) throw new Error('bank.csv 를 읽지 못했다');

    expect(result.input.preset?.preset.id).toBe('kb');
    expect(result.input.timeColumn === null ? null : result.input.table.columns[result.input.timeColumn]).toBe('거래일시');
  });

  it('표가 없는 붙여 넣기 글은 형식 paste 와 이유 no_table 로 실패한다', () => {
    expect(bankInputFromText('오늘 저녁 입금 확인 부탁', 'paste')).toEqual({ ok: false, format: 'paste', reason: 'no_table' });
  });

  it.each<WorkbookFailReason>(['encrypted', 'no_header', 'no_table', 'unreadable'])('엑셀 읽기 실패 이유 %s 는 그대로 실려 나온다', (reason) => {
    expect(bankInputFromWorkbook({ ok: false, reason }, 'xlsx')).toEqual({ ok: false, format: 'xlsx', reason });
  });
});
