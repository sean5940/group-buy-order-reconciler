// 정리 도구 화면의 상태와 동작 판정. React 를 모르는 순수 모듈이라 화면을 띄우지 않고 시험한다.
import {
  bankParseFailedEvent,
  chatParsedEvent,
  reconcileCompleteEvent,
  type AnalyticsEvent,
} from '@/lib/analytics/events';
import {
  guessColumns,
  parseBankTable,
  toDeposits,
  type BankInputKind,
  type BankTable,
  type Deposit,
} from '@/lib/bank/parse-bank';
import { parseKakaoChat } from '@/lib/chat/parse-kakao';
import { buildOrderSheet, type OrderSheet } from '@/lib/orders/build-order-sheet';
import { parseProductTable } from '@/lib/products/parse-product-table';
import { reconcile, type OrdererResult, type ReconcileResult } from '@/lib/reconcile/reconcile';

/** 처리를 시작하고 이 시간이 지나도 안 끝났으면 읽는 중 표시를 켠다(UX-01 loading). */
export const LOADING_DELAY_MS = 300;

export const PASTED_CHAT_NAME = '붙여 넣은 대화';

/** 고른 대화 파일. 브라우저의 File 이 이 꼴을 채운다. */
export interface ChatFile {
  name: string;
  text(): Promise<string>;
}

export type IntakeError = { kind: 'format' } | { kind: 'product'; line: number } | { kind: 'file_type' };

export interface BankState {
  pasteText: string;
  /** 마지막으로 읽은 붙여 넣은 글. 같은 글은 다시 읽지 않는다. */
  lastReadPaste: string | null;
  /** 읽은 거래내역 표와 넣은 방법 */
  read: { kind: BankInputKind; table: BankTable } | null;
  nameCol: number | null;
  amountCol: number | null;
  timeCol: number | null;
  error: boolean;
  loading: boolean;
}

export const initialBankState: BankState = {
  pasteText: '',
  lastReadPaste: null,
  read: null,
  nameCol: null,
  amountCol: null,
  timeCol: null,
  error: false,
  loading: false,
};

export interface LedgerState {
  chatFile: ChatFile | null;
  chatPaste: string;
  productText: string;
  processing: boolean;
  loading: boolean;
  error: IntakeError | null;
  /** 값이 오를 때마다 화면이 「대화 파일 고르기」 로 포커스를 옮긴다. */
  chatFocusRequest: number;
  /** 마지막으로 만든 주문표. 주문이 0건이어도 확인 필요 목록을 보이려고 둔다. */
  sheet: OrderSheet | null;
  /** 처리한 대화의 이름(파일 이름 또는 붙여 넣은 대화) */
  sourceName: string;
  stage: 'intake' | 'result';
  /** 손으로 이은 입금. 키는 입금 id, 값은 주문자 이름이다. */
  links: Readonly<Record<string, string>>;
  /** 「파일 다시 넣기」 확인 문구를 보이는 중이다. */
  resetArmed: boolean;
  bank: BankState;
  /** 「입금 맞춰 보기」 로 만든 입금 목록. 결과는 이 목록과 links 로 그때그때 다시 판정한다. */
  reconciled: { kind: BankInputKind; deposits: Deposit[] } | null;
  /** 이 주문표로 reconcile_complete 를 이미 만들었다. */
  reconcileReported: boolean;
  /** 값이 오를 때마다 화면이 대조 결과로 스크롤한다. */
  reconcileScrollRequest: number;
  /** 잇기 고르기를 펼친 주인 없는 입금 id. 한 번에 한 행만 펼친다. */
  pickerFor: string | null;
  /** 고르기에서 고른 주문자 이름 */
  pickerChoice: string | null;
}

const NO_PICKER = { pickerFor: null, pickerChoice: null } satisfies Partial<LedgerState>;

// 주문표를 새로 만들거나 ① 단계로 돌아가면 거래내역·대조 결과·보고 기록을 지운다.
const NO_RECONCILE = {
  links: {},
  resetArmed: false,
  bank: initialBankState,
  reconciled: null,
  reconcileReported: false,
  ...NO_PICKER,
} satisfies Partial<LedgerState>;

export const initialLedgerState: LedgerState = {
  chatFile: null,
  chatPaste: '',
  productText: '',
  processing: false,
  loading: false,
  error: null,
  chatFocusRequest: 0,
  sheet: null,
  sourceName: '',
  stage: 'intake',
  ...NO_RECONCILE,
  reconcileScrollRequest: 0,
};

/** 대화(파일이나 붙여 넣기)와 상품표가 모두 있어야 「주문표 만들기」 가 눌린다. */
export function canProcess(state: LedgerState): boolean {
  const hasChat = state.chatFile !== null || state.chatPaste.trim() !== '';
  return hasChat && state.productText.trim() !== '';
}

/** .txt 가 아닌 파일은 받지 않고 파일 종류 오류를 보인다. 고른 파일은 붙여 넣은 대화를 지운다. */
export function pickChatFile(state: LedgerState, file: ChatFile): LedgerState {
  if (!/\.txt$/i.test(file.name)) return { ...state, error: { kind: 'file_type' } };
  return { ...state, chatFile: file, chatPaste: '', error: null };
}

/** 대화를 붙여 넣으면 앞서 고른 파일을 지운다(마지막에 넣은 하나만 쓴다). */
export function pasteChat(state: LedgerState, text: string): LedgerState {
  return { ...state, chatPaste: text, chatFile: text === '' ? state.chatFile : null };
}

export function chatSourceName(state: LedgerState): string {
  return state.chatFile?.name ?? PASTED_CHAT_NAME;
}

export type ProcessOutcome =
  | { kind: 'product_error'; line: number }
  | { kind: 'format_error'; event: AnalyticsEvent }
  | { kind: 'no_orders'; sheet: OrderSheet; event: AnalyticsEvent }
  | { kind: 'sheet'; sheet: OrderSheet; event: AnalyticsEvent };

/** 상품표를 먼저 읽고, 읽지 못하면 대화를 읽지 않고 멈춘다(이때는 chat_parsed 를 보내지 않는다). */
export function processChat(chatText: string, productText: string): ProcessOutcome {
  const products = parseProductTable(productText);
  if (!products.ok) return { kind: 'product_error', line: products.line };
  const chat = parseKakaoChat(chatText);
  if (chat.format === 'unknown') return { kind: 'format_error', event: chatParsedEvent('unknown', null) };
  const sheet = buildOrderSheet(chat, products.products);
  const event = chatParsedEvent('mobile_txt', sheet);
  return sheet.orderers.length === 0 ? { kind: 'no_orders', sheet, event } : { kind: 'sheet', sheet, event };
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
      return { ...state, ...NO_RECONCILE, error: null, sheet: outcome.sheet, sourceName, stage: 'intake' };
    case 'sheet':
      return { ...state, ...NO_RECONCILE, error: null, sheet: outcome.sheet, sourceName, stage: 'result' };
  }
}

/** 단계를 접은 한 줄 요약. 주문표가 없으면 null 이다. */
export function summaryOf(state: LedgerState): { source: string; detail: string } | null {
  if (state.sheet === null) return null;
  return {
    source: state.sourceName,
    detail: `메시지 ${state.sheet.messageCount}개, 상품 ${state.sheet.productCount}종`,
  };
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
  // 스크롤 요청 번호는 이어 센다. 0 으로 되돌리면 화면이 이미 처리한 번호와 겹쳐 다음 대조에서 스크롤하지 않는다.
  return confirmed(state)
    ? { ...initialLedgerState, reconcileScrollRequest: state.reconcileScrollRequest }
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

/**
 * 거래내역 글을 표로 읽고 입금자명·입금액 열을 미리 고른다. 읽지 못하면 오류를 켜고 bank_parse_failed 를 만든다.
 * 파일과 붙여 넣기 가운데 마지막에 넣은 하나만 쓰므로 파일을 읽으면 붙여 넣기 칸을 비운다.
 * 새 거래내역은 앞서 맞춰 본 결과와 손으로 이은 입금을 지운다.
 */
export function readBank(
  state: LedgerState,
  text: string,
  kind: BankInputKind,
): { state: LedgerState; event: AnalyticsEvent | null } {
  const parsed = parseBankTable(text, kind);
  const bank: BankState = {
    ...initialBankState,
    pasteText: kind === 'pasted_table' ? state.bank.pasteText : '',
    lastReadPaste: kind === 'pasted_table' ? text : null,
  };
  const base = { ...state, ...NO_PICKER, reconciled: null, links: {}, resetArmed: false };
  if (!parsed.ok) {
    return { state: { ...base, bank: { ...bank, error: true } }, event: bankParseFailedEvent(kind) };
  }
  const guess = guessColumns(parsed.table.columns);
  return {
    state: {
      ...base,
      bank: { ...bank, read: { kind, table: parsed.table }, nameCol: guess.name, amountCol: guess.amount, timeCol: guess.time },
    },
    event: null,
  };
}

/** 입금자명 열과 입금액 열을 서로 다른 열로 둘 다 골라야 「입금 맞춰 보기」 가 눌린다. */
export function canReconcile(bank: BankState): boolean {
  return bank.read !== null && bank.nameCol !== null && bank.amountCol !== null && bank.nameCol !== bank.amountCol;
}

function firstReconcileEvent(kind: BankInputKind, result: ReconcileResult): AnalyticsEvent {
  const unpaidCount = result.orderers.filter((orderer) => orderer.status === 'unpaid').length;
  return reconcileCompleteEvent(kind, result.unmatched.length, unpaidCount);
}

/** 대조 결과를 만든다. reconcile_complete 는 같은 주문표에서 처음 한 번만 만든다. */
export function runReconcile(state: LedgerState): { state: LedgerState; event: AnalyticsEvent | null } {
  const { read, nameCol, amountCol, timeCol } = state.bank;
  if (state.sheet === null || read === null || nameCol === null || amountCol === null) return { state, event: null };
  const deposits = toDeposits(read.table, nameCol, amountCol, timeCol);
  const event = state.reconcileReported ? null : firstReconcileEvent(read.kind, reconcile(state.sheet, deposits, state.links));
  return {
    state: {
      ...state,
      reconciled: { kind: read.kind, deposits },
      reconcileReported: true,
      reconcileScrollRequest: state.reconcileScrollRequest + 1,
    },
    event,
  };
}

export function reconcileResultOf(state: LedgerState): ReconcileResult | null {
  if (state.sheet === null || state.reconciled === null) return null;
  return reconcile(state.sheet, state.reconciled.deposits, state.links);
}

export type ResultGroup =
  | { status: 'unmatched'; deposits: Deposit[] }
  | { status: 'mismatch' | 'unpaid' | 'paid'; orderers: OrdererResult[] };

/** 손이 가야 하는 순서(주인 없는 입금 → 금액 불일치 → 미입금 → 입금 완료)로 놓고 0건 묶음은 뺀다. */
export function resultGroups(result: ReconcileResult): ResultGroup[] {
  const groups: ResultGroup[] = [
    { status: 'unmatched', deposits: result.unmatched },
    ...(['mismatch', 'unpaid', 'paid'] as const).map((status) => ({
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

/** 입금을 주문자에게 잇고 고르기를 닫는다. 결과는 links 로 다시 판정하고 reconcile_complete 는 다시 만들지 않는다. */
export function linkDeposit(state: LedgerState, depositId: string, ordererName: string): LedgerState {
  return { ...state, ...NO_PICKER, links: { ...state.links, [depositId]: ordererName } };
}

/** 「잇기 취소」: 그 입금들을 주인 없는 입금으로 되돌린다. */
export function unlinkDeposits(state: LedgerState, depositIds: string[]): LedgerState {
  const links = Object.fromEntries(Object.entries(state.links).filter(([id]) => !depositIds.includes(id)));
  return { ...state, links, resetArmed: false };
}
