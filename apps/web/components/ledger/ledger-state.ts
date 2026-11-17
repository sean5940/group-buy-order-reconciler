// 정리 도구 화면의 상태와 동작 판정. React 를 모르는 순수 모듈이라 화면을 띄우지 않고 시험한다.
import { chatParsedEvent, type AnalyticsEvent } from '@/lib/analytics/events';
import { parseKakaoChat } from '@/lib/chat/parse-kakao';
import { buildOrderSheet, type OrderSheet } from '@/lib/orders/build-order-sheet';
import { parseProductTable } from '@/lib/products/parse-product-table';

/** 처리를 시작하고 이 시간이 지나도 안 끝났으면 읽는 중 표시를 켠다(UX-01 loading). */
export const LOADING_DELAY_MS = 300;

export const PASTED_CHAT_NAME = '붙여 넣은 대화';

/** 고른 대화 파일. 브라우저의 File 이 이 꼴을 채운다. */
export interface ChatFile {
  name: string;
  text(): Promise<string>;
}

export type IntakeError = { kind: 'format' } | { kind: 'product'; line: number } | { kind: 'file_type' };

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
}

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
  links: {},
  resetArmed: false,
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
        error: { kind: 'format' },
        sheet: null,
        stage: 'intake',
        chatFocusRequest: state.chatFocusRequest + 1,
      };
    case 'no_orders':
      return { ...state, error: null, sheet: outcome.sheet, sourceName, stage: 'intake' };
    case 'sheet':
      return { ...state, error: null, sheet: outcome.sheet, sourceName, stage: 'result' };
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
  return { ...state, stage: 'intake', sheet: null, error: null, links: {}, resetArmed: false };
}

/** 워드마크: 「파일 다시 넣기」 와 같은 확인을 거친 뒤 넣은 내용까지 모두 비운다. */
export function pressWordmark(state: LedgerState): LedgerState {
  return confirmed(state) ? initialLedgerState : { ...state, resetArmed: true };
}

/** 주문표가 메모리에 있을 때만 탭을 닫거나 새로고침할 때 브라우저 떠나기 확인을 띄운다. */
export function shouldConfirmLeave(state: LedgerState): boolean {
  return state.sheet !== null;
}
