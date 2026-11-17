// ADR-0002 6절 스텁. 몸은 TASK-1/TASK-2 가 채운다.
import type { ProductRow } from '@/lib/products/parse-product-table';

export interface FormTable {
  columns: string[];
  rows: string[][];
}

export type FormParseResult = { ok: true; table: FormTable } | { ok: false };

export function parseFormCsv(_text: string): FormParseResult {
  return { ok: false };
}

/** 이름·닉네임·대화명 열을 짐작한다. */
export function guessNameColumn(_columns: readonly string[]): number | null {
  return null;
}

export function quantityColumnProduct(_title: string, _products: readonly ProductRow[]): ProductRow | null {
  return null;
}

export function guessOrderColumns(
  _columns: readonly string[],
  _products: readonly ProductRow[],
  _nameColumn: number | null,
): number[] {
  return [];
}
