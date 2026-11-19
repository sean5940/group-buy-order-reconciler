import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { CONSENT_BAND_ATTRIBUTE, CONSENT_BAND_MAX_HEIGHT, WIDE_MEDIA_QUERY } from '@/lib/layout';

import { FOCUS_RING_CSS_VARIABLE, THEME_CSS_VARIABLE, THEME_TOKENS, type ThemeMode, type ThemeToken } from './tokens';

const css = readFileSync(new URL('../../app/globals.css', import.meta.url), 'utf8');
const DARK_MEDIA = '@media (prefers-color-scheme: dark)';
const darkStart = css.indexOf(DARK_MEDIA);
const BAND_OPEN_BODY = `html[${CONSENT_BAND_ATTRIBUTE}="open"] body`;

// 처음 만나는 `:root { … }` 블록 안의 `--이름: 값;` 을 읽는다. 값은 대소문자를 가리지 않게 소문자로 바꾼다.
function readRootVariables(source: string): Map<string, string> {
  const start = source.indexOf(':root {');
  const block = source.slice(start, source.indexOf('}', start));
  return new Map([...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim().toLowerCase()]));
}

// 토큰 21개의 변수 이름과 --ring 에 그 테마의 기대 값을 짝지운다. --ring 은 주 색과 같다.
function expectedVariables(mode: ThemeMode): Record<string, string> {
  const tokens = THEME_TOKENS[mode];
  const entries = (Object.keys(THEME_CSS_VARIABLE) as ThemeToken[]).map((token) => [
    THEME_CSS_VARIABLE[token],
    tokens[token].toLowerCase(),
  ]);
  return { ...Object.fromEntries(entries), [FOCUS_RING_CSS_VARIABLE]: tokens.primary.toLowerCase() };
}

function pick(variables: Map<string, string>, names: string[]): Record<string, string | undefined> {
  return Object.fromEntries(names.map((name) => [name, variables.get(name)]));
}

// 띠가 열린 body 규칙을 처음 만나는 블록에서 padding-bottom 을 px 숫자로 읽는다. 규칙이 없으면 undefined 다.
function readBandPadding(source: string): number | undefined {
  const start = source.indexOf(BAND_OPEN_BODY);
  const block = start < 0 ? '' : source.slice(start, source.indexOf('}', start));
  const px = /padding-bottom:\s*(\d+)px/.exec(block)?.[1];
  return px === undefined ? undefined : Number(px);
}

describe('globals.css 테마 변수', () => {
  it('다크 설정 앞 :root 블록의 색 변수 22개가 DESIGN.md 라이트 색과 같다', () => {
    const expected = expectedVariables('light');
    expect(Object.keys(expected)).toHaveLength(22);
    expect(pick(readRootVariables(css.slice(0, darkStart)), Object.keys(expected))).toEqual(expected);
  });

  it('시스템 다크 설정 블록의 색 변수 22개가 DESIGN.md 다크 색과 같다', () => {
    const expected = expectedVariables('dark');
    expect(Object.keys(expected)).toHaveLength(22);
    expect(pick(readRootVariables(css.slice(darkStart)), Object.keys(expected))).toEqual(expected);
  });
});

describe('globals.css 동의 띠 여백', () => {
  it('동의 띠가 열린 동안 body 아래 여백이 좁은 폭과 넓은 폭에서 각각 띠 높이 상한과 같다', () => {
    const wideStart = css.indexOf(`@media ${WIDE_MEDIA_QUERY}`);
    const padding = { narrow: readBandPadding(css.slice(0, wideStart)), wide: readBandPadding(css.slice(wideStart)) };
    expect(padding).toEqual(CONSENT_BAND_MAX_HEIGHT);
  });
});
