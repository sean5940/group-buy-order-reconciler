// 가격 안내와 사전 등록 인수 시험(TC-008·011). Firestore 에뮬레이터(demo-gonggu-jangbu) 안에서 돈다.

import { expect, test } from '@playwright/test';

import {
  K,
  PREREGISTER_PATH,
  clearEmulator,
  dataLayerEvents,
  dataLayerJson,
  readPreregistrations,
  recordRequests,
  routeGtag,
  ux,
} from '../support';

const DONE = '등록했어요. 구독이 열리면 이 주소로 알려 드릴게요.';
const EMAIL_ERROR = '이메일 형식이 맞지 않아요. name@example.com 처럼 적어 주세요.';

test.beforeEach(async ({ context, request }) => {
  await routeGtag(context);
  await clearEmulator(request);
});

test('TC-group-buy-order-reconciler-008 가격 안내에서 이메일을 내면 등록 완료가 보인다', async ({ page, context, request }) => {
  // 동작 가: 맞는 이메일을 낸다. 수신처 요청을 세는 기준이 살아 있는지 여기서 함께 본다.
  const firstRecords = recordRequests(page);
  await page.goto('/pricing/');
  await expect(ux(page, K.emailInput)).toBeVisible();
  await ux(page, K.emailInput).fill('tc008@example.com');
  await ux(page, K.submitButton).click();
  await expect(ux(page, K.doneMessage)).toContainText(DONE);
  await expect
    .poll(async () =>
      (await readPreregistrations(request)).filter(
        (doc) => doc.email === 'tc008@example.com' && doc.source === 'pricing',
      ),
    )
    .toHaveLength(1);
  expect(firstRecords.filter((record) => record.includes(PREREGISTER_PATH)).length).toBeGreaterThan(0);

  // 동작 나: 새로 연 페이지에서 형식이 틀린 이메일을 낸다.
  const second = await context.newPage();
  const records = recordRequests(second);
  await second.goto('/pricing/');
  await expect(ux(second, K.emailInput)).toBeVisible();
  await ux(second, K.emailInput).fill('tc008@');
  await ux(second, K.submitButton).click();
  await expect(ux(second, K.emailError)).toContainText(EMAIL_ERROR);
  await expect(ux(second, K.doneMessage)).toHaveCount(0);
  expect(records.filter((record) => record.includes(PREREGISTER_PATH))).toEqual([]);
});

test('TC-group-buy-order-reconciler-011 가격 안내 열람과 사전 등록 이벤트가 난다', async ({ page }) => {
  await page.goto('/');
  await expect(ux(page, K.consentAccept)).toBeVisible();
  await ux(page, K.consentAccept).click();
  await ux(page, K.pricingLink).click();

  await expect(ux(page, K.pricingTitle)).toBeVisible();
  await expect
    .poll(() => dataLayerEvents(page, 'pricing_view'))
    .toEqual([{ name: 'pricing_view', params: { trigger: 'nav' } }]);

  // 형식 오류 뒤에는 preregister_submit 이 없다.
  await ux(page, K.emailInput).fill('tc008@');
  await ux(page, K.submitButton).click();
  await expect(ux(page, K.emailError)).toBeVisible();
  expect(await dataLayerEvents(page, 'preregister_submit')).toEqual([]);

  // 고쳐서 다시 내면 등록 완료 뒤 한 번, 매개변수 없이 난다.
  await ux(page, K.emailInput).fill('tc011@example.com');
  await ux(page, K.submitButton).click();
  await expect(ux(page, K.doneMessage)).toBeVisible();
  await expect
    .poll(() => dataLayerEvents(page, 'preregister_submit'))
    .toEqual([{ name: 'preregister_submit', params: {} }]);
  expect(await dataLayerEvents(page, 'pricing_view')).toHaveLength(1);

  const layer = await dataLayerJson(page);
  expect(layer).not.toContain('tc011@example.com');
  expect(layer).not.toContain('tc008@');
});
