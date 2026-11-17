// 2차 정리 도구 인수 시험(TC-i2-001~007). 테스트 계획 2절 원문과 1절 표본 기대값(E1~E6)을 따른다.

import { expect, test } from '@playwright/test';

import {
  K,
  bankReadCount,
  bodyText,
  chooseBankColumns,
  chooseSource,
  controlOf,
  formatSummary,
  fillProducts,
  grantClipboard,
  inOrder,
  itemWith,
  pageFor,
  pageOrigin,
  pickFile,
  presentTerms,
  readClipboard,
  reminderLines,
  routeGtag,
  selectedOption,
  submitChat,
  unmatchedRow,
  ux,
  FORM_FORBIDDEN,
} from '../support';

const TITLE = '카톡 공구 주문 정리와 입금 확인';

// E1: 다섯 대화 형식과 그 파일. 요약은 「<형식 이름> 대화, 메시지 12개」 로 시작한다.
const CHAT_RUNS = [
  { file: 'chat-android.txt', format: '모바일 txt' },
  { file: 'i2/chat-pc-ko.txt', format: 'PC txt' },
  { file: 'i2/chat-pc-ko.csv', format: 'PC csv' },
  { file: 'i2/chat-mobile-en.txt', format: '영어 모바일 txt' },
  { file: 'i2/chat-pc-en.txt', format: '영어 PC txt' },
];

// 1차 기대 주문표를 위에서 아래로 읽은 순서.
const ORDER_ROWS = inOrder([
  '김민지', '사과 5kg', '부사', '3', '96,000원', '감귤 3kg', '1', '15,000원', '합계', '111,000원',
  '박서준', '사과 5kg', '홍로', '1', '30,000원', '사과 5kg', '부사', '1', '32,000원', '합계', '62,000원',
  '이하늘', '한라봉', '2kg', '3', '75,000원', '감귤 3kg', '2', '30,000원', '합계', '105,000원',
  '최유나', '감귤 3kg', '2', '30,000원', '합계', '30,000원',
]);

// 옵션별 발주 수량 네 줄(순서는 보지 않는다).
const OPTION_TOTALS = [
  /옵션별 발주 수량[\s\S]*사과 5kg\D{0,6}부사\D{0,10}4(?![\d,])/,
  /옵션별 발주 수량[\s\S]*사과 5kg\D{0,6}홍로\D{0,10}1(?![\d,])/,
  /옵션별 발주 수량[\s\S]*감귤 3kg\D{0,10}5(?![\d,])/,
  /옵션별 발주 수량[\s\S]*한라봉\D{0,6}2kg\D{0,10}3(?![\d,])/,
];

const NEEDS_CHECK = [
  { sender: '최유나', time: '11월 14일 21:20', text: '배 7.5kg 1개요', reason: '상품표에 없는 상품' },
  { sender: '정도윤', time: '11월 14일 21:22', text: '한라봉 주세요', reason: '수량 없음' },
  { sender: '박서준', time: '11월 14일 21:25', text: '홍로 취소해 주세요', reason: '변경·취소 문장' },
];

const FORMAT_ERROR =
  '읽을 수 없는 파일이에요. 카카오톡 대화 내보내기 가운데 모바일 txt(한국어·영어), PC txt(한국어·영어), PC csv 만 읽을 수 있어요.';

// E4: bank-suggest.csv 의 주인 없는 입금 다섯과 제안 후보.
const DEPOSITORS = ['김민지(301호)', '서준', '최유나엄마', '이하눌', '쿠팡환불'];
const SUGGESTIONS = [
  { depositor: '김민지(301호)', candidate: '김민지', texts: ['미입금 111,000원', '금액 같음'] },
  { depositor: '서준', candidate: '박서준', texts: ['미입금 62,000원', '금액 같음'] },
  { depositor: '최유나엄마', candidate: '최유나', texts: ['미입금 30,000원', '금액 같음'] },
  { depositor: '이하눌', candidate: '이하늘', texts: ['미입금 105,000원'] },
];

test.beforeEach(async ({ context, page }) => {
  await routeGtag(context);
  await grantClipboard(context);
  await page.goto('/');
});

test('TC-group-buy-order-reconciler-i2-001 다섯 대화 형식에서 같은 주문표가 나오고 다른 txt 는 오류다', async ({ page, context }) => {
  test.slow();
  for (const [index, run] of CHAT_RUNS.entries()) {
    const current = await pageFor(context, page, index);
    if (index === 0) {
      await expect(current.getByText(TITLE, { exact: true }).first()).toBeVisible();
      await expect(ux(current, K.consentReject)).toBeVisible();
      await ux(current, K.consentReject).click();
    }
    await expect(ux(current, K.sourceChat)).toBeVisible();
    await expect(await controlOf(current, K.sourceChat, 'radio')).toBeChecked();
    await expect(ux(current, K.chatFile)).toBeVisible();
    await expect(ux(current, K.productTable)).toBeVisible();
    await expect(ux(current, K.processButton)).toBeVisible();
    await submitChat(current, run.file);

    await expect(formatSummary(current, run.format)).toBeVisible();

    const order = ux(current, K.orderSection);
    await expect(order).toContainText('주문자 4명');
    await expect(order).toContainText(ORDER_ROWS);
    await expect(order).toContainText(/전체 합계[\s\S]*?308,000원/);
    for (const line of OPTION_TOTALS) {
      await expect(order).toContainText(line);
    }

    const needsCheck = ux(current, K.needsCheckSection);
    await expect(needsCheck).toContainText('3건');
    await expect(needsCheck).toContainText(inOrder(NEEDS_CHECK.map((message) => message.text)));
    for (const message of NEEDS_CHECK) {
      const others = NEEDS_CHECK.filter((other) => other !== message).map((other) => other.text);
      await expect(
        itemWith(needsCheck, [message.sender, message.time, message.text, message.reason], others),
      ).toBeVisible();
    }
  }

  const last = await pageFor(context, page, CHAT_RUNS.length);
  await expect(ux(last, K.chatFile)).toBeVisible();
  await expect(ux(last, K.productTable)).toBeVisible();
  await expect(ux(last, K.processButton)).toBeVisible();
  await submitChat(last, 'not-kakao.txt');

  const error = ux(last, K.formatError);
  await expect(error).toContainText(FORMAT_ERROR);
  await expect(error).toHaveAttribute('role', 'alert');
  await expect(ux(last, K.orderSection)).toHaveCount(0);
  await expect(ux(last, K.downloadButton)).toHaveCount(0);
  await expect(ux(last, K.chatFile)).toBeFocused();
});

test('TC-group-buy-order-reconciler-i2-002 폼 응답 CSV 로 사람별 주문표가 나오고 고르지 않은 열 값은 보이지 않는다', async ({ page }) => {
  await expect(ux(page, K.consentReject)).toBeVisible();
  await ux(page, K.consentReject).click();
  await expect(ux(page, K.sourceForm)).toBeVisible();
  await chooseSource(page, 'form');
  await expect(ux(page, K.productTable)).toBeVisible();
  await fillProducts(page);
  await expect(ux(page, K.formFile)).toBeVisible();
  await pickFile(page, ux(page, K.formFile), 'i2/form-responses.csv');

  // 열 고르기 상태.
  await expect(page.getByText('응답 5개, 열 7개').first()).toBeVisible();
  const nameColumn = ux(page, K.formNameColumn);
  await expect(nameColumn).toBeVisible();
  await expect.poll(() => selectedOption(nameColumn)).toBe('이름');
  const orderColumns = ux(page, K.formOrderColumns);
  await expect(orderColumns).toBeVisible();
  const box = (label: string) => orderColumns.getByRole('checkbox', { name: label, exact: true });
  for (const label of ['사과 5kg 부사', '감귤 3kg']) {
    await expect(box(label)).toBeChecked();
  }
  for (const label of ['연락처', '배송 주소', '타임스탬프', '기타 주문']) {
    await expect(box(label)).toBeChecked({ checked: false });
  }
  await expect(box('이름')).toHaveCount(0);
  expect(presentTerms(await bodyText(page), FORM_FORBIDDEN)).toEqual([]);

  await expect(box('기타 주문')).toBeVisible();
  await box('기타 주문').check();
  await expect(ux(page, K.processButton)).toBeVisible();
  await ux(page, K.processButton).click();

  // 처리 뒤.
  await expect(page.getByText(/^폼 응답,/).first()).toBeVisible();
  const order = ux(page, K.orderSection);
  await expect(order).toContainText('주문자 3명');
  await expect(order).toContainText(
    inOrder([
      '김민지', '사과 5kg', '부사', '2', '64,000원', '감귤 3kg', '1', '15,000원', '합계', '79,000원',
      '박서준', '한라봉', '2kg', '1', '25,000원', '합계', '25,000원',
      '이하늘', '사과 5kg', '부사', '1', '32,000원', '합계', '32,000원',
    ]),
  );
  await expect(order).toContainText(/전체 합계[\s\S]*?136,000원/);

  const needsCheck = ux(page, K.needsCheckSection);
  await expect(needsCheck).toContainText('2건');
  await expect(itemWith(needsCheck, ['이하늘', '감귤 3kg', '2개', '수량 없음'], ['최유나'])).toBeVisible();
  await expect(
    itemWith(needsCheck, ['최유나', '기타 주문', '배 1개', '상품표에 없는 상품'], ['이하늘']),
  ).toBeVisible();
  expect(presentTerms(await bodyText(page), FORM_FORBIDDEN)).toEqual([]);
});

test('TC-group-buy-order-reconciler-i2-003 xls·xlsx 거래내역이 CSV 와 같은 대조 결과를 내고 열 제목이 없으면 오류다', async ({ page, context }) => {
  test.slow();
  await expect(ux(page, K.consentReject)).toBeVisible();
  await ux(page, K.consentReject).click();

  // 1차 CSV 로 읽은 건수를 먼저 적어 둔다.
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();
  await submitChat(page, 'chat-android.txt');
  await expect(ux(page, K.bankFile)).toBeVisible();
  await pickFile(page, ux(page, K.bankFile), 'bank.csv');
  await expect(ux(page, K.bankSection)).toContainText(/거래내역 \d+건을 읽었어요/);
  const csvCount = await bankReadCount(ux(page, K.bankSection));
  expect(csvCount).not.toBeNull();

  const excelRuns = ['i2/bank-header.xlsx', 'i2/bank-header.xls'];
  for (const [index, bank] of excelRuns.entries()) {
    const current = await pageFor(context, page, index + 1);
    await expect(ux(current, K.chatFile)).toBeVisible();
    await expect(ux(current, K.productTable)).toBeVisible();
    await expect(ux(current, K.processButton)).toBeVisible();
    await submitChat(current, 'chat-android.txt');
    await expect(ux(current, K.bankFile)).toBeVisible();
    await pickFile(current, ux(current, K.bankFile), bank);
    await expect(ux(current, K.bankSection)).toContainText(`거래내역 ${csvCount}건을 읽었어요`);
    await expect(ux(current, K.nameColumn)).toBeVisible();
    await expect(ux(current, K.amountColumn)).toBeVisible();
    await chooseBankColumns(current);
    await expect(ux(current, K.reconcileButton)).toBeVisible();
    await ux(current, K.reconcileButton).click();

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

    await expect(ux(current, K.reconcileSection)).not.toContainText('쿠팡');
    await expect(ux(current, K.amountCheckGroup)).toHaveCount(0);
  }

  const noHeader = await pageFor(context, page, excelRuns.length + 1);
  await expect(ux(noHeader, K.chatFile)).toBeVisible();
  await expect(ux(noHeader, K.productTable)).toBeVisible();
  await expect(ux(noHeader, K.processButton)).toBeVisible();
  await submitChat(noHeader, 'chat-android.txt');
  await expect(ux(noHeader, K.bankFile)).toBeVisible();
  await pickFile(noHeader, ux(noHeader, K.bankFile), 'i2/bank-noheader.xlsx');

  const error = ux(noHeader, K.bankError);
  await expect(error).toContainText(
    '거래내역에서 열 제목 줄을 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.',
  );
  await expect(error).toHaveAttribute('role', 'alert');
  await expect(ux(noHeader, K.bankFile)).toBeFocused();
  await expect(ux(noHeader, K.reconcileSection)).toHaveCount(0);
});

test('TC-group-buy-order-reconciler-i2-004 유사 이름은 제안만 하고 누르면 이어진다', async ({ page }) => {
  await expect(ux(page, K.consentReject)).toBeVisible();
  await ux(page, K.consentReject).click();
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

  // 동작 가: 아무것도 누르지 않은 상태.
  const unmatched = ux(page, K.unmatchedGroup);
  await expect(unmatched).toBeVisible();
  await expect(ux(unmatched, K.linkButton)).toHaveCount(5);
  await expect(unmatched).toContainText(inOrder(DEPOSITORS));
  for (const suggestion of SUGGESTIONS) {
    const others = DEPOSITORS.filter((depositor) => depositor !== suggestion.depositor);
    const list = ux(unmatchedRow(page, suggestion.depositor, others), K.suggestList);
    await expect(list).toHaveCount(1);
    await expect(ux(list, K.suggestAccept)).toHaveCount(1);
    await expect(list).toContainText(inOrder([suggestion.candidate, ...suggestion.texts]));
  }
  await expect(ux(unmatchedRow(page, '이하눌', ['김민지(301호)', '서준', '최유나엄마', '쿠팡환불']), K.suggestList)).not.toContainText('금액 같음');
  // 행을 못 찾아도 개수는 0 이라, 행이 있는지 먼저 본 뒤 제안 상자가 없는지 본다.
  const coupangRow = unmatchedRow(page, '쿠팡환불', ['김민지(301호)', '서준', '최유나엄마', '이하눌']);
  await expect(coupangRow).toContainText('7,000원');
  await expect(ux(coupangRow, K.suggestList)).toHaveCount(0);

  const unpaid = ux(page, K.unpaidGroup);
  for (const name of ['김민지', '박서준', '이하늘', '최유나']) {
    await expect(unpaid).toContainText(name);
  }
  await expect(ux(page, K.mismatchGroup)).toHaveCount(0);
  await expect(ux(page, K.paidGroup)).toHaveCount(0);

  // 동작 나: 이하눌 행의 제안(이하늘)을 받아들인다.
  const hanul = unmatchedRow(page, '이하눌', ['김민지(301호)', '서준', '최유나엄마', '쿠팡환불']);
  await expect(ux(hanul, K.suggestAccept)).toBeVisible();
  await ux(hanul, K.suggestAccept).click();

  await expect(unmatched).not.toContainText('이하눌');
  const mismatch = ux(page, K.mismatchGroup);
  await expect(
    itemWith(mismatch, ['이하늘', '주문 105,000원', '입금 50,000원', '55,000원 덜 냄', '손으로 이음']),
  ).toBeVisible();
  await expect(unpaid).not.toContainText('이하늘');
  for (const name of ['김민지', '박서준', '최유나']) {
    await expect(unpaid).toContainText(name);
  }

  // 동작 다: 서준 행의 제안(박서준)을 받아들인다.
  const seojun = unmatchedRow(page, '서준', ['김민지(301호)', '최유나엄마', '쿠팡환불']);
  await expect(ux(seojun, K.suggestAccept)).toBeVisible();
  await ux(seojun, K.suggestAccept).click();

  await expect(unmatched).not.toContainText('서준');
  await expect(itemWith(ux(page, K.paidGroup), ['박서준', '손으로 이음'])).toBeVisible();
  await expect(unpaid).not.toContainText('박서준');
  for (const name of ['김민지', '최유나']) {
    await expect(unpaid).toContainText(name);
  }
  await expect(ux(page, K.mismatchGroup)).toContainText('이하늘');
});

test('TC-group-buy-order-reconciler-i2-005 안내 문구에 남은 금액이 있는 주문자만 들어가고 지금 글이 복사된다', async ({ page }) => {
  await expect(ux(page, K.consentReject)).toBeVisible();
  await ux(page, K.consentReject).click();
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

  const origin = await pageOrigin(page);
  await expect(ux(page, K.reminderTitle)).toContainText('미입금 안내 문구');
  await expect(ux(page, K.reminderFooter)).toBeVisible();
  const footer = await controlOf(page, K.reminderFooter, 'checkbox');
  await expect(footer).toBeChecked();
  const text = ux(page, K.reminderText);
  await expect(text).toHaveValue(reminderLines(origin, true));

  await expect(ux(page, K.reminderCopy)).toBeVisible();
  await ux(page, K.reminderCopy).click();
  await expect(ux(page, K.reminderCopied)).toContainText('복사했어요. 단톡방에 붙여 넣으세요.');
  const withFooter = await readClipboard(page);
  expect(withFooter).toBe(await text.inputValue());
  expect(withFooter.split('\n').at(-1)).toBe(`공구장부로 정리했어요 ${origin}/?utm_source=reminder_footer`);

  await footer.uncheck();
  await expect(text).toHaveValue(reminderLines(origin, false));
  await ux(page, K.reminderCopy).click();
  await expect.poll(() => readClipboard(page)).toBe(reminderLines(origin, false));
  const withoutFooter = await readClipboard(page);
  expect(withoutFooter).toBe(await text.inputValue());
  expect(withoutFooter).not.toContain('utm_source=reminder_footer');
});

test('TC-group-buy-order-reconciler-i2-006 31명 주문표에 30명 초과 안내가 보이고 구독 버튼이 가격 안내를 연다', async ({ page, context }) => {
  await expect(ux(page, K.consentReject)).toBeVisible();
  await ux(page, K.consentReject).click();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();
  await submitChat(page, 'i2/chat-31.txt');

  const order = ux(page, K.orderSection);
  await expect(order).toContainText('주문자 31명');
  for (let number = 1; number <= 31; number += 1) {
    await expect(order).toContainText(`주문자${String(number).padStart(2, '0')}`);
  }
  await expect(ux(page, K.downloadButton)).toBeVisible();

  const notice = ux(page, K.limitNotice);
  await expect(notice).toBeVisible();
  await expect(ux(page, K.limitTitle)).toContainText('주문자가 30명을 넘었어요');
  await expect(ux(page, K.limitText)).toContainText(
    '30명 넘는 회차 정리는 구독으로 열릴 예정이에요. 지금은 주문표와 입금 대조를 그대로 쓸 수 있어요.',
  );
  await expect(ux(page, K.upgradeButton)).toContainText('구독 안내 보기');
  const noticeBox = await notice.boundingBox();
  const orderBox = await order.boundingBox();
  expect(noticeBox).not.toBeNull();
  expect(orderBox).not.toBeNull();
  expect(noticeBox?.y ?? Number.POSITIVE_INFINITY).toBeLessThan(orderBox?.y ?? Number.NEGATIVE_INFINITY);

  await ux(page, K.upgradeButton).click();
  await expect.poll(() => new URL(page.url()).pathname).toBe('/pricing/');
  await expect(ux(page, K.pricingTitle)).toContainText('가격 안내');
  await expect(ux(page, K.emailInput)).toBeVisible();
  await expect(page.getByLabel('구독 출시 알림 받을 이메일')).toBeVisible();

  // 30명이면 안내가 없다.
  const thirty = await pageFor(context, page, 1);
  await expect(ux(thirty, K.chatFile)).toBeVisible();
  await expect(ux(thirty, K.productTable)).toBeVisible();
  await expect(ux(thirty, K.processButton)).toBeVisible();
  await submitChat(thirty, 'i2/chat-30.txt');
  await expect(ux(thirty, K.orderSection)).toContainText('주문자 30명');
  await expect(ux(thirty, K.limitNotice)).toHaveCount(0);
  await expect(ux(thirty, K.upgradeButton)).toHaveCount(0);
});

test('TC-group-buy-order-reconciler-i2-007 옵션이 다른 주문은 확인 필요로, 0원 주문자는 금액 확인 필요로 간다', async ({ page }) => {
  await expect(ux(page, K.consentReject)).toBeVisible();
  await ux(page, K.consentReject).click();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();
  await pickFile(page, ux(page, K.chatFile), 'i2/chat-007.txt');
  await fillProducts(page, 'i2/products-007.txt');
  await ux(page, K.processButton).click();

  // 처리 뒤.
  const order = ux(page, K.orderSection);
  await expect(order).toContainText('주문자 2명');
  await expect(order).toContainText(
    inOrder([
      '김민지', '한라봉', '2kg', '2', '50,000원', '합계', '50,000원',
      '이하늘', '시식 귤', '1', '0원', '합계', '0원',
    ]),
  );
  await expect(order).toContainText(/전체 합계[\s\S]*?50,000원/);
  await expect(order).not.toContainText('박서준');
  await expect(order).not.toContainText('3kg');

  const needsCheck = ux(page, K.needsCheckSection);
  await expect(needsCheck).toContainText('1건');
  await expect(
    itemWith(needsCheck, ['박서준', '11월 15일 20:02', '한라봉 3kg 1개요', '상품표와 다른 옵션']),
  ).toBeVisible();

  // 대조 뒤.
  await expect(ux(page, K.bankFile)).toBeVisible();
  await pickFile(page, ux(page, K.bankFile), 'i2/bank-007.csv');
  await expect(ux(page, K.nameColumn)).toBeVisible();
  await expect(ux(page, K.amountColumn)).toBeVisible();
  await chooseBankColumns(page);
  await expect(ux(page, K.reconcileButton)).toBeVisible();
  await ux(page, K.reconcileButton).click();

  const amountCheck = ux(page, K.amountCheckGroup);
  await expect(ux(amountCheck, K.amountCheckTitle)).toContainText('금액 확인 필요');
  await expect(amountCheck).toContainText('1명');
  await expect(amountCheck).toContainText(
    '주문 합계가 0원이라 입금 대조와 안내 문구에서 뺐어요. 상품표의 단가를 확인해 주세요.',
  );
  await expect(amountCheck).toContainText(inOrder(['이하늘', '0원']));
  await expect(ux(page, K.paidGroup)).toHaveCount(0);
  await expect(ux(page, K.unpaidGroup)).toHaveCount(0);

  const mismatch = ux(page, K.mismatchGroup);
  await expect(itemWith(mismatch, ['김민지', '30,000원 덜 냄'])).toBeVisible();
  await expect(mismatch).not.toContainText('이하늘');

  const unmatchedHanul = unmatchedRow(page, '이하늘', []);
  await expect(unmatchedHanul).toContainText('5,000원');
  await expect(ux(unmatchedHanul, K.suggestList)).toHaveCount(0);

  await expect(ux(page, K.reminderText)).toBeVisible();
  const reminder = await ux(page, K.reminderText).inputValue();
  expect(reminder.split('\n').filter((line) => / 님 [\d,]+원/.test(line))).toEqual(['김민지 님 30,000원']);
  expect(reminder).not.toContain('이하늘');
});
