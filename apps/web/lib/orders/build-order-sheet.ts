// ADR-0001 6절 시그니처. 대화 메시지(또는 폼 응답 칸)를 조각으로 나눠 상품표와 맞춰 보고
// 사람별 주문표와 확인 필요 목록을 만든다. 단위 숫자가 상품표 옵션과 다르면 ADR-0002 2.2절대로 확인 필요로 보낸다.
import type { ParsedChat } from '@/lib/chat/parse-kakao';
import { quantityColumnProduct, type FormTable } from '@/lib/form/parse-form';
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
// 단위 붙은 숫자. 단위 바로 뒤에 글자가 이어지면(`2kg짜리`) 단위로 보지 않는다.
const UNIT_NUMBER = /\d+(?:\.\d+)?\s*(?:kg|㎏|g|mg|ml|㎖|l|ℓ|리터|키로|킬로|개입|입|구)(?!\p{L})/giu;
const UNIT_ALIASES: Record<string, string> = { '㎏': 'kg', 키로: 'kg', 킬로: 'kg', ℓ: 'l', 리터: 'l', '㎖': 'ml' };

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

// 단위를 견주는 글: 공백을 빼고 소문자로 바꾸며 단위 표기를 kg·l·ml 로 맞춘다.
function normalizeUnits(value: string): string {
  return compact(value)
    .toLowerCase()
    .replace(/㎏|키로|킬로|ℓ|리터|㎖/g, (alias) => UNIT_ALIASES[alias]);
}

/** 조각 안의 단위 붙은 숫자를 맞춘 글로 돌려준다. 예: '3 키로' → '3kg'. */
export function unitTokens(fragment: string): string[] {
  return [...fragment.matchAll(UNIT_NUMBER)].map((match) => normalizeUnits(match[0]));
}

// 맞춘 글 안에 단위 숫자가 따로 떨어진 값으로 들었는가. `15kg` 안의 `5kg`, `2.5kg` 안의 `5kg` 는 같은 값이 아니다.
function containsToken(text: string, token: string): boolean {
  for (let at = text.indexOf(token); at >= 0; at = text.indexOf(token, at + 1)) {
    const before = text[at - 1] ?? '';
    const after = text[at + token.length] ?? '';
    if (!/[0-9.]/.test(before) && !/[a-z]/.test(after)) return true;
  }
  return false;
}

/** 조각의 단위 숫자에서 상품명에 든 것을 뺀다. 상품명 안 단위 숫자(`사과 5kg`)는 옵션이 아니라 상품명의 일부다. */
export function optionUnitTokens(fragment: string, productName: string): string[] {
  const name = normalizeUnits(productName);
  return unitTokens(fragment).filter((token) => !containsToken(name, token));
}

// 조각에서 찾은 상품에 대해 단위 숫자가 상품표와 다른가. 상품명에 든 단위 숫자(`사과 5kg`)는 상품명의 일부라 뺀다.
function hasOptionMismatch(rawPiece: string, row: ProductRow, catalog: CatalogRow[]): boolean {
  const name = compact(row.name);
  const options = catalog.filter((entry) => entry.name === name).map((entry) => normalizeUnits(entry.option));
  return optionUnitTokens(rawPiece, row.name).some((token) => !options.some((option) => containsToken(option, token)));
}

function findRow(piece: string, catalog: CatalogRow[]): ProductRow | 'ambiguous' | null {
  const named = catalog.filter((entry) => entry.name !== '' && piece.includes(entry.name));
  if (named.length > 0) {
    const longestName = named.reduce((best, entry) => (entry.name.length > best.length ? entry.name : best), '');
    const sameName = catalog.filter((entry) => entry.name === longestName);
    if (sameName.length === 1) return sameName[0].row;
    const byOption = sameName.filter((entry) => entry.option !== '' && containsToken(piece, entry.option));
    return byOption.length === 1 ? byOption[0].row : 'ambiguous';
  }
  // 옵션 찾기도 숫자 경계를 본다. `배 12kg` 의 `12kg` 안에서 옵션 `2kg` 를 찾지 않는다.
  const optionOnly = catalog.filter(
    (entry) =>
      entry.option !== '' &&
      containsToken(piece, entry.option) &&
      catalog.filter((other) => other.option === entry.option).length === 1,
  );
  return optionOnly.length === 1 ? optionOnly[0].row : null;
}

// 단위 숫자를 지운 비교 글. 공백을 빼기 전에 지운다. 공백을 빼면 `2키로세개` 처럼 단위 뒤에 글자가 붙어 단위로 보지 않는다.
function withoutUnits(value: string): string {
  return compact(value.replace(UNIT_NUMBER, ' '));
}

// 상품명·옵션도 조각과 같이 단위 숫자를 지운 글로 뺀다. 그래야 `사과 10kg 25과` 의 `25` 를 수량으로 읽지 않는다.
function readQuantity(rawPiece: string, row: ProductRow): number | null {
  const rest = withoutUnits(rawPiece).replace(withoutUnits(row.name), '').replace(withoutUnits(row.option), '');
  const digits = /\d+/.exec(rest);
  if (digits) return Number(digits[0]) || null;
  const hangul = HANGUL_QUANTITY.exec(rest);
  return hangul ? HANGUL_NUMBERS[hangul[0]] : null;
}

// 판정은 공백을 빼기 전 원문 조각으로 한다. 공백을 빼면 `5kg 부사` 처럼 모든 단위 뒤에 글자가 붙는다.
function readPiece(rawPiece: string, catalog: CatalogRow[]): PieceResult {
  const piece = compact(rawPiece);
  const found = findRow(piece, catalog);
  if (found === 'ambiguous') return { kind: 'check', reason: 'unknown_product' };
  if (found === null) {
    return QUANTITY_WITH_UNIT.test(piece) ? { kind: 'check', reason: 'unknown_product' } : { kind: 'ignore' };
  }
  if (hasOptionMismatch(rawPiece, found, catalog)) return { kind: 'check', reason: 'option_mismatch' };
  const quantity = readQuantity(rawPiece, found);
  return quantity === null ? { kind: 'check', reason: 'no_quantity' } : { kind: 'order', row: found, quantity };
}

// 주문표를 쌓는 곳. 대화 메시지와 폼 응답 칸이 같은 판정으로 주문 행과 확인 필요를 더한다.
function createSheetBuilder(products: ProductRow[]) {
  const catalog = products.map((row) => ({ row, name: compact(row.name), option: compact(row.option) }));
  const orderers = new Map<string, OrdererSheet>();
  const needsCheck: NeedsCheckItem[] = [];
  let confirmedMessageCount = 0;

  const flag = (sender: string, sentAt: string, text: string, reason: NeedsCheckReason, column?: string) =>
    needsCheck.push(column === undefined ? { sender, sentAt, text, reason } : { sender, sentAt, text, reason, column });

  const addOrder = (sender: string, row: ProductRow, quantity: number) => {
    const orderer = orderers.get(sender) ?? { name: sender, lines: [], total: 0 };
    orderers.set(sender, orderer);
    const line = orderer.lines.find((l) => l.product === row.name && l.option === row.option);
    if (line) {
      line.quantity += quantity;
      line.amount += quantity * row.unitPrice;
    } else {
      orderer.lines.push({ product: row.name, option: row.option, quantity, amount: quantity * row.unitPrice });
    }
  };

  return {
    // 글로 적은 주문(대화 메시지, 폼의 자유 주문 칸). 상품표와 맞춰 보고 주문 행이나 확인 필요로 보낸다.
    addMessage(sender: string, rawText: string, sentAt: string, column?: string) {
      const text = rawText.normalize('NFC');
      const pieces = text.split(/[,/\n]/).filter((piece) => piece.trim() !== '');

      if (pieces.some((piece) => CANCEL_WORDS.some((word) => piece.includes(word)))) {
        flag(sender, sentAt, text, 'change_or_cancel', column);
        return;
      }

      const results = pieces.map((piece) => readPiece(piece, catalog));
      const firstCheck = results.find((result) => result.kind === 'check');
      const orders = results.filter((result) => result.kind === 'order');
      for (const { row, quantity } of orders) addOrder(sender, row, quantity);
      if (orders.length > 0) confirmedMessageCount += 1;
      if (firstCheck) flag(sender, sentAt, text, firstCheck.reason, column);
    },

    // 폼의 수량 열 칸. 빈 칸·0 은 주문 없음, 1 이상 정수는 수량, 그 밖의 글은 수량을 알 수 없어 확인 필요.
    addQuantityCell(sender: string, row: ProductRow, cell: string, column: string) {
      const value = cell.trim();
      if (value === '') return;
      if (!/^\d+$/.test(value)) {
        flag(sender, '', cell.normalize('NFC'), 'no_quantity', column);
        return;
      }
      const quantity = Number(value);
      if (quantity === 0) return;
      addOrder(sender, row, quantity);
      confirmedMessageCount += 1;
    },

    finish(messageCount: number): OrderSheet {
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
        messageCount,
        productCount: products.length,
        confirmedMessageCount,
      };
    },
  };
}

export function buildOrderSheet(chat: ParsedChat, products: ProductRow[]): OrderSheet {
  const builder = createSheetBuilder(products);
  for (const message of chat.messages) builder.addMessage(message.sender, message.text, message.sentAt);
  return builder.finish(chat.messages.length);
}

/** 폼 응답 표에서 고른 이름 열과 주문 열의 칸만 읽는다. 고르지 않은 열의 값은 주문표에 들어가지 않는다. */
export function buildOrderSheetFromForm(
  table: FormTable,
  selection: FormSelection,
  products: ProductRow[],
): OrderSheet {
  const builder = createSheetBuilder(products);
  const orderColumns = [...new Set(selection.orderColumns)].sort((a, b) => a - b);

  for (const row of table.rows) {
    const name = (row[selection.nameColumn] ?? '').trim().normalize('NFC');
    if (name === '') continue;
    for (const index of orderColumns) {
      const title = table.columns[index] ?? '';
      const cell = row[index] ?? '';
      const quantityProduct = quantityColumnProduct(title, products);
      if (quantityProduct) {
        builder.addQuantityCell(name, quantityProduct, cell, title);
      } else if (cell.trim() !== '') {
        builder.addMessage(name, cell, '', title);
      }
    }
  }
  return builder.finish(table.rows.length);
}
