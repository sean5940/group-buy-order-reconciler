// 정리 도구 인수 시험(TC-001~006). 테스트 계획 2절 원문과 1절 표본 기대값을 따른다.

import { readFileSync } from 'node:fs';

import { expect, test } from '@playwright/test';

import {
  K,
  bankEucKr,
  inOrder,
  linkButtonOf,
  linkTo,
  reconcileWith,
  routeGtag,
  submitChat,
  todayYmd,
  ux,
  type UploadFile,
} from '../support';

const TITLE = '카톡 공구 주문 정리와 입금 확인';

// 1절 기대 주문표를 위에서 아래로 읽은 순서.
const ORDER_ROWS = inOrder([
  '김민지', '사과 5kg', '부사', '3', '96,000원', '감귤 3kg', '1', '15,000원', '합계', '111,000원',
  '박서준', '사과 5kg', '홍로', '1', '30,000원', '사과 5kg', '부사', '1', '32,000원', '합계', '62,000원',
  '이하늘', '한라봉', '2kg', '3', '75,000원', '감귤 3kg', '2', '30,000원', '합계', '105,000원',
  '최유나', '감귤 3kg', '2', '30,000원', '합계', '30,000원',
]);

// 옵션별 발주 수량 네 줄(순서는 보지 않는다, 테스트 계획 N절).
const OPTION_TOTALS = [
  /옵션별 발주 수량[\s\S]*사과 5kg\D{0,6}부사\D{0,10}4(?![\d,])/,
  /옵션별 발주 수량[\s\S]*사과 5kg\D{0,6}홍로\D{0,10}1(?![\d,])/,
  /옵션별 발주 수량[\s\S]*감귤 3kg\D{0,10}5(?![\d,])/,
  /옵션별 발주 수량[\s\S]*한라봉\D{0,6}2kg\D{0,10}3(?![\d,])/,
];

const CSV_ORDERS = [
  '주문자,상품,옵션,수량,금액',
  '김민지,사과 5kg,부사,3,96000',
  '김민지,감귤 3kg,,1,15000',
  '박서준,사과 5kg,홍로,1,30000',
  '박서준,사과 5kg,부사,1,32000',
  '이하늘,한라봉,2kg,3,75000',
  '이하늘,감귤 3kg,,2,30000',
  '최유나,감귤 3kg,,2,30000',
].join('\r\n');

const CSV_OPTION_ROWS = ['사과 5kg,부사,4', '사과 5kg,홍로,1', '감귤 3kg,,5', '한라봉,2kg,3'];

test.beforeEach(async ({ context, page }) => {
  await routeGtag(context);
  await page.goto('/');
});

test('TC-group-buy-order-reconciler-001 표본 대화로 사람별 주문표가 나온다', async ({ page, context }) => {
  const runs = ['chat-android.txt', 'chat-ios.txt'];
  for (const [index, chat] of runs.entries()) {
    const current = index === 0 ? page : await context.newPage();
    if (index > 0) await current.goto('/');

    await expect(current.getByText(TITLE, { exact: true }).first()).toBeVisible();
    if (index === 0) {
      // 처음 방문이라 동의 배너가 뜨고 「허용 안 함」 으로 닫는다. 그 선택은 같은 브라우저에 남는다.
      await expect(ux(current, K.consentReject)).toBeVisible();
      await ux(current, K.consentReject).click();
    }
    await expect(ux(current, K.chatFile)).toBeVisible();
    await submitChat(current, chat);

    const order = ux(current, K.orderSection);
    await expect(order).toContainText('사람별 주문표');
    await expect(order).toContainText('주문자 4명');
    await expect(order).toContainText(ORDER_ROWS);
    await expect(order).toContainText(/전체 합계[\s\S]*?308,000원/);
    for (const line of OPTION_TOTALS) {
      await expect(order).toContainText(line);
    }
  }
});

test('TC-group-buy-order-reconciler-002 확정할 수 없는 메시지가 원문과 함께 「확인 필요」에 보인다', async ({ page }) => {
  await expect(ux(page, K.chatFile)).toBeVisible();
  await submitChat(page, 'chat-android.txt');

  const needsCheck = ux(page, K.needsCheckSection);
  await expect(needsCheck).toContainText('확인 필요');
  await expect(needsCheck).toContainText('3건');

  const messages = [
    { sender: '최유나', time: '11월 14일 21:20', text: '배 7.5kg 1개요', reason: '상품표에 없는 상품' },
    { sender: '정도윤', time: '11월 14일 21:22', text: '한라봉 주세요', reason: '수량 없음' },
    { sender: '박서준', time: '11월 14일 21:25', text: '홍로 취소해 주세요', reason: '변경·취소 문장' },
  ];
  // 메시지 순서대로 보인다.
  await expect(needsCheck).toContainText(inOrder(messages.map((message) => message.text)));
  for (const message of messages) {
    // 보낸 사람·시각·원문·사유가 한 항목 안에 함께 있고, 그 항목에 다른 메시지 원문은 없다.
    let item = needsCheck
      .locator('*')
      .filter({ hasText: message.sender })
      .filter({ hasText: message.time })
      .filter({ hasText: message.text })
      .filter({ hasText: message.reason });
    for (const other of messages) {
      if (other !== message) item = item.filter({ hasNotText: other.text });
    }
    await expect(item.first()).toBeVisible();
  }

  const order = ux(page, K.orderSection);
  await expect(order).toBeVisible();
  await expect(order).not.toContainText('정도윤');
  // 낱말 「배」(앞뒤가 한글이 아닌 자리)가 든 행이 없다.
  await expect(order).not.toContainText(/(^|[^가-힣])배([^가-힣]|$)/);
  // 확인 필요 메시지는 주문표 행을 더하지도 빼지도 않는다.
  await expect(order).toContainText(
    inOrder(['박서준', '사과 5kg', '홍로', '1', '30,000원', '사과 5kg', '부사', '1', '32,000원', '합계', '62,000원']),
  );
});

test('TC-group-buy-order-reconciler-003 지원하지 않는 txt 는 오류와 지원 형식이 보인다', async ({ page }) => {
  await expect(ux(page, K.chatFile)).toBeVisible();
  await submitChat(page, 'not-kakao.txt');

  const error = ux(page, K.formatError);
  await expect(error).toContainText(
    '읽을 수 없는 파일이에요. 카카오톡 대화 내보내기 가운데 모바일 txt(한국어·영어), PC txt(한국어·영어), PC csv 만 읽을 수 있어요.',
  );
  await expect(error).toHaveAttribute('role', 'alert');
  await expect(ux(page, K.orderSection)).toHaveCount(0);
  await expect(ux(page, K.downloadButton)).toHaveCount(0);
  await expect(ux(page, K.chatFile)).toBeFocused();
});

test('TC-group-buy-order-reconciler-004 내려받은 CSV 에 사람별 행과 옵션별 합계가 있다', async ({ page }) => {
  await expect(ux(page, K.chatFile)).toBeVisible();
  await submitChat(page, 'chat-android.txt');

  await expect(ux(page, K.downloadButton)).toBeVisible();
  const downloading = page.waitForEvent('download');
  await ux(page, K.downloadButton).click();
  const download = await downloading;

  expect(download.suggestedFilename()).toBe(`공구주문표_${todayYmd()}.csv`);
  const bytes = readFileSync(await download.path());
  expect([...bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);

  const body = bytes.subarray(3).toString('utf8');
  // 줄 끝은 모두 CRLF 다(CR 없는 LF 가 없다).
  expect(body.match(/(?<!\r)\n/g) ?? []).toEqual([]);

  const blocks = body.replace(/\r\n$/, '').split('\r\n\r\n');
  expect(blocks).toHaveLength(2);
  expect(blocks[0]).toBe(CSV_ORDERS);
  const [header, ...optionRows] = (blocks[1] ?? '').split('\r\n');
  expect(header).toBe('상품,옵션,발주 수량');
  expect([...optionRows].sort()).toEqual([...CSV_OPTION_ROWS].sort());
});

test('TC-group-buy-order-reconciler-005 표본 거래내역을 넣으면 네 갈래로 나뉜다', async ({ page, context }) => {
  const runs: UploadFile[] = ['bank.csv', bankEucKr()];
  for (const [index, bank] of runs.entries()) {
    const current = index === 0 ? page : await context.newPage();
    if (index > 0) await current.goto('/');

    await expect(ux(current, K.chatFile)).toBeVisible();
    await submitChat(current, 'chat-android.txt');
    await expect(ux(current, K.bankFile)).toBeVisible();
    await reconcileWith(current, bank);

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
  }
});

test('TC-group-buy-order-reconciler-006 주인 없는 입금을 미입금 주문자에게 이으면 상태가 바뀐다', async ({ page, context }) => {
  // 동작 가: 최유나엄마 입금을 최유나에게 잇는다.
  await expect(ux(page, K.chatFile)).toBeVisible();
  await submitChat(page, 'chat-android.txt');
  await expect(ux(page, K.bankFile)).toBeVisible();
  await reconcileWith(page, 'bank.csv');

  await expect(linkButtonOf(page, '최유나엄마', '정도윤')).toBeVisible();
  await linkButtonOf(page, '최유나엄마', '정도윤').click();
  await expect(ux(page, K.linkPicker)).toBeVisible();
  await linkTo(page, '최유나');

  const unmatchedA = ux(page, K.unmatchedGroup);
  await expect(unmatchedA).not.toContainText('최유나엄마');
  await expect(unmatchedA).toContainText('정도윤');
  const linkedPaid = ux(page, K.paidGroup)
    .locator('*')
    .filter({ hasText: '최유나' })
    .filter({ hasText: '손으로 이음' })
    .filter({ hasNotText: '김민지' })
    .filter({ hasNotText: '이하늘' });
  await expect(linkedPaid.first()).toBeVisible();
  await expect(ux(page, K.unpaidGroup)).toHaveCount(0);

  // 동작 나: 새로 연 페이지에서 정도윤 입금을 최유나에게 잇는다.
  const second = await context.newPage();
  await second.goto('/');
  await expect(ux(second, K.chatFile)).toBeVisible();
  await submitChat(second, 'chat-android.txt');
  await expect(ux(second, K.bankFile)).toBeVisible();
  await reconcileWith(second, 'bank.csv');

  await expect(linkButtonOf(second, '정도윤', '최유나엄마')).toBeVisible();
  await linkButtonOf(second, '정도윤', '최유나엄마').click();
  await expect(ux(second, K.linkPicker)).toBeVisible();
  await linkTo(second, '최유나');

  await expect(ux(second, K.unmatchedGroup)).not.toContainText('정도윤');
  await expect(ux(second, K.unpaidGroup)).toHaveCount(0);
  const linkedMismatch = ux(second, K.mismatchGroup)
    .locator('*')
    .filter({ hasText: '최유나' })
    .filter({ hasText: '주문 30,000원' })
    .filter({ hasText: '입금 25,000원' })
    .filter({ hasText: '5,000원 덜 냄' })
    .filter({ hasText: '손으로 이음' })
    .filter({ hasNotText: '박서준' });
  await expect(linkedMismatch.first()).toBeVisible();
});
