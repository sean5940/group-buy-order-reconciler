import { describe, expect, it } from 'vitest';

import { CONSENT_STORAGE_KEY, readConsent, writeConsent } from './consent';

// 브라우저 대신 인자로 넘기는 가짜 저장소. 이 파일에서 브라우저 저장소 낱말을 쓰지 않는다(V4).
function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    data,
  };
}

const BLOCKED = {
  getItem: () => {
    throw new Error('저장소 접근이 막혔다');
  },
  setItem: () => {
    throw new Error('저장소 접근이 막혔다');
  },
};

describe('readConsent', () => {
  it('accept·reject 로 저장된 값은 그대로 읽는다', () => {
    expect(readConsent(fakeStorage({ [CONSENT_STORAGE_KEY]: 'accept' }))).toBe('accept');
    expect(readConsent(fakeStorage({ [CONSENT_STORAGE_KEY]: 'reject' }))).toBe('reject');
  });

  it('accept·reject 가 아닌 값이나 빈 값은 null 로 읽는다', () => {
    expect(readConsent(fakeStorage({ [CONSENT_STORAGE_KEY]: 'maybe' }))).toBeNull();
    expect(readConsent(fakeStorage())).toBeNull();
  });

  it('저장소 읽기가 막혀 있으면 던지지 않고 null 로 읽는다', () => {
    expect(readConsent(BLOCKED)).toBeNull();
  });
});

describe('writeConsent', () => {
  it('accept 를 쓰면 저장하고 GA4 를 측정 ID 와 함께 한 번 넣는다', () => {
    const storage = fakeStorage();
    const loaded: string[] = [];

    writeConsent('accept', { storage, loadGa4: (id) => loaded.push(id), measurementId: 'G-TEST' });

    expect(storage.data.get(CONSENT_STORAGE_KEY)).toBe('accept');
    expect(loaded).toEqual(['G-TEST']);
  });

  it('reject 를 쓰면 저장만 하고 GA4 를 넣지 않는다', () => {
    const storage = fakeStorage();
    const loaded: string[] = [];

    writeConsent('reject', { storage, loadGa4: (id) => loaded.push(id), measurementId: 'G-TEST' });

    expect(storage.data.get(CONSENT_STORAGE_KEY)).toBe('reject');
    expect(loaded).toEqual([]);
  });

  it('저장소 쓰기가 막혀 있어도 던지지 않는다', () => {
    expect(() => writeConsent('reject', { storage: BLOCKED })).not.toThrow();
  });
});
