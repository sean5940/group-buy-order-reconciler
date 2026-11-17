import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import {
  applyOutcome,
  canProcess,
  initialLedgerState,
  loadingVisible,
  pasteChat,
  pickChatFile,
  pressReset,
  pressWordmark,
  processChat,
  shouldConfirmLeave,
  summaryOf,
  type ChatFile,
  type LedgerState,
} from './ledger-state';

function fixture(name: string): string {
  return readFileSync(new URL(`../../test/fixtures/${name}`, import.meta.url), 'utf8');
}

function fileOf(name: string, text = ''): ChatFile {
  return { name, text: async () => text };
}

const ANDROID_CHAT = fixture('chat-android.txt');
const PRODUCTS = fixture('products.txt');

// 상품표에 없는 상품 하나만 말한 대화. 주문은 0건이고 확인 필요가 1건이다.
const NO_ORDER_CHAT = [
  '공구방 님과 카카오톡 대화',
  '저장한 날짜 : 2026년 11월 15일 오전 10:00',
  '',
  '2026년 11월 14일 금요일',
  '2026년 11월 14일 오후 9:20, 최유나 : 배 7.5kg 1개요',
].join('\n');

describe('① 단계 처리', () => {
  it('대화와 상품표가 모두 있어야 주문표 만들기가 눌린다', () => {
    const withProducts: LedgerState = { ...initialLedgerState, productText: PRODUCTS };
    expect(canProcess(withProducts)).toBe(false);
    expect(canProcess(pasteChat(withProducts, ANDROID_CHAT))).toBe(true);
    expect(canProcess(pickChatFile(withProducts, fileOf('chat.txt')))).toBe(true);
    expect(canProcess({ ...pasteChat(initialLedgerState, ANDROID_CHAT), productText: '  ' })).toBe(false);
  });

  it('.txt 가 아닌 이름의 파일을 고르면 파일 종류 오류가 나고 파일은 바뀌지 않는다', () => {
    const picked = pickChatFile(initialLedgerState, fileOf('chat.txt'));
    const next = pickChatFile(picked, fileOf('chat.csv'));
    expect(next.error).toEqual({ kind: 'file_type' });
    expect(next.chatFile?.name).toBe('chat.txt');
  });

  it('상품표를 읽지 못하면 줄 번호와 함께 멈추고 분석 이벤트를 만들지 않는다', () => {
    const outcome = processChat(ANDROID_CHAT, '사과 5kg, 부사, 32000\n감귤 3kg, 값 모름');
    expect(outcome).toEqual({ kind: 'product_error', line: 2 });
  });

  it('카카오톡 형식이 아닌 대화를 처리하면 형식 오류가 나고 대화 파일 고르기로 포커스를 요청한다', () => {
    const outcome = processChat(fixture('not-kakao.txt'), PRODUCTS);
    expect(outcome.kind).toBe('format_error');
    const next = applyOutcome(initialLedgerState, outcome, 'not-kakao.txt');
    expect(next.error).toEqual({ kind: 'format' });
    expect(next.sheet).toBeNull();
    expect(next.chatFocusRequest).toBe(initialLedgerState.chatFocusRequest + 1);
  });

  it('주문을 하나도 읽지 못하면 ① 단계에 남고 확인 필요 목록을 가진다', () => {
    const outcome = processChat(NO_ORDER_CHAT, PRODUCTS);
    expect(outcome.kind).toBe('no_orders');
    const next = applyOutcome(initialLedgerState, outcome, '붙여 넣은 대화');
    expect(next.stage).toBe('intake');
    expect(next.sheet?.needsCheck.map((item) => item.reason)).toEqual(['unknown_product']);
  });

  it('주문이 있으면 결과 단계로 가고 요약에 파일 이름과 메시지·상품 수가 나온다', () => {
    const next = applyOutcome(initialLedgerState, processChat(ANDROID_CHAT, PRODUCTS), 'chat-android.txt');
    expect(next.stage).toBe('result');
    expect(summaryOf(next)).toEqual({ source: 'chat-android.txt', detail: '메시지 12개, 상품 4종' });
  });

  it('읽는 중 표시는 300ms 가 지나도 안 끝났을 때만 켜진다', () => {
    expect(loadingVisible(299, false)).toBe(false);
    expect(loadingVisible(300, false)).toBe(true);
    expect(loadingVisible(5000, true)).toBe(false);
  });
});

// 표본 대화를 붙여 넣고 처리해 결과 단계에 있는 화면.
function resultState(): LedgerState {
  const filled = { ...pasteChat(initialLedgerState, ANDROID_CHAT), productText: PRODUCTS };
  return applyOutcome(filled, processChat(ANDROID_CHAT, PRODUCTS), '붙여 넣은 대화');
}

describe('다시 넣기와 떠나기 확인', () => {
  it('이은 입금이 없으면 파일 다시 넣기 한 번에 ① 단계로 돌아가고 넣은 내용은 칸에 남는다', () => {
    const next = pressReset(resultState());
    expect(next.stage).toBe('intake');
    expect(next.sheet).toBeNull();
    expect(next.chatPaste).toBe(ANDROID_CHAT);
    expect(next.productText).toBe(PRODUCTS);
  });

  it('손으로 이은 입금이 있으면 첫 누름은 확인 문구만 켜고 둘째 누름에 ① 단계로 돌아간다', () => {
    const linked = { ...resultState(), links: { d5: '최유나' } };
    const first = pressReset(linked);
    expect(first.stage).toBe('result');
    expect(first.resetArmed).toBe(true);
    const second = pressReset(first);
    expect(second.stage).toBe('intake');
    expect(second.links).toEqual({});
  });

  it('워드마크를 누르면 넣은 내용과 결과가 모두 비워진다', () => {
    expect(pressWordmark(resultState())).toEqual(initialLedgerState);
  });

  it('주문표가 있을 때만 떠나기 확인을 건다', () => {
    expect(shouldConfirmLeave(resultState())).toBe(true);
    expect(shouldConfirmLeave(pressReset(resultState()))).toBe(false);
  });
});
