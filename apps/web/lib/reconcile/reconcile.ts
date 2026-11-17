// ADR-0001 6절 시그니처. 주문표와 입금을 이름·금액으로 맞춰 주문자별 상태와 주인 없는 입금을 낸다.
import type { Deposit } from '@/lib/bank/parse-bank';
import type { OrderSheet } from '@/lib/orders/build-order-sheet';

export type ReconcileStatus = 'paid' | 'unpaid' | 'mismatch' | 'amount_check';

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

/** NFC 로 맞추고 NBSP 를 포함한 모든 공백을 지운다. */
export function normalizeName(name: string): string {
  return name.normalize('NFC').replace(/\s+/g, '');
}

function statusOf(orderTotal: number, paidTotal: number): ReconcileStatus {
  if (paidTotal === orderTotal) return 'paid';
  return paidTotal === 0 ? 'unpaid' : 'mismatch';
}

/** 아직 받지 못한 금액. */
export function remainingAmount(orderer: OrdererResult): number {
  return orderer.orderTotal - orderer.paidTotal;
}

/** ADR-0002 6절 스텁. 몸은 TASK-1/TASK-2 가 채운다. */
export function reminderTargets(_result: ReconcileResult): OrdererResult[] {
  return [];
}

export function reconcile(sheet: OrderSheet, deposits: Deposit[], links: ManualLinks): ReconcileResult {
  const paid = new Map<string, number>();
  const manualIds = new Map<string, string[]>();
  // 정규화한 이름이 같은 주문자가 여럿이면 먼저 나온 주문자가 입금을 받는다.
  const ownerOf = new Map<string, string>();
  for (const orderer of sheet.orderers) {
    paid.set(orderer.name, 0);
    manualIds.set(orderer.name, []);
    const key = normalizeName(orderer.name);
    if (!ownerOf.has(key)) ownerOf.set(key, orderer.name);
  }

  const unmatched: Deposit[] = [];
  for (const deposit of deposits) {
    if (!(deposit.amount > 0)) continue;
    const linked = links[deposit.id];
    const owner = linked !== undefined && paid.has(linked) ? linked : ownerOf.get(normalizeName(deposit.name));
    if (owner === undefined) {
      unmatched.push(deposit);
      continue;
    }
    paid.set(owner, (paid.get(owner) ?? 0) + deposit.amount);
    if (owner === linked) manualIds.get(owner)?.push(deposit.id);
  }

  return {
    orderers: sheet.orderers.map((orderer) => {
      const paidTotal = paid.get(orderer.name) ?? 0;
      return {
        name: orderer.name,
        orderTotal: orderer.total,
        paidTotal,
        status: statusOf(orderer.total, paidTotal),
        manualDepositIds: manualIds.get(orderer.name) ?? [],
      };
    }),
    unmatched,
  };
}
