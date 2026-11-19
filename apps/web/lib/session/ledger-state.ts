// 정리 도구 화면의 상태와 동작 판정. React 를 모르는 순수 모듈이라 화면을 띄우지 않고 시험한다.
import {
  bankParseFailedEvent,
  chatParsedEvent,
  countBucket,
  peopleBucket,
  reconcileCompleteEvent,
  suggestBucket,
  unpaidBucket,
  type AnalyticsEvent,
  type InputSource,
} from '@/lib/analytics/events';
import type { BankFailReason, BankFormat } from '@/lib/bank/bank-format';
import { bankInputFromText, bankInputFromWorkbook, initialColumns, type BankInput } from '@/lib/bank/bank-input';
import { toDeposits, type BankTable, type Deposit } from '@/lib/bank/parse-bank';
import { bankPresetParam } from '@/lib/bank/presets';
// 엑셀 읽기 모듈은 import() 로만 불러 별도 청크로 둔다. 여기서는 타입만 쓴다.
import type { WorkbookResult } from '@/lib/bank/read-workbook';
import { CHAT_FORMAT_LABEL, parseKakaoChat, type ChatFormat } from '@/lib/chat/parse-kakao';
import {
  guessNameColumn,
  guessOrderColumns,
  parseFormCsv,
  repickOrderColumns,
  type FormTable,
} from '@/lib/form/parse-form';
import {
  buildOrderSheet,
  buildOrderSheetFromForm,
  type FormSelection,
  type OrderSheet,
} from '@/lib/orders/build-order-sheet';
import { parseProductTable } from '@/lib/products/parse-product-table';
import { reconcile, reminderTargets, type OrdererResult, type ReconcileResult } from '@/lib/reconcile/reconcile';
import { suggestOrderers } from '@/lib/reconcile/suggest';
import { hasFooter } from '@/lib/reminder/reminder-text';

import { createReminder, finishCopy, syncReminder, type ReminderState } from './reminder-state';

/** 처리를 시작하고 이 시간이 지나도 안 끝났으면 읽는 중 표시를 켠다(UX-01 loading). */
export const LOADING_DELAY_MS = 300;

export const PASTED_CHAT_NAME = '붙여 넣은 대화';

/** 고른 대화 파일. 브라우저의 File 이 이 꼴을 채운다. 바이트는 화면에서 decodeText 로 푼다. */
export interface ChatFile {
  name: string;
  arrayBuffer(): Promise<ArrayBuffer>;
}

export type IntakeError = { kind: 'format' } | { kind: 'product'; line: number } | { kind: 'file_type' };

/** 주문을 받은 곳. 카톡 대화나 폼 응답 CSV 가운데 하나만 쓴다. */
export type OrderSource = 'chat' | 'form';

/** 폼 응답 파일과 고른 열. 칸 값은 table 에만 있고 화면은 열 제목만 그린다. */
export interface FormState {
  fileName: string;
  /** 읽은 응답 표. 아직 넣지 않았거나 열 제목 줄을 찾지 못했으면 null 이다. */
  table: FormTable | null;
  nameColumn: number | null;
  orderColumns: number[];
  /** 열 제목 줄을 찾지 못했다. */
  error: boolean;
}

export const initialFormState: FormState = {
  fileName: '',
  table: null,
  nameColumn: null,
  orderColumns: [],
  error: false,
};

/** 주문표를 만든 입력. 요약 줄의 대화 형식 이름이나 「폼 응답」 문구를 이 값으로 정한다. */
export type SheetOrigin = { kind: 'chat'; format: Exclude<ChatFormat, 'unknown'> } | { kind: 'form' };

/** 읽은 거래내역의 형식. 확장자를 모르는 파일은 읽지 않으므로 unknown 이 없다. */
export type ReadBankFormat = Exclude<BankFormat, 'unknown'>;

/** 거래내역을 읽지 못한 이유 다섯 가운데 하나와, 그 오류가 파일에서 났는지 붙여 넣은 글에서 났는지. */
export interface BankError {
  kind: BankFailReason;
  from: 'file' | 'paste';
}

export interface BankState {
  pasteText: string;
  /** 마지막으로 읽은 붙여 넣은 글. 같은 글은 다시 읽지 않는다. */
  lastReadPaste: string | null;
  /** 마지막으로 넣은 파일 이름. 붙여 넣었으면 빈 글이다. */
  fileName: string;
  /** 읽은 거래내역 표와 그 형식 */
  read: { format: ReadBankFormat; table: BankTable } | null;
  nameCol: number | null;
  amountCol: number | null;
  timeCol: number | null;
  error: BankError | null;
  loading: boolean;
}

export const initialBankState: BankState = {
  pasteText: '',
  lastReadPaste: null,
  fileName: '',
  read: null,
  nameCol: null,
  amountCol: null,
  timeCol: null,
  error: null,
  loading: false,
};

export interface LedgerState {
  source: OrderSource;
  chatFile: ChatFile | null;
  chatPaste: string;
  form: FormState;
  productText: string;
  processing: boolean;
  loading: boolean;
  error: IntakeError | null;
  /** 값이 오를 때마다 화면이 「대화 파일 고르기」 로 포커스를 옮긴다. */
  chatFocusRequest: number;
  /** 마지막으로 만든 주문표. 주문이 0건이어도 확인 필요 목록을 보이려고 둔다. */
  sheet: OrderSheet | null;
  /** sheet 를 만든 입력. sheet 가 없으면 null 이다. */
  sheetOrigin: SheetOrigin | null;
  /** 처리한 입력의 이름(파일 이름 또는 붙여 넣은 대화) */
  sourceName: string;
  stage: 'intake' | 'result';
  /** 손으로 이은 입금. 키는 입금 id, 값은 주문자 이름이다. */
  links: Readonly<Record<string, string>>;
  /** 「파일 다시 넣기」 확인 문구를 보이는 중이다. */
  resetArmed: boolean;
  bank: BankState;
  /** 값이 오를 때마다 화면이 「거래내역 파일 고르기」 로 포커스를 옮긴다. */
  bankFocusRequest: number;
  /** 「입금 맞춰 보기」 로 만든 입금 목록. 결과는 이 목록과 links 로 그때그때 다시 판정한다. */
  reconciled: { format: ReadBankFormat; deposits: Deposit[] } | null;
  /** 이 주문표로 reconcile_complete 를 이미 만들었다. */
  reconcileReported: boolean;
  /** 이 주문표로 name_suggest_shown 을 이미 만들었다. */
  suggestReported: boolean;
  /** 미입금 안내 문구 칸. 처음 대조할 때 만들고 주문표·거래내역을 새로 넣으면 지운다. */
  reminder: ReminderState | null;
  /** 값이 오를 때마다 화면이 대조 결과로 스크롤한다. */
  reconcileScrollRequest: number;
  /** 잇기 고르기를 펼친 주인 없는 입금 id. 한 번에 한 행만 펼친다. */
  pickerFor: string | null;
  /** 고르기에서 고른 주문자 이름 */
  pickerChoice: string | null;
  /** 읽은 거래내역과 알아본 은행 꼴. 아직 안 넣었거나 읽지 못했으면 null 이다. */
  bankInput: BankInput | null;
  /** 주최자가 이름·금액 열을 직접 고쳤다. */
  bankColumnsEdited: boolean;
  /** 주최자가 폼 응답의 주문 열을 직접 건드렸다. */
  formOrderColumnsTouched: boolean;
  /** 이 주문표를 xlsx 로 이미 내려받았다. */
  xlsxDownloadedThisRound: boolean;
}

const NO_PICKER = { pickerFor: null, pickerChoice: null } satisfies Partial<LedgerState>;

// 주문표를 새로 만들거나 ① 단계로 돌아가면 거래내역·대조 결과·보고 기록과 xlsx 내려받기 표시를 지운다.
const NO_RECONCILE = {
  links: {},
  resetArmed: false,
  bank: initialBankState,
  reconciled: null,
  reconcileReported: false,
  suggestReported: false,
  reminder: null,
  bankInput: null,
  bankColumnsEdited: false,
  xlsxDownloadedThisRound: false,
  ...NO_PICKER,
} satisfies Partial<LedgerState>;

export const INITIAL_LEDGER_STATE: LedgerState = {
  source: 'chat',
  chatFile: null,
  chatPaste: '',
  form: initialFormState,
  productText: '',
  processing: false,
  loading: false,
  error: null,
  chatFocusRequest: 0,
  sheet: null,
  sheetOrigin: null,
  sourceName: '',
  stage: 'intake',
  ...NO_RECONCILE,
  reconcileScrollRequest: 0,
  bankFocusRequest: 0,
  bankInput: null,
  bankColumnsEdited: false,
  formOrderColumnsTouched: false,
  xlsxDownloadedThisRound: false,
};

/**
 * 상품표가 있고, 대화는 파일이나 붙여 넣은 글이, 폼은 읽은 표·이름 열·주문 열 하나 이상이 있어야
 * 「주문표 만들기」 가 눌린다.
 */
export function canProcess(state: LedgerState): boolean {
  if (state.productText.trim() === '') return false;
  if (state.source === 'form') {
    const { table, nameColumn, orderColumns } = state.form;
    return table !== null && nameColumn !== null && orderColumns.length > 0;
  }
  return state.chatFile !== null || state.chatPaste.trim() !== '';
}

/** 지금 주 버튼 모양일 컨트롤. 주 버튼이 없으면 null 이다. */
export type PrimaryAction = 'pick_order_file' | 'process' | 'reconcile' | null;

/** 대화 파일·붙여 넣은 대화·폼 응답 파일 가운데 하나가 있으면 참이다(ADR-0004 2.5). */
export function hasOrderInput(state: LedgerState): boolean {
  return state.chatFile !== null || state.chatPaste.trim() !== '' || state.form.table !== null;
}

/**
 * 지금 주 버튼 모양일 컨트롤 하나를 정한다(ADR-0004 2.5).
 * 「주문표가 있다」 는 화면이 결과 단계를 그리는 조건(stage === 'result')이다.
 * 주문 0건이라 넣기 단계에 남은 상태는 주문표가 없는 것으로 본다.
 */
export function primaryAction(state: LedgerState): PrimaryAction {
  if (state.stage === 'result') {
    return state.bank.read !== null && state.reconciled === null ? 'reconcile' : null;
  }
  return hasOrderInput(state) ? 'process' : 'pick_order_file';
}

/** 받은 곳을 바꾸면 다른 쪽에 넣은 것과 오류를 지운다. */
export function chooseSource(state: LedgerState, source: OrderSource): LedgerState {
  if (state.source === source) return state;
  const cleared =
    source === 'form'
      ? { chatFile: null, chatPaste: '' }
      : { form: initialFormState, formOrderColumnsTouched: false };
  return { ...state, ...cleared, source, error: null };
}

/** .txt·.csv 가 아닌 파일은 받지 않고 파일 종류 오류를 보인다. 고른 파일은 붙여 넣은 대화를 지운다. */
export function pickChatFile(state: LedgerState, file: ChatFile): LedgerState {
  if (!/\.(txt|csv)$/i.test(file.name)) return { ...state, error: { kind: 'file_type' } };
  return { ...state, chatFile: file, chatPaste: '', error: null };
}

/** 대화를 붙여 넣으면 앞서 고른 파일을 지운다(마지막에 넣은 하나만 쓴다). */
export function pasteChat(state: LedgerState, text: string): LedgerState {
  return { ...state, chatPaste: text, chatFile: text === '' ? state.chatFile : null };
}

/** 처리할 입력의 이름. 폼이면 파일 이름, 대화면 파일 이름이나 「붙여 넣은 대화」 다. */
export function inputSourceName(state: LedgerState): string {
  if (state.source === 'form') return state.form.fileName;
  return state.chatFile?.name ?? PASTED_CHAT_NAME;
}

// EVT-04·05: 처리 이벤트를 보낼 때마다 input_processed 를, 읽지 못했으면 input_unreadable 도 함께 만든다.
function inputEvents(source: InputSource, unreadable: boolean): AnalyticsEvent[] {
  const processed: AnalyticsEvent = { name: 'input_processed', params: { source } };
  return unreadable ? [processed, { name: 'input_unreadable', params: { source } }] : [processed];
}

/**
 * 폼 응답 글을 표로 읽고 이름 열과 주문 열을 미리 고른다. 주문 열은 지금 상품표로 짐작한다(못 읽으면 아무것도 고르지 않는다).
 * 파일을 새로 고르면 체크 칸을 바꿨다는 표시를 지운다.
 * 열 제목 줄을 찾지 못하면 폼 오류를 켜고, 이 순간 form_parsed(unknown)와 판정 이벤트 둘을 만든다.
 */
export function pickFormFile(
  state: LedgerState,
  fileName: string,
  text: string,
): { state: LedgerState; events: AnalyticsEvent[] } {
  const parsed = parseFormCsv(text);
  if (!parsed.ok) {
    return {
      state: { ...state, form: { ...initialFormState, error: true }, formOrderColumnsTouched: false },
      events: [{ name: 'form_parsed', params: { format: 'unknown', orders_bucket: '0' } }, ...inputEvents('form', true)],
    };
  }
  const { columns } = parsed.table;
  const products = parseProductTable(state.productText);
  const nameColumn = guessNameColumn(columns);
  const orderColumns = guessOrderColumns(columns, products.ok ? products.products : [], nameColumn);
  return {
    state: {
      ...state,
      form: { fileName, table: parsed.table, nameColumn, orderColumns, error: false },
      formOrderColumnsTouched: false,
    },
    events: [],
  };
}

/** 이름 열로 고른 열은 주문 열에서 뺀다. */
export function chooseNameColumn(state: LedgerState, index: number): LedgerState {
  const orderColumns = state.form.orderColumns.filter((column) => column !== index);
  return { ...state, form: { ...state.form, nameColumn: index, orderColumns } };
}

/** 주문 열 체크 칸을 바꾸면 주최자가 직접 골랐다는 표시를 켠다. */
export function toggleOrderColumn(state: LedgerState, index: number): LedgerState {
  const { orderColumns } = state.form;
  const next = orderColumns.includes(index)
    ? orderColumns.filter((column) => column !== index)
    : [...orderColumns, index].sort((a, b) => a - b);
  return { ...state, form: { ...state.form, orderColumns: next }, formOrderColumnsTouched: true };
}

/**
 * 상품표 글을 바꾼다. 폼 응답을 읽은 뒤라면 새 상품표로 주문 열을 다시 고른다(주최자가 체크 칸을 바꿨으면 그대로 둔다).
 * 상품표를 읽지 못하면 빈 상품 목록으로 고른다. 알림은 없다.
 */
export function changeProductText(state: LedgerState, text: string): LedgerState {
  const next = { ...state, productText: text };
  const { table, nameColumn, orderColumns } = state.form;
  if (state.source !== 'form' || table === null) return next;
  const products = parseProductTable(text);
  const picked = repickOrderColumns(table.columns, products.ok ? products.products : [], nameColumn, {
    orderColumns,
    touched: state.formOrderColumnsTouched,
  });
  return { ...next, form: { ...state.form, orderColumns: picked } };
}

export type ProcessOutcome =
  | { kind: 'product_error'; line: number }
  | { kind: 'format_error'; events: AnalyticsEvent[] }
  | { kind: 'no_orders'; sheet: OrderSheet; origin: SheetOrigin; events: AnalyticsEvent[] }
  | { kind: 'sheet'; sheet: OrderSheet; origin: SheetOrigin; events: AnalyticsEvent[] };

function sheetOutcome(sheet: OrderSheet, origin: SheetOrigin, events: AnalyticsEvent[]): ProcessOutcome {
  return { kind: sheet.orderers.length === 0 ? 'no_orders' : 'sheet', sheet, origin, events };
}

/** 상품표를 먼저 읽고, 읽지 못하면 대화를 읽지 않고 멈춘다(이때는 이벤트를 만들지 않는다). */
export function processChat(chatText: string, productText: string): ProcessOutcome {
  const products = parseProductTable(productText);
  if (!products.ok) return { kind: 'product_error', line: products.line };
  const chat = parseKakaoChat(chatText);
  if (chat.format === 'unknown') {
    return { kind: 'format_error', events: [chatParsedEvent('unknown', null), ...inputEvents('chat', true)] };
  }
  const sheet = buildOrderSheet(chat, products.products);
  return sheetOutcome(sheet, { kind: 'chat', format: chat.format }, [
    chatParsedEvent(chat.format, sheet),
    ...inputEvents('chat', false),
  ]);
}

/** 고른 이름 열과 주문 열로 폼 응답을 읽는다. 상품표를 읽지 못하면 이벤트 없이 멈춘다. */
export function processForm(table: FormTable, selection: FormSelection, productText: string): ProcessOutcome {
  const products = parseProductTable(productText);
  if (!products.ok) return { kind: 'product_error', line: products.line };
  const sheet = buildOrderSheetFromForm(table, selection, products.products);
  const orderRows = sheet.orderers.reduce((sum, orderer) => sum + orderer.lines.length, 0);
  return sheetOutcome(sheet, { kind: 'form' }, [
    { name: 'form_parsed', params: { format: 'form_csv', orders_bucket: countBucket(orderRows) } },
    ...inputEvents('form', false),
  ]);
}

export function applyOutcome(state: LedgerState, outcome: ProcessOutcome, sourceName: string): LedgerState {
  switch (outcome.kind) {
    case 'product_error':
      return { ...state, error: { kind: 'product', line: outcome.line }, sheet: null, stage: 'intake' };
    case 'format_error':
      return {
        ...state,
        ...NO_RECONCILE,
        error: { kind: 'format' },
        sheet: null,
        stage: 'intake',
        chatFocusRequest: state.chatFocusRequest + 1,
      };
    case 'no_orders':
    case 'sheet':
      return {
        ...state,
        ...NO_RECONCILE,
        error: null,
        sheet: outcome.sheet,
        sheetOrigin: outcome.origin,
        sourceName,
        stage: outcome.kind === 'sheet' ? 'result' : 'intake',
      };
  }
}

/** xlsx 를 내려받았다는 표시만 켠다. 이 표시가 켜져 있는 동안에만 구독 안내 줄을 그린다. */
export function markXlsxDownloaded(state: LedgerState): LedgerState {
  return { ...state, xlsxDownloadedThisRound: true };
}

/** xlsx 를 내려받은 직후 보낼 이벤트. 형식을 담은 order_sheet_download 가 먼저이고 판정용 order_sheet_xlsx_download 가 뒤따른다. */
export function xlsxDownloadEvents(sheet: OrderSheet): AnalyticsEvent[] {
  return [
    { name: 'order_sheet_download', params: { format: 'xlsx', people_bucket: peopleBucket(sheet.orderers.length) } },
    { name: 'order_sheet_xlsx_download', params: {} },
  ];
}

/** 단계를 접은 한 줄 요약. 주문표가 없으면 null 이다. */
export function summaryOf(state: LedgerState): { source: string; detail: string } | null {
  if (state.sheet === null || state.sheetOrigin === null) return null;
  const { messageCount, productCount } = state.sheet;
  const detail =
    state.sheetOrigin.kind === 'form'
      ? `폼 응답, 응답 ${messageCount}개, 상품 ${productCount}종`
      : `${CHAT_FORMAT_LABEL[state.sheetOrigin.format]} 대화, 메시지 ${messageCount}개, 상품 ${productCount}종`;
  return { source: state.sourceName, detail };
}

export function loadingVisible(elapsedMs: number, finished: boolean): boolean {
  return !finished && elapsedMs >= LOADING_DELAY_MS;
}

export function linkedCount(state: LedgerState): number {
  return Object.keys(state.links).length;
}

// 손으로 이은 입금이 있으면 첫 누름은 확인 문구만 켠다. 지울 것이 없거나 이미 확인 중이면 true 다.
function confirmed(state: LedgerState): boolean {
  return linkedCount(state) === 0 || state.resetArmed;
}

/** 「파일 다시 넣기」: ① 단계로 돌아가고 넣은 내용은 칸에 남긴다. 주문표·대조 결과는 지운다. */
export function pressReset(state: LedgerState): LedgerState {
  if (!confirmed(state)) return { ...state, resetArmed: true };
  return { ...state, ...NO_RECONCILE, stage: 'intake', sheet: null, error: null };
}

/** 워드마크: 「파일 다시 넣기」 와 같은 확인을 거친 뒤 넣은 내용까지 모두 비운다. */
export function pressWordmark(state: LedgerState): LedgerState {
  // 스크롤·포커스 요청 번호는 이어 센다. 0 으로 되돌리면 화면이 이미 처리한 번호와 겹쳐 다음 대조에서 스크롤하지 않고
  // 다음 형식 오류에서 「대화 파일 고르기」 로 포커스를 옮기지 않는다.
  return confirmed(state)
    ? {
        ...INITIAL_LEDGER_STATE,
        reconcileScrollRequest: state.reconcileScrollRequest,
        chatFocusRequest: state.chatFocusRequest,
        bankFocusRequest: state.bankFocusRequest,
      }
    : { ...state, resetArmed: true };
}

/** 주문표가 메모리에 있을 때만 탭을 닫거나 새로고침할 때 브라우저 떠나기 확인을 띄운다. */
export function shouldConfirmLeave(state: LedgerState): boolean {
  return state.sheet !== null;
}

export function pasteBank(state: LedgerState, text: string): LedgerState {
  return { ...state, bank: { ...state.bank, pasteText: text } };
}

/** 붙여 넣은 글은 칸을 벗어날 때 읽는다. 비었거나 이미 읽은 글이면 다시 읽지 않는다. */
export function shouldReadPaste(bank: BankState): boolean {
  return bank.pasteText.trim() !== '' && bank.pasteText !== bank.lastReadPaste;
}

type BankRead = { state: LedgerState; events: AnalyticsEvent[] };

// 새 거래내역은 앞서 맞춰 본 결과·손으로 이은 입금·안내 문구·읽은 입력과 열 바꿈 표시를 지운다.
// bank 는 처음 상태에 넣은 내용만 얹는다. 파일과 붙여 넣기 가운데 마지막에 넣은 하나만 쓰므로 파일을 넣으면 붙여 넣기 칸이 비워진다.
function withNewBank(state: LedgerState, bank: Partial<BankState>): LedgerState {
  return {
    ...state,
    ...NO_PICKER,
    reconciled: null,
    links: {},
    resetArmed: false,
    reminder: null,
    bankInput: null,
    bankColumnsEdited: false,
    bank: { ...initialBankState, ...bank },
  };
}

// 알아본 은행 꼴의 두 열을 미리 고르고(모르는 꼴이면 비워 둔다) bank_parsed·bank_input_attempt 를 만든다.
// 꼴을 알아봤으면 bank_preset_recognized 도 만든다. 대조는 저절로 돌리지 않는다.
function readInput(state: LedgerState, format: ReadBankFormat, input: BankInput, fields: Partial<BankState>): BankRead {
  const { name, amount } = initialColumns(input);
  const bank = { ...fields, read: { format, table: input.table }, nameCol: name, amountCol: amount, timeCol: input.timeColumn };
  const events: AnalyticsEvent[] = [
    { name: 'bank_parsed', params: { bank_format: format, bank_preset: bankPresetParam(input.preset) } },
    { name: 'bank_input_attempt', params: {} },
  ];
  if (input.preset !== null) events.push({ name: 'bank_preset_recognized', params: {} });
  return { state: { ...withNewBank(state, bank), bankInput: input }, events };
}

// 오류를 켜고 bank_parse_failed·bank_input_attempt 를 만든다(암호면 bank_encrypted_fail 도).
// 파일에서 난 오류만 「거래내역 파일 고르기」 로 포커스를 옮긴다.
function failBank(state: LedgerState, reason: BankFailReason, format: BankFormat, fields: Partial<BankState>): BankRead {
  const from = format === 'paste' ? 'paste' : 'file';
  const next = withNewBank(state, { ...fields, error: { kind: reason, from } });
  const events: AnalyticsEvent[] = [bankParseFailedEvent(format, reason), { name: 'bank_input_attempt', params: {} }];
  if (reason === 'encrypted') events.push({ name: 'bank_encrypted_fail', params: {} });
  return { state: from === 'file' ? { ...next, bankFocusRequest: state.bankFocusRequest + 1 } : next, events };
}

/**
 * 거래내역 CSV 글이나 붙여 넣은 글을 표로 읽고 알아본 은행 꼴의 입금자명·입금액 열을 미리 고른다.
 * 표를 찾지 못하면 「거래내역 표 없음」 오류를 켜고 bank_parse_failed 를 만든다.
 */
export function readBank(state: LedgerState, text: string, format: 'csv' | 'paste', fileName = ''): BankRead {
  const fields: Partial<BankState> =
    format === 'paste' ? { pasteText: state.bank.pasteText, lastReadPaste: text } : { fileName };
  const result = bankInputFromText(text, format);
  return result.ok ? readInput(state, format, result.input, fields) : failBank(state, result.reason, format, fields);
}

/** 엑셀 읽기 결과를 화면 상태로 옮긴다. 실패면 읽지 못한 이유 그대로 오류와 bank_parse_failed(xls|xlsx)를 만든다. */
export function readWorkbook(
  state: LedgerState,
  result: WorkbookResult,
  format: 'xls' | 'xlsx',
  fileName: string,
): BankRead {
  const read = bankInputFromWorkbook(result, format);
  return read.ok ? readInput(state, format, read.input, { fileName }) : failBank(state, read.reason, format, { fileName });
}

/** 확장자가 csv·xls·xlsx 가 아닌 파일은 읽지 않고 확장자 오류와 bank_parse_failed(unknown)를 만든다. */
export function rejectBankFile(state: LedgerState, fileName: string): BankRead {
  return failBank(state, 'extension', 'unknown', { fileName });
}

/**
 * 이름·금액 열을 고른다. 알아본 꼴이 있는 거래내역에서 그 꼴이 미리 고른 열과 다른 열로 처음 바꾸면
 * bank_columns_edit 를 만든다. 한 거래내역에 한 번이고 같은 열을 다시 고른 것은 바꿈이 아니다.
 */
export function chooseBankColumn(
  state: LedgerState,
  column: 'nameCol' | 'amountCol',
  index: number,
): { state: LedgerState; events: AnalyticsEvent[] } {
  const next = { ...state, bank: { ...state.bank, [column]: index } };
  const match = state.bankInput?.preset ?? null;
  if (match === null || state.bankColumnsEdited) return { state: next, events: [] };
  if (index === (column === 'nameCol' ? match.nameColumn : match.amountColumn)) return { state: next, events: [] };
  return {
    state: { ...next, bankColumnsEdited: true },
    events: [{ name: 'bank_columns_edit', params: { bank_preset: match.preset.id } }],
  };
}

/** 입금자명 열과 입금액 열을 서로 다른 열로 둘 다 골라야 「입금 맞춰 보기」 가 눌린다. */
export function canReconcile(bank: BankState): boolean {
  return bank.read !== null && bank.nameCol !== null && bank.amountCol !== null && bank.nameCol !== bank.amountCol;
}

/**
 * 대조 결과를 만든다. 같은 주문표에서 처음 대조할 때 reconcile_complete 를 만들고,
 * 그 unpaid_bucket(안내 문구에 들어갈 미입금과 덜 낸 금액 불일치 사람 수)이 0 이 아니면 reminder_shown 도 만든다.
 * 제안 상자가 하나 이상 보이면 그 주문표에서 처음 한 번 name_suggest_shown 을 만든다.
 * 안내 문구 칸은 없으면 footer 로 만들고 있으면 새 결과에 맞춘다.
 */
export function runReconcile(state: LedgerState, footer: string): { state: LedgerState; events: AnalyticsEvent[] } {
  const { read, nameCol, amountCol, timeCol } = state.bank;
  if (state.sheet === null || read === null || nameCol === null || amountCol === null) return { state, events: [] };
  const deposits = toDeposits(read.table, nameCol, amountCol, timeCol);
  const result = reconcile(state.sheet, deposits, state.links);
  const suggested = Object.keys(suggestOrderers(result)).length;
  const reportSuggest = suggested > 0 && !state.suggestReported;
  const events: AnalyticsEvent[] = [];
  if (!state.reconcileReported) {
    const targets = reminderTargets(result).length;
    const preset = bankPresetParam(state.bankInput?.preset ?? null);
    events.push(reconcileCompleteEvent(read.format, preset, result.unmatched.length, targets));
    const bucket = unpaidBucket(targets);
    if (bucket !== '0') events.push({ name: 'reminder_shown', params: { unpaid_bucket: bucket } });
  }
  if (reportSuggest) events.push({ name: 'name_suggest_shown', params: { suggest_bucket: suggestBucket(suggested) } });
  return {
    state: {
      ...state,
      reconciled: { format: read.format, deposits },
      reconcileReported: true,
      suggestReported: state.suggestReported || reportSuggest,
      reminder: state.reminder === null ? createReminder(result, footer) : syncReminder(state.reminder, result),
      reconcileScrollRequest: state.reconcileScrollRequest + 1,
    },
    events,
  };
}

export function reconcileResultOf(state: LedgerState): ReconcileResult | null {
  if (state.sheet === null || state.reconciled === null) return null;
  return reconcile(state.sheet, state.reconciled.deposits, state.links);
}

export type ResultGroup =
  | { status: 'unmatched'; deposits: Deposit[] }
  | { status: 'mismatch' | 'unpaid' | 'paid' | 'amount_check'; orderers: OrdererResult[] };

/**
 * 손이 가야 하는 순서(주인 없는 입금 → 금액 불일치 → 미입금 → 입금 완료)로 놓고 0건 묶음은 뺀다.
 * 판정에서 뺀 금액 확인 필요는 맨 아래다.
 */
export function resultGroups(result: ReconcileResult): ResultGroup[] {
  const groups: ResultGroup[] = [
    { status: 'unmatched', deposits: result.unmatched },
    ...(['mismatch', 'unpaid', 'paid', 'amount_check'] as const).map((status) => ({
      status,
      orderers: result.orderers.filter((orderer) => orderer.status === status),
    })),
  ];
  return groups.filter((group) => (group.status === 'unmatched' ? group.deposits : group.orderers).length > 0);
}

export interface LinkCandidate {
  name: string;
  status: 'unpaid' | 'mismatch';
  /** 미입금은 주문 합계, 금액 불일치는 주문 합계와 입금 합계의 차액(절댓값) */
  amount: number;
}

/** 손으로 이을 후보는 미입금과 금액 불일치 주문자뿐이다(UXDR-0001). */
export function linkCandidates(result: ReconcileResult): LinkCandidate[] {
  return result.orderers.flatMap((orderer) => {
    if (orderer.status === 'paid' || orderer.status === 'amount_check') return [];
    const amount =
      orderer.status === 'unpaid' ? orderer.orderTotal : Math.abs(orderer.orderTotal - orderer.paidTotal);
    return [{ name: orderer.name, status: orderer.status, amount }];
  });
}

/** 「주문자에게 잇기」: 누른 행의 고르기만 펼치고 다른 행의 고르기는 닫는다. 같은 행을 다시 누르면 닫는다. */
export function togglePicker(state: LedgerState, depositId: string): LedgerState {
  return { ...state, pickerFor: state.pickerFor === depositId ? null : depositId, pickerChoice: null };
}

export function chooseLinkTarget(state: LedgerState, ordererName: string): LedgerState {
  return { ...state, pickerChoice: ordererName };
}

// 잇기·잇기 취소로 대조가 바뀌면 안내 문구 칸을 새 결과에 맞춘다.
function withSyncedReminder(state: LedgerState): LedgerState {
  const result = reconcileResultOf(state);
  if (state.reminder === null || result === null) return state;
  return { ...state, reminder: syncReminder(state.reminder, result) };
}

/** 입금을 주문자에게 잇고 고르기를 닫는다. 결과는 links 로 다시 판정하고 reconcile_complete 는 다시 만들지 않는다. */
export function linkDeposit(state: LedgerState, depositId: string, ordererName: string): LedgerState {
  return withSyncedReminder({ ...state, ...NO_PICKER, links: { ...state.links, [depositId]: ordererName } });
}

/** 「이 주문자에게 잇기」: 손으로 잇기와 같은 규칙으로 잇고 name_suggest_accept 를 만든다. */
export function acceptSuggestion(
  state: LedgerState,
  depositId: string,
  ordererName: string,
): { state: LedgerState; event: AnalyticsEvent } {
  return { state: linkDeposit(state, depositId, ordererName), event: { name: 'name_suggest_accept', params: {} } };
}

/** 「잇기 취소」: 그 입금들을 주인 없는 입금으로 되돌린다. */
export function unlinkDeposits(state: LedgerState, depositIds: string[]): LedgerState {
  const links = Object.fromEntries(Object.entries(state.links).filter(([id]) => !depositIds.includes(id)));
  return withSyncedReminder({ ...state, links, resetArmed: false });
}

/** 안내 문구 묶음은 대조 결과에 남은 금액이 있는 주문자가 하나 이상일 때만 그린다. 그릴 때만 칸 상태를 돌려준다. */
export function visibleReminder(state: LedgerState): ReminderState | null {
  const result = reconcileResultOf(state);
  if (result === null || reminderTargets(result).length === 0) return null;
  return state.reminder;
}

/**
 * 「안내 문구 복사하기」 결과를 칸에 남긴다. 성공했을 때만 reminder_copy 를 만든다.
 * footer 는 복사한 글의 마지막 줄이 꼬리말 줄인지로 정하고 칸의 글은 담지 않는다.
 */
export function finishReminderCopy(
  state: LedgerState,
  ok: boolean,
  copiedText: string,
): { state: LedgerState; event: AnalyticsEvent | null } {
  const result = reconcileResultOf(state);
  if (state.reminder === null || result === null) return { state, event: null };
  const next = { ...state, reminder: finishCopy(state.reminder, ok) };
  const bucket = unpaidBucket(reminderTargets(result).length);
  if (!ok || bucket === '0') return { state: next, event: null };
  const footer = hasFooter(copiedText, state.reminder.footer) ? 'on' : 'off';
  return { state: next, event: { name: 'reminder_copy', params: { footer, unpaid_bucket: bucket } } };
}
