// 2차 정리 도구의 네트워크 비유출·분석 이벤트·동의 규칙 인수 시험(TC-i2-008~016).
// 테스트 계획 2절 원문과 analytics-spec 7절 이벤트 표를 따른다. 측정 ID 를 넣은 build:acceptance 빌드에서만 이벤트를 관측한다.

import { expect, test } from '@playwright/test';

import {
  K,
  SITE_ORIGIN,
  FORM_FORBIDDEN,
  badEventValues,
  chooseBankColumns,
  chooseSource,
  clearEmulator,
  clickDownload,
  consentValue,
  controlOf,
  dataLayerEvents,
  dataLayerJson,
  evt,
  fillProducts,
  foreignScriptHosts,
  freshContext,
  grantClipboard,
  leaks,
  linkTo,
  pageFor,
  pickFile,
  recordContextRequests,
  routeGtag,
  submitChat,
  unmatchedRow,
  ux,
} from '../support';
import type { TrackedEvent } from '../support';

// 이하눌·서준 행을 찾을 때 뺄 다른 입금자명.
const HANUL_OTHERS = ['김민지(301호)', '서준', '최유나엄마', '쿠팡환불'];
const SEOJUN_OTHERS = ['김민지(301호)', '최유나엄마', '쿠팡환불'];

const FORM_NOHEADER_ERROR = '폼 응답 CSV 에서 열 제목 줄을 찾지 못했어요. 첫 줄이 질문 제목인 CSV 를 넣어 주세요.';
const PASTE_ERROR = '거래내역에서 표를 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.';
const DONE = '등록했어요. 구독이 열리면 이 주소로 알려 드릴게요.';

// TC-008: 요청에 들어 있으면 안 되는 글. 대화명·입금자명, 폼 값, 메시지·칸 원문 조각, 금액, 안내 문구 글.
const TERMS = [
  '김민지', '박서준', '이하늘', '최유나', '정도윤', '공구방장', '최유나엄마', '서준', '이하눌', '쿠팡환불',
  ...FORM_FORBIDDEN,
  '사과 5kg 부사 2개요', '홍로 취소해 주세요', '한라봉 2kg 1개', '배 1개',
  '111000', '111,000', '308000', '308,000', '136000', '136,000', '62000', '62,000',
  '공구 입금 안내드려요', '입금하신 분은 말씀해 주세요', 'utm_source=reminder_footer',
];

test.beforeEach(async ({ context, request }) => {
  await routeGtag(context);
  await grantClipboard(context);
  await clearEmulator(request);
});

test('TC-group-buy-order-reconciler-i2-008 새 흐름에서 파일 내용이 네트워크로 나가지 않고 엑셀 코드도 사이트 안에서만 받는다', async ({ page, context }) => {
  test.slow();
  const records = recordContextRequests(context);
  const events: TrackedEvent[] = [];
  await page.goto('/');
  await expect(ux(page, K.consentAccept)).toBeVisible();
  await ux(page, K.consentAccept).click();

  // ① PC csv 대화를 처리하고 내려받는다.
  await expect(ux(page, K.sourceChat)).toBeVisible();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();
  await submitChat(page, 'i2/chat-pc-ko.csv');
  await expect(ux(page, K.orderSection)).toContainText('주문자 4명');
  await expect(ux(page, K.downloadButton)).toBeVisible();
  await clickDownload(page);
  events.push(...(await dataLayerEvents(page)));

  // ② 폼 응답을 처리하고 내려받는다.
  const form = await pageFor(context, page, 1);
  await expect(ux(form, K.sourceForm)).toBeVisible();
  await chooseSource(form, 'form');
  await expect(ux(form, K.productTable)).toBeVisible();
  await fillProducts(form);
  await expect(ux(form, K.formFile)).toBeVisible();
  await pickFile(form, ux(form, K.formFile), 'i2/form-responses.csv');
  const orderColumns = ux(form, K.formOrderColumns);
  await expect(orderColumns).toBeVisible();
  const otherColumn = orderColumns.getByRole('checkbox', { name: '기타 주문', exact: true });
  await expect(otherColumn).toBeVisible();
  await otherColumn.check();
  await expect(ux(form, K.processButton)).toBeVisible();
  await ux(form, K.processButton).click();
  await expect(ux(form, K.orderSection)).toContainText('주문자 3명');
  await expect(ux(form, K.downloadButton)).toBeVisible();
  await clickDownload(form);
  events.push(...(await dataLayerEvents(form)));

  // ③ 1차 표본 주문표에 엑셀 거래내역을 대조한다.
  const excel = await pageFor(context, page, 2);
  await expect(ux(excel, K.chatFile)).toBeVisible();
  await expect(ux(excel, K.productTable)).toBeVisible();
  await expect(ux(excel, K.processButton)).toBeVisible();
  await submitChat(excel, 'chat-android.txt');
  await expect(ux(excel, K.bankFile)).toBeVisible();
  await pickFile(excel, ux(excel, K.bankFile), 'i2/bank-header.xlsx');
  await expect(ux(excel, K.nameColumn)).toBeVisible();
  await expect(ux(excel, K.amountColumn)).toBeVisible();
  await chooseBankColumns(excel);
  await expect(ux(excel, K.reconcileButton)).toBeVisible();
  await ux(excel, K.reconcileButton).click();
  await expect(ux(excel, K.reconcileSection)).toBeVisible();
  events.push(...(await dataLayerEvents(excel)));

  // ④ 유사 이름 제안을 둘 받아들인다.
  const suggest = await pageFor(context, page, 3);
  await expect(ux(suggest, K.chatFile)).toBeVisible();
  await expect(ux(suggest, K.productTable)).toBeVisible();
  await expect(ux(suggest, K.processButton)).toBeVisible();
  await submitChat(suggest, 'chat-android.txt');
  await expect(ux(suggest, K.bankFile)).toBeVisible();
  await pickFile(suggest, ux(suggest, K.bankFile), 'i2/bank-suggest.csv');
  await expect(ux(suggest, K.nameColumn)).toBeVisible();
  await expect(ux(suggest, K.amountColumn)).toBeVisible();
  await chooseBankColumns(suggest);
  await expect(ux(suggest, K.reconcileButton)).toBeVisible();
  await ux(suggest, K.reconcileButton).click();
  const hanul = unmatchedRow(suggest, '이하눌', HANUL_OTHERS);
  await expect(ux(hanul, K.suggestAccept)).toBeVisible();
  await ux(hanul, K.suggestAccept).click();
  const seojun = unmatchedRow(suggest, '서준', SEOJUN_OTHERS);
  await expect(ux(seojun, K.suggestAccept)).toBeVisible();
  await ux(seojun, K.suggestAccept).click();
  await expect(ux(suggest, K.paidGroup)).toContainText('손으로 이음');
  events.push(...(await dataLayerEvents(suggest)));

  // ⑤ 안내 문구를 복사하고, 꼬리말을 끄고 다시 복사한다.
  const reminder = await pageFor(context, page, 4);
  await expect(ux(reminder, K.chatFile)).toBeVisible();
  await expect(ux(reminder, K.productTable)).toBeVisible();
  await expect(ux(reminder, K.processButton)).toBeVisible();
  await submitChat(reminder, 'chat-android.txt');
  await expect(ux(reminder, K.bankFile)).toBeVisible();
  await pickFile(reminder, ux(reminder, K.bankFile), 'i2/bank-reminder.csv');
  await expect(ux(reminder, K.nameColumn)).toBeVisible();
  await expect(ux(reminder, K.amountColumn)).toBeVisible();
  await chooseBankColumns(reminder);
  await expect(ux(reminder, K.reconcileButton)).toBeVisible();
  await ux(reminder, K.reconcileButton).click();
  await expect(ux(reminder, K.reminderCopy)).toBeVisible();
  await ux(reminder, K.reminderCopy).click();
  await expect(ux(reminder, K.reminderCopied)).toBeVisible();
  await expect(ux(reminder, K.reminderFooter)).toBeVisible();
  await (await controlOf(reminder, K.reminderFooter, 'checkbox')).uncheck();
  await ux(reminder, K.reminderCopy).click();
  // 둘째 복사 이벤트는 클립보드 쓰기 뒤에 나서, 모이기를 기다린 뒤 값을 읽는다.
  await expect.poll(async () => (await dataLayerEvents(reminder, 'reminder_copy')).length).toBe(2);
  events.push(...(await dataLayerEvents(reminder)));

  expect(leaks(records, TERMS)).toEqual([]);
  expect(foreignScriptHosts(records, SITE_ORIGIN).filter((host) => host !== 'www.googletagmanager.com')).toEqual([]);
  // 이벤트가 하나도 없으면 아래 값 검사가 아무것도 보지 않고 통과하므로, 대화 처리 이벤트가 모였는지 먼저 본다.
  expect(events.map((event) => event.name)).toContain('chat_parsed');
  expect(badEventValues(events)).toEqual([]);
});

test('TC-group-buy-order-reconciler-i2-009 대화 처리와 내려받기 이벤트가 정해진 매개변수로 난다', async ({ page, context }) => {
  await page.goto('/');
  await expect(ux(page, K.consentAccept)).toBeVisible();
  await ux(page, K.consentAccept).click();

  // 페이지 1: PC csv 대화를 처리하고 내려받는다.
  await expect(ux(page, K.sourceChat)).toBeVisible();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();
  await submitChat(page, 'i2/chat-pc-ko.csv');
  await expect
    .poll(() => dataLayerEvents(page, 'chat_parsed'))
    .toEqual([evt('chat_parsed', { format: 'pc_csv', orders_bucket: '1-10', needs_check_ratio_bucket: '11-30' })]);
  await expect.poll(() => dataLayerEvents(page, 'input_processed')).toEqual([evt('input_processed', { source: 'chat' })]);
  expect(await dataLayerEvents(page, 'input_unreadable')).toEqual([]);
  await expect(ux(page, K.downloadButton)).toBeVisible();
  await clickDownload(page);
  await expect
    .poll(() => dataLayerEvents(page, 'order_sheet_download'))
    .toEqual([evt('order_sheet_download', { format: 'csv', people_bucket: '1-10' })]);
  expect(await dataLayerEvents(page, 'chat_parsed')).toHaveLength(1);
  expect(await dataLayerEvents(page, 'input_processed')).toHaveLength(1);

  // 페이지 2: 영어 PC txt 대화.
  const english = await pageFor(context, page, 1);
  await expect(ux(english, K.chatFile)).toBeVisible();
  await expect(ux(english, K.productTable)).toBeVisible();
  await expect(ux(english, K.processButton)).toBeVisible();
  await submitChat(english, 'i2/chat-pc-en.txt');
  await expect
    .poll(() => dataLayerEvents(english, 'chat_parsed'))
    .toEqual([evt('chat_parsed', { format: 'en_txt', orders_bucket: '1-10', needs_check_ratio_bucket: '11-30' })]);

  // 페이지 3: 카카오톡 대화가 아닌 txt.
  const unreadable = await pageFor(context, page, 2);
  await expect(ux(unreadable, K.chatFile)).toBeVisible();
  await expect(ux(unreadable, K.productTable)).toBeVisible();
  await expect(ux(unreadable, K.processButton)).toBeVisible();
  await submitChat(unreadable, 'not-kakao.txt');
  await expect(ux(unreadable, K.formatError)).toBeVisible();
  await expect
    .poll(() => dataLayerEvents(unreadable, 'chat_parsed'))
    .toEqual([evt('chat_parsed', { format: 'unknown', orders_bucket: '0', needs_check_ratio_bucket: '0' })]);
  await expect
    .poll(() => dataLayerEvents(unreadable, 'input_processed'))
    .toEqual([evt('input_processed', { source: 'chat' })]);
  await expect
    .poll(() => dataLayerEvents(unreadable, 'input_unreadable'))
    .toEqual([evt('input_unreadable', { source: 'chat' })]);
  expect(await dataLayerEvents(unreadable, 'order_sheet_download')).toEqual([]);
});

test('TC-group-buy-order-reconciler-i2-010 폼 응답 처리 이벤트가 정해진 매개변수로 난다', async ({ page, context }) => {
  await page.goto('/');
  await expect(ux(page, K.consentAccept)).toBeVisible();
  await ux(page, K.consentAccept).click();

  // 페이지 1: 폼 응답을 처리한다.
  await expect(ux(page, K.sourceForm)).toBeVisible();
  await chooseSource(page, 'form');
  await expect(ux(page, K.productTable)).toBeVisible();
  await fillProducts(page);
  await expect(ux(page, K.formFile)).toBeVisible();
  await pickFile(page, ux(page, K.formFile), 'i2/form-responses.csv');
  const orderColumns = ux(page, K.formOrderColumns);
  await expect(orderColumns).toBeVisible();
  const otherColumn = orderColumns.getByRole('checkbox', { name: '기타 주문', exact: true });
  await expect(otherColumn).toBeVisible();
  await otherColumn.check();
  await expect(ux(page, K.processButton)).toBeVisible();
  await ux(page, K.processButton).click();
  await expect(ux(page, K.orderSection)).toContainText('주문자 3명');
  await expect
    .poll(() => dataLayerEvents(page, 'form_parsed'))
    .toEqual([evt('form_parsed', { format: 'form_csv', orders_bucket: '1-10' })]);
  await expect.poll(() => dataLayerEvents(page, 'input_processed')).toEqual([evt('input_processed', { source: 'form' })]);
  expect(await dataLayerEvents(page, 'input_unreadable')).toEqual([]);
  expect(await dataLayerEvents(page, 'chat_parsed')).toEqual([]);

  // 페이지 2: 열 제목 줄이 없는 폼 CSV.
  const noHeader = await pageFor(context, page, 1);
  await expect(ux(noHeader, K.sourceForm)).toBeVisible();
  await chooseSource(noHeader, 'form');
  await expect(ux(noHeader, K.productTable)).toBeVisible();
  await fillProducts(noHeader);
  await expect(ux(noHeader, K.formFile)).toBeVisible();
  await pickFile(noHeader, ux(noHeader, K.formFile), 'i2/form-noheader.csv');
  await expect(noHeader.getByText(FORM_NOHEADER_ERROR).first()).toBeVisible();
  await expect
    .poll(() => dataLayerEvents(noHeader, 'form_parsed'))
    .toEqual([evt('form_parsed', { format: 'unknown', orders_bucket: '0' })]);
  await expect
    .poll(() => dataLayerEvents(noHeader, 'input_processed'))
    .toEqual([evt('input_processed', { source: 'form' })]);
  await expect
    .poll(() => dataLayerEvents(noHeader, 'input_unreadable'))
    .toEqual([evt('input_unreadable', { source: 'form' })]);
});

test('TC-group-buy-order-reconciler-i2-011 입금 대조·거래내역 실패·안내 문구 노출 이벤트가 난다', async ({ page }) => {
  test.slow();
  await page.goto('/');
  await expect(ux(page, K.consentAccept)).toBeVisible();
  await ux(page, K.consentAccept).click();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();
  await submitChat(page, 'chat-android.txt');

  // 붙여 넣은 글에서 표를 못 찾는다.
  await expect(ux(page, K.bankPaste)).toBeVisible();
  await ux(page, K.bankPaste).fill('오늘 저녁 입금 확인 부탁');
  await ux(page, K.bankPaste).blur();
  await expect(ux(page, K.bankError)).toContainText(PASTE_ERROR);
  await expect
    .poll(() => dataLayerEvents(page, 'bank_parse_failed'))
    .toEqual([evt('bank_parse_failed', { bank_format: 'paste', reason: 'no_table' })]);

  // 열 제목 줄이 없는 xlsx.
  await expect(ux(page, K.bankFile)).toBeVisible();
  await pickFile(page, ux(page, K.bankFile), 'i2/bank-noheader.xlsx');
  await expect
    .poll(() => dataLayerEvents(page, 'bank_parse_failed'))
    .toEqual([
      evt('bank_parse_failed', { bank_format: 'paste', reason: 'no_table' }),
      evt('bank_parse_failed', { bank_format: 'xlsx', reason: 'no_header' }),
    ]);

  // 거래내역이 아닌 txt(Playwright 는 accept 를 거치지 않는다).
  await pickFile(page, ux(page, K.bankFile), 'not-kakao.txt');
  await expect(ux(page, K.bankError)).toContainText('CSV, xls, xlsx 파일만 넣을 수 있어요.');
  await expect
    .poll(() => dataLayerEvents(page, 'bank_parse_failed'))
    .toEqual([
      evt('bank_parse_failed', { bank_format: 'paste', reason: 'no_table' }),
      evt('bank_parse_failed', { bank_format: 'xlsx', reason: 'no_header' }),
      evt('bank_parse_failed', { bank_format: 'unknown', reason: 'extension' }),
    ]);

  // xls 로 대조한다.
  await pickFile(page, ux(page, K.bankFile), 'i2/bank-header.xls');
  await expect(ux(page, K.nameColumn)).toBeVisible();
  await expect(ux(page, K.amountColumn)).toBeVisible();
  await chooseBankColumns(page);
  await expect(ux(page, K.reconcileButton)).toBeVisible();
  await ux(page, K.reconcileButton).click();
  const complete = [evt('reconcile_complete', { bank_format: 'xls', bank_preset: 'kb', unmatched_bucket: '1-3', unpaid_bucket: '1-3' })];
  const shown = [evt('reminder_shown', { unpaid_bucket: '1-3' })];
  await expect.poll(() => dataLayerEvents(page, 'reconcile_complete')).toEqual(complete);
  await expect.poll(() => dataLayerEvents(page, 'reminder_shown')).toEqual(shown);

  // 다시 누르거나 손으로 이어도 두 이벤트는 늘지 않는다.
  await ux(page, K.reconcileButton).click();
  const row = unmatchedRow(page, '최유나엄마', ['정도윤']);
  await expect(row).toBeVisible();
  const linkButton = ux(row, K.linkButton);
  await expect(linkButton).toBeVisible();
  await linkButton.click();
  await expect(ux(page, K.linkPicker)).toBeVisible();
  await linkTo(page, '최유나');
  await expect(ux(page, K.paidGroup)).toContainText('손으로 이음');
  expect(await dataLayerEvents(page, 'reconcile_complete')).toEqual(complete);
  expect(await dataLayerEvents(page, 'reminder_shown')).toEqual(shown);
  expect(await dataLayerEvents(page, 'bank_parse_failed')).toHaveLength(3);
});

test('TC-group-buy-order-reconciler-i2-012 유사 이름 제안 노출과 받아들임 이벤트가 난다', async ({ page }) => {
  await page.goto('/');
  await expect(ux(page, K.consentAccept)).toBeVisible();
  await ux(page, K.consentAccept).click();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();
  await submitChat(page, 'chat-android.txt');
  await expect(ux(page, K.bankFile)).toBeVisible();
  await pickFile(page, ux(page, K.bankFile), 'i2/bank-suggest.csv');
  await expect(ux(page, K.nameColumn)).toBeVisible();
  await expect(ux(page, K.amountColumn)).toBeVisible();
  await chooseBankColumns(page);
  await expect(ux(page, K.reconcileButton)).toBeVisible();
  await ux(page, K.reconcileButton).click();

  const shown = [evt('name_suggest_shown', { suggest_bucket: '4-10' })];
  await expect.poll(() => dataLayerEvents(page, 'name_suggest_shown')).toEqual(shown);
  await expect
    .poll(() => dataLayerEvents(page, 'reconcile_complete'))
    .toEqual([
      evt('reconcile_complete', { bank_format: 'csv', bank_preset: 'kb', unmatched_bucket: '4-10', unpaid_bucket: '4-10' }),
    ]);

  // 동작 나: 이하눌 행의 제안을 받아들인다.
  const hanul = unmatchedRow(page, '이하눌', HANUL_OTHERS);
  await expect(ux(hanul, K.suggestAccept)).toBeVisible();
  await ux(hanul, K.suggestAccept).click();
  await expect.poll(() => dataLayerEvents(page, 'name_suggest_accept')).toEqual([evt('name_suggest_accept')]);

  // 동작 다: 서준 행의 제안을 받아들인다.
  const seojun = unmatchedRow(page, '서준', SEOJUN_OTHERS);
  await expect(ux(seojun, K.suggestAccept)).toBeVisible();
  await ux(seojun, K.suggestAccept).click();
  await expect
    .poll(() => dataLayerEvents(page, 'name_suggest_accept'))
    .toEqual([evt('name_suggest_accept'), evt('name_suggest_accept')]);
  expect(await dataLayerEvents(page, 'name_suggest_shown')).toEqual(shown);
});

test('TC-group-buy-order-reconciler-i2-013 안내 문구 복사 이벤트가 꼬리말 상태와 함께 나고 복사 실패에는 나지 않는다', async ({ page, context }) => {
  test.slow();
  await page.goto('/');
  await expect(ux(page, K.consentAccept)).toBeVisible();
  await ux(page, K.consentAccept).click();

  // 페이지 1: 꼬리말을 켠 채 한 번, 끄고 한 번 복사한다.
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();
  await submitChat(page, 'chat-android.txt');
  await expect(ux(page, K.bankFile)).toBeVisible();
  await pickFile(page, ux(page, K.bankFile), 'i2/bank-reminder.csv');
  await expect(ux(page, K.nameColumn)).toBeVisible();
  await expect(ux(page, K.amountColumn)).toBeVisible();
  await chooseBankColumns(page);
  await expect(ux(page, K.reconcileButton)).toBeVisible();
  await ux(page, K.reconcileButton).click();
  await expect(ux(page, K.reminderCopy)).toBeVisible();
  await ux(page, K.reminderCopy).click();
  await expect(ux(page, K.reminderCopied)).toBeVisible();
  const footerOn = evt('reminder_copy', { footer: 'on', unpaid_bucket: '1-3' });
  await expect.poll(() => dataLayerEvents(page, 'reminder_copy')).toEqual([footerOn]);

  await expect(ux(page, K.reminderFooter)).toBeVisible();
  await (await controlOf(page, K.reminderFooter, 'checkbox')).uncheck();
  await ux(page, K.reminderCopy).click();
  await expect
    .poll(() => dataLayerEvents(page, 'reminder_copy'))
    .toEqual([footerOn, evt('reminder_copy', { footer: 'off', unpaid_bucket: '1-3' })]);

  // 페이지 2: 클립보드 쓰기가 늘 거부된다.
  const denied = await context.newPage();
  await denied.addInitScript(() => {
    Clipboard.prototype.writeText = () => Promise.reject(new Error('denied'));
  });
  await denied.goto('/');
  await expect(ux(denied, K.chatFile)).toBeVisible();
  await expect(ux(denied, K.productTable)).toBeVisible();
  await expect(ux(denied, K.processButton)).toBeVisible();
  await submitChat(denied, 'chat-android.txt');
  await expect(ux(denied, K.bankFile)).toBeVisible();
  await pickFile(denied, ux(denied, K.bankFile), 'i2/bank-reminder.csv');
  await expect(ux(denied, K.nameColumn)).toBeVisible();
  await expect(ux(denied, K.amountColumn)).toBeVisible();
  await chooseBankColumns(denied);
  await expect(ux(denied, K.reconcileButton)).toBeVisible();
  await ux(denied, K.reconcileButton).click();
  await expect(ux(denied, K.reminderCopy)).toBeVisible();
  await ux(denied, K.reminderCopy).click();
  await expect(ux(denied, K.reminderCopied)).toContainText(
    '복사하지 못했어요. 칸의 글을 길게 눌러 직접 복사해 주세요.',
  );
  // 문구와 글 선택의 순서를 명세가 정하지 않아 선택이 끝날 때까지 기다린다.
  await expect
    .poll(() =>
      ux(denied, K.reminderText).evaluate((el) => {
        const area = el as HTMLTextAreaElement;
        return area.selectionStart === 0 && area.selectionEnd === area.value.length && area.value.length > 0;
      }),
    )
    .toBe(true);
  expect(await dataLayerEvents(denied, 'reminder_copy')).toEqual([]);
});

test('TC-group-buy-order-reconciler-i2-014 꼬리말 링크로 처음 온 사용자가 동의하면 첫 방문 이벤트가 한 번 난다', async ({ browser }) => {
  // 컨텍스트 가: 저장소가 빈 채 꼬리말 링크로 와서 동의한다.
  const first = await freshContext(browser);
  await routeGtag(first);
  const firstPage = await first.newPage();
  await firstPage.goto('/?utm_source=reminder_footer');
  await expect(ux(firstPage, K.consentAccept)).toBeVisible();
  await ux(firstPage, K.consentAccept).click();
  await expect.poll(() => dataLayerEvents(firstPage, 'footer_first_visit')).toEqual([evt('footer_first_visit')]);

  // 컨텍스트 나: 저장소가 빈 채 꼬리말 없이 와서 동의한다.
  const second = await freshContext(browser);
  await routeGtag(second);
  const secondPage = await second.newPage();
  await secondPage.goto('/');
  await expect(ux(secondPage, K.consentAccept)).toBeVisible();
  await ux(secondPage, K.consentAccept).click();
  await expect.poll(() => consentValue(secondPage)).toBe('accept');
  await expect(ux(secondPage, K.consentBanner)).not.toBeVisible();
  expect(await dataLayerEvents(secondPage, 'footer_first_visit')).toEqual([]);

  // 컨텍스트 다: 이미 동의한 상태로 꼬리말 링크로 온다.
  const third = await freshContext(browser);
  await routeGtag(third);
  const thirdPage = await third.newPage();
  await thirdPage.addInitScript(() => {
    localStorage.setItem('gonggu-jangbu.consent', 'accept');
  });
  await thirdPage.goto('/?utm_source=reminder_footer');
  await expect(ux(thirdPage, K.chatFile)).toBeVisible();
  await expect(ux(thirdPage, K.consentBanner)).toHaveCount(0);
  expect(await dataLayerEvents(thirdPage, 'footer_first_visit')).toEqual([]);

  await first.close();
  await second.close();
  await third.close();
});

test('TC-group-buy-order-reconciler-i2-015 30명 한도 진입과 머리줄 진입의 가격 안내·사전 등록 이벤트가 갈린다', async ({ page, context }) => {
  test.slow();
  await page.goto('/');
  await expect(ux(page, K.consentAccept)).toBeVisible();
  await ux(page, K.consentAccept).click();

  // 동작 가: 31명 처리 뒤 구독 안내 버튼으로 가격 안내에 간다.
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();
  await submitChat(page, 'i2/chat-31.txt');
  await expect(ux(page, K.downloadButton)).toBeVisible();
  await clickDownload(page);
  await expect(ux(page, K.upgradeButton)).toBeVisible();
  await ux(page, K.upgradeButton).click();
  await expect(ux(page, K.pricingTitle)).toBeVisible();
  await expect(page).toHaveURL(/from=limit_30/);
  await expect(ux(page, K.emailInput)).toBeVisible();
  await ux(page, K.emailInput).fill('tc015a@example.com');
  await expect(ux(page, K.submitButton)).toBeVisible();
  await ux(page, K.submitButton).click();
  await expect(ux(page, K.doneMessage)).toContainText(DONE);

  await expect
    .poll(() => dataLayerEvents(page, 'order_sheet_download'))
    .toEqual([evt('order_sheet_download', { format: 'csv', people_bucket: '31+' })]);
  await expect.poll(() => dataLayerEvents(page, 'upgrade_click')).toEqual([evt('upgrade_click')]);
  await expect
    .poll(() => dataLayerEvents(page, 'pricing_view'))
    .toEqual([evt('pricing_view', { trigger: 'limit_30' })]);
  await expect.poll(() => dataLayerEvents(page, 'limit_pricing_view')).toEqual([evt('limit_pricing_view')]);
  await expect.poll(() => dataLayerEvents(page, 'preregister_submit')).toEqual([evt('preregister_submit')]);
  await expect
    .poll(() => dataLayerEvents(page, 'limit_preregister_submit'))
    .toEqual([evt('limit_preregister_submit')]);
  expect(await dataLayerJson(page)).not.toContain('tc015a@example.com');

  // 동작 나: 새 페이지에서 머리줄 링크로 가격 안내에 간다.
  const nav = await pageFor(context, page, 1);
  await expect(ux(nav, K.pricingLink)).toBeVisible();
  await ux(nav, K.pricingLink).click();
  await expect(ux(nav, K.pricingTitle)).toBeVisible();
  await expect(ux(nav, K.emailInput)).toBeVisible();
  await ux(nav, K.emailInput).fill('tc015b@example.com');
  await expect(ux(nav, K.submitButton)).toBeVisible();
  await ux(nav, K.submitButton).click();
  await expect(ux(nav, K.doneMessage)).toContainText(DONE);
  await expect.poll(() => dataLayerEvents(nav, 'pricing_view')).toEqual([evt('pricing_view', { trigger: 'nav' })]);
  await expect.poll(() => dataLayerEvents(nav, 'preregister_submit')).toEqual([evt('preregister_submit')]);
  expect(await dataLayerEvents(nav, 'limit_pricing_view')).toEqual([]);
  expect(await dataLayerEvents(nav, 'limit_preregister_submit')).toEqual([]);
});

test('TC-group-buy-order-reconciler-i2-016 동의 전이나 거절 뒤에는 새 흐름에서도 GA4 를 부르지 않는다', async ({ page, context }) => {
  test.slow();
  const records = recordContextRequests(context);
  await page.goto('/');

  // 배너를 누르지 않은 채 폼 응답을 처리하고 내려받는다.
  await expect(ux(page, K.consentBanner)).toBeVisible();
  await expect(ux(page, K.sourceForm)).toBeVisible();
  await chooseSource(page, 'form');
  await expect(ux(page, K.productTable)).toBeVisible();
  await fillProducts(page);
  await expect(ux(page, K.formFile)).toBeVisible();
  await pickFile(page, ux(page, K.formFile), 'i2/form-responses.csv');
  const orderColumns = ux(page, K.formOrderColumns);
  await expect(orderColumns).toBeVisible();
  const otherColumn = orderColumns.getByRole('checkbox', { name: '기타 주문', exact: true });
  await expect(otherColumn).toBeVisible();
  await otherColumn.check();
  await expect(ux(page, K.processButton)).toBeVisible();
  await ux(page, K.processButton).click();
  await expect(ux(page, K.orderSection)).toContainText('주문자 3명');
  await expect(ux(page, K.downloadButton)).toBeVisible();
  await clickDownload(page);
  expect(await dataLayerEvents(page)).toEqual([]);

  // 새 페이지(배너가 다시 뜬다)에서 거절하고 대조한 뒤 제안과 안내 문구를 쓴다.
  const rejected = await pageFor(context, page, 1);
  await expect(ux(rejected, K.consentReject)).toBeVisible();
  await ux(rejected, K.consentReject).click();
  await expect(ux(rejected, K.chatFile)).toBeVisible();
  await expect(ux(rejected, K.productTable)).toBeVisible();
  await expect(ux(rejected, K.processButton)).toBeVisible();
  await submitChat(rejected, 'chat-android.txt');
  await expect(ux(rejected, K.bankFile)).toBeVisible();
  await pickFile(rejected, ux(rejected, K.bankFile), 'i2/bank-suggest.csv');
  await expect(ux(rejected, K.nameColumn)).toBeVisible();
  await expect(ux(rejected, K.amountColumn)).toBeVisible();
  await chooseBankColumns(rejected);
  await expect(ux(rejected, K.reconcileButton)).toBeVisible();
  await ux(rejected, K.reconcileButton).click();
  const accept = ux(rejected, K.suggestAccept).first();
  await expect(accept).toBeVisible();
  await accept.click();
  await expect(ux(rejected, K.reminderCopy)).toBeVisible();
  await ux(rejected, K.reminderCopy).click();
  await expect(ux(rejected, K.reminderCopied)).toBeVisible();

  const gaHosts = records
    .map((record) => new URL(record.url).hostname)
    .filter((host) => host.endsWith('googletagmanager.com') || host.endsWith('google-analytics.com'));
  expect(gaHosts).toEqual([]);
  expect(await dataLayerEvents(page)).toEqual([]);
  expect(await dataLayerEvents(rejected)).toEqual([]);
  expect(await consentValue(rejected)).toBe('reject');
});
