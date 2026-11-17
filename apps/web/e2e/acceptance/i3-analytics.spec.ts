// 3차 분석 이벤트 인수 시험(TC-i3-008~011). 이벤트 허용 값은 테스트 계획 6절을 따른다.
// 측정 ID 를 넣은 build:acceptance 빌드에서만 이벤트를 관측한다.

import { expect, test, type Page } from '@playwright/test';

import {
  BANK_ERROR_TEXT,
  K,
  chooseColumn,
  clearEmulator,
  clickAndDownload,
  dataLayerEvents,
  dataLayerJson,
  evt,
  fixtureText,
  pageFor,
  pickFile,
  routeGtag,
  submitChat,
  ux,
  type BankFailReason,
  type TrackedEvent,
} from '../support';

// TC-010: 거래내역을 읽지 못하는 다섯 경우. file 이 null 이면 붙여 넣기다.
const FAILURES: { file: string | null; reason: BankFailReason; bankFormat: string }[] = [
  { file: null, reason: 'no_table', bankFormat: 'paste' },
  { file: 'i3/bank-encrypted.xlsx', reason: 'encrypted', bankFormat: 'xlsx' },
  { file: 'i2/bank-noheader.xlsx', reason: 'no_header', bankFormat: 'xlsx' },
  { file: 'i3/bank-statement.pdf', reason: 'extension', bankFormat: 'unknown' },
  { file: 'i3/bank-broken.xlsx', reason: 'unreadable', bankFormat: 'xlsx' },
];

const DONE = '등록했어요. 구독이 열리면 이 주소로 알려 드릴게요.';

test.beforeEach(async ({ context, request }) => {
  await routeGtag(context);
  await clearEmulator(request);
});

test('TC-group-buy-order-reconciler-i3-008 주문표 내려받기 이벤트가 형식과 함께 난다', async ({ page }) => {
  await page.goto('/');
  await expect(ux(page, K.consentAccept)).toBeVisible();
  await ux(page, K.consentAccept).click();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();
  await submitChat(page, 'chat-android.txt');

  // CSV 를 받으면 형식 csv 이벤트 하나만 난다.
  await expect(ux(page, K.downloadButton)).toBeVisible();
  await clickAndDownload(ux(page, K.downloadButton));
  const csvEvent = evt('order_sheet_download', { format: 'csv', people_bucket: '1-10' });
  await expect.poll(() => dataLayerEvents(page, 'order_sheet_download')).toEqual([csvEvent]);
  expect(await dataLayerEvents(page, 'order_sheet_xlsx_download')).toEqual([]);

  // 이어서 xlsx 를 받으면 형식 xlsx 이벤트가 더해지고 xlsx 전용 이벤트가 한 번 난다.
  await expect(ux(page, K.downloadXlsxButton)).toBeVisible();
  await clickAndDownload(ux(page, K.downloadXlsxButton));
  const xlsxEvent = evt('order_sheet_download', { format: 'xlsx', people_bucket: '1-10' });
  await expect.poll(() => dataLayerEvents(page, 'order_sheet_download')).toEqual([csvEvent, xlsxEvent]);
  await expect.poll(() => dataLayerEvents(page, 'order_sheet_xlsx_download')).toEqual([evt('order_sheet_xlsx_download')]);
});

test('TC-group-buy-order-reconciler-i3-009 거래내역 읽기·은행 꼴·열 바꾸기·대조 이벤트가 정해진 매개변수로 난다', async ({ page, context }) => {
  test.slow();

  // 페이지마다 1차 표본 주문표에서 시작한다. 첫 페이지만 동의 배너를 수락한다.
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

  // 페이지 1: 은행 꼴을 알아본 파일에서 열을 바꿨다 되돌리고 대조를 두 번 누른다.
  const first = await start(0);
  await expect(ux(first, K.bankFile)).toBeVisible();
  await pickFile(first, ux(first, K.bankFile), 'i3/bank-kakaobank.csv');
  await expect
    .poll(() => dataLayerEvents(first, 'bank_parsed'))
    .toEqual([evt('bank_parsed', { bank_format: 'csv', bank_preset: 'kakaobank' })]);
  await expect.poll(() => dataLayerEvents(first, 'bank_preset_recognized')).toEqual([evt('bank_preset_recognized')]);
  await expect.poll(() => dataLayerEvents(first, 'bank_input_attempt')).toEqual([evt('bank_input_attempt')]);

  await expect(ux(first, K.nameColumn)).toBeVisible();
  await chooseColumn(first, ux(first, K.nameColumn), '구분');
  await chooseColumn(first, ux(first, K.nameColumn), '내용');
  await expect(ux(first, K.amountColumn)).toBeVisible();
  await chooseColumn(first, ux(first, K.amountColumn), '거래 후 잔액');
  await chooseColumn(first, ux(first, K.amountColumn), '거래금액');
  await expect
    .poll(() => dataLayerEvents(first, 'bank_columns_edit'))
    .toEqual([evt('bank_columns_edit', { bank_preset: 'kakaobank' })]);

  await expect(ux(first, K.reconcileButton)).toBeVisible();
  await ux(first, K.reconcileButton).click();
  await ux(first, K.reconcileButton).click();
  await expect
    .poll(() => dataLayerEvents(first, 'reconcile_complete'))
    .toEqual([
      evt('reconcile_complete', {
        bank_format: 'csv',
        bank_preset: 'kakaobank',
        unmatched_bucket: '1-3',
        unpaid_bucket: '1-3',
      }),
    ]);
  expect(await dataLayerEvents(first, 'bank_parse_failed')).toEqual([]);

  // 페이지 2: 모르는 꼴은 bank_preset 이 none 이고 은행 알아봄·열 바꾸기 이벤트가 나지 않는다.
  const second = await start(1);
  await expect(ux(second, K.bankFile)).toBeVisible();
  await pickFile(second, ux(second, K.bankFile), 'i3/bank-unknown.csv');
  await expect
    .poll(() => dataLayerEvents(second, 'bank_parsed'))
    .toEqual([evt('bank_parsed', { bank_format: 'csv', bank_preset: 'none' })]);
  await expect.poll(() => dataLayerEvents(second, 'bank_input_attempt')).toEqual([evt('bank_input_attempt')]);
  await expect(ux(second, K.nameColumn)).toBeVisible();
  await chooseColumn(second, ux(second, K.nameColumn), '입금자');
  await expect(ux(second, K.amountColumn)).toBeVisible();
  await chooseColumn(second, ux(second, K.amountColumn), '입금 금액');
  await expect(ux(second, K.reconcileButton)).toBeVisible();
  await ux(second, K.reconcileButton).click();
  await expect
    .poll(() => dataLayerEvents(second, 'reconcile_complete'))
    .toEqual([
      evt('reconcile_complete', { bank_format: 'csv', bank_preset: 'none', unmatched_bucket: '1-3', unpaid_bucket: '1-3' }),
    ]);
  expect(await dataLayerEvents(second, 'bank_preset_recognized')).toEqual([]);
  expect(await dataLayerEvents(second, 'bank_columns_edit')).toEqual([]);

  // 페이지 3: 국민은행 xlsx
  const third = await start(2);
  await expect(ux(third, K.bankFile)).toBeVisible();
  await pickFile(third, ux(third, K.bankFile), 'i3/bank-kb.xlsx');
  await expect
    .poll(() => dataLayerEvents(third, 'bank_parsed'))
    .toEqual([evt('bank_parsed', { bank_format: 'xlsx', bank_preset: 'kb' })]);
  await expect.poll(() => dataLayerEvents(third, 'bank_preset_recognized')).toEqual([evt('bank_preset_recognized')]);

  // 페이지 4: 토스뱅크 표를 탭으로 나눠 붙여 넣는다. 읽는 시점을 명세가 정하지 않아 입력 뒤 칸을 벗어나는 것까지 한다.
  const fourth = await start(3);
  await expect(ux(fourth, K.bankPaste)).toBeVisible();
  await ux(fourth, K.bankPaste).fill(fixtureText('i3/bank-tossbank.csv').replaceAll(',', '\t'));
  await ux(fourth, K.bankPaste).blur();
  await expect(ux(fourth, K.bankPreset)).toContainText('토스뱅크 거래내역으로 알아봤어요');
  await expect
    .poll(() => dataLayerEvents(fourth, 'bank_parsed'))
    .toEqual([evt('bank_parsed', { bank_format: 'paste', bank_preset: 'tossbank' })]);
  await expect.poll(() => dataLayerEvents(fourth, 'bank_preset_recognized')).toEqual([evt('bank_preset_recognized')]);
});

test('TC-group-buy-order-reconciler-i3-010 거래내역 실패 이벤트가 이유와 함께 나고 암호 실패는 판정용 이벤트도 난다', async ({ page }) => {
  await page.goto('/');
  await expect(ux(page, K.consentAccept)).toBeVisible();
  await ux(page, K.consentAccept).click();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();
  await submitChat(page, 'chat-android.txt');

  // 한 페이지에서 다섯 경우를 차례로 넣는다. 넣을 때마다 오류 문구와 지금까지 난 실패 이벤트를 견준다.
  const failed: TrackedEvent[] = [];
  for (const failure of FAILURES) {
    if (failure.file === null) {
      await expect(ux(page, K.bankPaste)).toBeVisible();
      await ux(page, K.bankPaste).fill('오늘 저녁 입금 확인 부탁');
      // 읽는 시점을 명세가 정하지 않아 입력 뒤 칸을 벗어나는 것까지 한다.
      await ux(page, K.bankPaste).blur();
    } else {
      await expect(ux(page, K.bankFile)).toBeVisible();
      await pickFile(page, ux(page, K.bankFile), failure.file);
    }
    await expect(ux(page, K.bankError)).toHaveText(BANK_ERROR_TEXT[failure.reason]);

    failed.push(evt('bank_parse_failed', { bank_format: failure.bankFormat, reason: failure.reason }));
    await expect.poll(() => dataLayerEvents(page, 'bank_parse_failed')).toEqual([...failed]);
    if (failure.reason === 'encrypted') {
      await expect.poll(() => dataLayerEvents(page, 'bank_encrypted_fail')).toEqual([evt('bank_encrypted_fail')]);
    }
  }

  expect(await dataLayerEvents(page, 'bank_encrypted_fail')).toEqual([evt('bank_encrypted_fail')]);
  await expect.poll(async () => (await dataLayerEvents(page, 'bank_input_attempt')).length).toBe(FAILURES.length);
  expect(await dataLayerEvents(page, 'bank_parsed')).toEqual([]);
  expect(await dataLayerEvents(page, 'bank_preset_recognized')).toEqual([]);
  expect(await dataLayerEvents(page, 'reconcile_complete')).toEqual([]);
});

test('TC-group-buy-order-reconciler-i3-011 구독 안내 진입과 머리줄 진입의 가격 안내·사전 등록 이벤트가 갈린다', async ({ page, context }) => {
  test.slow();
  await page.goto('/');
  await expect(ux(page, K.consentAccept)).toBeVisible();
  await ux(page, K.consentAccept).click();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();
  await submitChat(page, 'chat-android.txt');

  // 가: xlsx 를 받은 뒤 구독 안내로 가격 안내에 들어가 사전 등록한다.
  await expect(ux(page, K.downloadXlsxButton)).toBeVisible();
  await clickAndDownload(ux(page, K.downloadXlsxButton));
  await expect(ux(page, K.upsellButton)).toBeVisible();
  await ux(page, K.upsellButton).click();
  await expect(ux(page, K.pricingTitle)).toBeVisible();
  await expect
    .poll(() => dataLayerEvents(page, 'upgrade_click'))
    .toEqual([evt('upgrade_click', { trigger: 'sheet_upsell' })]);
  await expect
    .poll(() => dataLayerEvents(page, 'pricing_view'))
    .toEqual([evt('pricing_view', { trigger: 'sheet_upsell' })]);
  await expect.poll(() => dataLayerEvents(page, 'upsell_pricing_view')).toEqual([evt('upsell_pricing_view')]);
  expect(await dataLayerEvents(page, 'limit_pricing_view')).toEqual([]);

  await expect(ux(page, K.emailInput)).toBeVisible();
  await ux(page, K.emailInput).fill('tc011a@example.com');
  await expect(ux(page, K.submitButton)).toBeVisible();
  await ux(page, K.submitButton).click();
  await expect(ux(page, K.doneMessage)).toBeVisible();
  await expect(ux(page, K.doneMessage)).toContainText(DONE);
  await expect.poll(() => dataLayerEvents(page, 'preregister_submit')).toEqual([evt('preregister_submit')]);
  await expect
    .poll(() => dataLayerEvents(page, 'upsell_preregister_submit'))
    .toEqual([evt('upsell_preregister_submit')]);
  expect(await dataLayerEvents(page, 'limit_preregister_submit')).toEqual([]);
  expect(await dataLayerJson(page)).not.toContain('tc011a@example.com');

  // 나: 머리줄 링크로 가격 안내에 들어가면 구독 안내 이벤트는 나지 않는다.
  const second = await pageFor(context, page, 1);
  await expect(ux(second, K.pricingLink)).toBeVisible();
  await ux(second, K.pricingLink).click();
  await expect(ux(second, K.pricingTitle)).toBeVisible();
  await expect(ux(second, K.emailInput)).toBeVisible();
  await ux(second, K.emailInput).fill('tc011b@example.com');
  await expect(ux(second, K.submitButton)).toBeVisible();
  await ux(second, K.submitButton).click();
  await expect(ux(second, K.doneMessage)).toBeVisible();
  await expect.poll(() => dataLayerEvents(second, 'pricing_view')).toEqual([evt('pricing_view', { trigger: 'nav' })]);
  await expect.poll(() => dataLayerEvents(second, 'preregister_submit')).toEqual([evt('preregister_submit')]);
  expect(await dataLayerEvents(second, 'upsell_pricing_view')).toEqual([]);
  expect(await dataLayerEvents(second, 'upsell_preregister_submit')).toEqual([]);

  // 다: 가격 안내 주소를 바로 열어도 trigger 는 nav 로 한 번 난다.
  const third = await context.newPage();
  await third.goto('/pricing/');
  await expect(ux(third, K.pricingTitle)).toBeVisible();
  await expect.poll(() => dataLayerEvents(third, 'pricing_view')).toEqual([evt('pricing_view', { trigger: 'nav' })]);
});
