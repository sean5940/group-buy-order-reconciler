// ADR-0001 6절 시그니처. 스텁이라 몸은 타입 기본값이다. 실제 CSV 만들기와 내려받기는 TASK-1 이 채운다.
import type { OrderSheet } from '@/lib/orders/build-order-sheet';

/** BOM('﻿')으로 시작하고 줄 끝은 CRLF 다. */
export function orderSheetCsv(sheet: OrderSheet): string {
  void sheet;
  return '';
}

/** '공구주문표_YYYYMMDD.csv' */
export function orderSheetFileName(today: Date): string {
  void today;
  return '';
}

/** Blob 을 만들고 a[download] 를 눌러 내려받는다. */
export function downloadText(content: string, fileName: string, mime: string): void {
  void content;
  void fileName;
  void mime;
}
