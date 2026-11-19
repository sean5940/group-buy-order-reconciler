// 재디자인 배치 인수 시험(TC-003~006). TC-003 은 폰 첫 화면에서 서비스 이름·한 줄 설명·파일 고르기가 화면 안에 있고 고정 띠와 겹치지 않는지 본다.
// TC-004 은 두 화면의 고정 띠가 서로 겹치지 않고 높이 합이 100px 이하인지, 동의 띠의 글·버튼·닫힘을 본다.
// TC-005 는 주문표와 입금 대조 영역이 넓은 화면에서 나란히, 좁은 화면에서 위아래로 놓이고 Tab 순서가 화면 순서를 따르는지 본다.
// TC-006 은 머리줄의 가격 안내 링크가 화면 안에서 동의 띠와 겹치지 않고 두 화면을 오가는지 본다.
// 3차 화면에는 이 에픽 Key 가 없어 expect 단언에서 실패한다. 구현 PR 에서 처음 본문 단언이 검증된다.

import { expect, test } from '@playwright/test';

import {
  K,
  VIEWPORT,
  boxOf,
  consentValue,
  contextFor,
  firstVisibleChildBox,
  fixedBands,
  insideViewport,
  overlapX,
  overlapY,
  overlaps,
  sharedEdge,
  styleOf,
  submitChat,
  tabTrace,
  ux,
} from '../support';

test('TC-epic-20261119-003 폰 첫 화면에서 서비스 이름·한 줄 설명·파일 고르기가 고정 띠와 겹치지 않고 화면 안에 보인다', async ({
  browser,
}) => {
  const context = await contextFor(browser, { viewport: VIEWPORT.phone });
  const page = await context.newPage();
  await page.goto('/');
  const chatFile = ux(page, K.chatFile);
  await expect(chatFile).toBeVisible();

  // 3차 화면에서 도우미가 예외 없이 값을 읽는지 본다. 단언이 아니라 읽기만 하는 줄이다.
  await fixedBands(page);
  const probe = await boxOf(chatFile);
  overlaps(probe, probe);
  insideViewport(probe, VIEWPORT.phone);

  await expect(ux(page, K.consentBanner)).toBeVisible();

  const brand = ux(page, K.brand);
  const valueLine = ux(page, K.valueLine);
  await expect(brand).toHaveText('공구장부');
  await expect(valueLine).toHaveText('카톡 대화나 폼 응답을 넣으면 사람별 주문표를 만들고 입금까지 맞춰 봐요.');
  await expect(chatFile).toHaveText('대화 파일 고르기');

  const bands = await fixedBands(page);
  expect(bands.map((band) => band.key)).toContain(K.consentBanner);
  for (const target of [brand, valueLine, chatFile]) {
    const box = await boxOf(target);
    expect(insideViewport(box, VIEWPORT.phone)).toBe(true);
    for (const band of bands) {
      expect(overlaps(box, band.box)).toBe(false);
    }
  }

  const chooserOpened = page.waitForEvent('filechooser', { timeout: 5000 }).then(
    () => true,
    () => false,
  );
  await chatFile.click();
  expect(await chooserOpened).toBe(true);

  await submitChat(page, 'chat-android.txt');
  await expect(ux(page, K.orderSection)).toBeVisible();
  await expect(valueLine).toHaveCount(0);

  await context.close();
});

// 고정 띠를 읽을 두 화면. 3차 Key 가 화면이 떴다는 신호이고, 머리줄은 이 에픽 Key 다.
const BAND_SCREENS = [
  { path: '/', ready: K.chatFile, header: K.siteHeader },
  { path: '/pricing/', ready: K.pricingTitle, header: K.pricingSiteHeader },
] as const;

test('TC-epic-20261119-004 두 화면의 고정 띠가 겹치지 않고 높이 합이 100px 이하이며 동의 띠가 화면 안에서 닫힌다', async ({
  browser,
}) => {
  for (const screen of BAND_SCREENS) {
    for (const mode of ['light', 'dark'] as const) {
      const context = await contextFor(browser, { viewport: VIEWPORT.phone, colorScheme: mode });
      const page = await context.newPage();
      await page.goto(screen.path);
      await expect(ux(page, screen.ready)).toBeVisible();

      // 3차 화면에서 도우미가 예외 없이 값을 읽는지 본다. 단언이 아니라 읽기만 하는 줄이다.
      sharedEdge(await fixedBands(page), VIEWPORT.phone);

      const banner = ux(page, K.consentBanner);
      await expect(banner).toBeVisible();
      const header = ux(page, screen.header);
      await expect(header).toBeVisible();

      const bands = await fixedBands(page);
      expect(bands.map((band) => band.key)).toContain(K.consentBanner);
      expect(bands.reduce((sum, band) => sum + band.box.height, 0)).toBeLessThanOrEqual(100);
      for (const [index, first] of bands.entries()) {
        for (const second of bands.slice(index + 1)) {
          expect(overlaps(first.box, second.box)).toBe(false);
        }
      }
      expect(sharedEdge(bands, VIEWPORT.phone)).toBe(false);
      expect(['fixed', 'sticky']).not.toContain((await styleOf(header, ['position']))['position']);

      expect(insideViewport(await boxOf(banner), VIEWPORT.phone)).toBe(true);
      await expect(ux(banner, K.consentText)).toHaveText('방문 통계용 분석 쿠키를 써도 될까요? 파일 내용은 담지 않아요.');
      const reject = ux(banner, K.consentReject);
      const accept = ux(banner, K.consentAccept);
      await expect(reject).toHaveText('허용 안 함');
      await expect(reject).toHaveAttribute('data-sdlc-consent', 'reject');
      await expect(accept).toHaveText('허용');
      await expect(accept).toHaveAttribute('data-sdlc-consent', 'accept');
      expect(insideViewport(await boxOf(reject), VIEWPORT.phone)).toBe(true);
      expect(insideViewport(await boxOf(accept), VIEWPORT.phone)).toBe(true);

      await reject.click();
      await expect(banner).toHaveCount(0);
      expect(await fixedBands(page)).toHaveLength(0);
      await expect.poll(() => consentValue(page)).toBe('reject');

      await context.close();
    }
  }
});

test('TC-epic-20261119-005 주문표와 입금 대조가 넓은 화면에서 나란히 놓이고 좁은 화면에서 위아래로 쌓이며 Tab 순서가 화면 순서를 따른다', async ({
  browser,
}) => {
  test.slow();

  const context = await contextFor(browser, { viewport: VIEWPORT.wide });
  const page = await context.newPage();
  await page.goto('/');
  await expect(ux(page, K.chatFile)).toBeVisible();

  // 3차 화면에서 도우미가 예외 없이 값을 읽는지 본다. 단언이 아니라 읽기만 하는 줄이다.
  await firstVisibleChildBox(page.locator('main').first());
  await tabTrace(page, { order: K.chatFile, bank: K.productTable });

  await expect(ux(page, K.consentReject)).toBeVisible();
  await ux(page, K.consentReject).click();

  await submitChat(page, 'chat-android.txt');
  const orderSection = ux(page, K.orderSection);
  const bankSection = ux(page, K.bankSection);
  await expect(orderSection).toBeVisible();
  await expect(bankSection).toBeVisible();

  const pageBody = ux(page, K.pageBody);
  const brand = ux(page, K.brand);
  await expect(pageBody).toBeVisible();
  await expect(brand).toBeVisible();

  const scrollWidth = () => page.evaluate(() => document.documentElement.scrollWidth);
  const sideBySide = async () => {
    const order = await boxOf(orderSection);
    const bank = await boxOf(bankSection);
    return overlapY(order, bank) > 1 && overlapX(order, bank) <= 1 && order.x < bank.x;
  };

  // 가: 1280px 에서 본문 폭, 머리줄과 본문 첫 칸의 왼쪽 맞춤, 나란한 두 영역, 가로 넘침 없음, Tab 순서.
  expect((await boxOf(pageBody)).width).toBeGreaterThanOrEqual(960);
  expect(Math.abs((await boxOf(brand)).x - (await firstVisibleChildBox(pageBody)).x)).toBeLessThanOrEqual(1);
  const wideOrder = await boxOf(orderSection);
  const wideBank = await boxOf(bankSection);
  expect(overlapY(wideOrder, wideBank)).toBeGreaterThan(1);
  expect(overlapX(wideOrder, wideBank)).toBeLessThanOrEqual(1);
  expect(wideOrder.x).toBeLessThan(wideBank.x);
  expect(await scrollWidth()).toBeLessThanOrEqual(1280);

  const trace = await tabTrace(page, { order: K.orderSection, bank: K.bankSection });
  const restart = trace.findIndex((stop) => stop.label.includes('파일 다시 넣기'));
  const firstOrder = trace.findIndex((stop) => stop.inOrder);
  expect(restart).toBeGreaterThanOrEqual(0);
  expect(firstOrder).toBeGreaterThan(restart);
  expect(trace.at(-1)?.inBank).toBe(true);
  expect(trace.length - 1).toBeGreaterThan(firstOrder);

  // 나: 1024px 는 나란히, 1023px 는 위아래로 쌓인다.
  await page.setViewportSize({ width: 1024, height: 800 });
  await expect.poll(sideBySide).toBe(true);
  expect(await scrollWidth()).toBeLessThanOrEqual(1024);
  expect((await boxOf(pageBody)).width).toBeGreaterThanOrEqual(960);

  await page.setViewportSize({ width: 1023, height: 800 });
  await expect.poll(async () => overlapX(await boxOf(orderSection), await boxOf(bankSection))).toBeGreaterThan(1);
  expect((await boxOf(orderSection)).bottom).toBeLessThanOrEqual((await boxOf(bankSection)).y + 1);

  // 다: 폰 폭에서는 다시 넣기 단추, 주문표, 입금 대조가 위에서 아래 순서로 쌓인다.
  await page.setViewportSize(VIEWPORT.phone);
  const restartButton = page.getByRole('button', { name: '파일 다시 넣기' });
  await expect(restartButton).toBeVisible();
  await expect.poll(async () => overlapX(await boxOf(orderSection), await boxOf(bankSection))).toBeGreaterThan(1);
  const restartBox = await boxOf(restartButton);
  const phoneOrder = await boxOf(orderSection);
  const phoneBank = await boxOf(bankSection);
  expect(restartBox.bottom).toBeLessThanOrEqual(phoneOrder.y + 1);
  expect(phoneOrder.bottom).toBeLessThanOrEqual(phoneBank.y + 1);
  await expect.poll(scrollWidth).toBeLessThanOrEqual(375);

  await context.close();
});

test('TC-epic-20261119-006 머리줄의 가격 안내 링크가 화면 안에서 동의 띠와 겹치지 않고 가격 안내와 주문 정리 화면을 오간다', async ({
  browser,
}) => {
  for (const viewport of [VIEWPORT.phone, VIEWPORT.wide]) {
    const context = await contextFor(browser, { viewport });
    const page = await context.newPage();
    await page.goto('/');
    await expect(ux(page, K.chatFile)).toBeVisible();

    // 3차 화면에서 도우미가 예외 없이 값을 읽는지 본다. 단언이 아니라 읽기만 하는 줄이다.
    insideViewport(await boxOf(ux(page, K.chatFile)), viewport);

    const banner = ux(page, K.consentBanner);
    await expect(banner).toBeVisible();
    const pricingLink = ux(page, K.pricingLink);
    await expect(pricingLink).toHaveText('가격 안내');
    const linkBox = await boxOf(pricingLink);
    expect(insideViewport(linkBox, viewport)).toBe(true);
    expect(overlaps(linkBox, await boxOf(banner))).toBe(false);

    await pricingLink.click();
    await expect(page).toHaveURL(/\/pricing\/$/);
    await expect(ux(page, K.pricingBrand)).toHaveText('공구장부');
    await expect(ux(page, K.pricingTitle)).toHaveText('가격 안내');
    await expect(ux(page, K.emailInput)).toBeVisible();
    await expect(page.getByText('구독 출시 알림 받을 이메일').first()).toBeVisible();
    await expect(banner).toBeVisible();

    const toolLink = ux(page, K.toolLink);
    await expect(toolLink).toHaveText('주문 정리로 돌아가기');
    await toolLink.click();
    await expect.poll(() => new URL(page.url()).pathname).toBe('/');

    await context.close();
  }
});
