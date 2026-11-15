// ADR-0001 6절 시그니처. 스텁이라 몸은 타입 기본값이다. 실제 주문표 만들기는 TASK-1 이 채운다.
import type { ParsedChat } from '@/lib/chat/parse-kakao';
import type { ProductRow } from '@/lib/products/parse-product-table';

export type NeedsCheckReason = 'unknown_product' | 'no_quantity' | 'change_or_cancel';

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
}

export function buildOrderSheet(chat: ParsedChat, products: ProductRow[]): OrderSheet {
  void chat;
  void products;
  return { orderers: [], optionTotals: [], grandTotal: 0, needsCheck: [], messageCount: 0, productCount: 0 };
}
