// 재디자인 회귀 인수 시험(TC-007). 1~3차 표본 흐름의 결과가 재디자인 뒤에도 같은지 폰과 넓은 화면에서 본다.
// 요소는 1~3차 Key 로만 찾고, 동의 띠는 data-sdlc-consent 속성으로 닫는다. 기대값은 1~3차 시험 파일의 상수를 그대로 옮겼다.

import { expect, test, type Page } from '@playwright/test';

import {
  K,
  VIEWPORT,
  clickAndDownload,
  contextFor,
  csvBlocks,
  downloadBytes,
  inOrder,
  itemWith,
  pickFile,
  readXlsx,
  reconcileWith,
  selectedOption,
  submitChat,
  submitFormSample,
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

const NEEDS_CHECK = [
  { sender: '최유나', time: '11월 14일 21:20', text: '배 7.5kg 1개요', reason: '상품표에 없는 상품' },
  { sender: '정도윤', time: '11월 14일 21:22', text: '한라봉 주세요', reason: '수량 없음' },
  { sender: '박서준', time: '11월 14일 21:25', text: '홍로 취소해 주세요', reason: '변경·취소 문장' },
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

// 단가 열이 있으면 비교에서 뺀다.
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

test('TC-epic-20261119-007 1~3차 표본 흐름의 주문표·내려받은 파일·대조 결과가 재디자인 뒤에도 같다', async ({ browser }) => {
  test.setTimeout(180_000);

  // 대조 뒤 네 묶음. 동작 가(bank.csv)와 동작 다(카카오뱅크 표본)가 같은 결과를 낸다.
  const expectReconciled = async (page: Page): Promise<void> => {
    const unmatched = ux(page, K.unmatchedGroup);
    await expect(unmatched).toContainText(/최유나엄마[\s\S]*?30,000원/);
    await expect(unmatched).toContainText(/정도윤[\s\S]*?25,000원/);
    for (const name of ['김민지', '박서준', '이하늘']) {
      await expect(unmatched).not.toContainText(name);
    }

    const mismatch = ux(page, K.mismatchGroup);
    await expect(mismatch).toContainText('박서준');
    await expect(mismatch).toContainText('주문 62,000원');
    await expect(mismatch).toContainText('입금 40,000원');
    await expect(mismatch).toContainText('22,000원 덜 냄');
    for (const name of ['김민지', '이하늘', '최유나', '정도윤']) {
      await expect(mismatch).not.toContainText(name);
    }

    const unpaid = ux(page, K.unpaidGroup);
    await expect(unpaid).toContainText(/최유나[\s\S]*?30,000원/);
    for (const name of ['김민지', '박서준', '이하늘', '정도윤', '최유나엄마']) {
      await expect(unpaid).not.toContainText(name);
    }

    const paid = ux(page, K.paidGroup);
    await expect(paid).toContainText('김민지');
    await expect(paid).toContainText('이하늘');
    for (const name of ['박서준', '최유나', '정도윤']) {
      await expect(paid).not.toContainText(name);
    }
  };

  for (const viewport of [VIEWPORT.phone, VIEWPORT.wide]) {
    const context = await contextFor(browser, { viewport });

    // 동작 가: 1차 대화·상품표로 주문표를 만들고 CSV·xlsx 를 내려받은 뒤 거래내역을 대조한다.
    const first = await context.newPage();
    await first.goto('/');
    // 처음 방문이라 동의 띠가 뜬다. 「허용 안 함」 으로 닫고 그 선택은 같은 컨텍스트에 남는다.
    const reject = first.locator('[data-sdlc-consent="reject"]').first();
    await expect(reject).toBeVisible();
    await reject.click();
    await expect(ux(first, K.chatFile)).toBeVisible();
    await submitChat(first, 'chat-android.txt');

    const order = ux(first, K.orderSection);
    await expect(order).toContainText('주문자 4명');
    await expect(order).toContainText(ORDER_ROWS);
    await expect(order).toContainText(/전체 합계[\s\S]*?308,000원/);

    const needsCheck = ux(first, K.needsCheckSection);
    await expect(needsCheck).toContainText('3건');
    for (const message of NEEDS_CHECK) {
      const others = NEEDS_CHECK.filter((other) => other !== message).map((other) => other.text);
      await expect(
        itemWith(needsCheck, [message.sender, message.time, message.text, message.reason], others),
      ).toBeVisible();
    }

    await expect(ux(first, K.downloadButton)).toBeVisible();
    await expect(ux(first, K.downloadXlsxButton)).toBeVisible();
    const csvDownload = await clickAndDownload(ux(first, K.downloadButton));
    const xlsxDownload = await clickAndDownload(ux(first, K.downloadXlsxButton));

    expect(csvDownload.suggestedFilename()).toBe(`공구주문표_${todayYmd()}.csv`);
    const csvBytes = await downloadBytes(csvDownload);
    expect([...csvBytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const csvBody = csvBytes.subarray(3).toString('utf8');
    // 줄 끝은 모두 CRLF 다(CR 없는 LF 가 없다).
    expect(csvBody.match(/(?<!\r)\n/g) ?? []).toEqual([]);
    const rawBlocks = csvBody.replace(/\r\n$/, '').split('\r\n\r\n');
    expect(rawBlocks).toHaveLength(2);
    expect(rawBlocks[0]).toBe(CSV_ORDERS);
    const [optionHeader, ...optionRows] = (rawBlocks[1] ?? '').split('\r\n');
    expect(optionHeader).toBe('상품,옵션,발주 수량');
    expect([...optionRows].sort()).toEqual([...CSV_OPTION_ROWS].sort());

    expect(xlsxDownload.suggestedFilename()).toBe(`공구주문표_${todayYmd()}.xlsx`);
    const blocks = csvBlocks(csvBytes);
    const xlsx = readXlsx(await downloadBytes(xlsxDownload));
    expect(xlsx.names).toEqual(SHEETS.map((sheet) => sheet.name));
    for (const [index, sheet] of SHEETS.entries()) {
      const grid = xlsx.grids[sheet.name] ?? [];
      // 앞의 ' 는 CSV 칸에서만 뗀다. xlsx 칸은 값 글자 그대로 견준다.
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

    await expect(ux(first, K.bankFile)).toBeVisible();
    await reconcileWith(first, 'bank.csv');
    await expectReconciled(first);

    // 동작 나: 새 페이지에서 2차 폼 응답 표본으로 주문표를 만든다.
    const second = await context.newPage();
    await second.goto('/');
    await expect(ux(second, K.sourceForm)).toBeVisible();
    await expect(ux(second, K.productTable)).toBeVisible();
    await submitFormSample(second);

    const formOrder = ux(second, K.orderSection);
    await expect(formOrder).toContainText('주문자 3명');
    await expect(formOrder).toContainText(
      inOrder([
        '김민지', '사과 5kg', '부사', '2', '64,000원', '감귤 3kg', '1', '15,000원', '합계', '79,000원',
        '박서준', '한라봉', '2kg', '1', '25,000원', '합계', '25,000원',
        '이하늘', '사과 5kg', '부사', '1', '32,000원', '합계', '32,000원',
      ]),
    );
    await expect(formOrder).toContainText(/전체 합계[\s\S]*?136,000원/);
    await expect(ux(second, K.needsCheckSection)).toContainText('2건');

    // 동작 다: 새 페이지에서 카카오뱅크 거래내역을 고르면 은행 꼴과 열이 미리 골라지고, 대조 결과는 동작 가와 같다.
    const third = await context.newPage();
    await third.goto('/');
    await expect(ux(third, K.chatFile)).toBeVisible();
    await submitChat(third, 'chat-android.txt');
    await expect(ux(third, K.bankFile)).toBeVisible();
    await pickFile(third, ux(third, K.bankFile), 'i3/bank-kakaobank.csv');

    await expect(ux(third, K.bankPreset)).toContainText('카카오뱅크 거래내역으로 알아봤어요');
    await expect(ux(third, K.nameColumn)).toBeVisible();
    await expect.poll(() => selectedOption(ux(third, K.nameColumn))).toBe('내용');
    await expect(ux(third, K.amountColumn)).toBeVisible();
    await expect.poll(() => selectedOption(ux(third, K.amountColumn))).toBe('거래금액');
    await expect(ux(third, K.reconcileButton)).toBeVisible();
    await ux(third, K.reconcileButton).click();
    await expectReconciled(third);

    await context.close();
  }
});
