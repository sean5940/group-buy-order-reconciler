// ADR-0003 6절 시그니처. 주문표를 엑셀 파일 바이트로 만든다. SheetJS 청크에 들어가므로 import() 로만 부른다.
import { utils, write, type WorkSheet } from 'xlsx';

import { PEOPLE_SHEET_NAME, TOTALS_SHEET_NAME, type OrderSheetTables, type SheetTable } from './order-tables';

// 숫자 칸의 표시 서식. 열 제목으로 정한다.
const NUMBER_FORMATS: Record<string, string> = {
  수량: '0',
  '발주 수량': '0',
  금액: '#,##0',
};

// 글자 칸은 원래 글 그대로 둔다. xlsx 글자 칸은 수식으로 계산되지 않아 CSV 의 작은따옴표 접두가 필요 없다.
function toSheet(table: SheetTable): WorkSheet {
  const sheet = utils.aoa_to_sheet([[...table.header], ...table.rows.map((cells) => [...cells])]);
  table.header.forEach((title, column) => {
    const format = NUMBER_FORMATS[title];
    if (!format) return;
    table.rows.forEach((_, index) => {
      const cell = sheet[utils.encode_cell({ r: index + 1, c: column })];
      if (cell?.t === 'n') cell.z = format;
    });
  });
  return sheet;
}

/** 시트 둘(사람별 주문표, 상품별 합계 순서)을 담은 xlsx 파일 바이트. */
export function buildOrderWorkbook(tables: OrderSheetTables): Uint8Array {
  const workbook = utils.book_new();
  utils.book_append_sheet(workbook, toSheet(tables.people), PEOPLE_SHEET_NAME);
  utils.book_append_sheet(workbook, toSheet(tables.totals), TOTALS_SHEET_NAME);
  return new Uint8Array(write(workbook, { type: 'array', bookType: 'xlsx', compression: true }));
}
