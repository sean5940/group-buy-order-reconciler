// ADR-0002 6절 스텁. 몸은 TASK-1/TASK-2 가 채운다. 모듈 범위 메모리만 쓴다.

/** 입력·주문표·거래내역·잇기·안내 문구·꼬리말·한도 진입 표지. 칸은 TASK-1/TASK-2 가 더한다. */
export type LedgerState = Record<string, never>;

const INITIAL_STATE: LedgerState = {};

export function useLedgerStore(): [LedgerState, (update: (prev: LedgerState) => LedgerState) => void] {
  return [INITIAL_STATE, () => {}];
}

export function resetLedgerStore(): void {}
