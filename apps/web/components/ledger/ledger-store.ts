// 화면 상태를 컴포넌트 밖 메모리에 둔다. 가격 안내에 다녀와도 결과가 그대로이고, 새로고침하거나 탭을 닫으면 사라진다.
import { useSyncExternalStore } from 'react';

import { initialLedgerState, type LedgerState } from './ledger-state';

let current: LedgerState = initialLedgerState;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function serverSnapshot(): LedgerState {
  return initialLedgerState;
}

export function getLedgerState(): LedgerState {
  return current;
}

export function updateLedgerState(change: (state: LedgerState) => LedgerState): void {
  current = change(current);
  listeners.forEach((listener) => listener());
}

export function useLedgerState(): LedgerState {
  return useSyncExternalStore(subscribe, getLedgerState, serverSnapshot);
}
