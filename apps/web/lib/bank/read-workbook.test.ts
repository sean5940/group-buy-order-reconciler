import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { guessColumns, parseBankTable, toDeposits, type BankTable } from './parse-bank';
import { findHeaderRow, readBankWorkbook } from './read-workbook';

function fixtureBytes(name: string): ArrayBuffer {
  const data = readFileSync(new URL(`../../test/fixtures/${name}`, import.meta.url));
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  return copy.buffer;
}

function depositsOf(table: BankTable) {
  const guess = guessColumns(table.columns);
  if (guess.name === null || guess.amount === null) throw new Error('열을 짐작하지 못했다');
  return toDeposits(table, guess.name, guess.amount, guess.time);
}

function csvDeposits() {
  const text = readFileSync(new URL('../../test/fixtures/bank.csv', import.meta.url), 'utf8');
  const result = parseBankTable(text, 'csv_file');
  if (!result.ok) throw new Error('표본 CSV 를 읽지 못했다');
  return depositsOf(result.table);
}

const HEADER_COLUMNS = ['거래일시', '보낸분', '입금액', '출금액', '잔액'];

describe('readBankWorkbook', () => {
  it.each(['i2/bank-header.xlsx', 'i2/bank-header.xls'])('%s 는 거래일시·보낸분·입금액·출금액·잔액 다섯 열 제목을 읽는다', (name) => {
    const result = readBankWorkbook(fixtureBytes(name));

    expect(result.ok && result.table.columns).toEqual(HEADER_COLUMNS);
  });

  it.each(['i2/bank-header.xlsx', 'i2/bank-header.xls'])('%s 에서 만든 입금 목록은 bank.csv 에서 만든 것과 같다', (name) => {
    const result = readBankWorkbook(fixtureBytes(name));

    expect(result.ok && depositsOf(result.table)).toEqual(csvDeposits());
  });

  it('열 제목 줄이 없는 xlsx 는 no_header 로 실패한다', () => {
    expect(readBankWorkbook(fixtureBytes('i2/bank-noheader.xlsx'))).toEqual({ ok: false, reason: 'no_header' });
  });

  it('복합 문서 서명에 EncryptionInfo 스트림이 든 바이트는 encrypted 로 실패한다', () => {
    const marker = Array.from('EncryptionInfo').flatMap((char) => [char.charCodeAt(0), 0]);
    const data = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0, ...marker, 0, 0]);

    expect(readBankWorkbook(data.buffer)).toEqual({ ok: false, reason: 'encrypted' });
  });

  it('중간에서 잘린 xlsx 바이트는 unreadable 로 실패한다', () => {
    const whole = new Uint8Array(fixtureBytes('i2/bank-header.xlsx'));
    const cut = whole.slice(0, Math.floor(whole.length / 3));

    expect(readBankWorkbook(cut.buffer)).toEqual({ ok: false, reason: 'unreadable' });
  });
});

describe('findHeaderRow', () => {
  it('공백을 뺀 칸에 열 제목 낱말이 든 칸이 둘이면 그 줄의 0 기반 번호를 낸다', () => {
    const rows = [['조회 기간'], ['거래 일시', '보낸 분', '메모'], ['2026-11-14', '김민지', '']];

    expect(findHeaderRow(rows)).toBe(1);
  });

  it('낱말이 든 칸이 하나뿐인 줄은 열 제목으로 보지 않는다', () => {
    expect(findHeaderRow([['입금액만 있는 줄', '메모']])).toBeNull();
  });

  it('위에서 30번째 줄까지만 찾는다', () => {
    const header = ['보낸분', '입금액'];
    const filler = Array.from({ length: 29 }, () => ['안내']);

    expect(findHeaderRow([...filler, header])).toBe(29);
    expect(findHeaderRow([...filler, ['안내'], header])).toBeNull();
  });
});
