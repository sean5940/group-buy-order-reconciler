// ADR-0002 6절 시그니처. 저장소 낱말은 consent.ts 에만 두고 여기서는 넘겨받은 동의 값만 본다.
import type { Consent } from './consent';

/** utm_source=reminder_footer 로 들어왔고 동의 기록이 없었으면 true. */
export function footerFirstVisitPending(search: string, consentAtLoad: Consent): boolean {
  return consentAtLoad === null && new URLSearchParams(search).get('utm_source') === 'reminder_footer';
}
