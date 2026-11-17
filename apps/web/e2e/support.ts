// 인수 시험 공용 도우미. 단언은 두지 않는다(단언은 모두 test 몸 안에 있다).
// 요소는 data-ux-key 속성으로 찾고, 이벤트는 window.dataLayer 의 ['event', 이름, 매개변수] 항목으로 본다.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import type { APIRequestContext, BrowserContext, Locator, Page } from '@playwright/test';
import iconv from 'iconv-lite';

import { UX_KEYS } from '../lib/ux-keys';

export const K = {
  pricingLink: UX_KEYS.groupBuyOrderReconcilerI201PricingLink,
  consentBanner: UX_KEYS.groupBuyOrderReconcilerI201ConsentBanner,
  consentAccept: UX_KEYS.groupBuyOrderReconcilerI201ConsentAccept,
  consentReject: UX_KEYS.groupBuyOrderReconcilerI201ConsentReject,
  sourceChat: UX_KEYS.groupBuyOrderReconcilerI201SourceChat,
  sourceForm: UX_KEYS.groupBuyOrderReconcilerI201SourceForm,
  chatFile: UX_KEYS.groupBuyOrderReconcilerI201ChatFile,
  formFile: UX_KEYS.groupBuyOrderReconcilerI201FormFile,
  formNameColumn: UX_KEYS.groupBuyOrderReconcilerI201FormNameColumn,
  formOrderColumns: UX_KEYS.groupBuyOrderReconcilerI201FormOrderColumns,
  productTable: UX_KEYS.groupBuyOrderReconcilerI201ProductTable,
  processButton: UX_KEYS.groupBuyOrderReconcilerI201ProcessButton,
  formatError: UX_KEYS.groupBuyOrderReconcilerI201FormatError,
  limitNotice: UX_KEYS.groupBuyOrderReconcilerI201LimitNotice,
  limitTitle: UX_KEYS.groupBuyOrderReconcilerI201LimitTitle,
  limitText: UX_KEYS.groupBuyOrderReconcilerI201LimitText,
  upgradeButton: UX_KEYS.groupBuyOrderReconcilerI201UpgradeButton,
  orderSection: UX_KEYS.groupBuyOrderReconcilerI201OrderSection,
  downloadButton: UX_KEYS.groupBuyOrderReconcilerI201DownloadButton,
  needsCheckSection: UX_KEYS.groupBuyOrderReconcilerI201NeedsCheckSection,
  bankSection: UX_KEYS.groupBuyOrderReconcilerI201BankSection,
  bankFile: UX_KEYS.groupBuyOrderReconcilerI201BankFile,
  bankPaste: UX_KEYS.groupBuyOrderReconcilerI201BankPaste,
  bankError: UX_KEYS.groupBuyOrderReconcilerI201BankError,
  nameColumn: UX_KEYS.groupBuyOrderReconcilerI201NameColumn,
  amountColumn: UX_KEYS.groupBuyOrderReconcilerI201AmountColumn,
  reconcileButton: UX_KEYS.groupBuyOrderReconcilerI201ReconcileButton,
  reconcileSection: UX_KEYS.groupBuyOrderReconcilerI201ReconcileSection,
  unmatchedGroup: UX_KEYS.groupBuyOrderReconcilerI201UnmatchedGroup,
  suggestList: UX_KEYS.groupBuyOrderReconcilerI201SuggestList,
  suggestAccept: UX_KEYS.groupBuyOrderReconcilerI201SuggestAccept,
  linkButton: UX_KEYS.groupBuyOrderReconcilerI201LinkButton,
  linkPicker: UX_KEYS.groupBuyOrderReconcilerI201LinkPicker,
  linkConfirm: UX_KEYS.groupBuyOrderReconcilerI201LinkConfirm,
  mismatchGroup: UX_KEYS.groupBuyOrderReconcilerI201MismatchGroup,
  unpaidGroup: UX_KEYS.groupBuyOrderReconcilerI201UnpaidGroup,
  paidGroup: UX_KEYS.groupBuyOrderReconcilerI201PaidGroup,
  amountCheckGroup: UX_KEYS.groupBuyOrderReconcilerI201AmountCheckGroup,
  amountCheckTitle: UX_KEYS.groupBuyOrderReconcilerI201AmountCheckTitle,
  reminderSection: UX_KEYS.groupBuyOrderReconcilerI201ReminderSection,
  reminderTitle: UX_KEYS.groupBuyOrderReconcilerI201ReminderTitle,
  reminderText: UX_KEYS.groupBuyOrderReconcilerI201ReminderText,
  reminderFooter: UX_KEYS.groupBuyOrderReconcilerI201ReminderFooter,
  reminderCopy: UX_KEYS.groupBuyOrderReconcilerI201ReminderCopy,
  reminderCopied: UX_KEYS.groupBuyOrderReconcilerI201ReminderCopied,
  pricingTitle: UX_KEYS.groupBuyOrderReconcilerI202PricingTitle,
  emailInput: UX_KEYS.groupBuyOrderReconcilerI202EmailInput,
  submitButton: UX_KEYS.groupBuyOrderReconcilerI202SubmitButton,
  emailError: UX_KEYS.groupBuyOrderReconcilerI202EmailError,
  doneMessage: UX_KEYS.groupBuyOrderReconcilerI202DoneMessage,
} as const;

type UxKey = (typeof K)[keyof typeof K];

export function ux(scope: Page | Locator, key: UxKey): Locator {
  return scope.locator(`[data-ux-key="${key}"]`);
}

// 표본 파일은 TASK-0a 가 머지한 test/fixtures/ 를 읽기만 한다.
export function fixturePath(name: string): string {
  return fileURLToPath(new URL(`../test/fixtures/${name}`, import.meta.url));
}

export function fixtureText(name: string): string {
  return readFileSync(fixturePath(name), 'utf8');
}

export type UploadFile = string | { name: string; mimeType: string; buffer: Buffer };

// bank-euckr.csv 는 파일로 두지 않고 bank.csv 를 EUC-KR 바이트로 바꿔 넣는다.
export function bankEucKr(): UploadFile {
  return { name: 'bank-euckr.csv', mimeType: 'text/csv', buffer: iconv.encode(fixtureText('bank.csv'), 'euc-kr') };
}

export const GTAG_URL = 'https://www.googletagmanager.com/gtag/js*';

// gtag 스크립트 요청은 빈 스크립트로 돌려줘 밖으로 나가지 않게 한다.
export async function routeGtag(context: BrowserContext): Promise<void> {
  await context.route(GTAG_URL, (route) =>
    route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }),
  );
}

// 파일 고르기 요소가 input 이면 바로 넣고, 버튼이면 파일 선택 창을 열어 넣는다.
export async function pickFile(page: Page, trigger: Locator, file: UploadFile): Promise<void> {
  const files = typeof file === 'string' ? fixturePath(file) : file;
  const tag = await trigger.evaluate((el) => el.tagName);
  if (tag === 'INPUT') {
    await trigger.setInputFiles(files);
    return;
  }
  const chooser = page.waitForEvent('filechooser');
  await trigger.click();
  await (await chooser).setFiles(files);
}

// ① 단계: 대화 파일을 고르고 상품표를 넣은 뒤 「주문표 만들기」 를 누른다.
export async function submitChat(page: Page, chatFixture: string): Promise<void> {
  await pickFile(page, ux(page, K.chatFile), chatFixture);
  await ux(page, K.productTable).fill(fixtureText('products.txt'));
  await ux(page, K.processButton).click();
}

// 열 고르기 묶음 안 선택 칸을 주어진 열 이름으로 맞춘다. 이미 그 값이면 그대로 둔다.
export async function chooseColumn(page: Page, group: Locator, label: string): Promise<void> {
  // 열 고르기는 거래내역을 읽은 뒤에 나온다. 나타날 때까지 기다린 뒤 select 가 있는지 센다.
  await group.waitFor();
  const native = group.locator('select');
  if ((await native.count()) > 0) {
    await native.first().selectOption({ label });
    return;
  }
  const combobox = group.getByRole('combobox').first();
  if (((await combobox.textContent()) ?? '').includes(label)) return;
  await combobox.click();
  await page.getByRole('option', { name: label, exact: true }).click();
}

// ③ 단계: 거래내역 파일을 고르고 열을 맞춘 뒤 「입금 맞춰 보기」 를 누른다.
export async function reconcileWith(page: Page, bank: UploadFile): Promise<void> {
  await pickFile(page, ux(page, K.bankFile), bank);
  await chooseColumn(page, ux(page, K.nameColumn), '보낸분');
  await chooseColumn(page, ux(page, K.amountColumn), '입금액');
  await ux(page, K.reconcileButton).click();
}

// 주인 없는 입금 행 하나(그 입금자명이 든 행)의 「주문자에게 잇기」 버튼.
export function linkButtonOf(page: Page, depositor: string, otherDepositor: string): Locator {
  const button = ux(page, K.linkButton);
  return ux(page, K.unmatchedGroup)
    .locator('*')
    .filter({ hasText: depositor, hasNotText: otherDepositor })
    .filter({ has: button })
    .last()
    .locator(`[data-ux-key="${K.linkButton}"]`);
}

// 펼친 고르기 묶음에서 주문자를 고르고 「선택한 주문자에게 잇기」 를 누른다.
export async function linkTo(page: Page, orderer: string): Promise<void> {
  const picker = ux(page, K.linkPicker);
  const name = new RegExp(orderer);
  await picker.getByRole('button', { name }).or(picker.getByRole('radio', { name })).first().click();
  await ux(page, K.linkConfirm).click();
}

export type TrackedEvent = { name: string; params: Record<string, unknown> };

// window.dataLayer 에서 ['event', 이름, 매개변수] 항목만 꺼낸다. 매개변수가 없으면 빈 객체다.
export async function dataLayerEvents(page: Page, name?: string): Promise<TrackedEvent[]> {
  const events = await page.evaluate(() => {
    const layer = (window as unknown as { dataLayer?: unknown[] }).dataLayer ?? [];
    return layer
      .map((entry) => Array.prototype.slice.call(entry) as unknown[])
      .filter((args) => args[0] === 'event')
      .map((args) => ({
        name: String(args[1]),
        params: (args[2] && typeof args[2] === 'object' ? args[2] : {}) as Record<string, unknown>,
      }));
  });
  return name ? events.filter((event) => event.name === name) : events;
}

export async function dataLayerJson(page: Page): Promise<string> {
  return page.evaluate(() => {
    const layer = (window as unknown as { dataLayer?: unknown[] }).dataLayer ?? [];
    return JSON.stringify(layer.map((entry) => Array.prototype.slice.call(entry)));
  });
}

// 페이지가 보낸 모든 요청의 URL 과 본문을 모은다.
export function recordRequests(page: Page): string[] {
  const records: string[] = [];
  page.on('request', (request) => {
    records.push(request.url());
    const body = request.postData();
    if (body) records.push(body);
  });
  return records;
}

// 화면에 보이는 오늘 날짜(Asia/Seoul)를 YYYYMMDD 로.
export function todayYmd(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(new Date())
    .replaceAll('-', '');
}

export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 조각들이 이 순서로 나오는지 보는 정규식(사이 글자는 무엇이든 된다).
export function inOrder(parts: readonly string[]): RegExp {
  return new RegExp(parts.map(escapeRegExp).join('[\\s\\S]*?'));
}

// analytics-spec 7절 이벤트 열일곱 개의 허용 매개변수. 이벤트 이름 → 매개변수 이름 → 허용 값.
// 값이 없는 이벤트는 빈 객체다. 단언은 쓰는 쪽 시험 몸에서 한다.
export const EVENT_PARAMS: Record<string, Record<string, readonly string[]>> = {
  order_sheet_download: { format: ['csv'], people_bucket: ['1-10', '11-30', '31+'] },
  chat_parsed: {
    format: ['mobile_txt', 'pc_txt', 'pc_csv', 'en_txt', 'unknown'],
    orders_bucket: ['0', '1-10', '11-30', '31+'],
    needs_check_ratio_bucket: ['0', '1-10', '11-30', '31+'],
  },
  form_parsed: { format: ['form_csv', 'unknown'], orders_bucket: ['0', '1-10', '11-30', '31+'] },
  input_processed: { source: ['chat', 'form'] },
  input_unreadable: { source: ['chat', 'form'] },
  reconcile_complete: {
    bank_format: ['csv', 'xls', 'xlsx', 'paste'],
    unmatched_bucket: ['0', '1-3', '4-10', '11+'],
    unpaid_bucket: ['0', '1-3', '4-10', '11+'],
  },
  bank_parse_failed: { bank_format: ['csv', 'xls', 'xlsx', 'paste', 'unknown'] },
  name_suggest_shown: { suggest_bucket: ['1-3', '4-10', '11+'] },
  name_suggest_accept: {},
  reminder_shown: { unpaid_bucket: ['1-3', '4-10', '11+'] },
  reminder_copy: { footer: ['on', 'off'], unpaid_bucket: ['1-3', '4-10', '11+'] },
  footer_first_visit: {},
  pricing_view: { trigger: ['nav', 'limit_30'] },
  limit_pricing_view: {},
  upgrade_click: {},
  preregister_submit: {},
  limit_preregister_submit: {},
};

const EMULATOR = 'http://127.0.0.1:8080';
const PROJECT_PATH = 'projects/demo-gonggu-jangbu/databases/(default)/documents';

// 에뮬레이터가 떠 있지 않으면 연결 오류를 삼킨다. 훅이 예외로 끝나면 시험이 단언이 아니라 예외로 red 가 되기 때문이다.
// 에뮬레이터가 없을 때 사전 등록 시험은 아래 readPreregistrations 가 빈 목록을 내 단언에서 실패한다.
export async function clearEmulator(request: APIRequestContext): Promise<void> {
  await request.delete(`${EMULATOR}/emulator/v1/${PROJECT_PATH}`).catch(() => undefined);
}

export type PreregistrationDoc = { email?: string; source?: string };

export async function readPreregistrations(request: APIRequestContext): Promise<PreregistrationDoc[]> {
  const response = await request
    .get(`${EMULATOR}/v1/${PROJECT_PATH}/preregistrations`, {
      headers: { Authorization: 'Bearer owner' },
    })
    .catch(() => undefined);
  if (!response?.ok()) return [];
  const body = (await response.json()) as {
    documents?: { fields?: Record<string, { stringValue?: string }> }[];
  };
  return (body.documents ?? []).map((doc) => ({
    email: doc.fields?.email?.stringValue,
    source: doc.fields?.source?.stringValue,
  }));
}

export const PREREGISTER_PATH = '/documents/preregistrations';
