// ADR-0001 6절 시그니처. 스텁이라 몸은 타입 기본값이다. 실제 동의 저장은 TASK-2 가 채운다.

export type Consent = 'accept' | 'reject' | null;

export const CONSENT_STORAGE_KEY = 'gonggu-jangbu.consent';

export function readConsent(): Consent {
  return null;
}

/** accept 이면 loadGa4 를 부른다. 스텁은 아무것도 하지 않는다. */
export function writeConsent(value: 'accept' | 'reject'): void {
  void value;
}
