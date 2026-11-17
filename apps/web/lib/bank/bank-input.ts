// ADR-0003 6절. 거래내역 입력 하나를 표와 은행 꼴로 묶는다.
import type { BankFailReason, BankFormat } from '@/lib/bank/bank-format';
import { guessColumns, parseBankText, type BankTable } from '@/lib/bank/parse-bank';
import { matchBankPreset, type BankPresetMatch } from '@/lib/bank/presets';
// 엑셀 읽기 모듈은 import() 로만 불러 별도 청크로 둔다. 여기서는 타입만 쓴다.
import type { WorkbookResult } from '@/lib/bank/read-workbook';

export interface BankInput {
  format: BankFormat;
  table: BankTable;
  preset: BankPresetMatch | null;
  timeColumn: number | null;
}

export type BankInputResult = { ok: true; input: BankInput } | { ok: false; format: BankFormat; reason: BankFailReason };

// 이름·금액 열 짐작(guessColumns)은 쓰지 않는다. 모르는 꼴은 두 열을 비워 둔다(ADR-0003 2.2절).
function inputOf(format: BankFormat, table: BankTable): BankInputResult {
  return { ok: true, input: { format, table, preset: matchBankPreset(table.columns), timeColumn: guessColumns(table.columns).time } };
}

export function bankInputFromText(text: string, format: 'csv' | 'paste'): BankInputResult {
  const result = parseBankText(text);
  return result.ok ? inputOf(format, result.table) : { ok: false, format, reason: result.reason };
}

export function bankInputFromWorkbook(result: WorkbookResult, format: 'xls' | 'xlsx'): BankInputResult {
  return result.ok ? inputOf(format, result.table) : { ok: false, format, reason: result.reason };
}

/** 은행 꼴이 없으면 이름·금액 열을 둘 다 비워 둔다. */
export function initialColumns(input: BankInput): { name: number | null; amount: number | null } {
  return input.preset ? { name: input.preset.nameColumn, amount: input.preset.amountColumn } : { name: null, amount: null };
}
