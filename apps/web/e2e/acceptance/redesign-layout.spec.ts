// 재디자인 배치 인수 시험(TC-003·004). TC-003 은 폰 첫 화면에서 서비스 이름·한 줄 설명·파일 고르기가 화면 안에 있고 고정 띠와 겹치지 않는지 본다.
// TC-004 은 두 화면의 고정 띠가 서로 겹치지 않고 높이 합이 100px 이하인지, 동의 띠의 글·버튼·닫힘을 본다.
// 3차 화면에는 이 에픽 Key 가 없어 expect 단언에서 실패한다. 구현 PR 에서 처음 본문 단언이 검증된다.

import { expect, test } from '@playwright/test';

import {
  K,
  VIEWPORT,
  boxOf,
  consentValue,
  contextFor,
  fixedBands,
  insideViewport,
  overlaps,
  sharedEdge,
  styleOf,
  submitChat,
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
