import { afterEach, describe, expect, it, vi } from 'vitest';

// SITE_URL 은 모듈을 불러올 때 환경값에서 정해지므로 값을 바꿀 때마다 모듈을 다시 불러온다.
async function loadSiteOrigin(): Promise<() => string> {
  vi.resetModules();
  return (await import('./site')).siteOrigin;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('siteOrigin', () => {
  it('SDLC_SITE_URL 이 있으면 끝의 슬래시를 떼고 그 주소를 낸다', async () => {
    vi.stubEnv('SDLC_SITE_URL', 'https://gonggu-jangbu.web.app/');

    expect((await loadSiteOrigin())()).toBe('https://gonggu-jangbu.web.app');
  });

  it('SDLC_SITE_URL 이 비어 있으면 지금 열린 페이지의 주소를 낸다', async () => {
    vi.stubEnv('SDLC_SITE_URL', '');
    vi.stubGlobal('window', { location: { origin: 'http://127.0.0.1:4173' } });

    expect((await loadSiteOrigin())()).toBe('http://127.0.0.1:4173');
  });
});
