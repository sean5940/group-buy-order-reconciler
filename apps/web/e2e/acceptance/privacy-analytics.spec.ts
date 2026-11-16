// 파일 내용이 밖으로 나가지 않는지와 분석 이벤트·동의 규칙 인수 시험(TC-007·009·010·012).
// 측정 ID 를 넣은 build:acceptance 빌드에서만 이벤트를 관측한다(task N절).

import { expect, test } from '@playwright/test';

import {
  K,
  dataLayerEvents,
  linkButtonOf,
  linkTo,
  reconcileWith,
  recordRequests,
  routeGtag,
  submitChat,
  ux,
} from '../support';

// analytics-spec 1절 매개변수 고정 값.
const ALLOWED_VALUES: Record<string, readonly string[]> = {
  order_sheet_download: ['csv', '1-10', '11-30', '31+'],
  chat_parsed: ['mobile_txt', 'unknown', '0', '1-10', '11-30', '31+'],
  reconcile_complete: ['csv_file', 'pasted_table', '0', '1-3', '4-10', '11+'],
  bank_parse_failed: ['csv_file', 'pasted_table'],
  pricing_view: ['nav'],
  preregister_submit: [],
};
const ALL_ALLOWED = new Set(Object.values(ALLOWED_VALUES).flat());

const FORBIDDEN = [
  '김민지', '박서준', '이하늘', '최유나', '정도윤', '최유나엄마', '공구방장',
  '사과 5kg 부사 2개요', '홍로 취소해 주세요', '배 7.5kg 1개요',
  '111000', '111,000', '308000', '308,000', '96000', '62000',
];

test.beforeEach(async ({ context }) => {
  await routeGtag(context);
});

test('TC-group-buy-order-reconciler-007 처리 중 파일 내용이 네트워크로 나가지 않는다', async ({ page }) => {
  const records = recordRequests(page);
  await page.goto('/');

  await expect(ux(page, K.consentAccept)).toBeVisible();
  await ux(page, K.consentAccept).click();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await submitChat(page, 'chat-android.txt');

  await expect(ux(page, K.downloadButton)).toBeVisible();
  const downloading = page.waitForEvent('download');
  await ux(page, K.downloadButton).click();
  await downloading;

  await expect(ux(page, K.bankFile)).toBeVisible();
  await reconcileWith(page, 'bank.csv');
  await expect(linkButtonOf(page, '최유나엄마', '정도윤')).toBeVisible();
  await linkButtonOf(page, '최유나엄마', '정도윤').click();
  await expect(ux(page, K.linkPicker)).toBeVisible();
  await linkTo(page, '최유나');
  await expect(ux(page, K.paidGroup)).toContainText('손으로 이음');

  const leaks = FORBIDDEN.flatMap((word) =>
    records
      .filter((record) => record.includes(word) || record.includes(encodeURIComponent(word)))
      .map((record) => `${word} -> ${record}`),
  );
  expect(leaks).toEqual([]);

  const events = await dataLayerEvents(page);
  const badValues = events.flatMap((event) => {
    const allowed = ALLOWED_VALUES[event.name] ?? [...ALL_ALLOWED];
    return Object.entries(event.params)
      .filter(([, value]) => !allowed.includes(String(value)))
      .map(([key, value]) => `${event.name}.${key}=${String(value)}`);
  });
  expect(badValues).toEqual([]);
});

test('TC-group-buy-order-reconciler-009 대화 처리와 내려받기 이벤트가 정해진 매개변수로 한 번씩 난다', async ({ page, context }) => {
  await page.goto('/');
  await expect(ux(page, K.consentAccept)).toBeVisible();
  await ux(page, K.consentAccept).click();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await submitChat(page, 'chat-android.txt');

  await expect
    .poll(() => dataLayerEvents(page, 'chat_parsed'))
    .toEqual([
      { name: 'chat_parsed', params: { format: 'mobile_txt', orders_bucket: '1-10', needs_check_ratio_bucket: '11-30' } },
    ]);

  await expect(ux(page, K.downloadButton)).toBeVisible();
  const downloading = page.waitForEvent('download');
  await ux(page, K.downloadButton).click();
  await downloading;
  await expect
    .poll(() => dataLayerEvents(page, 'order_sheet_download'))
    .toEqual([{ name: 'order_sheet_download', params: { format: 'csv', people_bucket: '1-10' } }]);
  expect(await dataLayerEvents(page, 'chat_parsed')).toHaveLength(1);

  // 새로 연 페이지는 같은 브라우저라 동의 상태가 그대로다.
  const second = await context.newPage();
  await second.goto('/');
  await expect(ux(second, K.chatFile)).toBeVisible();
  await submitChat(second, 'not-kakao.txt');
  await expect(ux(second, K.formatError)).toBeVisible();
  await expect
    .poll(() => dataLayerEvents(second, 'chat_parsed'))
    .toEqual([{ name: 'chat_parsed', params: { format: 'unknown', orders_bucket: '0', needs_check_ratio_bucket: '0' } }]);
  expect(await dataLayerEvents(second, 'order_sheet_download')).toEqual([]);
});

test('TC-group-buy-order-reconciler-010 입금 대조와 거래내역 실패 이벤트가 정해진 매개변수로 난다', async ({ page }) => {
  await page.goto('/');
  await expect(ux(page, K.consentAccept)).toBeVisible();
  await ux(page, K.consentAccept).click();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await submitChat(page, 'chat-android.txt');

  await expect(ux(page, K.bankPaste)).toBeVisible();
  await ux(page, K.bankPaste).fill('오늘 저녁 입금 확인 부탁');
  // 읽는 시점을 명세가 정하지 않아 입력 뒤 칸을 벗어나는 것까지 한다.
  await ux(page, K.bankPaste).blur();
  await expect(ux(page, K.bankSection)).toContainText(
    '거래내역에서 표를 찾지 못했어요. CSV 파일이나 은행 앱에서 복사한 표를 넣어 주세요.',
  );
  await expect
    .poll(() => dataLayerEvents(page, 'bank_parse_failed'))
    .toEqual([{ name: 'bank_parse_failed', params: { bank_format: 'pasted_table' } }]);

  await reconcileWith(page, 'bank.csv');
  const expected = [{ name: 'reconcile_complete', params: { bank_format: 'csv_file', unmatched_bucket: '1-3' } }];
  await expect.poll(() => dataLayerEvents(page, 'reconcile_complete')).toEqual(expected);

  // 다시 누르거나 손으로 이어도 늘지 않는다.
  await ux(page, K.reconcileButton).click();
  await expect(linkButtonOf(page, '최유나엄마', '정도윤')).toBeVisible();
  await linkButtonOf(page, '최유나엄마', '정도윤').click();
  await expect(ux(page, K.linkPicker)).toBeVisible();
  await linkTo(page, '최유나');
  await expect(ux(page, K.paidGroup)).toContainText('손으로 이음');
  expect(await dataLayerEvents(page, 'reconcile_complete')).toEqual(expected);
  expect(await dataLayerEvents(page, 'bank_parse_failed')).toHaveLength(1);
});

test('TC-group-buy-order-reconciler-012 동의 전이나 거절 뒤에는 GA4 를 부르지 않는다', async ({ page }) => {
  const records = recordRequests(page);
  await page.goto('/');

  // 배너를 누르지 않은 채 대화를 처리하고 내려받는다.
  await expect(ux(page, K.chatFile)).toBeVisible();
  await submitChat(page, 'chat-android.txt');
  await expect(ux(page, K.downloadButton)).toBeVisible();
  const downloading = page.waitForEvent('download');
  await ux(page, K.downloadButton).click();
  await downloading;
  expect(await dataLayerEvents(page)).toEqual([]);

  // 거절한 뒤 대조하고 가격 안내로 간다.
  await expect(ux(page, K.consentReject)).toBeVisible();
  await ux(page, K.consentReject).click();
  await reconcileWith(page, 'bank.csv');
  await expect(ux(page, K.reconcileSection)).toBeVisible();
  expect(await dataLayerEvents(page)).toEqual([]);

  await ux(page, K.pricingLink).click();
  await expect(ux(page, K.pricingTitle)).toBeVisible();
  expect(await dataLayerEvents(page)).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem('gonggu-jangbu.consent'))).toBe('reject');
  await expect(ux(page, K.consentBanner)).not.toBeVisible();

  const gaRequests = records.filter(
    (record) => record.includes('googletagmanager.com') || record.includes('google-analytics.com'),
  );
  expect(gaRequests).toEqual([]);
});
