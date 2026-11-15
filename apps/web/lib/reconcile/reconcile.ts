// ADR-0001 6절 시그니처. 스텁이라 몸은 타입 기본값이다. 실제 입금 대조는 TASK-1 이 채운다.
import type { Deposit } from '@/lib/bank/parse-bank';
import type { OrderSheet } from '@/lib/orders/build-order-sheet';

export type ReconcileStatus = 'paid' | 'unpaid' | 'mismatch';

export interface OrdererResult {
  name: string;
  orderTotal: number;
  paidTotal: number;
  status: ReconcileStatus;
  manualDepositIds: string[];
}

export interface ReconcileResult {
  orderers: OrdererResult[];
  unmatched: Deposit[];
}

/** 키는 Deposit.id, 값은 주문자 이름이다. */
export type ManualLinks = Readonly<Record<string, string>>;

export function normalizeName(name: string): string {
  void name;
  return '';
}

export function reconcile(sheet: OrderSheet, deposits: Deposit[], links: ManualLinks): ReconcileResult {
  void sheet;
  void deposits;
  void links;
  return { orderers: [], unmatched: [] };
}
