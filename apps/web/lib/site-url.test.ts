import { afterEach, describe, expect, it, vi } from 'vitest';

import { normalizeSiteUrl } from './site-url';

const DEFAULT_URL = 'https://gonggu-jangbu.web.app';

async function loadSiteUrl(envValue: string) {
  vi.stubEnv('SDLC_SITE_URL', envValue);
  vi.resetModules();
  return import('./site-url');
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('normalizeSiteUrl', () => {
  it('끝 슬래시와 앞뒤 공백이 붙은 주소는 그것들을 걷은 주소가 된다', () => {
    expect(normalizeSiteUrl('  https://example.test///  ')).toBe('https://example.test');
  });

  it('undefined·빈 문자열·공백뿐·슬래시뿐인 값은 기본 주소가 된다', () => {
    expect(normalizeSiteUrl(undefined)).toBe(DEFAULT_URL);
    expect(normalizeSiteUrl('')).toBe(DEFAULT_URL);
    expect(normalizeSiteUrl('  ')).toBe(DEFAULT_URL);
    expect(normalizeSiteUrl('/')).toBe(DEFAULT_URL);
  });
});

describe('siteUrl', () => {
  it('끝 슬래시가 붙은 사이트 주소에 앞 슬래시가 붙은 경로를 이으면 슬래시가 하나만 남는다', async () => {
    const { siteUrl } = await loadSiteUrl('https://example.test/');
    expect(siteUrl('/pricing/')).toBe('https://example.test/pricing/');
  });

  it('앞 슬래시가 없거나 여러 개인 경로도 슬래시 하나로 이어진다', async () => {
    const { siteUrl } = await loadSiteUrl('https://example.test');
    expect(siteUrl('pricing/')).toBe('https://example.test/pricing/');
    expect(siteUrl('//pricing/')).toBe('https://example.test/pricing/');
  });
});
