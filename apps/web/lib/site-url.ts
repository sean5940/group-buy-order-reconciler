const DEFAULT_SITE_URL = 'https://gonggu-jangbu.web.app';

// 앞뒤 공백과 끝 슬래시를 걷는다. 비었거나 슬래시뿐이면 기본 주소를 쓴다.
export function normalizeSiteUrl(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim().replace(/\/+$/, '');
  return trimmed === '' ? DEFAULT_SITE_URL : trimmed;
}

// process.env.SDLC_SITE_URL 을 구조 분해 없이 그대로 읽어야 Next 가 빌드 때 값을 채운다.
export const SITE_URL: string = normalizeSiteUrl(process.env.SDLC_SITE_URL);

// 경로 앞 슬래시를 하나만 두고 사이트 주소에 잇는다.
export function siteUrl(path: string): string {
  return `${SITE_URL}/${path.replace(/^\/+/, '')}`;
}
