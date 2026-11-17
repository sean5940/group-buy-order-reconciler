// ADR-0002 6절 스텁. 몸은 TASK-1/TASK-2 가 채운다.

export const SITE_URL: string = process.env.SDLC_SITE_URL ?? '';

/** SITE_URL 끝의 '/' 를 떼고, 비었으면 window.location.origin 을 쓴다. */
export function siteOrigin(): string {
  return '';
}
