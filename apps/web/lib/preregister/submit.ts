// ADR-0001 6절 시그니처. 구독 출시 알림 이메일을 Firestore REST 로 한 번 보낸다.

export type PreregisterResult = 'ok' | 'invalid_email' | 'offline' | 'failed';

export const PREREGISTER_TIMEOUT_MS = 10000;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_MAX_LENGTH = 254;

const DOCUMENTS_PATH = '/databases/(default)/documents/preregistrations';
const EMULATOR_PROJECT = 'demo-gonggu-jangbu';
const PRODUCTION_URL = `https://firestore.googleapis.com/v1/projects/gonggu-jangbu-sean5940${DOCUMENTS_PATH}`;

/** /^[^\s@]+@[^\s@]+\.[^\s@]+$/ 에 맞고 254자 이하인지 본다. firestore.rules 의 이메일 조건과 같아야 한다. */
export function isValidEmail(value: string): boolean {
  return value.length <= EMAIL_MAX_LENGTH && EMAIL_PATTERN.test(value);
}

/** 운영 주소 또는 PREREGISTER_EMULATOR_HOST 주소 */
export function preregisterUrl(): string {
  // 구조 분해 없이 이 모양 그대로 읽어야 Next 가 빌드 때 값을 채워 넣는다.
  const emulatorHost = process.env.PREREGISTER_EMULATOR_HOST;
  if (emulatorHost) {
    return `http://${emulatorHost}/v1/projects/${EMULATOR_PROJECT}${DOCUMENTS_PATH}`;
  }
  return PRODUCTION_URL;
}

function browserIsOnline(): boolean {
  return typeof navigator === 'undefined' || navigator.onLine !== false;
}

export async function submitPreregistration(
  email: string,
  deps?: { fetchImpl?: typeof fetch; isOnline?: () => boolean; timeoutMs?: number },
): Promise<PreregisterResult> {
  const value = email.trim();
  if (!isValidEmail(value)) return 'invalid_email';

  const isOnline = deps?.isOnline ?? browserIsOnline;
  if (!isOnline()) return 'offline';

  const fetchImpl = deps?.fetchImpl ?? fetch;
  const timeoutMs = deps?.timeoutMs ?? PREREGISTER_TIMEOUT_MS;
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  // 응답이 없는 fetchImpl 도 끝나도록 abort 에만 기대지 않고 경쟁시킨다.
  const timedOut = new Promise<PreregisterResult>((resolve) => {
    timer = setTimeout(() => {
      controller.abort();
      resolve('failed');
    }, timeoutMs);
  });

  const sent = (async (): Promise<PreregisterResult> => {
    try {
      const response = await fetchImpl(preregisterUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: { email: { stringValue: value }, source: { stringValue: 'pricing' } },
        }),
        signal: controller.signal,
      });
      return response.ok ? 'ok' : 'failed';
    } catch {
      return 'failed';
    }
  })();

  try {
    return await Promise.race([sent, timedOut]);
  } finally {
    clearTimeout(timer);
  }
}
