// ADR-0001 6절 시그니처. 대화 메시지를 조각으로 나눠 상품표와 맞춰 보고 사람별 주문표와 확인 필요 목록을 만든다.
import type { ParsedChat } from '@/lib/chat/parse-kakao';
import type { FormTable } from '@/lib/form/parse-form';
import type { ProductRow } from '@/lib/products/parse-product-table';

export type NeedsCheckReason = 'unknown_product' | 'no_quantity' | 'change_or_cancel' | 'option_mismatch';

export interface OrderLine {
  product: string;
  option: string;
  quantity: number;
  amount: number;
}

export interface OrdererSheet {
  name: string;
  lines: OrderLine[];
  total: number;
}

export interface NeedsCheckItem {
  sender: string;
  sentAt: string;
  text: string;
  reason: NeedsCheckReason;
  /** 폼 응답 열 제목 */
  column?: string;
}

export interface FormSelection {
  nameColumn: number;
  orderColumns: readonly number[];
}

export interface OptionTotal {
  product: string;
  option: string;
  quantity: number;
}

export interface OrderSheet {
  orderers: OrdererSheet[];
  optionTotals: OptionTotal[];
  grandTotal: number;
  needsCheck: NeedsCheckItem[];
  messageCount: number;
  productCount: number;
  /** 주문 행을 하나 이상 만든 메시지 수. chat_parsed 의 확인 필요 비율 분모에 쓴다. */
  confirmedMessageCount: number;
}

const CANCEL_WORDS = ['취소', '빼주세요', '빼 주세요', '변경', '바꿔', '수정'];
const QUANTITY_UNIT = '개|봉|박스|팩|세트|병|통|묶음';
const QUANTITY_WITH_UNIT = new RegExp(`(\\d+|하나|한|두|둘|세|셋|네|넷|다섯)(${QUANTITY_UNIT})`);
// 하나·둘·셋·넷·다섯은 단위 없이도 수이고, 한·두·세·네는 단위가 바로 뒤따를 때만 수다.
const HANGUL_QUANTITY = new RegExp(`(하나|둘|셋|넷|다섯)|(한|두|세|네)(?=${QUANTITY_UNIT})`);
const HANGUL_NUMBERS: Record<string, number> = {
  하나: 1, 한: 1, 두: 2, 둘: 2, 세: 3, 셋: 3, 네: 4, 넷: 4, 다섯: 5,
};

interface CatalogRow {
  row: ProductRow;
  name: string;
  option: string;
}

type PieceResult =
  | { kind: 'order'; row: ProductRow; quantity: number }
  | { kind: 'check'; reason: NeedsCheckReason }
  | { kind: 'ignore' };

// 비교용 글자: NFC 로 맞추고 공백을 모두 뺀다.
function compact(value: string): string {
  return value.normalize('NFC').replace(/\s+/g, '');
}

function findRow(piece: string, catalog: CatalogRow[]): ProductRow | 'ambiguous' | null {
  const named = catalog.filter((entry) => entry.name !== '' && piece.includes(entry.name));
  if (named.length > 0) {
    const longestName = named.reduce((best, entry) => (entry.name.length > best.length ? entry.name : best), '');
    const sameName = catalog.filter((entry) => entry.name === longestName);
    if (sameName.length === 1) return sameName[0].row;
    const byOption = sameName.filter((entry) => entry.option !== '' && piece.includes(entry.option));
    return byOption.length === 1 ? byOption[0].row : 'ambiguous';
  }
  const optionOnly = catalog.filter(
    (entry) =>
      entry.option !== '' &&
      piece.includes(entry.option) &&
      catalog.filter((other) => other.option === entry.option).length === 1,
  );
  return optionOnly.length === 1 ? optionOnly[0].row : null;
}

function readQuantity(piece: string, row: ProductRow): number | null {
  const rest = piece.replace(compact(row.name), '').replace(compact(row.option), '');
  const digits = /\d+/.exec(rest);
  if (digits) return Number(digits[0]) || null;
  const hangul = HANGUL_QUANTITY.exec(rest);
  return hangul ? HANGUL_NUMBERS[hangul[0]] : null;
}

function readPiece(rawPiece: string, catalog: CatalogRow[]): PieceResult {
  const piece = compact(rawPiece);
  const found = findRow(piece, catalog);
  if (found === 'ambiguous') return { kind: 'check', reason: 'unknown_product' };
  if (found === null) {
    return QUANTITY_WITH_UNIT.test(piece) ? { kind: 'check', reason: 'unknown_product' } : { kind: 'ignore' };
  }
  const quantity = readQuantity(piece, found);
  return quantity === null ? { kind: 'check', reason: 'no_quantity' } : { kind: 'order', row: found, quantity };
}

/** ADR-0002 6절 스텁. 몸은 TASK-1/TASK-2 가 채운다. */
export function buildOrderSheetFromForm(
  _table: FormTable,
  _selection: FormSelection,
  _products: ProductRow[],
): OrderSheet {
  return { orderers: [], optionTotals: [], grandTotal: 0, needsCheck: [], messageCount: 0, productCount: 0, confirmedMessageCount: 0 };
}

/** ADR-0002 6절 스텁. 맞춘 단위 숫자를 돌려주는 몸은 TASK-1/TASK-2 가 채운다. */
export function unitTokens(_fragment: string): string[] {
  return [];
}

export function buildOrderSheet(chat: ParsedChat, products: ProductRow[]): OrderSheet {
  const catalog = products.map((row) => ({ row, name: compact(row.name), option: compact(row.option) }));
  const orderers = new Map<string, OrdererSheet>();
  const needsCheck: NeedsCheckItem[] = [];
  let confirmedMessageCount = 0;

  for (const message of chat.messages) {
    const text = message.text.normalize('NFC');
    const pieces = text.split(/[,/\n]/).filter((piece) => piece.trim() !== '');
    const flag = (reason: NeedsCheckReason) =>
      needsCheck.push({ sender: message.sender, sentAt: message.sentAt, text, reason });

    if (pieces.some((piece) => CANCEL_WORDS.some((word) => piece.includes(word)))) {
      flag('change_or_cancel');
      continue;
    }

    const results = pieces.map((piece) => readPiece(piece, catalog));
    const firstCheck = results.find((result) => result.kind === 'check');
    const orders = results.filter((result) => result.kind === 'order');
    for (const { row, quantity } of orders) {
      const orderer = orderers.get(message.sender) ?? { name: message.sender, lines: [], total: 0 };
      orderers.set(message.sender, orderer);
      const line = orderer.lines.find((l) => l.product === row.name && l.option === row.option);
      if (line) {
        line.quantity += quantity;
        line.amount += quantity * row.unitPrice;
      } else {
        orderer.lines.push({ product: row.name, option: row.option, quantity, amount: quantity * row.unitPrice });
      }
    }
    if (orders.length > 0) confirmedMessageCount += 1;
    if (firstCheck) flag(firstCheck.reason);
  }

  const sheets = [...orderers.values()];
  const totals = new Map<string, OptionTotal>();
  for (const orderer of sheets) {
    orderer.total = orderer.lines.reduce((sum, line) => sum + line.amount, 0);
    for (const line of orderer.lines) {
      const key = `${line.product}\u0000${line.option}`;
      const total = totals.get(key) ?? { product: line.product, option: line.option, quantity: 0 };
      total.quantity += line.quantity;
      totals.set(key, total);
    }
  }

  return {
    orderers: sheets,
    optionTotals: [...totals.values()],
    grandTotal: sheets.reduce((sum, orderer) => sum + orderer.total, 0),
    needsCheck,
    messageCount: chat.messages.length,
    productCount: products.length,
    confirmedMessageCount,
  };
}
