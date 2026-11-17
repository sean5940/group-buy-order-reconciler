import { afterEach, describe, expect, it, vi } from 'vitest';

import { isValidEmail, preregisterUrl, submitPreregistration } from './submit';

const PRODUCTION_URL =
  'https://firestore.googleapis.com/v1/projects/gonggu-jangbu-sean5940/databases/(default)/documents/preregistrations';

function fakeFetch(result: { ok: boolean }) {
  return vi.fn(async () => result as Response);
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('isValidEmail', () => {
  it('254자 주소는 형식이 맞으면 통과한다', () => {
    const email = `${'a'.repeat(254 - '@b.co'.length)}@b.co`;
    expect(email).toHaveLength(254);
    expect(isValidEmail(email)).toBe(true);
  });

  it('255자 주소는 형식이 맞아도 거절한다', () => {
    const email = `${'a'.repeat(255 - '@b.co'.length)}@b.co`;
    expect(email).toHaveLength(255);
    expect(isValidEmail(email)).toBe(false);
  });

  it('골뱅이 뒤가 비었거나 점이 없거나 공백이 든 값은 거절한다', () => {
    expect(isValidEmail('tc008@')).toBe(false);
    expect(isValidEmail('a@b')).toBe(false);
    expect(isValidEmail('a b@c.d')).toBe(false);
  });
});

describe('preregisterUrl', () => {
  it('PREREGISTER_EMULATOR_HOST 가 비면 운영 주소를 돌려준다', () => {
    vi.stubEnv('PREREGISTER_EMULATOR_HOST', '');
    expect(preregisterUrl()).toBe(PRODUCTION_URL);
  });

  it('PREREGISTER_EMULATOR_HOST 가 있으면 그 호스트의 에뮬레이터 주소를 돌려준다', () => {
    vi.stubEnv('PREREGISTER_EMULATOR_HOST', '127.0.0.1:8080');
    expect(preregisterUrl()).toBe(
      'http://127.0.0.1:8080/v1/projects/demo-gonggu-jangbu/databases/(default)/documents/preregistrations',
    );
  });
});

describe('submitPreregistration', () => {
  it('형식이 틀린 값은 연결이 끊겨 있어도 invalid_email 이고 요청을 보내지 않는다', async () => {
    const fetchImpl = fakeFetch({ ok: true });

    const result = await submitPreregistration('tc008@', {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      isOnline: () => false,
    });

    expect(result).toBe('invalid_email');
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('연결이 없으면 offline 이고 요청을 보내지 않는다', async () => {
    const fetchImpl = fakeFetch({ ok: true });

    const result = await submitPreregistration('user@example.com', {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      isOnline: () => false,
    });

    expect(result).toBe('offline');
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('성공 응답이면 ok 이고 본문에는 email 과 source 만 담긴다', async () => {
    vi.stubEnv('PREREGISTER_EMULATOR_HOST', '');
    const fetchImpl = fakeFetch({ ok: true });

    const result = await submitPreregistration('user@example.com', {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      isOnline: () => true,
    });

    expect(result).toBe('ok');
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(PRODUCTION_URL);
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({
      fields: { email: { stringValue: 'user@example.com' }, source: { stringValue: 'pricing' } },
    });
  });

  it('앞뒤 공백이 붙은 주소는 공백을 걷어 보낸다', async () => {
    const fetchImpl = fakeFetch({ ok: true });

    await submitPreregistration('  user@example.com \n', {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      isOnline: () => true,
    });

    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(init.body as string).fields.email.stringValue).toBe('user@example.com');
  });

  it('수신처가 거절 응답을 주면 failed 다', async () => {
    const result = await submitPreregistration('user@example.com', {
      fetchImpl: fakeFetch({ ok: false }) as unknown as typeof fetch,
      isOnline: () => true,
    });

    expect(result).toBe('failed');
  });

  it('전송 중 예외가 나면 failed 다', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    });

    const result = await submitPreregistration('user@example.com', {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      isOnline: () => true,
    });

    expect(result).toBe('failed');
  });

  it('시한 안에 응답이 없으면 failed 다', async () => {
    const fetchImpl = vi.fn(() => new Promise<Response>(() => {}));

    const result = await submitPreregistration('user@example.com', {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      isOnline: () => true,
      timeoutMs: 20,
    });

    expect(result).toBe('failed');
  });
});
