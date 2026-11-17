// ADR-0002 2.1절. 대화 csv·폼 응답·거래내역 csv 가 함께 쓰는 RFC 4180 읽기.

/** 쉼표로 칸을 나누고, 큰따옴표 칸 안의 쉼표·줄바꿈·`""` 는 그대로 둔다. 칸이 하나뿐이고 빈 줄은 버린다. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  let cellStart = true;

  const endCell = () => {
    row.push(cell);
    cell = '';
    cellStart = true;
  };
  const endRow = () => {
    endCell();
    if (row.length > 1 || row[0] !== '') rows.push(row);
    row = [];
  };

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char !== '"') {
        cell += char;
      } else if (text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        quoted = false;
      }
    } else if (char === '"' && cellStart) {
      quoted = true;
      cellStart = false;
    } else if (char === ',') {
      endCell();
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[index + 1] === '\n') index += 1;
      endRow();
    } else {
      cell += char;
      cellStart = false;
    }
  }
  if (cell !== '' || row.length > 0) endRow();
  return rows;
}
