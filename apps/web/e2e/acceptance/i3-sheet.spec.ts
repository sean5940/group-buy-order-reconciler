// 3차 xlsx 내려받기와 구독 안내 인수 시험(TC-i3-001·004). 테스트 계획 2절 원문과 1절 E1 을 따른다.

import { expect, test } from '@playwright/test';

import {
  K,
  clearEmulator,
  clickAndDownload,
  csvBlocks,
  downloadBytes,
  inOrder,
  readXlsx,
  routeGtag,
  submitChat,
  todayYmd,
  unguard,
  ux,
  withoutColumn,
} from '../support';

// 1차 기대 주문표를 위에서 아래로 읽은 순서.
const ORDER_ROWS = inOrder([
  '김민지', '사과 5kg', '부사', '3', '96,000원', '감귤 3kg', '1', '15,000원', '합계', '111,000원',
  '박서준', '사과 5kg', '홍로', '1', '30,000원', '사과 5kg', '부사', '1', '32,000원', '합계', '62,000원',
  '이하늘', '한라봉', '2kg', '3', '75,000원', '감귤 3kg', '2', '30,000원', '합계', '105,000원',
  '최유나', '감귤 3kg', '2', '30,000원', '합계', '30,000원',
]);

// E1: 단가 열이 있으면 비교에서 뺀다(단가 열을 둘지는 상류 답을 기다리는 중이다).
const SHEETS = [
  {
    name: '사람별 주문표',
    header: ['주문자', '상품', '옵션', '수량', '금액'],
    numericColumns: ['수량', '금액', '단가'],
    rows: [
      '김민지,사과 5kg,부사,3,96000',
      '김민지,감귤 3kg,,1,15000',
      '박서준,사과 5kg,홍로,1,30000',
      '박서준,사과 5kg,부사,1,32000',
      '이하늘,한라봉,2kg,3,75000',
      '이하늘,감귤 3kg,,2,30000',
      '최유나,감귤 3kg,,2,30000',
    ],
  },
  {
    name: '상품별 합계',
    header: ['상품', '옵션', '발주 수량'],
    numericColumns: ['발주 수량', '단가'],
    rows: ['사과 5kg,부사,4', '사과 5kg,홍로,1', '감귤 3kg,,5', '한라봉,2kg,3'],
  },
];

const UPSELL_TITLE = '여러 회차를 이어 관리하려면';
const UPSELL_TEXT =
  '회차마다 주문표를 새로 만들지 않고 누적 잔액과 상품표를 이어 쓰는 구독이 열릴 예정이에요. 지금 쓰는 기능은 그대로 무료예요.';

test.beforeEach(async ({ context, request, page }) => {
  await routeGtag(context);
  await clearEmulator(request);
  await page.goto('/');
});

test('TC-group-buy-order-reconciler-i3-001 xlsx 에 사람별 시트와 상품별 합계 시트가 숫자 칸으로 들어 있다', async ({ page }) => {
  await expect(ux(page, K.consentReject)).toBeVisible();
  await ux(page, K.consentReject).click();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();

  const faq = page.getByText('공구 주문서를 엑셀로 정리할 수 있나요?', { exact: true }).first();
  await expect(faq).toBeAttached();
  await faq.scrollIntoViewIfNeeded();
  await expect(faq).toBeVisible();

  await submitChat(page, 'chat-android.txt');
  const order = ux(page, K.orderSection);
  await expect(order).toBeVisible();
  await expect(ux(order, K.downloadButton)).toBeVisible();
  await expect(ux(order, K.downloadXlsxButton)).toBeVisible();
  await expect(ux(order, K.downloadXlsxButton)).toContainText('주문표 엑셀(xlsx) 내려받기');
  await expect(ux(order, K.downloadButton)).toContainText('주문표 CSV 내려받기');

  const csvDownload = await clickAndDownload(ux(page, K.downloadButton));
  const xlsxDownload = await clickAndDownload(ux(page, K.downloadXlsxButton));
  await expect(ux(page, K.downloadButton)).toBeVisible();
  expect(xlsxDownload.suggestedFilename()).toBe(`공구주문표_${todayYmd()}.xlsx`);

  const blocks = csvBlocks(await downloadBytes(csvDownload));
  const xlsx = readXlsx(await downloadBytes(xlsxDownload));
  expect(xlsx.names).toEqual(SHEETS.map((sheet) => sheet.name));

  for (const [index, sheet] of SHEETS.entries()) {
    const grid = xlsx.grids[sheet.name] ?? [];
    // 앞의 ' 는 CSV 칸에서만 뗀다. xlsx 칸은 값 글자 그대로 견준다(TC-001 원문).
    const xlsxRows = withoutColumn(
      grid.map((row) => row.map((cell) => cell.text)),
      '단가',
    );
    const csvRows = withoutColumn(
      (blocks[index] ?? []).map((row) => row.map(unguard)),
      '단가',
    );
    expect(xlsxRows).toEqual(csvRows);
    expect(xlsxRows[0]).toEqual(sheet.header);
    expect(
      xlsxRows
        .slice(1)
        .map((row) => row.join(','))
        .sort(),
    ).toEqual([...sheet.rows].sort());

    const head = grid[0] ?? [];
    expect(head.map((cell) => cell.type)).toEqual(head.map(() => 's'));
    const headTexts = head.map((cell) => cell.text);
    for (const row of grid.slice(1)) {
      for (const [column, cell] of row.entries()) {
        const numeric = sheet.numericColumns.includes(headTexts[column] ?? '');
        expect(cell.type === 'n').toBe(numeric);
      }
    }
  }
});

test('TC-group-buy-order-reconciler-i3-004 xlsx 를 받은 뒤에만 구독 안내 줄이 보이고 가격 안내를 연다', async ({ page }) => {
  await expect(ux(page, K.consentReject)).toBeVisible();
  await ux(page, K.consentReject).click();
  await expect(ux(page, K.chatFile)).toBeVisible();
  await expect(ux(page, K.productTable)).toBeVisible();
  await expect(ux(page, K.processButton)).toBeVisible();
  await submitChat(page, 'chat-android.txt');

  const order = ux(page, K.orderSection);
  await expect(ux(page, K.downloadXlsxButton)).toBeVisible();
  await expect(ux(page, K.downloadButton)).toBeVisible();

  await clickAndDownload(ux(page, K.downloadButton));
  await expect(ux(page, K.upsellNotice)).toHaveCount(0);

  await clickAndDownload(ux(page, K.downloadXlsxButton));
  const notice = ux(order, K.upsellNotice);
  await expect(notice).toBeVisible();
  const buttonBox = await ux(page, K.downloadButton).boundingBox();
  const noticeBox = await notice.boundingBox();
  expect(noticeBox?.y ?? -1).toBeGreaterThanOrEqual((buttonBox?.y ?? Infinity) + (buttonBox?.height ?? 0));
  await expect(ux(notice, K.upsellTitle)).toContainText(UPSELL_TITLE);
  await expect(ux(notice, K.upsellText)).toContainText(UPSELL_TEXT);
  await expect(ux(notice, K.upsellButton)).toContainText('구독 안내 보기');

  await expect(order).toContainText(ORDER_ROWS);
  await expect(ux(page, K.bankFile)).toBeVisible();
  await expect(ux(page, K.bankPaste)).toBeEditable();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await ux(notice, K.upsellButton).click();
  await expect(page).toHaveURL(/\/pricing\/\?.*from=sheet_upsell/);
  await expect(ux(page, K.pricingTitle)).toContainText('가격 안내');
  await expect(ux(page, K.emailInput)).toBeVisible();
  await expect(page.getByText('구독 출시 알림 받을 이메일').first()).toBeVisible();
});
