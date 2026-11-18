// 재디자인 색 인수 시험(TC-001). 두 화면의 주 버튼 색과 페이지 바탕이 라이트·다크 모두 DESIGN.md 값인지 폰 화면에서 본다.
// 기대값은 THEME_TOKENS 와 이 파일에 글자로 적은 DESIGN.md hex 넷을 함께 견준다. 옛 청록·옛 바탕은 채널 숫자로만 적는다.

import { expect, test } from '@playwright/test';

import { THEME_TOKENS } from '../../lib/theme/tokens';
import {
  K,
  VIEWPORT,
  backgroundOf,
  contextFor,
  hexOf,
  hueGap,
  hueOf,
  pageBackground,
  parseRgb,
  styleOf,
  ux,
  type Rgb,
} from '../support';

// DESIGN.md 색 역할 표의 값. 코드 상수가 DESIGN.md 와 어긋난 채 통과하지 않게 글자로도 적는다.
const DESIGN = {
  light: { primary: '#6A2A8A', canvas: '#EAE4F2' },
  dark: { primary: '#C9A3F0', canvas: '#17131F' },
} as const;

// 옛 청록 넷의 채널 값. 각 줄 위 주석이 원래 hex 다.
const OLD_TEAL: readonly Rgb[] = [
  // #0B6B5B
  [11, 107, 91],
  // #0A6B57
  [10, 107, 87],
  // #0B6E4F
  [11, 110, 79],
  // #0F6B57
  [15, 107, 87],
];

const OLD_CANVAS: Record<'light' | 'dark', Rgb> = {
  // #F3F5F4
  light: [243, 245, 244],
  // #101614
  dark: [16, 22, 20],
};

// 화면마다 주 버튼이 되는 3차 Key 요소.
const SCREENS = [
  { path: '/', control: K.chatFile },
  { path: '/pricing/', control: K.submitButton },
] as const;

test('TC-epic-20261119-001 두 화면의 주 버튼과 바탕 색이 라이트·다크 모두 DESIGN.md 값이고 주 색이 옛 청록과 60도 이상 다르다', async ({
  browser,
}) => {
  for (const mode of ['light', 'dark'] as const) {
    const context = await contextFor(browser, { viewport: VIEWPORT.phone, colorScheme: mode });
    const page = await context.newPage();

    for (const screen of SCREENS) {
      await page.goto(screen.path);
      const control = ux(page, screen.control);
      await expect(control).toBeVisible();

      const buttonBackground = await backgroundOf(control);
      const buttonText = (await styleOf(control, ['color']))['color'] ?? '';
      const canvas = await pageBackground(page);

      // 실패 보고가 기본 단언 오류 꼴 그대로 남도록 단언에 따로 메시지를 달지 않는다.
      expect(hexOf(buttonBackground)).toBe(THEME_TOKENS[mode].primary);
      expect(hexOf(buttonBackground)).toBe(DESIGN[mode].primary);
      expect(hexOf(canvas)).toBe(THEME_TOKENS[mode].canvas);
      expect(hexOf(canvas)).toBe(DESIGN[mode].canvas);

      for (const teal of OLD_TEAL) {
        expect(hueGap(hueOf(parseRgb(buttonBackground)), hueOf(teal))).toBeGreaterThanOrEqual(60);
      }
      expect(parseRgb(canvas)).not.toEqual(OLD_CANVAS[mode]);
      expect(hexOf(buttonText)).toBe(THEME_TOKENS[mode]['on-primary']);
    }

    await context.close();
  }
});
