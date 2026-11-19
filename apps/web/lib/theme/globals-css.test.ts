import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { FOCUS_RING_CSS_VARIABLE, THEME_CSS_VARIABLE, THEME_TOKENS, type ThemeMode, type ThemeToken } from './tokens';

const css = readFileSync(new URL('../../app/globals.css', import.meta.url), 'utf8');
const DARK_MEDIA = '@media (prefers-color-scheme: dark)';
const darkStart = css.indexOf(DARK_MEDIA);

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
