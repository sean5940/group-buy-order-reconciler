// 3차 거래내역 인수 시험(TC-i3-002·003). 테스트 계획 2절 원문과 1절 E2·E3 을 따른다.

import { expect, test, type Page } from '@playwright/test';

import {
  BANK_ERROR_TEXT,
  K,
  chooseColumn,
  clearEmulator,
  controlOf,
  pageFor,
  pickFile,
  routeGtag,
  selectedOption,
  submitChat,
  ux,
  type BankFailReason,
} from '../support';

// E2: 은행 꼴 표본 일곱과 미리 골라지는 열.
const BANKS = [
  { file: 'i3/bank-kakaobank.csv', preset: '카카오뱅크 거래내역으로 알아봤어요', name: '내용', amount: '거래금액' },
  { file: 'i3/bank-tossbank.csv', preset: '토스뱅크 거래내역으로 알아봤어요', name: '적요', amount: '거래 금액' },
  { file: 'i3/bank-kb.xlsx', preset: '국민은행 거래내역으로 알아봤어요', name: '보낸분/받는분', amount: '맡기신금액' },
  { file: 'i3/bank-shinhan.xlsx', preset: '신한은행 거래내역으로 알아봤어요', name: '내용', amount: '입금(원)' },
  { file: 'i3/bank-woori.xlsx', preset: '우리은행 거래내역으로 알아봤어요', name: '기재내용', amount: '맡기신금액' },
  { file: 'i3/bank-hana.xlsx', preset: '하나은행 거래내역으로 알아봤어요', name: '의뢰인/수취인', amount: '입금' },
  { file: 'i3/bank-nh.xlsx', preset: '농협은행 거래내역으로 알아봤어요', name: '거래기록사항', amount: '입금금액' },
];

const PRESET_GUIDE = '입금자명 열과 입금액 열을 미리 골라 두었어요. 다르면 바꿔 주세요.';
const BANK_NAMES = /카카오뱅크|토스뱅크|국민은행|신한은행|우리은행|하나은행|농협은행/;
const PICK_COLUMN = '열을 고르세요';

const FAILURES: { file: string; reason: BankFailReason }[] = [
  { file: 'i3/bank-encrypted.xlsx', reason: 'encrypted' },
  { file: 'i2/bank-noheader.xlsx', reason: 'no_header' },
  { file: 'i3/bank-statement.pdf', reason: 'extension' },
];

test.beforeEach(async ({ context, request, page }) => {
  await routeGtag(context);
  await clearEmulator(request);
  await page.goto('/');
});

test('TC-group-buy-order-reconciler-i3-002 알아본 은행은 열이 미리 골라지고 바꿀 수 있으며 모르는 꼴은 비어 있다', async ({ page, context }) => {
  test.slow();

  // 페이지마다 1차 표본 주문표에서 시작한다. 첫 페이지만 동의 배너를 닫는다.
  const start = async (index: number): Promise<Page> => {
    const current = await pageFor(context, page, index);
    if (index === 0) {
      await expect(ux(current, K.consentReject)).toBeVisible();
      await ux(current, K.consentReject).click();
    }
    await expect(ux(current, K.chatFile)).toBeVisible();
    await expect(ux(current, K.productTable)).toBeVisible();
    await expect(ux(current, K.processButton)).toBeVisible();
    await submitChat(current, 'chat-android.txt');
    await expect(ux(current, K.bankFile)).toBeVisible();
    return current;
  };

  // E2 대조 결과. 은행 꼴을 알아본 파일이든 손으로 열을 고른 파일이든 같다.
  const expectReconciled = async (current: Page): Promise<void> => {
    const unmatched = ux(current, K.unmatchedGroup);
    await expect(unmatched).toContainText(/최유나엄마[\s\S]*?30,000원/);
    await expect(unmatched).toContainText(/정도윤[\s\S]*?25,000원/);
    for (const name of ['김민지', '박서준', '이하늘']) {
      await expect(unmatched).not.toContainText(name);
    }
    const mismatch = ux(current, K.mismatchGroup);
    await expect(mismatch).toContainText('박서준');
    await expect(mismatch).toContainText('주문 62,000원');
    await expect(mismatch).toContainText('입금 40,000원');
    await expect(mismatch).toContainText('22,000원 덜 냄');
    for (const name of ['김민지', '이하늘', '최유나', '정도윤']) {
      await expect(mismatch).not.toContainText(name);
    }
    const unpaid = ux(current, K.unpaidGroup);
    await expect(unpaid).toContainText(/최유나[\s\S]*?30,000원/);
    for (const name of ['김민지', '박서준', '이하늘', '정도윤', '최유나엄마']) {
      await expect(unpaid).not.toContainText(name);
    }
    const paid = ux(current, K.paidGroup);
    await expect(paid).toContainText('김민지');
    await expect(paid).toContainText('이하늘');
    for (const name of ['박서준', '최유나', '정도윤']) {
      await expect(paid).not.toContainText(name);
    }
    // 쿠팡 출금 행과 표본 머리의 안내 줄은 어느 묶음에도 없다(E2).
    for (const text of ['쿠팡', '조회기간', '계좌번호', '3333-01-1234567', '거래내역 조회']) {
      await expect(ux(current, K.reconcileSection)).not.toContainText(text);
    }
  };

  // 동작 가: 알아본 은행 일곱 곳은 열이 미리 골라지고, 누르기 전에는 대조가 돌지 않는다.
  for (const [index, bank] of BANKS.entries()) {
    const current = await start(index);
    await pickFile(current, ux(current, K.bankFile), bank.file);

    await expect(ux(current, K.bankPreset)).toContainText(bank.preset);
    await expect(ux(current, K.bankSection)).toContainText(PRESET_GUIDE);
    await expect(ux(current, K.nameColumn)).toBeVisible();
    await expect.poll(() => selectedOption(ux(current, K.nameColumn))).toBe(bank.name);
    await expect(ux(current, K.amountColumn)).toBeVisible();
    await expect.poll(() => selectedOption(ux(current, K.amountColumn))).toBe(bank.amount);
    await expect(ux(current, K.reconcileSection)).toHaveCount(0);

    await expect(ux(current, K.reconcileButton)).toBeVisible();
    await ux(current, K.reconcileButton).click();
    await expectReconciled(current);
  }

  // 동작 나: 미리 골라진 입금자명 열을 「구분」 으로 바꾸면 바꾼 열로 대조한다.
  const edited = await start(BANKS.length);
  await pickFile(edited, ux(edited, K.bankFile), 'i3/bank-kakaobank.csv');
  await expect(ux(edited, K.nameColumn)).toBeVisible();
  await chooseColumn(edited, ux(edited, K.nameColumn), '구분');
  await expect(ux(edited, K.reconcileButton)).toBeVisible();
  await ux(edited, K.reconcileButton).click();

  await expect(ux(edited, K.bankPreset)).toContainText('카카오뱅크 거래내역으로 알아봤어요');
  const unpaid = ux(edited, K.unpaidGroup);
  for (const name of ['김민지', '박서준', '이하늘', '최유나']) {
    await expect(unpaid).toContainText(name);
  }
  await expect(ux(edited, K.paidGroup)).toHaveCount(0);
  await expect(ux(edited, K.mismatchGroup)).toHaveCount(0);
  const unmatched = ux(edited, K.unmatchedGroup);
  // 입금자명이 모두 「입금」 이 되어 금액이 한 행으로 묶일 수 있으므로 금액은 보지 않고 그 이름의 칸만 찾는다.
  await expect(unmatched.getByText('입금', { exact: true }).first()).toBeVisible();
  for (const name of ['김민지', '최유나엄마', '정도윤']) {
    await expect(unmatched).not.toContainText(name);
  }

  // 동작 다: 모르는 꼴과 헷갈리는 꼴은 은행 이름도 미리 고른 열도 없고 대조 단추가 막혀 있다.
  const unknown = await start(BANKS.length + 1);
  const ambiguous = await start(BANKS.length + 2);
  for (const [current, file] of [
    [unknown, 'i3/bank-unknown.csv'],
    [ambiguous, 'i3/bank-ambiguous.csv'],
  ] as const) {
    await pickFile(current, ux(current, K.bankFile), file);
    await expect(ux(current, K.nameColumn)).toBeVisible();
    await expect(ux(current, K.amountColumn)).toBeVisible();
    await expect(ux(current, K.bankPreset)).toHaveCount(0);
    await expect(ux(current, K.bankSection)).not.toContainText(BANK_NAMES);
    await expect.poll(() => selectedOption(ux(current, K.nameColumn))).toBe(PICK_COLUMN);
    await expect.poll(() => selectedOption(ux(current, K.amountColumn))).toBe(PICK_COLUMN);
    await expect(await controlOf(current, K.reconcileButton, 'button')).toBeDisabled();
  }

  await chooseColumn(unknown, ux(unknown, K.nameColumn), '입금자');
  await chooseColumn(unknown, ux(unknown, K.amountColumn), '입금 금액');
  await expect(ux(unknown, K.reconcileButton)).toBeVisible();
  await ux(unknown, K.reconcileButton).click();
  await expectReconciled(unknown);
});

test('TC-group-buy-order-reconciler-i3-003 읽지 못한 거래내역은 이유별 문구를 보이고 암호 칸이 없다', async ({ page, context }) => {
  const texts: string[] = [];
  for (const [index, failure] of FAILURES.entries()) {
    const current = await pageFor(context, page, index);
    if (index === 0) {
      await expect(ux(current, K.consentReject)).toBeVisible();
      await ux(current, K.consentReject).click();
    }
    await expect(ux(current, K.chatFile)).toBeVisible();
    await expect(ux(current, K.productTable)).toBeVisible();
    await expect(ux(current, K.processButton)).toBeVisible();
    await submitChat(current, 'chat-android.txt');
    await expect(ux(current, K.bankFile)).toBeVisible();
    await pickFile(current, ux(current, K.bankFile), failure.file);

    const error = ux(current, K.bankError);
    await expect(error).toHaveText(BANK_ERROR_TEXT[failure.reason]);
    await expect(error).toHaveAttribute('role', 'alert');
    texts.push(BANK_ERROR_TEXT[failure.reason]);
    if (failure.reason === 'encrypted') {
      for (const phrase of ['암호 없이 다시 받거나', 'CSV 파일로 받거나', '붙여 넣어 주세요']) {
        await expect(error).toContainText(phrase);
      }
    }
    await expect(ux(current, K.reconcileSection)).toHaveCount(0);
    await expect(ux(current, K.bankPreset)).toHaveCount(0);
    await expect(ux(current, K.bankFile)).toBeFocused();
    await expect(ux(current, K.bankPaste)).toBeVisible();

    await expect(current.locator('input[type=password]')).toHaveCount(0);
    await expect(current.getByLabel(/암호|비밀번호/)).toHaveCount(0);
    await expect(current.getByPlaceholder(/암호|비밀번호/)).toHaveCount(0);
    await expect(current.locator('[aria-label*="암호"], [aria-label*="비밀번호"]')).toHaveCount(0);
  }
  expect(new Set(texts).size).toBe(FAILURES.length);
});
