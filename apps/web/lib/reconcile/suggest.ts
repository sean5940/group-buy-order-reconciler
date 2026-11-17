// ADR-0002 6절 스텁. 몸은 TASK-1/TASK-2 가 채운다.
import type { ReconcileResult } from '@/lib/reconcile/reconcile';

export const MAX_SUGGESTIONS = 3;

export interface NameSuggestion {
  name: string;
  remaining: number;
  sameAmount: boolean;
}

export function similarityKey(name: string): string {
  return name;
}

export function isSimilarName(_a: string, _b: string): boolean {
  return false;
}

/** 키는 Deposit.id 다. */
export function suggestOrderers(_result: ReconcileResult): Readonly<Record<string, readonly NameSuggestion[]>> {
  return {};
}
