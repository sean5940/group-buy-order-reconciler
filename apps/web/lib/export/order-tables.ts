// ADR-0003 6절 시그니처. 주문표를 시트 두 장의 표로 만든다. CSV 와 xlsx 가 같은 표를 직렬화한다.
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

const PEOPLE_HEADER = ['주문자', '상품', '옵션', '수량', '금액'] as const;
const TOTALS_HEADER = ['상품', '옵션', '발주 수량'] as const;

/** 사람별 표는 화면 품목 행 순서대로, 합계 표는 옵션별 합계 순서대로 만든다. 수량·금액은 number 로 둔다. */
export function orderSheetTables(sheet: OrderSheet): OrderSheetTables {
  return {
    people: {
      header: PEOPLE_HEADER,
      rows: sheet.orderers.flatMap((orderer) =>
        orderer.lines.map((line) => [orderer.name, line.product, line.option, line.quantity, line.amount]),
      ),
    },
    totals: {
      header: TOTALS_HEADER,
      rows: sheet.optionTotals.map((total) => [total.product, total.option, total.quantity]),
    },
  };
}
