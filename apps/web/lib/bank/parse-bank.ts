// ADR-0001 6절 시그니처. 거래내역 파일·붙여 넣은 글을 표로 읽고 입금자명·입금액 열을 짐작한다.
import { matchBankPreset } from '@/lib/bank/presets';
import { decodeText } from '@/lib/text/decode';

export type BankInputKind = 'csv_file' | 'pasted_table';

export interface BankTable {
  columns: string[];
  rows: string[][];
}

export type BankParseResult = { ok: true; table: BankTable } | { ok: false };

export type BankTextResult = { ok: true; table: BankTable } | { ok: false; reason: 'no_table' };

const BOM = String.fromCharCode(0xfeff);

/** 글자 풀기는 대화·폼 응답 CSV 와 같은 decodeText 한 곳을 쓴다. */
export function decodeBankFile(bytes: ArrayBuffer): string {
  return decodeText(bytes);
}

// 칸 나누기. 큰따옴표로 연 칸 안에서는 구분자·줄바꿈으로 나누지 않고 "" 는 큰따옴표 하나다.
function splitCells(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let cells: string[] = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char !== '"') {
        cell += char;
      } else if (text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        quoted = false;
      }
    } else if (char === '"' && cell === '') {
      quoted = true;
    } else if (char === delimiter) {
      cells.push(cell.trim());
      cell = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[index + 1] === '\n') index += 1;
      cells.push(cell.trim());
      rows.push(cells);
      cells = [];
      cell = '';
    } else {
      cell += char;
    }
  }
  cells.push(cell.trim());
  rows.push(cells);
  return rows;
}

function isWide(row: string[] | undefined): row is string[] {
  return row !== undefined && row.length >= 2 && row.some((cell) => cell !== '');
}

// 열이 둘 이상인 줄이 연속 두 줄 이상 이어지는 구간의 첫 줄이 머리다. 그 앞은 안내 줄로 건너뛴다.
function findTable(rows: string[][]): BankTable | null {
  const start = rows.findIndex((row, index) => isWide(row) && isWide(rows[index + 1]));
  if (start < 0) return null;
  return { columns: rows[start], rows: rows.slice(start + 1).filter(isWide) };
}

export function parseBankTable(text: string, kind: BankInputKind): BankParseResult {
  // 파일이든 붙여 넣은 글이든 같은 규칙으로 읽는다. kind 는 호출한 쪽이 이벤트에 쓴다.
  void kind;
  const body = text.startsWith(BOM) ? text.slice(BOM.length) : text;
  for (const delimiter of ['\t', ',']) {
    const table = findTable(splitCells(body, delimiter));
    if (table) return { ok: true, table };
  }
  return { ok: false };
}

export const HEADER_KEYWORDS: readonly string[] = ['입금', '입금액', '맡기신금액', '보낸분', '입금자명', '적요', '거래일시'];

const HEADER_SEARCH_ROWS = 30;

/** 위 30줄 안에서 열 제목 줄을 찾는다. 0부터 센다. */
export function findHeaderRow(rows: readonly (readonly string[])[]): number | null {
  const found = rows.slice(0, HEADER_SEARCH_ROWS).findIndex((row) => {
    if (matchBankPreset(row) !== null) return true;
    const hits = row.filter((cell) => HEADER_KEYWORDS.some((keyword) => squash(cell).includes(keyword)));
    return hits.length >= 2;
  });
  return found < 0 ? null : found;
}

/** CSV·붙여 넣은 글을 표로 읽는다. 열 제목 줄을 먼저 찾고, 없으면 칸이 둘 이상인 첫 줄을 열 제목으로 본다. */
export function parseBankText(text: string): BankTextResult {
  const body = text.startsWith(BOM) ? text.slice(BOM.length) : text;
  for (const delimiter of ['\t', ',']) {
    const rows = splitCells(body, delimiter);
    const header = findHeaderRow(rows) ?? rows.findIndex((row) => row.filter((cell) => cell !== '').length >= 2);
    if (header >= 0) return { ok: true, table: { columns: rows[header], rows: rows.slice(header + 1).filter(isWide) } };
  }
  return { ok: false, reason: 'no_table' };
}

export interface ColumnGuess {
  name: number | null;
  amount: number | null;
  time: number | null;
}

function squash(value: string): string {
  return value.replace(/\s+/g, '');
}

// 후보 순서대로 열 이름이 같은 열을 찾고, 없으면 열 이름이 후보를 품은 열을 찾는다. taken 에 든 열은 건너뛴다.
function findColumn(columns: string[], candidates: string[], taken: number[]): number | null {
  const names = columns.map(squash);
  const free = (index: number) => !taken.includes(index);
  for (const candidate of candidates) {
    const exact = names.findIndex((name, index) => free(index) && name === candidate);
    if (exact >= 0) return exact;
  }
  for (const candidate of candidates) {
    const partial = names.findIndex((name, index) => free(index) && name.includes(candidate));
    if (partial >= 0) return partial;
  }
  return null;
}

/** 이름: 보낸분·입금자명·적요, 금액: 입금액·입금·맡기신금액, 시각: 거래일시·거래일자 */
export function guessColumns(columns: string[]): ColumnGuess {
  const name = findColumn(columns, ['보낸분', '입금자명', '적요'], []);
  // 입금자명 열은 '입금' 을 품고 있어서 이름 열로 잡힌 열은 금액 후보에서 뺀다.
  const taken = name === null ? [] : [name];
  const amount = findColumn(columns, ['입금액', '입금', '맡기신금액'], taken);
  const time = findColumn(columns, ['거래일시', '거래일자'], []);
  return { name, amount, time };
}

export interface Deposit {
  /** 'd<행 번호>' */
  id: string;
  name: string;
  amount: number;
  at: string | null;
}

// 천 단위 쉼표·원·공백을 지운 글이 숫자면 반올림한 정수, 아니면 0.
function readAmount(value: string): number {
  const cleaned = value.replace(/[,원\s]/g, '');
  return /^-?\d+(\.\d+)?$/.test(cleaned) ? Math.round(Number(cleaned)) : 0;
}

export function toDeposits(table: BankTable, nameCol: number, amountCol: number, timeCol: number | null): Deposit[] {
  return table.rows.map((row, index) => {
    const at = timeCol === null ? '' : (row[timeCol] ?? '');
    return {
      id: `d${index + 1}`,
      name: row[nameCol] ?? '',
      amount: readAmount(row[amountCol] ?? ''),
      at: at === '' ? null : at,
    };
  });
}
