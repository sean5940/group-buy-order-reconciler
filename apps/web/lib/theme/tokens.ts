// 색 값의 코드 쪽 정본. 값은 DESIGN.md 의 hex 와 글자까지 같게 적는다(ADR-0004 2.1).
// 다크 값은 DESIGN.md 에서 dark- 접두를 뗀 이름으로 담는다.

export type ThemeMode = 'light' | 'dark';

export type ThemeToken =
  | 'canvas'
  | 'surface'
  | 'ink'
  | 'ink-muted'
  | 'primary'
  | 'on-primary'
  | 'control-border'
  | 'hairline'
  | 'error'
  | 'band'
  | 'on-band'
  | 'status-paid'
  | 'status-paid-bg'
  | 'status-unpaid'
  | 'status-unpaid-bg'
  | 'status-mismatch'
  | 'status-mismatch-bg'
  | 'status-unmatched'
  | 'status-unmatched-bg'
  | 'status-check'
  | 'status-check-bg';

// 토큰이 하나라도 빠지면 typecheck 가 실패한다.
export const THEME_TOKENS: Readonly<Record<ThemeMode, Readonly<Record<ThemeToken, string>>>> = {
  light: {
    canvas: '#EAE4F2',
    surface: '#FFFFFF',
    ink: '#1E1A24',
    'ink-muted': '#584F66',
    primary: '#6A2A8A',
    'on-primary': '#FFFFFF',
    'control-border': '#7A7189',
    hairline: '#D6CFE0',
    error: '#B3261E',
    band: '#1E1A24',
    'on-band': '#FFFFFF',
    'status-paid': '#1E7A3C',
    'status-paid-bg': '#E6F4EA',
    'status-unpaid': '#B3261E',
    'status-unpaid-bg': '#FBE9E7',
    'status-mismatch': '#8A5A00',
    'status-mismatch-bg': '#FFF4D6',
    'status-unmatched': '#1F5C99',
    'status-unmatched-bg': '#E4EEF8',
    'status-check': '#584F66',
    'status-check-bg': '#EEEBF3',
  },
  dark: {
    canvas: '#17131F',
    surface: '#221D2C',
    ink: '#ECE8F2',
    'ink-muted': '#B2A9C2',
    primary: '#C9A3F0',
    'on-primary': '#1D0F2B',
    'control-border': '#857B96',
    hairline: '#3A3347',
    error: '#FF9C92',
    band: '#ECE8F2',
    'on-band': '#17131F',
    'status-paid': '#7FD69A',
    'status-paid-bg': '#16301F',
    'status-unpaid': '#FF9C92',
    'status-unpaid-bg': '#3A1A17',
    'status-mismatch': '#F2C25B',
    'status-mismatch-bg': '#33280F',
    'status-unmatched': '#9CC7F2',
    'status-unmatched-bg': '#14283D',
    'status-check': '#B2A9C2',
    'status-check-bg': '#2C2638',
  },
};

/** 토큰마다 app/globals.css 에서 쓰는 CSS 변수 이름. 이름 규칙은 ADR-0004 2.1 표를 따른다. */
export const THEME_CSS_VARIABLE: Readonly<Record<ThemeToken, string>> = {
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
  'status-paid': '--status-paid',
  'status-paid-bg': '--status-paid-bg',
  'status-unpaid': '--status-unpaid',
  'status-unpaid-bg': '--status-unpaid-bg',
  'status-mismatch': '--status-mismatch',
  'status-mismatch-bg': '--status-mismatch-bg',
  'status-unmatched': '--status-unmatched',
  'status-unmatched-bg': '--status-unmatched-bg',
  'status-check': '--status-check',
  'status-check-bg': '--status-check-bg',
};

/** 포커스 링 변수. 값은 primary 와 같다. */
export const FOCUS_RING_CSS_VARIABLE = '--ring';

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

// sRGB 채널(0~255)을 선형 값으로 바꾼다.
function linearChannel(value: number): number {
  const channel = value / 255;
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  if (!HEX_COLOR.test(hex)) throw new RangeError(`#RRGGBB 꼴이 아닌 색입니다: ${hex}`);
  const red = linearChannel(parseInt(hex.slice(1, 3), 16));
  const green = linearChannel(parseInt(hex.slice(3, 5), 16));
  const blue = linearChannel(parseInt(hex.slice(5, 7), 16));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** WCAG 2 대비. 반올림하지 않은 값이고 밝은 쪽이 분자라 인자 순서를 바꿔도 같다. */
export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const first = relativeLuminance(foregroundHex);
  const second = relativeLuminance(backgroundHex);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}
