// ADR-0002 6절. 은행 xls·xlsx 의 첫 시트를 표로 읽는다. import() 로만 불러 별도 청크로 낸다.
import { read, utils } from 'xlsx';

import { isEncryptedContainer } from '@/lib/bank/bank-format';
import { findHeaderRow, type BankTable } from '@/lib/bank/parse-bank';

export type WorkbookFailReason = 'encrypted' | 'no_header' | 'no_table' | 'unreadable';

export type WorkbookResult = { ok: true; table: BankTable } | { ok: false; reason: WorkbookFailReason };

// 구현은 parse-bank.ts 에 있다. CSV 경로(메인 번들)가 xlsx 를 끌어오지 않게 하려는 것이다.
export { findHeaderRow, HEADER_KEYWORDS } from '@/lib/bank/parse-bank';

/** SheetJS 가 던진 오류 문장이 암호를 가리키면 encrypted(암호 건 옛 xls), 아니면 unreadable 이다. */
export function readErrorReason(error: unknown): 'encrypted' | 'unreadable' {
  const message = error instanceof Error ? error.message : String(error);
  return /password|encrypt/i.test(message) ? 'encrypted' : 'unreadable';
}

export function readBankWorkbook(bytes: ArrayBuffer): WorkbookResult {
  if (bytes.byteLength === 0) return { ok: false, reason: 'unreadable' };
  if (isEncryptedContainer(bytes)) return { ok: false, reason: 'encrypted' };

  let rows: string[][];
  try {
    const workbook = read(new Uint8Array(bytes), { type: 'array', cellDates: false });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    if (!sheet) return { ok: false, reason: 'unreadable' };
    const cells = utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: false, defval: '' });
    rows = cells.map((row) => row.map((cell) => String(cell).trim()));
  } catch (error) {
    return { ok: false, reason: readErrorReason(error) };
  }

  if (!rows.some((row) => row.filter((cell) => cell !== '').length >= 2)) return { ok: false, reason: 'no_table' };
  const headerRow = findHeaderRow(rows);
  if (headerRow === null) return { ok: false, reason: 'no_header' };
  return {
    ok: true,
    table: {
      columns: rows[headerRow],
      rows: rows.slice(headerRow + 1).filter((row) => row.some((cell) => cell !== '')),
    },
  };
}
