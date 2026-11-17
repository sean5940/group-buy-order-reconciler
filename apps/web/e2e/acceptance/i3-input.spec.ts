// 3차 주문 입력 인수 시험(TC-i3-005·006). 테스트 계획 2절 원문과 1절 E4·E5 를 따른다.

import { expect, test } from '@playwright/test';

import {
  K,
  chooseSource,
  clearEmulator,
  fillProducts,
  inOrder,
  itemWith,
  pageFor,
  pickFile,
  routeGtag,
  ux,
} from '../support';

// 폼 응답 표본의 주문 열 후보. 이름 열은 따로 고르니 빠진다.
const FORM_COLUMNS = ['사과 5kg 부사', '감귤 3kg', '기타 주문', '연락처', '배송 주소', '타임스탬프'];

test.beforeEach(async ({ context, request, page }) => {
  await routeGtag(context);
  await clearEmulator(request);
  await page.goto('/');
});

test('TC-group-buy-order-reconciler-i3-005 상품명 안 단위 숫자는 주문을 막지 않고 다른 단위 숫자는 확인 필요로 간다', async ({ page }) => {
  await expect(ux(page, K.consentReject)).toBeVisible();
  await ux(page, K.consentReject).click();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();
  await pickFile(page, ux(page, K.chatFile), 'i3/chat-005.txt');
  await fillProducts(page, 'i3/products-005.txt');
  await ux(page, K.processButton).click();

  const order = ux(page, K.orderSection);
  await expect(order).toContainText('주문자 1명');
  await expect(order).toContainText(inOrder(['김민지', '사과 5kg', '부사', '2', '64,000원']));
  await expect(order).toContainText(/전체 합계[\s\S]*?64,000원/);
  // 상품명 안의 5kg 을 수량 5 로 읽은 행(5개, 160,000원)이 없다.
  await expect(order).not.toContainText(/사과 5kg\D{0,6}부사\D{0,10}5(?![\d,])/);
  await expect(order).not.toContainText('160,000원');
  await expect(order).not.toContainText('박서준');
  await expect(order).not.toContainText('3kg');

  const needsCheck = ux(page, K.needsCheckSection);
  await expect(needsCheck).toContainText('1건');
  await expect(
    itemWith(needsCheck, ['박서준', '11월 18일 20:02', '사과 3kg 부사 1개요', '상품표와 다른 옵션'], ['김민지']),
  ).toBeVisible();
  await expect(needsCheck).not.toContainText('김민지');
});

test('TC-group-buy-order-reconciler-i3-006 상품표를 나중에 넣어도 손대지 않은 주문 열은 다시 골라진다', async ({ page, context }) => {
  // 동작 가: 손대지 않은 열은 상품표가 바뀔 때마다 다시 골라진다.
  await expect(ux(page, K.consentReject)).toBeVisible();
  await ux(page, K.consentReject).click();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();
  await expect(ux(page, K.sourceForm)).toBeVisible();
  await chooseSource(page, 'form');
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.formFile)).toBeVisible();
  await pickFile(page, ux(page, K.formFile), 'i2/form-responses.csv');

  const orderColumns = ux(page, K.formOrderColumns);
  await expect(orderColumns).toBeVisible();
  const box = (label: string) => orderColumns.getByRole('checkbox', { name: label, exact: true });

  await fillProducts(page, 'i3/products-citrus.txt');
  await expect(box('감귤 3kg')).toBeChecked();
  for (const label of FORM_COLUMNS.filter((column) => column !== '감귤 3kg')) {
    await expect(box(label)).toBeChecked({ checked: false });
  }

  await fillProducts(page);
  for (const label of ['사과 5kg 부사', '감귤 3kg']) {
    await expect(box(label)).toBeChecked();
  }
  for (const label of ['기타 주문', '연락처', '배송 주소', '타임스탬프']) {
    await expect(box(label)).toBeChecked({ checked: false });
  }

  await box('기타 주문').check();
  await ux(page, K.processButton).click();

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
  await expect(ux(page, K.needsCheckSection)).toContainText('2건');

  // 동작 나: 손으로 고른 열은 상품표를 넣어도 그대로다.
  const second = await pageFor(context, page, 1);
  await expect(ux(second, K.chatFile)).toBeVisible();
  await expect(ux(second, K.productTable)).toBeVisible();
  await expect(ux(second, K.processButton)).toBeVisible();
  await expect(ux(second, K.sourceForm)).toBeVisible();
  await chooseSource(second, 'form');
  await expect(ux(second, K.productTable)).toBeVisible();
  await expect(ux(second, K.formFile)).toBeVisible();
  await pickFile(second, ux(second, K.formFile), 'i2/form-responses.csv');

  const secondColumns = ux(second, K.formOrderColumns);
  await expect(secondColumns).toBeVisible();
  const secondBox = (label: string) => secondColumns.getByRole('checkbox', { name: label, exact: true });
  for (const label of FORM_COLUMNS.filter((column) => column !== '기타 주문')) {
    await expect(secondBox(label)).toBeVisible();
    await secondBox(label).uncheck();
  }
  await expect(secondBox('기타 주문')).toBeVisible();
  await secondBox('기타 주문').check();

  await fillProducts(second);
  await expect(secondBox('기타 주문')).toBeChecked();
  for (const label of ['사과 5kg 부사', '감귤 3kg']) {
    await expect(secondBox(label)).toBeChecked({ checked: false });
  }
});
