// ADR-0003 6절 시그니처. 주문표를 시트 두 장의 표로 만든다. 몸은 TASK-2 가 채운다.
import type { OrderSheet } from '@/lib/orders/build-order-sheet';

export type SheetCell = string | number;

export interface SheetTable {
  header: readonly string[];
  rows: readonly (readonly SheetCell[])[];
}

export interface OrderSheetTables {
  people: SheetTable;
  totals: SheetTable;
}

export const PEOPLE_SHEET_NAME = '사람별 주문표';
export const TOTALS_SHEET_NAME = '상품별 합계';

/** 스텁: 빈 표 둘. */
export function orderSheetTables(sheet: OrderSheet): OrderSheetTables {
  void sheet;
  return { people: { header: [], rows: [] }, totals: { header: [], rows: [] } };
}
