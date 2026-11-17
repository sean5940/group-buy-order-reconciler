// ADR-0003 6절 시그니처. 주문표를 엑셀 파일 바이트로 만든다. import() 로만 부르고 몸은 TASK-2 가 채운다.
import type { OrderSheetTables } from './order-tables';

/** 스텁: 빈 바이트. */
export function buildOrderWorkbook(tables: OrderSheetTables): Uint8Array {
  void tables;
  return new Uint8Array();
}
