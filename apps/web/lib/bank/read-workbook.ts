// ADR-0002 6절. 은행 xls·xlsx 의 첫 시트를 표로 읽는다. import() 로만 불러 별도 청크로 낸다.
import { read, utils } from 'xlsx';

import type { BankTable } from '@/lib/bank/parse-bank';

export type WorkbookFailReason = 'encrypted' | 'no_header' | 'no_table' | 'unreadable';

export type WorkbookResult = { ok: true; table: BankTable } | { ok: false; reason: WorkbookFailReason };

export const HEADER_KEYWORDS: readonly string[] = ['입금', '입금액', '맡기신금액', '보낸분', '입금자명', '적요', '거래일시'];

const HEADER_SEARCH_ROWS = 30;
// 암호를 건 xlsx 는 CFB(복합 문서) 컨테이너에 EncryptionInfo 스트림을 담는다.
const CFB_SIGNATURE = [0xd0, 0xcf, 0x11, 0xe0];
const ENCRYPTION_INFO_UTF16LE = Array.from('EncryptionInfo').flatMap((char) => [char.charCodeAt(0), 0]);

function squash(value: string): string {
  return value.replace(/\s+/g, '');
}

/** 위 30줄 안에서 열 제목 줄을 찾는다. 0부터 센다. */
export function findHeaderRow(rows: readonly (readonly string[])[]): number | null {
  const found = rows.slice(0, HEADER_SEARCH_ROWS).findIndex((row) => {
    const hits = row.filter((cell) => HEADER_KEYWORDS.some((keyword) => squash(cell).includes(keyword)));
    return hits.length >= 2;
  });
  return found < 0 ? null : found;
}

function containsBytes(haystack: Uint8Array, needle: readonly number[]): boolean {
  for (let start = 0; start <= haystack.length - needle.length; start += 1) {
    if (needle.every((byte, offset) => haystack[start + offset] === byte)) return true;
  }
  return false;
}

function isEncrypted(data: Uint8Array): boolean {
  return CFB_SIGNATURE.every((byte, index) => data[index] === byte) && containsBytes(data, ENCRYPTION_INFO_UTF16LE);
}

export function readBankWorkbook(bytes: ArrayBuffer): WorkbookResult {
  const data = new Uint8Array(bytes);
  if (isEncrypted(data)) return { ok: false, reason: 'encrypted' };

  let rows: string[][];
  try {
    const workbook = read(data, { type: 'array', cellDates: false });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    if (!sheet) return { ok: false, reason: 'unreadable' };
    const cells = utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: false, defval: '' });
    rows = cells.map((row) => row.map((cell) => String(cell).trim()));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, reason: /password|encrypt/i.test(message) ? 'encrypted' : 'unreadable' };
  }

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
