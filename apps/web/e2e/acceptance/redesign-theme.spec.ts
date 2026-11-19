// 재디자인 색 인수 시험(TC-001·002). TC-001 은 두 화면의 주 버튼 색과 페이지 바탕이 라이트·다크 모두 DESIGN.md 값인지 폰 화면에서 본다.
// TC-002 는 본문 글자·주 버튼·입력 칸 경계·포커스 표시의 대비와 대조 상태 넷의 색·아이콘·글자를 본다.
// 기대값은 THEME_TOKENS 와 이 파일에 글자로 적은 DESIGN.md hex 넷을 함께 견준다. 옛 청록·옛 바탕은 채널 숫자로 적고 hex 는 바로 윗줄 주석에만 둔다.

import { expect, test } from '@playwright/test';

import { THEME_TOKENS } from '../../lib/theme/tokens';
import {
  K,
  VIEWPORT,
  backgroundOf,
  chooseBankColumns,
  contextFor,
  contrastOf,
  controlOf,
  focusByKeyboard,
  hexOf,
  hueGap,
  hueOf,
  pageBackground,
  parseRgb,
  pickFile,
  proseColors,
  styleOf,
  submitChat,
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

// 대조 결과의 상태 넷. 머리 요소와 그 안에 있어야 할 글자, 라벨 글자색이 되는 색 토큰.
const STATES = [
  { title: K.unmatchedTitle, label: '주인 없는 입금', token: 'status-unmatched' },
  { title: K.mismatchTitle, label: '금액 불일치', token: 'status-mismatch' },
  { title: K.unpaidTitle, label: '미입금', token: 'status-unpaid' },
  { title: K.paidTitle, label: '입금 완료', token: 'status-paid' },
] as const;

test('TC-epic-20261119-002 라이트·다크 모두 대비 기준을 지키고 대조 상태 넷이 색·아이콘·글자로 보인다', async ({
  browser,
}) => {
  test.slow();

  for (const mode of ['light', 'dark'] as const) {
    const context = await contextFor(browser, { viewport: VIEWPORT.phone, colorScheme: mode });
    const page = await context.newPage();
    await page.goto('/');
    await expect(ux(page, K.chatFile)).toBeVisible();

    // 3차 화면에서 도우미가 예외 없이 값을 읽는지 본다. 단언이 아니라 읽기만 하는 줄이다.
    const probe = ux(page, K.chatFile);
    const probeText = (await styleOf(probe, ['color']))['color'] ?? '';
    const probeBackground = await backgroundOf(probe);
    contrastOf(probeText, probeBackground);
    await proseColors(page.locator('body'));
    await focusByKeyboard(page, probe, ux(page, K.productTable), 6);

    await expect(ux(page, K.consentReject)).toBeVisible();
    await ux(page, K.consentReject).click();

    await submitChat(page, 'chat-android.txt');
    const order = ux(page, K.orderSection);
    await expect(order).toBeVisible();
    await expect(ux(page, K.bankFile)).toBeVisible();
    await pickFile(page, ux(page, K.bankFile), 'bank.csv');
    await chooseBankColumns(page);

    // 대조 전: 주 버튼과 주문 행의 글자색·바탕.
    const reconcileButton = ux(page, K.reconcileButton);
    await expect(reconcileButton).toBeVisible();
    const buttonText = (await styleOf(reconcileButton, ['color']))['color'] ?? '';
    const buttonBackground = await backgroundOf(reconcileButton);
    const orderRow = order.getByText('사과 5kg').first();
    const rowText = (await styleOf(orderRow, ['color']))['color'] ?? '';
    const rowBackground = await backgroundOf(orderRow);

    await reconcileButton.click();
    const reconcile = ux(page, K.reconcileSection);
    await expect(reconcile).toBeVisible();
    const prose = await proseColors(reconcile);

    // 입력 칸 경계: 칸 테두리와 칸이 놓인 전표 바탕의 대비.
    const paste = ux(page, K.bankPaste);
    const select = await controlOf(page, K.nameColumn, 'combobox');
    const pasteBorder = await styleOf(paste, ['border-top-color', 'border-top-width']);
    const selectBorder = await styleOf(select, ['border-top-color', 'border-top-width']);
    const pasteSurface = await backgroundOf(paste.locator('xpath=..'));
    const selectSurface = await backgroundOf(select.locator('xpath=..'));

    // 포커스 표시: 앞 칸에서 Tab 으로 옮겨 :focus-visible 이 걸린 상태를 읽는다.
    const focused = await focusByKeyboard(page, ux(page, K.bankFile), paste);
    const focus = await styleOf(paste, ['outline-style', 'outline-width', 'outline-color']);

    expect(contrastOf(rowText, rowBackground)).toBeGreaterThanOrEqual(4.5);
    expect(contrastOf(prose.color, prose.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastOf(buttonText, buttonBackground)).toBeGreaterThanOrEqual(4.5);
    expect(hexOf(buttonBackground)).toBe(THEME_TOKENS[mode].primary);

    expect(parseFloat(pasteBorder['border-top-width'] ?? '0')).toBeGreaterThanOrEqual(1);
    expect(contrastOf(pasteBorder['border-top-color'] ?? '', pasteSurface)).toBeGreaterThanOrEqual(3);
    expect(parseFloat(selectBorder['border-top-width'] ?? '0')).toBeGreaterThanOrEqual(1);
    expect(contrastOf(selectBorder['border-top-color'] ?? '', selectSurface)).toBeGreaterThanOrEqual(3);

    expect(focused).toBe(true);
    expect(focus['outline-style']).not.toBe('none');
    expect(parseFloat(focus['outline-width'] ?? '0')).toBeGreaterThanOrEqual(2);
    expect(contrastOf(focus['outline-color'] ?? '', pasteSurface)).toBeGreaterThanOrEqual(3);

    for (const state of STATES) {
      const title = ux(page, state.title);
      await expect(title).toBeVisible();
      await expect(title.locator('svg')).not.toHaveCount(0);
      await expect(title).toContainText(state.label);
      const look = await styleOf(title, ['color', 'background-color']);
      expect(hexOf(look['color'] ?? '')).toBe(THEME_TOKENS[mode][state.token]);
      expect(hexOf(look['color'] ?? '')).not.toBe(hexOf(buttonBackground));
      expect(hexOf(look['background-color'] ?? '')).not.toBe(hexOf(buttonBackground));
    }

    await context.close();
  }
});
