import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import {
  applyOutcome,
  canProcess,
  canReconcile,
  initialBankState,
  initialLedgerState,
  linkCandidates,
  linkDeposit,
  loadingVisible,
  pasteBank,
  pasteChat,
  pickChatFile,
  pressReset,
  pressWordmark,
  processChat,
  readBank,
  reconcileResultOf,
  resultGroups,
  runReconcile,
  shouldConfirmLeave,
  shouldReadPaste,
  summaryOf,
  togglePicker,
  unlinkDeposits,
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

  it('대조한 뒤 워드마크로 비워도 스크롤 요청 번호는 이어 세어 다음 대조에서 다시 스크롤한다', () => {
    const cleared = pressWordmark(reconciledState());
    expect(cleared).toEqual({ ...initialLedgerState, reconcileScrollRequest: 1 });
    const again = runReconcile(readBank({ ...resultState(), reconcileScrollRequest: 1 }, BANK_CSV, 'csv_file').state);
    expect(again.state.reconcileScrollRequest).toBe(2);
  });

  it('주문표가 있을 때만 떠나기 확인을 건다', () => {
    expect(shouldConfirmLeave(resultState())).toBe(true);
    expect(shouldConfirmLeave(pressReset(resultState()))).toBe(false);
  });
});

const BANK_CSV = fixture('bank.csv');

// 표본 거래내역으로 대조까지 마친 화면.
function reconciledState(): LedgerState {
  return runReconcile(readBank(resultState(), BANK_CSV, 'csv_file').state).state;
}

describe('거래내역 넣기와 대조', () => {
  it('거래내역을 읽으면 7행 표가 생기고 보낸분·입금액 열을 미리 고른다', () => {
    const { state, event } = readBank(resultState(), BANK_CSV, 'csv_file');
    expect(event).toBeNull();
    expect(state.bank.read?.table.rows).toHaveLength(7);
    expect(state.bank.read?.table.columns[state.bank.nameCol ?? -1]).toBe('보낸분');
    expect(state.bank.read?.table.columns[state.bank.amountCol ?? -1]).toBe('입금액');
  });

  it('표를 찾지 못하면 오류를 켜고 넣은 방법이 담긴 bank_parse_failed 를 만든다', () => {
    const { state, event } = readBank(resultState(), '오늘 저녁 입금 확인 부탁', 'pasted_table');
    expect(state.bank.error).toBe(true);
    expect(event).toEqual({ name: 'bank_parse_failed', params: { bank_format: 'paste' } });
  });

  it('이미 읽은 붙여 넣은 글은 칸을 벗어나도 다시 읽지 않는다', () => {
    const typed = pasteBank(resultState(), '오늘 저녁 입금 확인 부탁');
    expect(shouldReadPaste(typed.bank)).toBe(true);
    const read = readBank(typed, typed.bank.pasteText, 'pasted_table').state;
    expect(shouldReadPaste(read.bank)).toBe(false);
  });

  it('입금자명 열과 입금액 열을 서로 다르게 둘 다 골라야 대조가 눌린다', () => {
    const { bank } = readBank(resultState(), BANK_CSV, 'csv_file').state;
    expect(canReconcile(bank)).toBe(true);
    expect(canReconcile({ ...bank, amountCol: null })).toBe(false);
    expect(canReconcile({ ...bank, amountCol: bank.nameCol })).toBe(false);
  });

  it('입금 맞춰 보기를 두 번 눌러도 reconcile_complete 는 처음 한 번만 만든다', () => {
    const first = runReconcile(readBank(resultState(), BANK_CSV, 'csv_file').state);
    expect(first.event).toEqual({
      name: 'reconcile_complete',
      params: { bank_format: 'csv', unmatched_bucket: '1-3', unpaid_bucket: '1-3' },
    });
    expect(reconcileResultOf(first.state)).not.toBeNull();
    expect(runReconcile(first.state).event).toBeNull();
  });

  it('주문표를 새로 만들면 거래내역·대조 결과·보고 기록이 지워진다', () => {
    const again = applyOutcome(reconciledState(), processChat(ANDROID_CHAT, PRODUCTS), '붙여 넣은 대화');
    expect(again.bank).toEqual(initialBankState);
    expect(again.reconciled).toBeNull();
    expect(again.reconcileReported).toBe(false);
  });

  it('대조 결과 묶음은 주인 없는 입금·금액 불일치·미입금·입금 완료 순서이고 0건 묶음은 빠진다', () => {
    const statuses = (state: LedgerState) => {
      const result = reconcileResultOf(state);
      return result === null ? null : resultGroups(result).map((group) => group.status);
    };
    expect(statuses(reconciledState())).toEqual(['unmatched', 'mismatch', 'unpaid', 'paid']);
    // 최유나엄마(d5) 입금을 최유나에게 이으면 미입금이 0건이 된다.
    expect(statuses({ ...reconciledState(), links: { d5: '최유나' } })).toEqual(['unmatched', 'mismatch', 'paid']);
  });
});

// 표본 거래내역의 d5 는 최유나엄마 30,000원, d6 은 정도윤 25,000원이다.
describe('손으로 잇기', () => {
  it('정도윤 입금을 최유나에게 이으면 그 입금은 주인 없는 입금에서 빠지고 최유나만 금액 불일치로 바뀐다', () => {
    const before = reconcileResultOf(reconciledState());
    const after = reconcileResultOf(linkDeposit(reconciledState(), 'd6', '최유나'));
    expect(after?.unmatched.map((deposit) => deposit.id)).toEqual(['d5']);
    const statusOf = (name: string) => after?.orderers.find((orderer) => orderer.name === name);
    expect(statusOf('최유나')).toMatchObject({ status: 'mismatch', paidTotal: 25000, manualDepositIds: ['d6'] });
    const others = (result: typeof after) => result?.orderers.filter((orderer) => orderer.name !== '최유나');
    expect(others(after)).toEqual(others(before));
  });

  it('잇기 취소를 누르면 그 입금이 주인 없는 입금으로 돌아온다', () => {
    const undone = unlinkDeposits(linkDeposit(reconciledState(), 'd5', '최유나'), ['d5']);
    expect(reconcileResultOf(undone)?.unmatched.map((deposit) => deposit.id)).toEqual(['d5', 'd6']);
  });

  it('잇기 후보는 미입금과 금액 불일치 주문자뿐이다', () => {
    const result = reconcileResultOf(reconciledState());
    expect(result && linkCandidates(result).map((candidate) => candidate.name)).toEqual(['박서준', '최유나']);
  });

  it('후보 금액은 미입금이면 주문 합계, 금액 불일치면 차액이다', () => {
    const result = reconcileResultOf(reconciledState());
    expect(result && linkCandidates(result)).toEqual([
      { name: '박서준', status: 'mismatch', amount: 22000 },
      { name: '최유나', status: 'unpaid', amount: 30000 },
    ]);
  });

  it('다른 행의 잇기를 누르면 앞서 펼친 고르기는 닫히고 같은 행을 다시 누르면 닫힌다', () => {
    const first = togglePicker(reconciledState(), 'd5');
    const second = togglePicker(first, 'd6');
    expect(second.pickerFor).toBe('d6');
    expect(togglePicker(second, 'd6').pickerFor).toBeNull();
  });

  it('잇거나 취소한 뒤 입금 맞춰 보기를 다시 눌러도 reconcile_complete 를 다시 만들지 않는다', () => {
    const linked = linkDeposit(reconciledState(), 'd5', '최유나');
    expect(runReconcile(linked).event).toBeNull();
    expect(runReconcile(unlinkDeposits(linked, ['d5'])).event).toBeNull();
  });
});
