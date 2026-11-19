import { createElement } from 'react';
import { ImageResponse } from 'next/og';

import { THEME_TOKENS } from '@/lib/theme/tokens';

// 정적 내보내기에서 빌드 때 한 번 만든다. 글자 없이 도형만 그려 글꼴을 밖에서 받지 않는다.
export const dynamic = 'force-static';

// ImageResponse 의 인라인 style 은 CSS 변수를 못 읽어 THEME_TOKENS 의 라이트 값을 직접 넣는다.
const CANVAS = THEME_TOKENS.light.canvas;
const SURFACE = THEME_TOKENS.light.surface;
const HAIRLINE = THEME_TOKENS.light.hairline;
const PRIMARY = THEME_TOKENS.light.primary;

function box(left: number, top: number, width: number, height: number, background: string, border?: string) {
  return createElement('div', {
    style: { position: 'absolute', left, top, width, height, background, display: 'flex', ...(border ? { border } : {}) },
  });
}

export function GET(): ImageResponse {
  const tree = createElement(
    'div',
    { style: { width: 1200, height: 630, background: CANVAS, display: 'flex', position: 'relative' } },
    // 흰 카드
    box(120, 90, 960, 450, SURFACE, `2px solid ${HAIRLINE}`),
    // 위쪽 짧은 막대
    box(160, 130, 120, 14, PRIMARY),
    // 가로줄 넷
    box(160, 210, 880, 2, HAIRLINE),
    box(160, 270, 880, 2, HAIRLINE),
    box(160, 330, 880, 2, HAIRLINE),
    box(160, 390, 880, 2, HAIRLINE),
    // 합계 아래 두 줄 밑줄
    box(640, 450, 400, 6, PRIMARY),
    box(640, 466, 400, 6, PRIMARY),
  );
  return new ImageResponse(tree, { width: 1200, height: 630 });
}
