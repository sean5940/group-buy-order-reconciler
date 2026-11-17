// ADR-0001 6절 시그니처. 상품표 한 줄은 `상품명, 옵션, 단가` 이고 구분자는 탭 → 쉼표 → 공백 순으로 고른다.

export interface ProductRow {
  name: string;
  option: string;
  unitPrice: number;
}

export type ProductTableResult =
  | { ok: true; products: ProductRow[] }
  /** line: 읽지 못한 첫 줄, 1부터 */
  | { ok: false; line: number };

// 천 단위 쉼표(숫자 사이에서 세 자리가 이어지는 쉼표)는 칸 구분자로 보지 않는다.
const CELL_COMMA = /(?<!\d),|,(?!\d{3}(?!\d))/;

function splitCells(line: string): string[] {
  if (line.includes('\t')) return line.split('\t').map((cell) => cell.trim());
  const commaCells = line.split(CELL_COMMA).map((cell) => cell.trim());
  if (commaCells.length > 1) return commaCells;
  const words = line.trim().split(/\s+/);
  if (words.length < 3) return words;
  return [words.slice(0, -2).join(' '), words[words.length - 2], words[words.length - 1]];
}

function parseUnitPrice(cell: string): number | null {
  const digits = cell.replace(/[,원\s]/g, '');
  return /^\d+$/.test(digits) ? Number(digits) : null;
}

function parseLine(line: string): ProductRow | null {
  const cells = splitCells(line);
  if (cells.length !== 2 && cells.length !== 3) return null;
  const unitPrice = parseUnitPrice(cells[cells.length - 1]);
  if (unitPrice === null || cells[0] === '') return null;
  return { name: cells[0], option: cells.length === 3 ? cells[1] : '', unitPrice };
}

export function parseProductTable(text: string): ProductTableResult {
  const products: ProductRow[] = [];
  const lines = text.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    if (lines[index].trim() === '') continue;
    const row = parseLine(lines[index]);
    if (row === null) return { ok: false, line: index + 1 };
    products.push(row);
  }
  if (products.length === 0) return { ok: false, line: 1 };
  return { ok: true, products };
}
