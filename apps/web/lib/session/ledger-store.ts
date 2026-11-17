// ADR-0002 6절. 정리 도구 화면 상태를 컴포넌트 밖 모듈 메모리에 둔다.
// 가격 안내에 다녀와도 같은 탭이면 결과가 그대로이고, 새로고침하거나 탭을 닫으면 사라진다.
import { useSyncExternalStore } from 'react';

import { initialLedgerState, type LedgerState } from '@/components/ledger/ledger-state';

export type { LedgerState };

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

export function useLedgerStore(): [LedgerState, (update: (prev: LedgerState) => LedgerState) => void] {
  return [useLedgerState(), updateLedgerState];
}

export function resetLedgerStore(): void {
  updateLedgerState(() => initialLedgerState);
}
