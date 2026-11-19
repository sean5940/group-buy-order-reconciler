// 재디자인 분석 인수 시험(TC-008·009). TC-008 은 동의 뒤 전체 흐름에서 화면 경로·분석 이벤트·수집 항목이 3차와 같은지 본다.
// TC-009 는 꼬리말 링크로 처음 온 사용자가 새 동의 띠에서 허용했을 때만 첫 방문 이벤트가 한 번 나는지 본다.
// 이벤트 허용 표는 support.ts 의 EVENT_PARAMS 그대로 쓴다. 이 에픽이 표에 더하는 이름·키는 없다.
// 3차 화면에는 이 에픽 Key 가 없어 expect 단언에서 실패한다. 구현 PR 에서 처음 본문 단언이 검증된다.

import { expect, test } from '@playwright/test';

import {
  K,
  PREREGISTER_PATH,
  VIEWPORT,
  badEventValues,
  clearEmulator,
  clickAndDownload,
  consentValue,
  contextFor,
  dataLayerConfigs,
  dataLayerEvents,
  dataLayerJson,
  evt,
  googleHosts,
  leaks,
  pathOf,
  readPreregistrationFields,
  reconcileWith,
  recordContextRequests,
  sameOriginPaths,
  submitChat,
  submitFormSample,
  trackMainFrameUrls,
  ux,
  type TrackedEvent,
} from '../support';

const MEASUREMENT_ID = 'G-TESTTC0000';
const GTAG_SCRIPT = 'https://www.googletagmanager.com/gtag/js';
const PREREGISTER_EMAIL = 'tc008@example.com';
const SAMPLE_NAMES = ['김민지', '박서준', '이하늘', '최유나', '정도윤', '최유나엄마'];
const ALLOWED_PATHS = ['/', '/pricing', '/privacy', '/operator'];

test.beforeEach(async ({ request }) => {
  await clearEmulator(request);
});

test('TC-epic-20261119-008 동의 뒤 전체 흐름에서 화면 경로와 분석 이벤트와 수집 항목이 3차와 같다', async ({
  browser,
  request,
}) => {
  test.setTimeout(180_000);
  const context = await contextFor(browser, { viewport: VIEWPORT.phone });
  const records = recordContextRequests(context);
  const page = await context.newPage();
  const mainFrameUrls = trackMainFrameUrls(page);
  await page.goto('/');
  await expect(ux(page, K.chatFile)).toBeVisible();

  // 3차 화면에서 도우미가 예외 없이 값을 읽는지 본다. 단언이 아니라 읽기만 하는 줄이다.
  await dataLayerConfigs(page);
  await sameOriginPaths(page);
  await readPreregistrationFields(request);
  await dataLayerEvents(page);

  const accept = ux(page, K.consentAccept);
  await expect(accept).toBeVisible();

  // 동의 전에는 구글 호스트로 가는 요청도 dataLayer 항목도 없다.
  expect(googleHosts(records)).toEqual([]);
  expect(await dataLayerJson(page)).toBe('[]');

  await accept.click();
  const gtagIds = () =>
    records
      .filter((record) => record.url.startsWith(GTAG_SCRIPT))
      .map((record) => new URL(record.url).searchParams.get('id'));
  await expect.poll(gtagIds).toEqual([MEASUREMENT_ID]);
  await expect.poll(async () => (await dataLayerConfigs(page)).map((config) => config.id)).toContain(MEASUREMENT_ID);
  for (const config of await dataLayerConfigs(page)) {
    expect(config.options['send_page_view']).not.toBe(false);
  }
  const rootPaths = await sameOriginPaths(page);

  // ① 표본 주문표를 만들고 두 파일을 내려받고 입금을 맞춘다.
  await submitChat(page, 'chat-android.txt');
  await expect
    .poll(async () => (await dataLayerEvents(page, 'chat_parsed')).map((event) => event.params))
    .toEqual([expect.objectContaining({ format: 'mobile_txt', orders_bucket: '1-10' })]);
  await expect.poll(() => dataLayerEvents(page, 'input_processed')).toEqual([evt('input_processed', { source: 'chat' })]);

  await expect(ux(page, K.downloadButton)).toBeVisible();
  await clickAndDownload(ux(page, K.downloadButton));
  await expect(ux(page, K.downloadXlsxButton)).toBeVisible();
  await clickAndDownload(ux(page, K.downloadXlsxButton));
  await expect
    .poll(() => dataLayerEvents(page, 'order_sheet_download'))
    .toEqual([
      evt('order_sheet_download', { format: 'csv', people_bucket: '1-10' }),
      evt('order_sheet_download', { format: 'xlsx', people_bucket: '1-10' }),
    ]);

  await expect(ux(page, K.bankFile)).toBeVisible();
  await reconcileWith(page, 'bank.csv');
  await expect
    .poll(() => dataLayerEvents(page, 'reconcile_complete'))
    .toEqual([
      evt('reconcile_complete', { bank_format: 'csv', bank_preset: 'kb', unmatched_bucket: '1-3', unpaid_bucket: '1-3' }),
    ]);
  const collected: TrackedEvent[] = [...(await dataLayerEvents(page))];

  // ② 가격 안내로 가서 사전 등록한다.
  await expect(ux(page, K.pricingLink)).toBeVisible();
  await ux(page, K.pricingLink).click();
  await expect(ux(page, K.pricingTitle)).toBeVisible();
  await expect.poll(() => dataLayerEvents(page, 'pricing_view')).toEqual([evt('pricing_view', { trigger: 'nav' })]);

  await expect(ux(page, K.emailInput)).toBeVisible();
  const preregisterForm = page.locator('form').filter({ has: ux(page, K.emailInput) });
  await expect(preregisterForm.locator('input, textarea, select')).toHaveCount(1);
  await ux(page, K.emailInput).fill(PREREGISTER_EMAIL);
  await expect(ux(page, K.submitButton)).toBeVisible();
  await ux(page, K.submitButton).click();
  await expect(ux(page, K.doneMessage)).toBeVisible();
  await expect.poll(() => dataLayerEvents(page, 'preregister_submit')).toEqual([evt('preregister_submit')]);
  expect(await dataLayerJson(page)).not.toContain(PREREGISTER_EMAIL);

  const submits = () =>
    records.filter((record) => record.url.includes(PREREGISTER_PATH) && record.method !== 'OPTIONS');
  await expect.poll(() => submits().length).toBe(1);
  expect(submits()[0]?.body).toContain(PREREGISTER_EMAIL);
  await expect.poll(async () => (await readPreregistrationFields(request)).length).toBe(1);
  const documents = await readPreregistrationFields(request);
  expect(documents[0]?.filter((field) => field.value.includes('tc008')).map((field) => field.name)).toEqual(['email']);
  const pricingPaths = await sameOriginPaths(page);
  collected.push(...(await dataLayerEvents(page)));

  // ③ 동의 기록이 남은 새 페이지에서 폼 응답을 처리한다.
  const second = await context.newPage();
  const secondFrameUrls = trackMainFrameUrls(second);
  await second.goto('/');
  await expect(ux(second, K.chatFile)).toBeVisible();
  await expect(ux(second, K.consentBanner)).toHaveCount(0);
  await expect.poll(async () => (await dataLayerConfigs(second)).map((config) => config.id)).toContain(MEASUREMENT_ID);
  for (const config of await dataLayerConfigs(second)) {
    expect(config.options['send_page_view']).not.toBe(false);
  }
  await submitFormSample(second);
  await expect
    .poll(() => dataLayerEvents(second, 'form_parsed'))
    .toEqual([evt('form_parsed', { format: 'form_csv', orders_bucket: '1-10' })]);
  await expect.poll(() => dataLayerEvents(second, 'input_processed')).toEqual([evt('input_processed', { source: 'form' })]);
  const secondPaths = await sameOriginPaths(second);
  collected.push(...(await dataLayerEvents(second)));

  // 마무리: 이벤트 허용 표·화면 경로·요청 안 개인 값.
  expect(badEventValues(collected)).toEqual([]);
  expect([...new Set([...mainFrameUrls, ...secondFrameUrls].map(pathOf))].sort()).toEqual(['/', '/pricing']);
  const linkedPaths = [...rootPaths, ...pricingPaths, ...secondPaths];
  expect(linkedPaths.length).toBeGreaterThan(0);
  for (const path of linkedPaths) {
    expect(ALLOWED_PATHS).toContain(path);
  }
  expect(leaks(records, SAMPLE_NAMES)).toEqual([]);

  await context.close();
});

test('TC-epic-20261119-009 꼬리말 링크로 처음 온 사용자가 새 동의 띠에서 허용하면 첫 방문 이벤트가 한 번 난다', async ({
  browser,
}) => {
  // 컨텍스트 1: 꼬리말 링크로 와서 허용한다.
  const first = await contextFor(browser, { viewport: VIEWPORT.phone });
  const firstPage = await first.newPage();
  await firstPage.goto('/?utm_source=reminder_footer');
  await expect(ux(firstPage, K.chatFile)).toBeVisible();

  // 3차 화면에서 도우미가 예외 없이 값을 읽는지 본다. 단언이 아니라 읽기만 하는 줄이다.
  await dataLayerEvents(firstPage);

  await expect(ux(firstPage, K.consentAccept)).toBeVisible();
  await ux(firstPage, K.consentAccept).click();
  await expect
    .poll(() => dataLayerEvents(firstPage, 'footer_first_visit'))
    .toEqual([evt('footer_first_visit')]);

  // 같은 주소를 다시 열면 동의 띠가 없고 첫 방문 이벤트도 다시 나지 않는다.
  const reopened = await first.newPage();
  await reopened.goto('/?utm_source=reminder_footer');
  await expect(ux(reopened, K.chatFile)).toBeVisible();
  await expect(ux(reopened, K.consentBanner)).toHaveCount(0);
  expect(await dataLayerEvents(reopened, 'footer_first_visit')).toEqual([]);
  await first.close();

  // 컨텍스트 2: 꼬리말 링크 없이 와서 허용한다.
  const second = await contextFor(browser, { viewport: VIEWPORT.phone });
  const secondPage = await second.newPage();
  await secondPage.goto('/');
  await expect(ux(secondPage, K.chatFile)).toBeVisible();
  await dataLayerEvents(secondPage);
  await expect(ux(secondPage, K.consentAccept)).toBeVisible();
  await ux(secondPage, K.consentAccept).click();
  await expect.poll(() => consentValue(secondPage)).toBe('accept');
  expect(await dataLayerEvents(secondPage, 'footer_first_visit')).toEqual([]);
  await second.close();

  // 컨텍스트 3: 꼬리말 링크로 와서 허용하지 않는다.
  const third = await contextFor(browser, { viewport: VIEWPORT.phone });
  const thirdRecords = recordContextRequests(third);
  const thirdPage = await third.newPage();
  await thirdPage.goto('/?utm_source=reminder_footer');
  await expect(ux(thirdPage, K.chatFile)).toBeVisible();
  await dataLayerEvents(thirdPage);
  await expect(ux(thirdPage, K.consentReject)).toBeVisible();
  await ux(thirdPage, K.consentReject).click();
  await expect.poll(() => consentValue(thirdPage)).toBe('reject');
  expect(await dataLayerEvents(thirdPage)).toEqual([]);
  expect(googleHosts(thirdRecords)).toEqual([]);
  await third.close();
});
