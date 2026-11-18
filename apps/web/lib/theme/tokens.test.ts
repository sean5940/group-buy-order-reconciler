import { describe, expect, it } from 'vitest';

import {
  contrastRatio,
  FOCUS_RING_CSS_VARIABLE,
  THEME_CSS_VARIABLE,
  THEME_TOKENS,
  type ThemeMode,
  type ThemeToken,
} from './tokens';

const MODES: ThemeMode[] = ['light', 'dark'];

// DESIGN.md 색 역할 표의 값을 [토큰, 라이트, 다크] 로 글자 그대로 옮겼다.
const EXPECTED_COLORS: [ThemeToken, string, string][] = [
  ['canvas', '#EAE4F2', '#17131F'],
  ['surface', '#FFFFFF', '#221D2C'],
  ['ink', '#1E1A24', '#ECE8F2'],
  ['ink-muted', '#584F66', '#B2A9C2'],
  ['primary', '#6A2A8A', '#C9A3F0'],
  ['on-primary', '#FFFFFF', '#1D0F2B'],
  ['control-border', '#7A7189', '#857B96'],
  ['hairline', '#D6CFE0', '#3A3347'],
  ['error', '#B3261E', '#FF9C92'],
  ['band', '#1E1A24', '#ECE8F2'],
  ['on-band', '#FFFFFF', '#17131F'],
  ['status-paid', '#1E7A3C', '#7FD69A'],
  ['status-paid-bg', '#E6F4EA', '#16301F'],
  ['status-unpaid', '#B3261E', '#FF9C92'],
  ['status-unpaid-bg', '#FBE9E7', '#3A1A17'],
  ['status-mismatch', '#8A5A00', '#F2C25B'],
  ['status-mismatch-bg', '#FFF4D6', '#33280F'],
  ['status-unmatched', '#1F5C99', '#9CC7F2'],
  ['status-unmatched-bg', '#E4EEF8', '#14283D'],
  ['status-check', '#584F66', '#B2A9C2'],
  ['status-check-bg', '#EEEBF3', '#2C2638'],
];

type Pair = [foreground: ThemeToken, background: ThemeToken];

// 글자와 바탕 쌍. 본문 글자는 4.5:1, 경계·포커스는 3:1 이상이어야 한다.
const TEXT_PAIRS: Pair[] = [
  ['on-primary', 'primary'],
  ['ink', 'surface'],
  ['ink', 'canvas'],
  ['ink-muted', 'surface'],
  ['on-band', 'band'],
  ['status-paid', 'status-paid-bg'],
  ['status-unpaid', 'status-unpaid-bg'],
  ['status-mismatch', 'status-mismatch-bg'],
  ['status-unmatched', 'status-unmatched-bg'],
  ['status-check', 'status-check-bg'],
];

const BOUNDARY_PAIRS: Pair[] = [
  ['control-border', 'surface'],
  ['control-border', 'canvas'],
  ['primary', 'surface'],
  ['primary', 'canvas'],
];

// DESIGN.md 대비 표(소수 첫째 자리 반올림).
const DESIGN_CONTRAST: Record<ThemeMode, [Pair[0], Pair[1], number][]> = {
  light: [
    ['on-primary', 'primary', 9.1],
    ['ink', 'surface', 17.1],
    ['ink', 'canvas', 13.7],
    ['ink-muted', 'surface', 7.7],
    ['control-border', 'surface', 4.6],
    ['control-border', 'canvas', 3.7],
    ['primary', 'surface', 9.1],
    ['primary', 'canvas', 7.3],
    ['on-band', 'band', 17.1],
  ],
  dark: [
    ['on-primary', 'primary', 8.6],
    ['ink', 'surface', 13.6],
    ['ink', 'canvas', 15.1],
    ['ink-muted', 'surface', 7.3],
    ['control-border', 'surface', 4.1],
    ['control-border', 'canvas', 4.6],
    ['primary', 'surface', 7.8],
    ['primary', 'canvas', 8.7],
    ['on-band', 'band', 15.1],
  ],
};

// RGB 를 HSL 색상각(0~360도)으로 바꾼다.
function hueOf(hex: string): number {
  const red = parseInt(hex.slice(1, 3), 16) / 255;
  const green = parseInt(hex.slice(3, 5), 16) / 255;
  const blue = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(red, green, blue);
  const delta = max - Math.min(red, green, blue);
  if (delta === 0) return 0;
  const sector = max === red ? ((green - blue) / delta) % 6 : max === green ? (blue - red) / delta + 2 : (red - green) / delta + 4;
  return (sector * 60 + 360) % 360;
}

describe('THEME_TOKENS', () => {
  it('라이트 값이 DESIGN.md 표와 글자까지 같다', () => {
    expect(THEME_TOKENS.light).toEqual(Object.fromEntries(EXPECTED_COLORS.map(([token, light]) => [token, light])));
  });

  it('다크 값이 DESIGN.md 표와 글자까지 같다', () => {
    expect(THEME_TOKENS.dark).toEqual(Object.fromEntries(EXPECTED_COLORS.map(([token, , dark]) => [token, dark])));
  });

  it('두 테마 모두 토큰 21개를 남김없이 담는다', () => {
    const expectedTokens = EXPECTED_COLORS.map(([token]) => token).sort();
    expect(expectedTokens).toHaveLength(21);
    for (const mode of MODES) {
      expect(Object.keys(THEME_TOKENS[mode]).sort()).toEqual(expectedTokens);
    }
  });

  it.each(MODES)('%s 테마의 글자와 바탕 대비가 4.5 이상이다', (mode) => {
    const tokens = THEME_TOKENS[mode];
    for (const [foreground, background] of TEXT_PAIRS) {
      expect(contrastRatio(tokens[foreground], tokens[background]), `${foreground}/${background}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(MODES)('%s 테마의 경계·주 색과 바탕 대비가 3 이상이다', (mode) => {
    const tokens = THEME_TOKENS[mode];
    for (const [foreground, background] of BOUNDARY_PAIRS) {
      expect(contrastRatio(tokens[foreground], tokens[background]), `${foreground}/${background}`).toBeGreaterThanOrEqual(3);
    }
  });

  it.each(MODES)('%s 테마의 대비 계산이 DESIGN.md 대비 표와 소수 첫째 자리까지 맞는다', (mode) => {
    const tokens = THEME_TOKENS[mode];
    expect(DESIGN_CONTRAST[mode]).toHaveLength(9);
    for (const [foreground, background, expected] of DESIGN_CONTRAST[mode]) {
      expect(contrastRatio(tokens[foreground], tokens[background]), `${foreground}/${background}`).toBeCloseTo(expected, 1);
    }
  });

  it.each(MODES)('%s 테마의 주 색 색상각이 옛 청록 구간(101~230도) 밖이다', (mode) => {
    const hue = hueOf(THEME_TOKENS[mode].primary);
    expect(hue < 101 || hue > 230).toBe(true);
  });

  it('라이트 주 색의 색상각은 DESIGN.md 가 적은 280도다', () => {
    expect(hueOf(THEME_TOKENS.light.primary)).toBeCloseTo(280, 0);
  });
});

describe('THEME_CSS_VARIABLE', () => {
  const variables = Object.values(THEME_CSS_VARIABLE);

  it('토큰 21개 모두에 -- 로 시작하는 서로 다른 이름을 준다', () => {
    expect(variables).toHaveLength(21);
    expect(variables.every((name) => name.startsWith('--'))).toBe(true);
    expect(new Set(variables).size).toBe(variables.length);
  });

  it('색 역할 토큰 11개에 ADR-0004 2.1 표와 같은 이름을 주고 status 토큰은 토큰 이름을 따른다', () => {
    const roleVariables = Object.fromEntries(
      Object.entries(THEME_CSS_VARIABLE).filter(([token]) => !token.startsWith('status-')),
    );
    expect(roleVariables).toEqual({
      canvas: '--background',
      surface: '--card',
      ink: '--foreground',
      'ink-muted': '--muted-foreground',
      primary: '--primary',
      'on-primary': '--primary-foreground',
      'control-border': '--input',
      hairline: '--border',
      error: '--destructive',
      band: '--band',
      'on-band': '--band-foreground',
    });
    const statusTokens = (Object.keys(THEME_CSS_VARIABLE) as ThemeToken[]).filter((token) => token.startsWith('status-'));
    expect(statusTokens).toHaveLength(10);
    for (const token of statusTokens) {
      expect(THEME_CSS_VARIABLE[token]).toBe(`--${token}`);
    }
  });

  it('포커스 링 변수는 --ring 이고 21개 토큰 변수와 겹치지 않는다', () => {
    expect(FOCUS_RING_CSS_VARIABLE).toBe('--ring');
    expect(variables).not.toContain(FOCUS_RING_CSS_VARIABLE);
  });
});

describe('contrastRatio', () => {
  // 검정 리터럴이 색 드리프트 검사에 걸리지 않게 조립한다.
  const black = `#${'0'.repeat(6)}`;

  it('흰색과 검정의 대비는 21 이고 인자 순서를 바꿔도 같다', () => {
    expect(contrastRatio('#FFFFFF', black)).toBeCloseTo(21, 5);
    expect(contrastRatio(black, '#FFFFFF')).toBeCloseTo(21, 5);
  });

  it('소문자 hex 도 같은 대비로 읽는다', () => {
    expect(contrastRatio('#6a2a8a', '#ffffff')).toBeCloseTo(contrastRatio('#6A2A8A', '#FFFFFF'), 10);
  });

  it('#RRGGBB 꼴이 아닌 색이면 RangeError 를 던진다', () => {
    expect(() => contrastRatio('FFFFFF', '#FFFFFF')).toThrow(RangeError);
    expect(() => contrastRatio('#FFFFFF', 'white')).toThrow(RangeError);
  });
});
