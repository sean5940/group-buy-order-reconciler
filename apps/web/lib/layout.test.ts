import { afterEach, describe, expect, it, vi } from 'vitest';

import { CONSENT_BAND_MAX_HEIGHT, CONTAINER_MAX_WIDTH, isWideViewport, WIDE_MEDIA_QUERY, WIDE_MIN_WIDTH } from './layout';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('배치 기준값', () => {
  it('폭 1024px 이상을 넓은 화면으로 보고 미디어 쿼리도 그 폭에서 나온다', () => {
    expect(WIDE_MIN_WIDTH).toBe(1024);
    expect(WIDE_MEDIA_QUERY).toBe('(min-width: 1024px)');
    expect(WIDE_MEDIA_QUERY).toBe(`(min-width: ${WIDE_MIN_WIDTH}px)`);
  });

  it('본문 최대 폭은 좁은 화면 640px, 넓은 화면 1120px 이다', () => {
    expect(CONTAINER_MAX_WIDTH).toEqual({ narrow: 640, wide: 1120 });
  });

  it('동의 띠 최대 높이는 좁은 화면 96px, 넓은 화면 68px 이다', () => {
    expect(CONSENT_BAND_MAX_HEIGHT).toEqual({ narrow: 96, wide: 68 });
  });
});

describe('isWideViewport', () => {
  it('window 가 없는 서버에서는 좁은 화면으로 본다', () => {
    vi.stubGlobal('window', undefined);

    expect(isWideViewport()).toBe(false);
  });

  it('창이 넓은 화면 조건에 맞으면 true 를 낸다', () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: true }) });

    expect(isWideViewport()).toBe(true);
  });

  it('창이 넓은 화면 조건에 맞지 않으면 false 를 낸다', () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });

    expect(isWideViewport()).toBe(false);
  });

  it('넓은 화면 미디어 쿼리로 창 폭을 묻는다', () => {
    const matchMedia = vi.fn(() => ({ matches: true }));
    vi.stubGlobal('window', { matchMedia });

    isWideViewport();

    expect(matchMedia).toHaveBeenCalledWith(WIDE_MEDIA_QUERY);
  });
});
