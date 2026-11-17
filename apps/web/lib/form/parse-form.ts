// ADR-0002 2.1절. 구글 폼 같은 응답 CSV 를 열 제목과 응답 행으로 읽고, 이름 열과 주문 열을 짐작한다.
import { parseCsv } from '@/lib/csv/parse-csv';
import type { ProductRow } from '@/lib/products/parse-product-table';

export interface FormTable {
  columns: string[];
  rows: string[][];
}

export type FormParseResult = { ok: true; table: FormTable } | { ok: false };

const NAME_COLUMN_WORDS = ['이름', '닉네임', '대화명'];

// 열 제목과 상품표를 견주는 글: NFC 로 맞추고 공백을 모두 뺀다.
function compact(value: string): string {
  return value.normalize('NFC').replace(/\s+/g, '');
}

/** 첫 줄을 열 제목으로 읽는다. 비지 않은 칸이 둘 미만이면 제목 줄이 없는 파일로 본다. */
export function parseFormCsv(text: string): FormParseResult {
  const [columns, ...rows] = parseCsv(text);
  if (!columns || columns.filter((column) => column.trim() !== '').length < 2) return { ok: false };
  return { ok: true, table: { columns, rows } };
}

/** 이름·닉네임·대화명 열을 짐작한다. */
export function guessNameColumn(columns: readonly string[]): number | null {
  const index = columns.findIndex((column) => NAME_COLUMN_WORDS.some((word) => column.normalize('NFC').includes(word)));
  return index < 0 ? null : index;
}

/** 열 제목이 「상품명 + 옵션」 과 같은 상품표 행. 수량을 적는 열이면 그 행을 돌려준다. */
export function quantityColumnProduct(title: string, products: readonly ProductRow[]): ProductRow | null {
  const target = compact(title);
  return products.find((row) => compact(row.name + row.option) === target) ?? null;
}

/** 수량 열로 보이는 열만 주문 열로 짐작한다. 이름 열은 뺀다. */
export function guessOrderColumns(
  columns: readonly string[],
  products: readonly ProductRow[],
  nameColumn: number | null,
): number[] {
  const picked: number[] = [];
  columns.forEach((title, index) => {
    if (index !== nameColumn && quantityColumnProduct(title, products) !== null) picked.push(index);
  });
  return picked;
}

/** 상품표 글이 바뀌었을 때 주문 열을 다시 고른다. 주최자가 체크 칸을 바꿨으면 지금 열을 그대로 둔다. */
export function repickOrderColumns(
  columns: readonly string[],
  products: readonly ProductRow[],
  nameColumn: number | null,
  current: { orderColumns: readonly number[]; touched: boolean },
): number[] {
  return current.touched ? [...current.orderColumns] : guessOrderColumns(columns, products, nameColumn);
}
