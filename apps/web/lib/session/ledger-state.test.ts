import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { parseBankTable } from '@/lib/bank/parse-bank';
import { footerLine } from '@/lib/reminder/reminder-text';

import { editReminder } from './reminder-state';

import {
  acceptSuggestion,
  applyOutcome,
  canProcess,
  canReconcile,
  chooseNameColumn,
  chooseSource,
  initialBankState,
  initialFormState,
  INITIAL_LEDGER_STATE,
  linkCandidates,
  linkDeposit,
  loadingVisible,
  pasteBank,
  pasteChat,
  pickChatFile,
  pickFormFile,
  pressReset,
  pressWordmark,
  processChat,
  processForm,
  readBank,
  readWorkbook,
  reconcileResultOf,
  rejectBankFile,
  resultGroups,
  runReconcile,
  shouldConfirmLeave,
  shouldReadPaste,
  summaryOf,
  toggleOrderColumn,
  togglePicker,
  unlinkDeposits,
  visibleReminder,
  type ChatFile,
  type LedgerState,
  type ProcessOutcome,
} from './ledger-state';

function fixture(name: string): string {
  return readFileSync(new URL(`../../test/fixtures/${name}`, import.meta.url), 'utf8');
}

function fileOf(name: string): ChatFile {
  return { name, arrayBuffer: async () => new ArrayBuffer(0) };
}

const FOOTER = footerLine('https://gonggu.example');

// 화면의 「입금 맞춰 보기」 처럼 꼬리말 줄을 함께 넘겨 대조한다.
function reconcileNow(state: LedgerState): ReturnType<typeof runReconcile> {
  return runReconcile(state, FOOTER);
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
    const withProducts: LedgerState = { ...INITIAL_LEDGER_STATE, productText: PRODUCTS };
    expect(canProcess(withProducts)).toBe(false);
    expect(canProcess(pasteChat(withProducts, ANDROID_CHAT))).toBe(true);
    expect(canProcess(pickChatFile(withProducts, fileOf('chat.txt')))).toBe(true);
    expect(canProcess({ ...pasteChat(INITIAL_LEDGER_STATE, ANDROID_CHAT), productText: '  ' })).toBe(false);
  });

  it('.txt·.csv 가 아닌 이름의 파일을 고르면 파일 종류 오류가 나고 파일은 바뀌지 않는다', () => {
    const picked = pickChatFile(INITIAL_LEDGER_STATE, fileOf('chat.txt'));
    const next = pickChatFile(picked, fileOf('chat.xlsx'));
    expect(next.error).toEqual({ kind: 'file_type' });
    expect(next.chatFile?.name).toBe('chat.txt');
  });

  it('PC 에서 내보낸 .CSV 대화 파일을 고르면 오류 없이 대화 파일로 받는다', () => {
    const next = pickChatFile(INITIAL_LEDGER_STATE, fileOf('KakaoTalk_공구방.CSV'));
    expect(next.error).toBeNull();
    expect(next.chatFile?.name).toBe('KakaoTalk_공구방.CSV');
  });

  it('상품표를 읽지 못하면 줄 번호와 함께 멈추고 분석 이벤트를 만들지 않는다', () => {
    const outcome = processChat(ANDROID_CHAT, '사과 5kg, 부사, 32000\n감귤 3kg, 값 모름');
    expect(outcome).toEqual({ kind: 'product_error', line: 2 });
  });

  it('카카오톡 형식이 아닌 대화를 처리하면 형식 오류가 나고 대화 파일 고르기로 포커스를 요청한다', () => {
    const outcome = processChat(fixture('not-kakao.txt'), PRODUCTS);
    expect(outcome.kind).toBe('format_error');
    const next = applyOutcome(INITIAL_LEDGER_STATE, outcome, 'not-kakao.txt');
    expect(next.error).toEqual({ kind: 'format' });
    expect(next.sheet).toBeNull();
    expect(next.chatFocusRequest).toBe(INITIAL_LEDGER_STATE.chatFocusRequest + 1);
  });

  it('주문을 하나도 읽지 못하면 ① 단계에 남고 확인 필요 목록을 가진다', () => {
    const outcome = processChat(NO_ORDER_CHAT, PRODUCTS);
    expect(outcome.kind).toBe('no_orders');
    const next = applyOutcome(INITIAL_LEDGER_STATE, outcome, '붙여 넣은 대화');
    expect(next.stage).toBe('intake');
    expect(next.sheet?.needsCheck.map((item) => item.reason)).toEqual(['unknown_product']);
  });

  it('주문이 있으면 결과 단계로 가고 요약에 파일 이름과 형식 이름·메시지·상품 수가 나온다', () => {
    const next = applyOutcome(INITIAL_LEDGER_STATE, processChat(ANDROID_CHAT, PRODUCTS), 'chat-android.txt');
    expect(next.stage).toBe('result');
    expect(summaryOf(next)).toEqual({ source: 'chat-android.txt', detail: '모바일 txt 대화, 메시지 12개, 상품 4종' });
  });

  it.each([
    ['i2/chat-pc-ko.txt', 'PC txt'],
    ['i2/chat-pc-ko.csv', 'PC csv'],
    ['i2/chat-mobile-en.txt', '영어 모바일 txt'],
    ['i2/chat-pc-en.txt', '영어 PC txt'],
  ])('%s 대화로 주문표를 만들면 요약이 「%s 대화」 로 시작한다', (name, label) => {
    const next = applyOutcome(INITIAL_LEDGER_STATE, processChat(fixture(name), PRODUCTS), name);
    expect(summaryOf(next)?.detail).toBe(`${label} 대화, 메시지 12개, 상품 4종`);
  });

  it('PC csv 대화를 처리하면 chat_parsed(pc_csv) 와 input_processed(chat) 만 만든다', () => {
    const outcome = processChat(fixture('i2/chat-pc-ko.csv'), PRODUCTS);
    expect(outcome.kind !== 'product_error' && outcome.events).toEqual([
      { name: 'chat_parsed', params: { format: 'pc_csv', orders_bucket: '1-10', needs_check_ratio_bucket: '11-30' } },
      { name: 'input_processed', params: { source: 'chat' } },
    ]);
  });

  it('카카오톡 형식이 아닌 대화를 처리하면 chat_parsed(unknown)·input_processed·input_unreadable 을 만든다', () => {
    const outcome = processChat(fixture('not-kakao.txt'), PRODUCTS);
    expect(outcome.kind !== 'product_error' && outcome.events).toEqual([
      { name: 'chat_parsed', params: { format: 'unknown', orders_bucket: '0', needs_check_ratio_bucket: '0' } },
      { name: 'input_processed', params: { source: 'chat' } },
      { name: 'input_unreadable', params: { source: 'chat' } },
    ]);
  });

  it('읽는 중 표시는 300ms 가 지나도 안 끝났을 때만 켜진다', () => {
    expect(loadingVisible(299, false)).toBe(false);
    expect(loadingVisible(300, false)).toBe(true);
    expect(loadingVisible(5000, true)).toBe(false);
  });
});

const FORM_CSV = fixture('i2/form-responses.csv');

// 「폼 응답 CSV」 를 고르고 상품표를 넣은 뒤 form-responses.csv 를 고른 화면.
function formPicked(productText = PRODUCTS): LedgerState {
  const base = { ...chooseSource(INITIAL_LEDGER_STATE, 'form'), productText };
  return pickFormFile(base, 'form-responses.csv', FORM_CSV).state;
}

// 화면의 「주문표 만들기」 처럼 지금 고른 이름 열·주문 열로 폼 응답을 처리한다.
function processPicked(state: LedgerState): ProcessOutcome {
  const { table, nameColumn, orderColumns } = state.form;
  if (table === null || nameColumn === null) throw new Error('폼 응답 표나 이름 열이 없다');
  return processForm(table, { nameColumn, orderColumns }, state.productText);
}

describe('받은 곳과 폼 응답', () => {
  it('카톡 대화에서 폼 응답 CSV 로 바꾸면 고른 대화 파일·붙여 넣은 글·오류가 지워진다', () => {
    const chat: LedgerState = {
      ...INITIAL_LEDGER_STATE,
      chatFile: fileOf('chat.txt'),
      chatPaste: ANDROID_CHAT,
      error: { kind: 'format' },
    };
    const next = chooseSource(chat, 'form');
    expect(next).toMatchObject({ source: 'form', chatFile: null, chatPaste: '', error: null });
  });

  it('폼 응답 CSV 에서 카톡 대화로 바꾸면 읽은 폼 응답과 고른 열이 지워진다', () => {
    const next = chooseSource(formPicked(), 'chat');
    expect(next.source).toBe('chat');
    expect(next.form).toEqual(initialFormState);
  });

  it('열 제목이 있는 폼 응답을 고르면 이름 열과 상품표 상품명과 같은 열을 미리 고르고 이벤트는 만들지 않는다', () => {
    const base = { ...chooseSource(INITIAL_LEDGER_STATE, 'form'), productText: PRODUCTS };
    const { state, events } = pickFormFile(base, 'form-responses.csv', FORM_CSV);
    expect(state.form).toMatchObject({ fileName: 'form-responses.csv', nameColumn: 1, orderColumns: [4, 5], error: false });
    expect(state.form.table?.rows).toHaveLength(5);
    expect(events).toEqual([]);
  });

  it('상품표를 넣기 전에 폼 응답을 고르면 주문 열을 하나도 미리 고르지 않는다', () => {
    expect(formPicked('').form.orderColumns).toEqual([]);
  });

  it('열 제목 줄이 없는 폼 응답을 고르면 폼 오류를 켜고 form_parsed(unknown)·input_processed·input_unreadable 을 만든다', () => {
    const base = { ...chooseSource(INITIAL_LEDGER_STATE, 'form'), productText: PRODUCTS };
    const { state, events } = pickFormFile(base, 'form-noheader.csv', fixture('i2/form-noheader.csv'));
    expect(state.form).toMatchObject({ table: null, error: true });
    expect(events).toEqual([
      { name: 'form_parsed', params: { format: 'unknown', orders_bucket: '0' } },
      { name: 'input_processed', params: { source: 'form' } },
      { name: 'input_unreadable', params: { source: 'form' } },
    ]);
  });

  it('주문 열로 고른 열을 이름 열로 바꾸면 그 열이 주문 열에서 빠진다', () => {
    const next = chooseNameColumn(formPicked(), 4);
    expect(next.form.nameColumn).toBe(4);
    expect(next.form.orderColumns).toEqual([5]);
  });

  it('폼은 읽은 표·이름 열·주문 열 하나 이상·상품표가 모두 있어야 주문표 만들기가 눌린다', () => {
    const picked = formPicked();
    expect(canProcess(picked)).toBe(true);
    expect(canProcess({ ...chooseSource(INITIAL_LEDGER_STATE, 'form'), productText: PRODUCTS })).toBe(false);
    expect(canProcess({ ...picked, form: { ...picked.form, nameColumn: null } })).toBe(false);
    expect(canProcess(toggleOrderColumn(toggleOrderColumn(picked, 4), 5))).toBe(false);
    expect(canProcess({ ...picked, productText: '  ' })).toBe(false);
  });

  it('폼 응답을 처리하면 form_parsed(form_csv, 확정 주문 행 버킷) 와 input_processed(form) 를 만든다', () => {
    const outcome = processPicked(toggleOrderColumn(formPicked(), 6));
    expect(outcome.kind !== 'product_error' && outcome.events).toEqual([
      { name: 'form_parsed', params: { format: 'form_csv', orders_bucket: '1-10' } },
      { name: 'input_processed', params: { source: 'form' } },
    ]);
  });

  it('폼 응답으로 주문표를 만들면 요약이 파일 이름과 「폼 응답, 응답 N개, 상품 N종」 이다', () => {
    const picked = formPicked();
    const next = applyOutcome(picked, processPicked(picked), 'form-responses.csv');
    expect(summaryOf(next)).toEqual({ source: 'form-responses.csv', detail: '폼 응답, 응답 5개, 상품 4종' });
  });
});

// 표본 대화를 붙여 넣고 처리해 결과 단계에 있는 화면.
function resultState(): LedgerState {
  const filled = { ...pasteChat(INITIAL_LEDGER_STATE, ANDROID_CHAT), productText: PRODUCTS };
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
    expect(pressWordmark(resultState())).toEqual(INITIAL_LEDGER_STATE);
  });

  it('대조한 뒤 워드마크로 비워도 스크롤 요청 번호는 이어 세어 다음 대조에서 다시 스크롤한다', () => {
    const cleared = pressWordmark(reconciledState());
    expect(cleared).toEqual({ ...INITIAL_LEDGER_STATE, reconcileScrollRequest: 1 });
    const again = reconcileNow(readBank({ ...resultState(), reconcileScrollRequest: 1 }, BANK_CSV, 'csv').state);
    expect(again.state.reconcileScrollRequest).toBe(2);
  });

  it('형식 오류 뒤 워드마크로 비워도 포커스 요청 번호는 이어 세어 다음 형식 오류에서 다시 포커스를 옮긴다', () => {
    const failed = applyOutcome(INITIAL_LEDGER_STATE, processChat(fixture('not-kakao.txt'), PRODUCTS), 'not-kakao.txt');
    const cleared = pressWordmark(failed);
    expect(cleared.chatFocusRequest).toBe(failed.chatFocusRequest);
    const again = applyOutcome(cleared, processChat(fixture('not-kakao.txt'), PRODUCTS), 'not-kakao.txt');
    expect(again.chatFocusRequest).toBe(failed.chatFocusRequest + 1);
  });

  it('처음 상태는 읽은 거래내역이 없고 은행 꼴·폼 주문 열·xlsx 내려받기 표시가 모두 꺼져 있다', () => {
    expect(INITIAL_LEDGER_STATE.bankInput).toBeNull();
    expect(INITIAL_LEDGER_STATE.bankColumnsEdited).toBe(false);
    expect(INITIAL_LEDGER_STATE.formOrderColumnsTouched).toBe(false);
    expect(INITIAL_LEDGER_STATE.xlsxDownloadedThisRound).toBe(false);
  });

  it('주문표가 있을 때만 떠나기 확인을 건다', () => {
    expect(shouldConfirmLeave(resultState())).toBe(true);
    expect(shouldConfirmLeave(pressReset(resultState()))).toBe(false);
  });
});

const BANK_CSV = fixture('bank.csv');

// 표본 거래내역으로 대조까지 마친 화면.
function reconciledState(): LedgerState {
  return reconcileNow(readBank(resultState(), BANK_CSV, 'csv').state).state;
}

describe('거래내역 넣기와 대조', () => {
  it('거래내역을 읽으면 7행 표가 생기고 보낸분·입금액 열을 미리 고른다', () => {
    const { state, event } = readBank(resultState(), BANK_CSV, 'csv');
    expect(event).toBeNull();
    expect(state.bank.read?.table.rows).toHaveLength(7);
    expect(state.bank.read?.table.columns[state.bank.nameCol ?? -1]).toBe('보낸분');
    expect(state.bank.read?.table.columns[state.bank.amountCol ?? -1]).toBe('입금액');
  });

  it('표를 찾지 못하면 오류를 켜고 넣은 방법이 담긴 bank_parse_failed 를 만든다', () => {
    const { state, event } = readBank(resultState(), '오늘 저녁 입금 확인 부탁', 'paste');
    expect(state.bank.error).toEqual({ kind: 'no_table', from: 'paste' });
    expect(event).toEqual({ name: 'bank_parse_failed', params: { bank_format: 'paste', reason: 'no_table' } });
  });

  it('이미 읽은 붙여 넣은 글은 칸을 벗어나도 다시 읽지 않는다', () => {
    const typed = pasteBank(resultState(), '오늘 저녁 입금 확인 부탁');
    expect(shouldReadPaste(typed.bank)).toBe(true);
    const read = readBank(typed, typed.bank.pasteText, 'paste').state;
    expect(shouldReadPaste(read.bank)).toBe(false);
  });

  it('입금자명 열과 입금액 열을 서로 다르게 둘 다 골라야 대조가 눌린다', () => {
    const { bank } = readBank(resultState(), BANK_CSV, 'csv').state;
    expect(canReconcile(bank)).toBe(true);
    expect(canReconcile({ ...bank, amountCol: null })).toBe(false);
    expect(canReconcile({ ...bank, amountCol: bank.nameCol })).toBe(false);
  });

  it('입금 맞춰 보기를 두 번 눌러도 reconcile_complete 는 처음 한 번만 만든다', () => {
    const first = reconcileNow(readBank(resultState(), BANK_CSV, 'csv').state);
    expect(first.events.filter((event) => event.name === 'reconcile_complete')).toEqual([
      {
        name: 'reconcile_complete',
        params: { bank_format: 'csv', bank_preset: 'none', unmatched_bucket: '1-3', unpaid_bucket: '1-3' },
      },
    ]);
    expect(reconcileResultOf(first.state)).not.toBeNull();
    expect(reconcileNow(first.state).events).toEqual([]);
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

describe('엑셀 거래내역과 파일 오류', () => {
  it.each([
    ['열 제목 줄이 없으면', '열 제목', 'no_header', 'no_header'],
    ['암호가 걸렸으면', '암호', 'encrypted', 'encrypted'],
    ['깨져서 읽지 못하면', '표 없음', 'unreadable', 'no_table'],
  ] as const)('엑셀 파일이 %s 「%s」 오류를 켜고 bank_parse_failed(xlsx) 를 만든다', (_when, _label, reason, kind) => {
    const { state, event } = readWorkbook(resultState(), { ok: false, reason }, 'xlsx', 'bank.xlsx');
    expect(state.bank.error).toEqual({ kind, from: 'file' });
    expect(event).toEqual({ name: 'bank_parse_failed', params: { bank_format: 'xlsx', reason: kind } });
  });

  it('파일에서 오류가 나면 거래내역 파일 고르기로 포커스를 옮기고 붙여 넣은 글에서 나면 옮기지 않는다', () => {
    const before = resultState().bankFocusRequest;
    const fileFailed = readWorkbook(resultState(), { ok: false, reason: 'no_header' }, 'xlsx', 'bank.xlsx').state;
    expect(fileFailed.bankFocusRequest).toBe(before + 1);
    const pasteFailed = readBank(resultState(), '오늘 저녁 입금 확인 부탁', 'paste').state;
    expect(pasteFailed.bankFocusRequest).toBe(before);
  });

  it('csv·xls·xlsx 가 아닌 파일을 넣으면 확장자 오류를 켜고 bank_parse_failed(unknown) 를 만든다', () => {
    const { state, event } = rejectBankFile(resultState(), 'not-kakao.txt');
    expect(state.bank.error).toEqual({ kind: 'extension', from: 'file' });
    expect(state.bank.fileName).toBe('not-kakao.txt');
    expect(event).toEqual({ name: 'bank_parse_failed', params: { bank_format: 'unknown', reason: 'extension' } });
  });

  it('엑셀을 읽으면 파일 이름과 함께 보낸분·입금액 열을 미리 고르고 붙여 넣은 글은 비운다', () => {
    const parsed = parseBankTable(BANK_CSV, 'csv_file');
    if (!parsed.ok) throw new Error('표본 거래내역을 읽지 못했다');
    const typed = pasteBank(resultState(), '오늘 저녁 입금 확인 부탁');
    const { state, event } = readWorkbook(typed, { ok: true, table: parsed.table }, 'xls', 'bank-header.xls');
    expect(event).toBeNull();
    expect(state.bank).toMatchObject({ fileName: 'bank-header.xls', pasteText: '', error: null });
    expect(state.bank.read?.format).toBe('xls');
    expect(state.bank.read?.table.columns[state.bank.nameCol ?? -1]).toBe('보낸분');
    expect(state.bank.read?.table.columns[state.bank.amountCol ?? -1]).toBe('입금액');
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
    expect(reconcileNow(linked).events).toEqual([]);
    expect(reconcileNow(unlinkDeposits(linked, ['d5'])).events).toEqual([]);
  });
});

// 1차 표본 주문표에 bank-suggest.csv 로 대조한 화면. d2 는 서준 62,000원, d4 는 이하눌 50,000원이다.
function suggestState(): LedgerState {
  return reconcileNow(readBank(resultState(), fixture('i2/bank-suggest.csv'), 'csv').state).state;
}

function statusOf(state: LedgerState, name: string): string | undefined {
  return reconcileResultOf(state)?.orderers.find((orderer) => orderer.name === name)?.status;
}

describe('금액 확인 필요와 유사 이름 제안', () => {
  it('합계 0원 주문자가 있으면 금액 확인 필요 묶음이 맨 아래에 오고 0건 묶음은 빠진다', () => {
    const products = fixture('i2/products-007.txt');
    const sheet = applyOutcome(INITIAL_LEDGER_STATE, processChat(fixture('i2/chat-007.txt'), products), 'chat-007.txt');
    const reconciled = reconcileNow(readBank(sheet, fixture('i2/bank-007.csv'), 'csv').state).state;
    const result = reconcileResultOf(reconciled);
    expect(result && resultGroups(result).map((group) => group.status)).toEqual(['unmatched', 'mismatch', 'amount_check']);
  });

  it('제안 상자가 보이기만 한 대조 결과에서는 주문자 넷이 모두 미입금이고 입금 다섯이 주인 없는 입금이다', () => {
    const result = reconcileResultOf(suggestState());
    expect(result?.orderers.map((orderer) => orderer.status)).toEqual(['unpaid', 'unpaid', 'unpaid', 'unpaid']);
    expect(result?.unmatched).toHaveLength(5);
  });

  it('이하눌·서준 입금의 제안을 받아들이면 이하늘은 금액 불일치, 박서준은 입금 완료로 바뀐다', () => {
    const hanul = acceptSuggestion(suggestState(), 'd4', '이하늘').state;
    const both = acceptSuggestion(hanul, 'd2', '박서준').state;
    expect(statusOf(both, '이하늘')).toBe('mismatch');
    expect(statusOf(both, '박서준')).toBe('paid');
  });

  it('미입금 둘과 덜 낸 금액 불일치 둘이 있으면 reconcile_complete 의 남은 금액 사람 수가 4-10 이다', () => {
    // 박서준(주문 62,000원)과 이하늘(주문 105,000원)이 덜 내고 김민지·최유나는 내지 않은 거래내역.
    const paste = ['거래일시,보낸분,입금액', '2026-11-15 10:00,박서준,40000', '2026-11-15 10:05,이하늘,50000'].join('\n');
    const { events } = reconcileNow(readBank(resultState(), paste, 'paste').state);
    expect(events.filter((event) => event.name === 'reconcile_complete')).toEqual([
      {
        name: 'reconcile_complete',
        params: { bank_format: 'paste', bank_preset: 'none', unmatched_bucket: '0', unpaid_bucket: '4-10' },
      },
    ]);
  });
});

describe('미입금 안내 문구', () => {
  it('bank-reminder.csv 로 처음 대조하면 안내 문구 칸이 꼬리말까지 일곱 줄로 채워진다', () => {
    const state = reconcileNow(readBank(resultState(), fixture('i2/bank-reminder.csv'), 'csv').state).state;
    expect(state.reminder?.text.split('\n')).toEqual([
      '공구 입금 안내드려요.',
      '아래 분들은 아직 입금이 확인되지 않았어요.',
      '김민지 님 111,000원',
      '최유나 님 30,000원',
      '박서준 님 22,000원',
      '입금하신 분은 말씀해 주세요.',
      FOOTER,
    ]);
  });

  it('칸을 고친 뒤 최유나엄마 입금을 최유나에게 이으면 최유나 줄이 빠진 글로 다시 채우고 알림을 켠다', () => {
    const reconciled = reconciledState();
    const edited = { ...reconciled, reminder: reconciled.reminder && editReminder(reconciled.reminder, '계좌 적은 글') };
    const linked = linkDeposit(edited, 'd5', '최유나');
    expect(linked.reminder?.text).not.toContain('최유나 님');
    expect(linked.reminder?.text).toContain('박서준 님 22,000원');
    expect(linked.reminder?.refilled).toBe(true);
  });

  it('남은 금액이 있는 주문자가 모두 없어지면 안내 문구 묶음을 그리지 않는다', () => {
    const reconciled = reconciledState();
    expect(visibleReminder(reconciled)).not.toBeNull();
    // 최유나엄마 30,000원은 최유나에게, 정도윤 25,000원은 박서준(22,000원 덜 냄)에게 이으면 남은 금액이 있는 사람이 없다.
    const settled = linkDeposit(linkDeposit(reconciled, 'd5', '최유나'), 'd6', '박서준');
    expect(visibleReminder(settled)).toBeNull();
  });
});
