// ADR-0001 6절 시그니처. 주문표를 엑셀에서 열리는 CSV 글로 만들고 내려받는다.
import type { OrderSheet } from '@/lib/orders/build-order-sheet';

import { orderSheetTables, type SheetCell, type SheetTable } from './order-tables';

// 눈에 안 보이는 글자라 코드 번호로 적는다(U+FEFF).
const BOM = String.fromCharCode(0xfeff);
const NEW_LINE = '\r\n';
const FORMULA_START = /^[=+\-@]/;

// 글자 칸: 수식으로 읽힐 첫 글자 앞에 작은따옴표를 붙이고, 쉼표·큰따옴표·줄바꿈이 있으면 RFC 4180 대로 감싼다.
function textCell(value: string): string {
  const safe = FORMULA_START.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

function row(cells: readonly SheetCell[]): string {
  return cells.map((cell) => (typeof cell === 'number' ? String(cell) : textCell(cell))).join(',');
}

function tableRows(table: SheetTable): string[] {
  return [row(table.header), ...table.rows.map(row)];
}

/** BOM(U+FEFF)으로 시작하고 줄 끝은 CRLF 다. */
export function orderSheetCsv(sheet: OrderSheet): string {
  const { people, totals } = orderSheetTables(sheet);
  const lines = [...tableRows(people), '', ...tableRows(totals)];
  return BOM + lines.join(NEW_LINE) + NEW_LINE;
}

function fileBaseName(today: Date): string {
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `공구주문표_${today.getFullYear()}${month}${day}`;
}

/** '공구주문표_YYYYMMDD.csv' */
export function orderSheetFileName(today: Date): string {
  return `${fileBaseName(today)}.csv`;
}

/** '공구주문표_YYYYMMDD.xlsx' */
export function orderSheetXlsxFileName(today: Date): string {
  return `${fileBaseName(today)}.xlsx`;
}

export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // 브라우저가 내려받기를 시작할 시간을 주고 주소를 풀어 준다.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Blob 을 만들고 a[download] 를 눌러 내려받는다. */
export function downloadText(content: string, fileName: string, mime: string): void {
  downloadBlob(new Blob([content], { type: mime }), fileName);
}

/** 바이트를 Blob 과 a[download] 로 내려받는다. */
export function downloadBytes(bytes: Uint8Array, fileName: string, mime: string): void {
  // Uint8Array 가 BlobPart 로 안 받아들여지는 타입 버전이 있어 복사해 넘긴다.
  downloadBlob(new Blob([bytes.slice()], { type: mime }), fileName);
}
