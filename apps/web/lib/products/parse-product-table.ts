// ADR-0001 6절 시그니처. 스텁이라 몸은 타입 기본값이다. 실제 해석은 TASK-1 이 채운다.

export interface ProductRow {
  name: string;
  option: string;
  unitPrice: number;
}

export type ProductTableResult =
  | { ok: true; products: ProductRow[] }
  /** line: 읽지 못한 첫 줄, 1부터 */
  | { ok: false; line: number };

export function parseProductTable(text: string): ProductTableResult {
  void text;
  return { ok: true, products: [] };
}
