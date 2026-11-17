// ADR-0002 6절. 공개 주소. 운영 빌드는 SDLC_SITE_URL 로 넣고 비면 지금 열린 주소를 쓴다.

export const SITE_URL: string = process.env.SDLC_SITE_URL ?? '';

/** SITE_URL 끝의 '/' 를 떼고, 비었으면 window.location.origin 을 쓴다. */
export function siteOrigin(): string {
  const trimmed = SITE_URL.replace(/\/+$/, '');
  return trimmed === '' ? window.location.origin : trimmed;
}
