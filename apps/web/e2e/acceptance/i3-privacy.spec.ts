// 3차 개인정보·동의 인수 시험(TC-i3-007·012). 테스트 계획 2절 원문을 따른다.

import { expect, test, type Page } from '@playwright/test';

import {
  K,
  SITE_ORIGIN,
  badEventValues,
  clearEmulator,
  clickAndDownload,
  consentValue,
  dataLayerEvents,
  foreignScriptHosts,
  googleHosts,
  leaks,
  pageFor,
  pickFile,
  recordContextRequests,
  routeGtag,
  sameOriginScriptPaths,
  submitChat,
  ux,
  type TrackedEvent,
} from '../support';

// 요청 URL·본문 어디에도 없어야 하는 글. 대화명·입금자명, 메시지 조각, 금액, 상품명, 은행 열 제목, 파일 이름이다.
const TERMS = [
  '김민지', '박서준', '이하늘', '이 하늘', '최유나', '정도윤', '공구방장', '최유나엄마',
  '사과 5kg 부사 2개요', '홍로 취소해 주세요', '배 7.5kg 1개요',
  '111000', '111,000', '308000', '308,000', '62000', '62,000', '96000', '105000',
  '사과 5kg', '감귤 3kg', '한라봉',
  '거래금액', '거래 후 잔액',
  '공구주문표_', 'bank-kakaobank', 'bank-encrypted',
];

const GTAG_HOST = 'www.googletagmanager.com';
const CHUNK_DIR = '/_next/static/chunks/';

test.beforeEach(async ({ context, request }) => {
  await routeGtag(context);
  await clearEmulator(request);
});

test('TC-group-buy-order-reconciler-i3-007 새 흐름에서 파일 내용이 네트워크로 나가지 않고 엑셀 코드도 사이트 안에서만 받는다', async ({ page, context }) => {
  test.slow();
  const records = recordContextRequests(context);
  const events: TrackedEvent[] = [];

  // 단계마다 새 페이지에서 1차 표본 주문표로 시작한다. 첫 페이지만 동의 배너를 수락한다.
  const start = async (index: number): Promise<Page> => {
    const current = await pageFor(context, page, index);
    if (index === 0) {
      await current.goto('/');
      await expect(ux(current, K.consentAccept)).toBeVisible();
      await ux(current, K.consentAccept).click();
    }
    await expect(ux(current, K.chatFile)).toBeVisible();
    await expect(ux(current, K.productTable)).toBeVisible();
    await expect(ux(current, K.processButton)).toBeVisible();
    await submitChat(current, 'chat-android.txt');
    return current;
  };

  // 단계 1: CSV 와 xlsx 내려받기
  const first = await start(0);
  await expect(ux(first, K.downloadButton)).toBeVisible();
  await clickAndDownload(ux(first, K.downloadButton));
  await expect(ux(first, K.downloadXlsxButton)).toBeVisible();
  // xlsx 내려받기 전후로 새로 생긴 script 요청을 엑셀 코드 후보로 본다.
  const beforeXlsx = records.length;
  await clickAndDownload(ux(first, K.downloadXlsxButton));
  await expect.poll(async () => (await dataLayerEvents(first, 'order_sheet_xlsx_download')).length).toBe(1);
  const xlsxScriptPaths = sameOriginScriptPaths(records.slice(beforeXlsx), SITE_ORIGIN);
  events.push(...(await dataLayerEvents(first)));

  // 단계 2: 은행 꼴을 알아본 거래내역으로 대조
  const second = await start(1);
  await expect(ux(second, K.bankFile)).toBeVisible();
  await pickFile(second, ux(second, K.bankFile), 'i3/bank-kakaobank.csv');
  await expect(ux(second, K.reconcileButton)).toBeVisible();
  await ux(second, K.reconcileButton).click();
  await expect(ux(second, K.reconcileSection)).toBeVisible();
  // 이벤트가 쌓이기 전에 읽으면 허용 표 검사에서 빠지므로 단계 끝 이벤트가 난 뒤에 모은다.
  await expect.poll(async () => (await dataLayerEvents(second, 'reconcile_complete')).length).toBe(1);
  events.push(...(await dataLayerEvents(second)));

  // 단계 3: 암호 걸린 거래내역
  const third = await start(2);
  await expect(ux(third, K.bankFile)).toBeVisible();
  await pickFile(third, ux(third, K.bankFile), 'i3/bank-encrypted.xlsx');
  await expect(ux(third, K.bankError)).toBeVisible();
  await expect.poll(async () => (await dataLayerEvents(third, 'bank_encrypted_fail')).length).toBe(1);
  events.push(...(await dataLayerEvents(third)));

  // 단계 4: xlsx 를 받고 구독 안내에서 가격 안내로 간다.
  const fourth = await start(3);
  await expect(ux(fourth, K.downloadXlsxButton)).toBeVisible();
  await clickAndDownload(ux(fourth, K.downloadXlsxButton));
  await expect(ux(fourth, K.upsellButton)).toBeVisible();
  await ux(fourth, K.upsellButton).click();
  await expect(ux(fourth, K.pricingTitle)).toBeVisible();
  await expect.poll(async () => (await dataLayerEvents(fourth, 'pricing_view')).length).toBe(1);
  events.push(...(await dataLayerEvents(fourth)));

  expect(leaks(records, TERMS)).toEqual([]);
  expect(foreignScriptHosts(records, SITE_ORIGIN).filter((host) => host !== GTAG_HOST)).toEqual([]);

  // 엑셀 코드를 담은 script 요청은 내용으로 가릴 수 없어, ① 의 xlsx 내려받기 전후로 새로 받은 사이트 출처 script 가
  // 모두 빌드 청크 폴더 아래인지 본다. 엑셀 코드가 처음부터 번들에 들어 있으면 새 요청이 없어도 된다.
  expect(xlsxScriptPaths.filter((path) => !path.startsWith(CHUNK_DIR))).toEqual([]);

  expect(events.map((event) => event.name)).toContain('order_sheet_xlsx_download');
  expect(badEventValues(events)).toEqual([]);
});

test('TC-group-buy-order-reconciler-i3-012 동의 전이나 거절 뒤에는 새 흐름에서도 GA4 를 부르지 않는다', async ({ page, context }) => {
  test.slow();
  const records = recordContextRequests(context);
  await page.goto('/');

  // 배너를 누르지 않은 채 xlsx 를 받고 거래내역을 대조한다.
  await expect(ux(page, K.consentBanner)).toBeVisible();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();
  await submitChat(page, 'chat-android.txt');
  await expect(ux(page, K.downloadXlsxButton)).toBeVisible();
  await clickAndDownload(ux(page, K.downloadXlsxButton));
  await expect(ux(page, K.bankFile)).toBeVisible();
  await pickFile(page, ux(page, K.bankFile), 'i3/bank-kakaobank.csv');
  await expect(ux(page, K.reconcileButton)).toBeVisible();
  await ux(page, K.reconcileButton).click();
  await expect(ux(page, K.reconcileSection)).toBeVisible();
  expect(await dataLayerEvents(page)).toEqual([]);

  // 새 페이지는 동의 기록이 없어 배너가 다시 뜬다. 거절한 뒤 암호 걸린 거래내역과 구독 안내를 거친다.
  const second = await context.newPage();
  await second.goto('/');
  await expect(ux(second, K.consentReject)).toBeVisible();
  await ux(second, K.consentReject).click();
  await expect(ux(second, K.chatFile)).toBeVisible();
  await expect(ux(second, K.productTable)).toBeVisible();
  await expect(ux(second, K.processButton)).toBeVisible();
  await submitChat(second, 'chat-android.txt');
  await expect(ux(second, K.bankFile)).toBeVisible();
  await pickFile(second, ux(second, K.bankFile), 'i3/bank-encrypted.xlsx');
  await expect(ux(second, K.bankError)).toBeVisible();
  await expect(ux(second, K.downloadXlsxButton)).toBeVisible();
  await clickAndDownload(ux(second, K.downloadXlsxButton));
  await expect(ux(second, K.upsellButton)).toBeVisible();
  await ux(second, K.upsellButton).click();
  await expect(ux(second, K.pricingTitle)).toBeVisible();

  expect(await dataLayerEvents(second)).toEqual([]);
  expect(googleHosts(records)).toEqual([]);
  expect(await consentValue(second)).toBe('reject');
});
