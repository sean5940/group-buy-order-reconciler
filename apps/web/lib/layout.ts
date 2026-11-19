// 화면 배치 상수와 넓은 화면 판정(ADR-0004). 폭 기준 1024px 이상이 넓은 화면이다.

export const WIDE_MIN_WIDTH = 1024;
export const WIDE_MEDIA_QUERY = '(min-width: 1024px)';

export const CONTAINER_MAX_WIDTH = { narrow: 640, wide: 1120 } as const;
export const CONTAINER_PADDING_X = { narrow: 16, wide: 32 } as const;
export const SITE_HEADER_HEIGHT = 52;
export const CONSENT_BAND_MAX_HEIGHT = { narrow: 96, wide: 68 } as const;

/** 동의 띠가 보이는 동안 html 요소에 'open' 을 단다. */
export const CONSENT_BAND_ATTRIBUTE = 'data-consent-band';

/** 지금 창이 넓은 화면인지. 서버(window 없음)에서는 좁은 화면으로 본다. */
export function isWideViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia(WIDE_MEDIA_QUERY).matches;
}
