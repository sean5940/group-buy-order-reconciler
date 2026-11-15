// ADR-0001 6절 시그니처. 스텁이라 몸은 타입 기본값이다. 실제 거래내역 해석은 TASK-1 이 채운다.

export type BankInputKind = 'csv_file' | 'pasted_table';

export interface BankTable {
  columns: string[];
  rows: string[][];
}

export type BankParseResult = { ok: true; table: BankTable } | { ok: false };

/** UTF-8 로 읽고 대체 문자가 있으면 EUC-KR 로 다시 읽는다. */
export function decodeBankFile(bytes: ArrayBuffer): string {
  void bytes;
  return '';
}

export function parseBankTable(text: string, kind: BankInputKind): BankParseResult {
  void text;
  void kind;
  return { ok: false };
}

export interface ColumnGuess {
  name: number | null;
  amount: number | null;
  time: number | null;
}

/** 이름: 보낸분·입금자명·적요, 금액: 입금액·입금·맡기신금액, 시각: 거래일시·거래일자 */
export function guessColumns(columns: string[]): ColumnGuess {
  void columns;
  return { name: null, amount: null, time: null };
}

export interface Deposit {
  /** 'd<행 번호>' */
  id: string;
  name: string;
  amount: number;
  at: string | null;
}

export function toDeposits(table: BankTable, nameCol: number, amountCol: number, timeCol: number | null): Deposit[] {
  void table;
  void nameCol;
  void amountCol;
  void timeCol;
  return [];
}
