// ADR-0003 6절. 거래내역 입력 하나를 표와 은행 꼴로 묶는다. 몸은 TASK-1 이 채우고 지금은 실패 꼴을 돌려준다.
import type { BankFailReason, BankFormat } from '@/lib/bank/bank-format';
import type { BankTable } from '@/lib/bank/parse-bank';
import type { BankPresetMatch } from '@/lib/bank/presets';
// 엑셀 읽기 모듈은 import() 로만 불러 별도 청크로 둔다. 여기서는 타입만 쓴다.
import type { WorkbookResult } from '@/lib/bank/read-workbook';

export interface BankInput {
  format: BankFormat;
  table: BankTable;
  preset: BankPresetMatch | null;
  timeColumn: number | null;
}

export type BankInputResult = { ok: true; input: BankInput } | { ok: false; format: BankFormat; reason: BankFailReason };

export function bankInputFromText(text: string, format: 'csv' | 'paste'): BankInputResult {
  void text;
  return { ok: false, format, reason: 'no_table' };
}

export function bankInputFromWorkbook(result: WorkbookResult, format: 'xls' | 'xlsx'): BankInputResult {
  void result;
  return { ok: false, format, reason: 'no_table' };
}

/** 은행 꼴이 없으면 이름·금액 열을 둘 다 비워 둔다. */
export function initialColumns(input: BankInput): { name: number | null; amount: number | null } {
  void input;
  return { name: null, amount: null };
}
