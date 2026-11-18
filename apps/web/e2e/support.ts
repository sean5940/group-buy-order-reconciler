// 인수 시험 공용 도우미. 단언은 두지 않는다(단언은 모두 test 몸 안에 있다).
// 요소는 data-ux-key 속성으로 찾고, 이벤트는 window.dataLayer 의 ['event', 이름, 매개변수] 항목으로 본다.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import type { APIRequestContext, Browser, BrowserContext, Download, Locator, Page } from '@playwright/test';
import iconv from 'iconv-lite';
import { read, utils } from 'xlsx';

import { contrastRatio } from '../lib/theme/tokens';
import { UX_KEYS } from '../lib/ux-keys';

export const K = {
  // 이 에픽(재디자인)이 새로 단 Key 로 바꾼 여섯. 1~3차 시험이 쓰던 이름은 그대로 두고 값만 바꿨다.
  pricingLink: UX_KEYS.epic2026111901PricingLink,
  consentBanner: UX_KEYS.epic2026111901ConsentBanner,
  consentText: UX_KEYS.epic2026111901ConsentText,
  consentAccept: UX_KEYS.epic2026111901ConsentAccept,
  consentReject: UX_KEYS.epic2026111901ConsentReject,
  toolLink: UX_KEYS.epic2026111902ToolLink,
  // 이 에픽이 새로 단 Key 중 1~3차 시험에 없던 것. 새 시험(redesign-*)만 쓴다.
  siteHeader: UX_KEYS.epic2026111901SiteHeader,
  brand: UX_KEYS.epic2026111901Brand,
  pageBody: UX_KEYS.epic2026111901PageBody,
  valueLine: UX_KEYS.epic2026111901ValueLine,
  pricingSiteHeader: UX_KEYS.epic2026111902SiteHeader,
  pricingBrand: UX_KEYS.epic2026111902Brand,
  // 3차 Key. 3차 화면이 쓰는 나머지 요소는 모두 이 값으로 찾는다.
  orderSource: UX_KEYS.groupBuyOrderReconcilerI301OrderSource,
  sourceChat: UX_KEYS.groupBuyOrderReconcilerI301SourceChat,
  sourceForm: UX_KEYS.groupBuyOrderReconcilerI301SourceForm,
  chatFile: UX_KEYS.groupBuyOrderReconcilerI301ChatFile,
  chatPaste: UX_KEYS.groupBuyOrderReconcilerI301ChatPaste,
  formFile: UX_KEYS.groupBuyOrderReconcilerI301FormFile,
  formOrderColumns: UX_KEYS.groupBuyOrderReconcilerI301FormOrderColumns,
  formOrderColumnsTitle: UX_KEYS.groupBuyOrderReconcilerI301FormOrderColumnsTitle,
  productTable: UX_KEYS.groupBuyOrderReconcilerI301ProductTable,
  processButton: UX_KEYS.groupBuyOrderReconcilerI301ProcessButton,
  orderSection: UX_KEYS.groupBuyOrderReconcilerI301OrderSection,
  orderTitle: UX_KEYS.groupBuyOrderReconcilerI301OrderTitle,
  downloadXlsxButton: UX_KEYS.groupBuyOrderReconcilerI301DownloadXlsxButton,
  downloadButton: UX_KEYS.groupBuyOrderReconcilerI301DownloadButton,
  upsellNotice: UX_KEYS.groupBuyOrderReconcilerI301UpsellNotice,
  upsellTitle: UX_KEYS.groupBuyOrderReconcilerI301UpsellTitle,
  upsellText: UX_KEYS.groupBuyOrderReconcilerI301UpsellText,
  upsellButton: UX_KEYS.groupBuyOrderReconcilerI301UpsellButton,
  needsCheckSection: UX_KEYS.groupBuyOrderReconcilerI301NeedsCheckSection,
  needsCheckTitle: UX_KEYS.groupBuyOrderReconcilerI301NeedsCheckTitle,
  bankSection: UX_KEYS.groupBuyOrderReconcilerI301BankSection,
  bankTitle: UX_KEYS.groupBuyOrderReconcilerI301BankTitle,
  bankFile: UX_KEYS.groupBuyOrderReconcilerI301BankFile,
  bankPaste: UX_KEYS.groupBuyOrderReconcilerI301BankPaste,
  bankError: UX_KEYS.groupBuyOrderReconcilerI301BankError,
  bankPreset: UX_KEYS.groupBuyOrderReconcilerI301BankPreset,
  nameColumn: UX_KEYS.groupBuyOrderReconcilerI301NameColumn,
  nameColumnLabel: UX_KEYS.groupBuyOrderReconcilerI301NameColumnLabel,
  amountColumn: UX_KEYS.groupBuyOrderReconcilerI301AmountColumn,
  amountColumnLabel: UX_KEYS.groupBuyOrderReconcilerI301AmountColumnLabel,
  reconcileButton: UX_KEYS.groupBuyOrderReconcilerI301ReconcileButton,
  reconcileSection: UX_KEYS.groupBuyOrderReconcilerI301ReconcileSection,
  reconcileTitle: UX_KEYS.groupBuyOrderReconcilerI301ReconcileTitle,
  unmatchedGroup: UX_KEYS.groupBuyOrderReconcilerI301UnmatchedGroup,
  unmatchedTitle: UX_KEYS.groupBuyOrderReconcilerI301UnmatchedTitle,
  mismatchGroup: UX_KEYS.groupBuyOrderReconcilerI301MismatchGroup,
  mismatchTitle: UX_KEYS.groupBuyOrderReconcilerI301MismatchTitle,
  unpaidGroup: UX_KEYS.groupBuyOrderReconcilerI301UnpaidGroup,
  unpaidTitle: UX_KEYS.groupBuyOrderReconcilerI301UnpaidTitle,
  paidGroup: UX_KEYS.groupBuyOrderReconcilerI301PaidGroup,
  paidTitle: UX_KEYS.groupBuyOrderReconcilerI301PaidTitle,
  pricingTitle: UX_KEYS.groupBuyOrderReconcilerI302PricingTitle,
  freeTitle: UX_KEYS.groupBuyOrderReconcilerI302FreeTitle,
  paidPlanTitle: UX_KEYS.groupBuyOrderReconcilerI302PaidTitle,
  emailInput: UX_KEYS.groupBuyOrderReconcilerI302EmailInput,
  submitButton: UX_KEYS.groupBuyOrderReconcilerI302SubmitButton,
  emailError: UX_KEYS.groupBuyOrderReconcilerI302EmailError,
  offlineMessage: UX_KEYS.groupBuyOrderReconcilerI302OfflineMessage,
  // 3차에 없어 2차 Key 로 남는 것(2차 시험이 쓴다).
  formNameColumn: UX_KEYS.groupBuyOrderReconcilerI201FormNameColumn,
  formatError: UX_KEYS.groupBuyOrderReconcilerI201FormatError,
  limitNotice: UX_KEYS.groupBuyOrderReconcilerI201LimitNotice,
  limitTitle: UX_KEYS.groupBuyOrderReconcilerI201LimitTitle,
  limitText: UX_KEYS.groupBuyOrderReconcilerI201LimitText,
  upgradeButton: UX_KEYS.groupBuyOrderReconcilerI201UpgradeButton,
  suggestList: UX_KEYS.groupBuyOrderReconcilerI201SuggestList,
  suggestAccept: UX_KEYS.groupBuyOrderReconcilerI201SuggestAccept,
  linkButton: UX_KEYS.groupBuyOrderReconcilerI201LinkButton,
  linkPicker: UX_KEYS.groupBuyOrderReconcilerI201LinkPicker,
  linkConfirm: UX_KEYS.groupBuyOrderReconcilerI201LinkConfirm,
  amountCheckGroup: UX_KEYS.groupBuyOrderReconcilerI201AmountCheckGroup,
  amountCheckTitle: UX_KEYS.groupBuyOrderReconcilerI201AmountCheckTitle,
  reminderSection: UX_KEYS.groupBuyOrderReconcilerI201ReminderSection,
  reminderTitle: UX_KEYS.groupBuyOrderReconcilerI201ReminderTitle,
  reminderText: UX_KEYS.groupBuyOrderReconcilerI201ReminderText,
  reminderFooter: UX_KEYS.groupBuyOrderReconcilerI201ReminderFooter,
  reminderCopy: UX_KEYS.groupBuyOrderReconcilerI201ReminderCopy,
  reminderCopied: UX_KEYS.groupBuyOrderReconcilerI201ReminderCopied,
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

export const SITE_ORIGIN = 'http://127.0.0.1:4173';

// 클립보드를 읽고 쓰는 시험을 위해 사이트 출처에 권한을 준다.
export async function grantClipboard(context: BrowserContext): Promise<void> {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: SITE_ORIGIN });
}

// 0 번째는 열려 있는 첫 페이지를 쓰고, 그 뒤는 같은 컨텍스트에서 새 페이지를 열어 처음 화면으로 간다.
export async function pageFor(context: BrowserContext, first: Page, index: number): Promise<Page> {
  if (index === 0) return first;
  const next = await context.newPage();
  await next.goto('/');
  return next;
}

// Key 요소 안에 그 역할의 요소가 있으면 안쪽을, 없으면 Key 요소 자체를 돌려준다.
// 라디오·체크 칸·선택 목록에 Key 가 입력 요소에 달리든 감싸는 요소에 달리든 같은 방식으로 다루려는 것이다.
export async function controlOf(
  page: Page,
  key: UxKey,
  role: 'radio' | 'checkbox' | 'combobox' | 'button',
): Promise<Locator> {
  const holder = ux(page, key);
  const inner = holder.getByRole(role);
  return (await inner.count()) > 0 ? inner.first() : holder;
}

export async function chooseSource(page: Page, source: 'chat' | 'form'): Promise<void> {
  const control = await controlOf(page, source === 'chat' ? K.sourceChat : K.sourceForm, 'radio');
  await control.check();
}

export async function fillProducts(page: Page, name = 'products.txt'): Promise<void> {
  await ux(page, K.productTable).fill(fixtureText(name));
}

// 「<형식 이름> 대화, 메시지 12개」 로 시작하는 요약. 「모바일 txt」 가 「영어 모바일 txt」 요약에 걸리지 않게 앞 글자를 본다.
export function formatSummary(page: Page, format: string): Locator {
  return page.getByText(new RegExp(`(?<!영어 )${escapeRegExp(format)} 대화, 메시지 12개`)).first();
}

// scope 안에서 include 글을 모두 품고 exclude 글은 하나도 품지 않은 가장 바깥 요소 하나.
export function itemWith(scope: Locator, include: readonly string[], exclude: readonly string[] = []): Locator {
  let item = scope.locator('*');
  for (const text of include) item = item.filter({ hasText: text });
  for (const text of exclude) item = item.filter({ hasNotText: text });
  return item.first();
}

// 선택 목록이 지금 보여 주는 글. 네이티브 select 면 선택된 option 글, 아니면 combobox 글이다.
export async function selectedOption(group: Locator): Promise<string> {
  const isSelect = await group.evaluate((el) => el.tagName === 'SELECT');
  const native = isSelect ? group : group.locator('select').first();
  if (isSelect || (await native.count()) > 0) {
    return native.evaluate((el) => (el as HTMLSelectElement).selectedOptions[0]?.textContent?.trim() ?? '');
  }
  return ((await group.getByRole('combobox').first().textContent()) ?? '').trim();
}

// 「거래내역 N건을 읽었어요」 의 N. 글이 아직 없으면 null.
export async function bankReadCount(section: Locator): Promise<number | null> {
  const match = /거래내역 (\d+)건을 읽었어요/.exec((await section.textContent()) ?? '');
  return match ? Number(match[1]) : null;
}

export async function chooseBankColumns(page: Page): Promise<void> {
  await chooseColumn(page, ux(page, K.nameColumn), '보낸분');
  await chooseColumn(page, ux(page, K.amountColumn), '입금액');
}

export async function bodyText(page: Page): Promise<string> {
  return page.evaluate(() => document.body.innerText);
}

export function presentTerms(text: string, terms: readonly string[]): string[] {
  return terms.filter((term) => text.includes(term));
}

// E2 「화면 어디에도 없어야 하는 값」: 폼 응답에서 고르지 않은 열의 값.
export const FORM_FORBIDDEN = [
  '010-1234-5678',
  '010-2222-3333',
  '010-3333-4444',
  '010-5555-6666',
  '010-7777-8888',
  '망원로',
  '호수로',
  '센텀로',
  '동성로',
  '용봉로',
  '오후 9:00:00',
] as const;

// 주인 없는 입금 행 하나. 그 입금자명이 들었고 다른 입금자명은 없으면서 「주문자에게 잇기」 버튼을 품은 가장 바깥 요소다.
// 제안 상자가 행 안에 있든 행을 감싼 요소 안에 있든 함께 잡히게 가장 바깥 요소를 고른다.
export function unmatchedRow(page: Page, depositor: string, others: readonly string[]): Locator {
  let row = ux(page, K.unmatchedGroup).locator('*').filter({ hasText: depositor });
  for (const other of others) row = row.filter({ hasNotText: other });
  return row.filter({ has: ux(page, K.linkButton) }).first();
}

export async function readClipboard(page: Page): Promise<string> {
  return page.evaluate(() => navigator.clipboard.readText());
}

// E5 안내 문구 칸의 처음 글. 꼬리말이 꺼지면 앞 여섯 줄이다.
export function reminderLines(origin: string, footer: boolean): string {
  const lines = [
    '공구 입금 안내드려요.',
    '아래 분들은 아직 입금이 확인되지 않았어요.',
    '김민지 님 111,000원',
    '최유나 님 30,000원',
    '박서준 님 22,000원',
    '입금하신 분은 말씀해 주세요.',
  ];
  if (footer) lines.push(`공구장부로 정리했어요 ${origin}/?utm_source=reminder_footer`);
  return lines.join('\n');
}

export async function pageOrigin(page: Page): Promise<string> {
  return page.evaluate(() => location.origin);
}

const BANK_PRESETS: readonly string[] = ['kakaobank', 'tossbank', 'kb', 'shinhan', 'woori', 'hana', 'nh', 'none'];

// 2차 analytics-spec 7절 이벤트 열일곱 개에 3차 analytics-spec 이벤트를 합친 스물다섯 개의 허용 매개변수.
// 이벤트 이름 → 매개변수 이름 → 허용 값. 값이 없는 이벤트는 빈 객체다. 단언은 쓰는 쪽 시험 몸에서 한다.
export const EVENT_PARAMS: Record<string, Record<string, readonly string[]>> = {
  order_sheet_download: { format: ['csv', 'xlsx'], people_bucket: ['1-10', '11-30', '31+'] },
  order_sheet_xlsx_download: {},
  bank_parsed: { bank_format: ['csv', 'xls', 'xlsx', 'paste'], bank_preset: BANK_PRESETS },
  bank_preset_recognized: {},
  bank_columns_edit: { bank_preset: BANK_PRESETS.filter((preset) => preset !== 'none') },
  bank_input_attempt: {},
  bank_encrypted_fail: {},
  upsell_pricing_view: {},
  upsell_preregister_submit: {},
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
    bank_preset: BANK_PRESETS,
    unmatched_bucket: ['0', '1-3', '4-10', '11+'],
    unpaid_bucket: ['0', '1-3', '4-10', '11+'],
  },
  bank_parse_failed: {
    bank_format: ['csv', 'xls', 'xlsx', 'paste', 'unknown'],
    reason: ['encrypted', 'no_header', 'no_table', 'extension', 'unreadable'],
  },
  name_suggest_shown: { suggest_bucket: ['1-3', '4-10', '11+'] },
  name_suggest_accept: {},
  reminder_shown: { unpaid_bucket: ['1-3', '4-10', '11+'] },
  reminder_copy: { footer: ['on', 'off'], unpaid_bucket: ['1-3', '4-10', '11+'] },
  footer_first_visit: {},
  pricing_view: { trigger: ['nav', 'limit_30', 'sheet_upsell'] },
  limit_pricing_view: {},
  upgrade_click: { trigger: ['sheet_upsell'] },
  preregister_submit: {},
  limit_preregister_submit: {},
};

export type BankFailReason = 'encrypted' | 'no_header' | 'extension' | 'unreadable' | 'no_table';

// E3: 거래내역을 읽지 못했을 때 bank_error 에 보이는 문구. 키는 bank_parse_failed 의 reason 값과 같다.
export const BANK_ERROR_TEXT: Record<BankFailReason, string> = {
  encrypted:
    '암호가 걸린 파일이라 열 수 없어요. 은행 앱에서 암호 없이 다시 받거나, CSV 파일로 받거나, 거래내역 표를 복사해 아래 칸에 붙여 넣어 주세요.',
  no_header: '거래내역에서 열 제목 줄을 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.',
  extension: 'CSV, xls, xlsx 파일만 넣을 수 있어요.',
  unreadable:
    '파일을 읽지 못했어요. 파일이 깨졌을 수 있어요. 은행 앱에서 다시 받거나 거래내역 표를 복사해 아래 칸에 붙여 넣어 주세요.',
  no_table: '거래내역에서 표를 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.',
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

// 기대하는 이벤트 한 줄. 매개변수가 없는 이벤트는 빈 객체다.
export function evt(name: string, params: Record<string, unknown> = {}): TrackedEvent {
  return { name, params };
}

// 「내려받기」 버튼을 누르고 내려받기가 시작될 때까지 기다린다.
export async function clickDownload(page: Page): Promise<void> {
  const downloading = page.waitForEvent('download');
  await ux(page, K.downloadButton).click();
  await downloading;
}

// 아무 단추나 누르고 내려받기가 시작될 때까지 기다려 내려받기 객체를 돌려준다.
export async function clickAndDownload(trigger: Locator): Promise<Download> {
  const downloading = trigger.page().waitForEvent('download');
  await trigger.click();
  return downloading;
}

export async function downloadBytes(download: Download): Promise<Buffer> {
  return readFileSync(await download.path());
}

// CSV 가 수식으로 읽히지 않게 앞에 붙인 작은따옴표를 뗀다.
export function unguard(text: string): string {
  return text.startsWith("'") ? text.slice(1) : text;
}

// 따옴표를 아는 쉼표 분리. 따옴표 안의 쉼표와 두 겹 따옴표를 처리한다.
function splitCsvLine(line: string): string[] {
  const chars = [...line];
  const cells: string[] = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < chars.length; index += 1) {
    const char = chars[index] ?? '';
    if (quoted) {
      if (char === '"' && chars[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      cells.push(cell);
      cell = '';
    } else {
      cell += char;
    }
  }
  cells.push(cell);
  return cells;
}

// 내려받은 CSV 를 빈 줄로 나뉜 묶음, 줄, 칸 순서로 나눈다. BOM 3바이트와 끝 줄바꿈은 뗀다.
export function csvBlocks(bytes: Buffer): string[][][] {
  const body = bytes.subarray(3).toString('utf8').replace(/\r\n$/, '');
  return body.split('\r\n\r\n').map((block) => block.split('\r\n').map(splitCsvLine));
}

export type GridCell = { text: string; type: string };

// 내려받은 xlsx 를 SheetJS 로 다시 읽어 시트마다 칸 글자와 칸 형식(t)의 격자로 만든다. 빈 칸은 글자 ''·형식 '' 이다.
export function readXlsx(bytes: Buffer): { names: string[]; grids: Record<string, GridCell[][]> } {
  const book = read(bytes, { type: 'buffer' });
  const grids: Record<string, GridCell[][]> = {};
  for (const name of book.SheetNames) {
    const sheet = book.Sheets[name];
    const ref = sheet?.['!ref'];
    const grid: GridCell[][] = [];
    if (sheet && ref) {
      const range = utils.decode_range(ref);
      for (let r = range.s.r; r <= range.e.r; r += 1) {
        const row: GridCell[] = [];
        for (let c = range.s.c; c <= range.e.c; c += 1) {
          const cell = sheet[utils.encode_cell({ r, c })];
          row.push(cell ? { text: String(cell.v ?? ''), type: cell.t } : { text: '', type: '' });
        }
        grid.push(row);
      }
    }
    grids[name] = grid;
  }
  return { names: [...book.SheetNames], grids };
}

// 첫 행에서 그 머리의 열을 찾아 모든 행에서 뺀다. 그 머리가 없으면 그대로 돌려준다.
export function withoutColumn(rows: string[][], header: string): string[][] {
  const index = rows[0]?.indexOf(header) ?? -1;
  if (index < 0) return rows;
  return rows.map((row) => row.filter((_, column) => column !== index));
}

export type RequestRecord = { url: string; decodedUrl: string; resourceType: string; method: string; body: string };

// 컨텍스트 안 모든 페이지의 요청을 모은다. 본문은 UTF-8 글로 푼다.
export function recordContextRequests(context: BrowserContext): RequestRecord[] {
  const records: RequestRecord[] = [];
  context.on('request', (request) => {
    let decodedUrl = request.url();
    try {
      decodedUrl = decodeURIComponent(request.url());
    } catch {
      // 퍼센트 부호가 깨진 URL 은 원문을 그대로 둔다.
    }
    records.push({
      url: request.url(),
      decodedUrl,
      resourceType: request.resourceType(),
      method: request.method(),
      body: request.postDataBuffer()?.toString('utf8') ?? '',
    });
  });
  return records;
}

// URL 원문·퍼센트 디코딩 값·본문 가운데 어디든 term 이 들었으면 `term -> url` 로 모은다.
export function leaks(records: readonly RequestRecord[], terms: readonly string[]): string[] {
  return terms.flatMap((term) =>
    records
      .filter(
        (record) => record.url.includes(term) || record.decodedUrl.includes(term) || record.body.includes(term),
      )
      .map((record) => `${term} -> ${record.url.slice(0, 200)}`),
  );
}

// 자원 종류가 script 이고 출처가 origin 과 다른 요청의 호스트.
export function foreignScriptHosts(records: readonly RequestRecord[], origin: string): string[] {
  return records
    .filter((record) => record.resourceType === 'script' && new URL(record.url).origin !== origin)
    .map((record) => new URL(record.url).hostname);
}

// 호스트가 googletagmanager.com 이나 google-analytics.com 으로 끝나는 요청의 URL.
export function googleHosts(records: readonly RequestRecord[]): string[] {
  return records
    .filter((record) => {
      const host = new URL(record.url).hostname;
      return host.endsWith('googletagmanager.com') || host.endsWith('google-analytics.com');
    })
    .map((record) => record.url);
}

// 자원 종류가 script 이고 출처가 origin 과 같은 요청의 경로.
export function sameOriginScriptPaths(records: readonly RequestRecord[], origin: string): string[] {
  return records
    .filter((record) => record.resourceType === 'script' && new URL(record.url).origin === origin)
    .map((record) => new URL(record.url).pathname);
}

// 이름이나 매개변수 값이 EVENT_PARAMS 표에 없는 이벤트를 `이름.키=값` 으로 모은다. 이름이 표에 없으면 이름만 적는다.
export function badEventValues(events: readonly TrackedEvent[]): string[] {
  return events.flatMap((event) => {
    const allowed = EVENT_PARAMS[event.name];
    if (!allowed) return [event.name];
    return Object.entries(event.params)
      .filter(([key, value]) => !(allowed[key] ?? []).includes(String(value)))
      .map(([key, value]) => `${event.name}.${key}=${String(value)}`);
  });
}

// 시험 설정과 같은 값으로 저장소가 빈 새 브라우저 컨텍스트를 만든다(browser.newContext() 는 프로젝트 use 를 받지 않는다).
export async function freshContext(browser: Browser): Promise<BrowserContext> {
  return browser.newContext({
    baseURL: SITE_ORIGIN,
    viewport: { width: 390, height: 844 },
    timezoneId: 'Asia/Seoul',
    locale: 'ko-KR',
    acceptDownloads: true,
  });
}

// 재디자인 시험이 도는 두 화면 크기. 기본 390×844 와 별개로 컨텍스트 옵션으로 준다.
export const VIEWPORT = {
  phone: { width: 375, height: 667 },
  wide: { width: 1280, height: 800 },
} as const;

// freshContext 와 같은 설정에 화면 크기와 밝기 모드를 얹어 컨텍스트를 만들고 gtag 요청을 막는다.
export async function contextFor(
  browser: Browser,
  { viewport, colorScheme = 'light' }: { viewport: { width: number; height: number }; colorScheme?: 'light' | 'dark' },
): Promise<BrowserContext> {
  const context = await browser.newContext({
    baseURL: SITE_ORIGIN,
    viewport,
    colorScheme,
    timezoneId: 'Asia/Seoul',
    locale: 'ko-KR',
    acceptDownloads: true,
  });
  await routeGtag(context);
  return context;
}

// 2차 TC-002 동작: 폼 응답 표본에서 「기타 주문」 열을 골라 주문표를 만든다. 단언은 쓰는 시험 몸에서 한다.
export async function submitFormSample(page: Page): Promise<void> {
  await chooseSource(page, 'form');
  await fillProducts(page);
  await pickFile(page, ux(page, K.formFile), 'i2/form-responses.csv');
  await ux(page, K.formOrderColumns).getByRole('checkbox', { name: '기타 주문', exact: true }).check();
  await ux(page, K.processButton).click();
}

export async function consentValue(page: Page): Promise<string | null> {
  return page.evaluate(() => localStorage.getItem('gonggu-jangbu.consent'));
}

export type Rgb = readonly [number, number, number];

// 계산된 색 글자에서 빨강·초록·파랑 채널을 읽는다. 쉼표 꼴과 공백 꼴을 모두 받고 알파는 보지 않는다. 못 읽으면 null.
export function parseRgb(css: string): Rgb | null {
  const match = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(css.trim());
  if (!match) return null;
  return [Math.round(Number(match[1])), Math.round(Number(match[2])), Math.round(Number(match[3]))];
}

// 계산된 색 글자를 대문자 #RRGGBB 로 바꾼다. 못 읽으면 `unparsed:<원문>` 을 돌려줘 기대값과 다르게 비교되게 한다.
export function hexOf(css: string): string {
  const rgb = parseRgb(css);
  if (!rgb) return `unparsed:${css}`;
  return `#${rgb.map((channel) => channel.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

// 색상각(0~360도). 색을 못 읽은 null 이면 NaN 이라 이 값을 비교하는 단언이 실패한다.
export function hueOf(rgb: Rgb | null): number {
  if (!rgb) return Number.NaN;
  const [red, green, blue] = [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255];
  const max = Math.max(red, green, blue);
  const delta = max - Math.min(red, green, blue);
  if (delta === 0) return 0;
  let sector: number;
  if (max === red) sector = ((green - blue) / delta) % 6;
  else if (max === green) sector = (blue - red) / delta + 2;
  else sector = (red - green) / delta + 4;
  const hue = sector * 60;
  return hue < 0 ? hue + 360 : hue;
}

// 두 색상각의 차이. 원 위의 짧은 쪽이라 0~180 이다.
export function hueGap(first: number, second: number): number {
  const diff = Math.abs(first - second) % 360;
  return Math.min(diff, 360 - diff);
}

// WCAG 2 대비. 색을 못 읽거나 contrastRatio 가 던지면 0 을 돌려줘 예외 대신 단언이 실패하게 한다.
export function contrastOf(foregroundCss: string, backgroundCss: string): number {
  try {
    return contrastRatio(hexOf(foregroundCss), hexOf(backgroundCss));
  } catch {
    return 0;
  }
}

// 요소의 계산된 스타일 속성 값. 속성 이름은 CSS 이름(`border-top-color`)으로 준다.
export async function styleOf(locator: Locator, props: readonly string[]): Promise<Record<string, string>> {
  return locator.evaluate((el, names) => {
    const style = getComputedStyle(el);
    return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name)]));
  }, [...props]);
}

// 요소에서 조상으로 올라가며 처음 만나는 불투명(알파 1) background-color. 끝까지 없으면 ''.
export async function backgroundOf(locator: Locator): Promise<string> {
  return locator.evaluate((el) => {
    for (let node: Element | null = el; node; node = node.parentElement) {
      const css = getComputedStyle(node).backgroundColor;
      const parts = (/^rgba?\(([^)]*)\)/.exec(css)?.[1] ?? '').split(/[\s,/]+/).filter(Boolean);
      const alpha = parts.length > 3 ? Number(parts[3]) : 1;
      if (parts.length >= 3 && alpha === 1) return css;
    }
    return '';
  });
}

// 페이지 바탕: body 의 background-color. 투명이면 html 의 값을 쓴다.
export async function pageBackground(page: Page): Promise<string> {
  return page.evaluate(() => {
    const body = getComputedStyle(document.body).backgroundColor;
    const parts = (/^rgba?\(([^)]*)\)/.exec(body)?.[1] ?? '').split(/[\s,/]+/).filter(Boolean);
    const clear = body === 'transparent' || (parts.length > 3 && Number(parts[3]) === 0);
    return clear ? getComputedStyle(document.documentElement).backgroundColor : body;
  });
}

// scope 안에서 직접 가진 글자가 10자 이상인 첫 요소의 글자색과 바탕. 스크립트·스타일 태그와 크기 0 요소는 건너뛴다.
export async function proseColors(scope: Locator): Promise<{ text: string; color: string; background: string }> {
  return scope.evaluate((root) => {
    const solidBackground = (el: Element): string => {
      for (let node: Element | null = el; node; node = node.parentElement) {
        const css = getComputedStyle(node).backgroundColor;
        const parts = (/^rgba?\(([^)]*)\)/.exec(css)?.[1] ?? '').split(/[\s,/]+/).filter(Boolean);
        const alpha = parts.length > 3 ? Number(parts[3]) : 1;
        if (parts.length >= 3 && alpha === 1) return css;
      }
      return '';
    };
    for (const el of [root, ...Array.from(root.querySelectorAll('*'))]) {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(el.tagName)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      const own = Array.from(el.childNodes)
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent ?? '')
        .join('')
        .trim();
      if (own.length >= 10) return { text: own.slice(0, 40), color: getComputedStyle(el).color, background: solidBackground(el) };
    }
    return { text: '', color: '', background: '' };
  });
}

// from 에서 Tab 을 max 번까지 눌러 target 안 요소에 포커스가 닿으면 true. 못 닿으면 Shift+Tab 으로 같은 횟수를 다시 해 보고, 그래도 못 닿으면 false.
// 칸 순서가 바뀌어도 키보드로 닿는지만 보려는 것이라 방향 두 가지를 모두 시도한다.
export async function focusByKeyboard(page: Page, from: Locator, target: Locator, max = 20): Promise<boolean> {
  for (const key of ['Tab', 'Shift+Tab']) {
    await from.focus();
    for (let step = 0; step < max; step += 1) {
      await page.keyboard.press(key);
      if (await target.evaluate((el) => el.contains(document.activeElement))) return true;
    }
  }
  return false;
}

// 화면에서 요소가 차지한 상자. 좌표는 뷰포트 왼쪽 위가 기준이다.
export type Box = { x: number; y: number; width: number; height: number; right: number; bottom: number };

export type Size = { width: number; height: number };

// 요소의 상자. 부르기 전에 쓰는 시험이 그 요소가 보이는지 먼저 기다린다.
export async function boxOf(locator: Locator): Promise<Box> {
  return locator.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, right: rect.right, bottom: rect.bottom };
  });
}

// 자식 가운데 넓이가 0 보다 큰 첫 자식의 상자. 없으면 0 으로 채운 상자라 위치 단언이 실패한다.
export async function firstVisibleChildBox(locator: Locator): Promise<Box> {
  const boxes = await locator.evaluateAll((elements) =>
    elements.flatMap((parent) =>
      Array.from(parent.children).flatMap((child) => {
        const rect = child.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return [];
        return [{ x: rect.x, y: rect.y, width: rect.width, height: rect.height, right: rect.right, bottom: rect.bottom }];
      }),
    ),
  );
  return boxes[0] ?? { x: 0, y: 0, width: 0, height: 0, right: 0, bottom: 0 };
}

export type FixedBand = { key: string | null; position: string; box: Box };

// 넓이가 0 보다 크고 position 이 fixed·sticky 인 모든 요소. key 는 가장 가까운 data-ux-key 값이다.
export async function fixedBands(page: Page): Promise<FixedBand[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll('*')).flatMap((el) => {
      const position = getComputedStyle(el).position;
      if (position !== 'fixed' && position !== 'sticky') return [];
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return [];
      const key = el.closest('[data-ux-key]')?.getAttribute('data-ux-key') ?? null;
      const box = { x: rect.x, y: rect.y, width: rect.width, height: rect.height, right: rect.right, bottom: rect.bottom };
      return [{ key, position, box }];
    }),
  );
}

// 상자가 뷰포트 안에 있는지. 1px 안의 어긋남은 반올림으로 보고 받아 준다.
export function insideViewport(box: Box, size: Size): boolean {
  return box.x >= -1 && box.y >= -1 && box.right <= size.width + 1 && box.bottom <= size.height + 1;
}

// 두 상자가 가로·세로로 겹친 길이. 겹치지 않으면 0.
export function overlapX(first: Box, second: Box): number {
  return Math.max(0, Math.min(first.right, second.right) - Math.max(first.x, second.x));
}

export function overlapY(first: Box, second: Box): number {
  return Math.max(0, Math.min(first.bottom, second.bottom) - Math.max(first.y, second.y));
}

// 가로·세로 모두 1px 넘게 겹치면 겹친 것으로 본다.
export function overlaps(first: Box, second: Box): boolean {
  return overlapX(first, second) > 1 && overlapY(first, second) > 1;
}

// 고정 띠 둘 이상이 위 끝(0)이나 아래 끝(뷰포트 높이)에 함께 닿으면 true.
export function sharedEdge(bands: readonly FixedBand[], size: Size): boolean {
  const atTop = bands.filter((band) => band.box.y <= 1).length;
  const atBottom = bands.filter((band) => band.box.bottom >= size.height - 1).length;
  return atTop >= 2 || atBottom >= 2;
}

export type TabStop = { label: string; inOrder: boolean; inBank: boolean };

// 문서 맨 앞에 크기 0 임시 요소를 꽂아 포커스한 뒤 Tab 을 누르며 포커스가 닿은 요소를 차례로 적는다.
// 포커스가 bank Key 요소 안에 닿거나 max 번을 누르면 멈추고 임시 요소를 지운다.
export async function tabTrace(
  page: Page,
  { order, bank }: { order: UxKey; bank: UxKey },
  max = 80,
): Promise<TabStop[]> {
  await page.evaluate(() => {
    const start = document.createElement('span');
    start.id = 'tab-trace-start';
    start.tabIndex = -1;
    start.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    document.body.prepend(start);
    start.focus();
  });
  const stops: TabStop[] = [];
  try {
    for (let step = 0; step < max; step += 1) {
      await page.keyboard.press('Tab');
      const stop = await page.evaluate(
        ({ orderKey, bankKey }) => {
          const el = document.activeElement;
          const label = el?.getAttribute('aria-label') ?? el?.textContent?.trim().slice(0, 40) ?? '';
          return {
            label,
            inOrder: Boolean(el?.closest(`[data-ux-key="${orderKey}"]`)),
            inBank: Boolean(el?.closest(`[data-ux-key="${bankKey}"]`)),
          };
        },
        { orderKey: order, bankKey: bank },
      );
      stops.push(stop);
      if (stop.inBank) break;
    }
  } finally {
    await page.evaluate(() => document.getElementById('tab-trace-start')?.remove());
  }
  return stops;
}

export type GtagConfig = { id: string; options: Record<string, unknown> };

// window.dataLayer 의 ['config', 측정 ID, 옵션] 항목. 옵션이 없으면 빈 객체다.
export async function dataLayerConfigs(page: Page): Promise<GtagConfig[]> {
  return page.evaluate(() => {
    const layer = (window as unknown as { dataLayer?: unknown[] }).dataLayer ?? [];
    return layer
      .map((entry) => Array.prototype.slice.call(entry) as unknown[])
      .filter((args) => args[0] === 'config')
      .map((args) => ({
        id: String(args[1]),
        options: (args[2] && typeof args[2] === 'object' ? args[2] : {}) as Record<string, unknown>,
      }));
  });
}

// 주소의 경로에서 끝 `/` 를 뗀다. 경로가 비면 `/` 다.
export function pathOf(url: string): string {
  const path = new URL(url).pathname.replace(/\/+$/, '');
  return path === '' ? '/' : path;
}

// 페이지 주 프레임이 이동할 때마다 주소를 모은다. 같은 문서 안 이동도 잡힌다. 페이지를 열기 전에 부른다.
export function trackMainFrameUrls(page: Page): string[] {
  const urls: string[] = [];
  page.on('framenavigated', (frame) => {
    if (frame === page.mainFrame()) urls.push(frame.url());
  });
  return urls;
}

// a[href] 가운데 현재 페이지와 같은 출처를 가리키는 것의 경로(끝 `/` 를 뗀 값)를 중복 없이 모은다.
export async function sameOriginPaths(page: Page): Promise<string[]> {
  const { origin, hrefs } = await page.evaluate(() => ({
    origin: location.origin,
    hrefs: Array.from(document.querySelectorAll('a[href]')).map((anchor) => (anchor as HTMLAnchorElement).href),
  }));
  return [...new Set(hrefs.filter((href) => new URL(href).origin === origin).map(pathOf))];
}

export type PreregistrationField = { name: string; value: string };

// 사전 등록 문서마다 칸 이름과 값을 읽는다. 에뮬레이터가 없으면 빈 목록이다.
export async function readPreregistrationFields(request: APIRequestContext): Promise<PreregistrationField[][]> {
  const response = await request
    .get(`${EMULATOR}/v1/${PROJECT_PATH}/preregistrations`, {
      headers: { Authorization: 'Bearer owner' },
    })
    .catch(() => undefined);
  if (!response?.ok()) return [];
  const body = (await response.json()) as {
    documents?: { fields?: Record<string, Record<string, unknown>> }[];
  };
  return (body.documents ?? []).map((doc) =>
    Object.entries(doc.fields ?? {}).map(([name, field]) => ({ name, value: String(Object.values(field)[0] ?? '') })),
  );
}
