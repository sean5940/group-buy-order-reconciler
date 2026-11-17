// ADR-0002 6절 스텁. 몸은 TASK-1/TASK-2 가 채운다.
import type { ReconcileResult } from '@/lib/reconcile/reconcile';

export const REMINDER_UTM_SOURCE = 'reminder_footer';

/** 예: '51,000원' */
export function formatWon(_amount: number): string {
  return '';
}

/** 예: '공구장부로 정리했어요 <origin>/?utm_source=reminder_footer' */
export function footerLine(_siteOrigin: string): string {
  return '';
}

/** 줄은 '\n' 으로 잇고 안내할 대상이 없으면 ''. */
export function buildReminderText(_result: ReconcileResult, _footer: string | null): string {
  return '';
}

export function hasFooter(_text: string, _footer: string): boolean {
  return false;
}

export function setFooter(text: string, _footer: string, _on: boolean): string {
  return text;
}
