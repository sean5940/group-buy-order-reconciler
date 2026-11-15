// ADR-0001 6절 시그니처. 스텁이라 몸은 타입 기본값이다. 실제 사전 등록 전송은 TASK-2 가 채운다.

export type PreregisterResult = 'ok' | 'invalid_email' | 'offline' | 'failed';

export const PREREGISTER_TIMEOUT_MS = 10000;

/** /^[^\s@]+@[^\s@]+\.[^\s@]+$/ 에 맞고 254자 이하인지 본다. */
export function isValidEmail(value: string): boolean {
  void value;
  return false;
}

/** 운영 주소 또는 PREREGISTER_EMULATOR_HOST 주소 */
export function preregisterUrl(): string {
  return '';
}

export function submitPreregistration(
  email: string,
  deps?: { fetchImpl?: typeof fetch; isOnline?: () => boolean; timeoutMs?: number },
): Promise<PreregisterResult> {
  void email;
  void deps;
  return Promise.resolve('failed');
}
