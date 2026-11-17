// ADR-0002 6절 스텁. 몸은 TASK-1/TASK-2 가 채운다.
import type { Consent } from './consent';

/** utm_source=reminder_footer 로 들어왔고 동의 기록이 없었으면 true. */
export function footerFirstVisitPending(_search: string, _consentAtLoad: Consent): boolean {
  return false;
}
