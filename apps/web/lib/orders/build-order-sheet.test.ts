import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { parseKakaoChat, type ParsedChat } from '@/lib/chat/parse-kakao';
import { parseFormCsv, type FormTable } from '@/lib/form/parse-form';
import { parseProductTable, type ProductRow } from '@/lib/products/parse-product-table';

import { buildOrderSheet, buildOrderSheetFromForm, optionUnitTokens, unitTokens } from './build-order-sheet';

function fixture(name: string): string {
  return readFileSync(new URL(`../../test/fixtures/${name}`, import.meta.url), 'utf8');
}

const PRODUCTS: ProductRow[] = [
  { name: '사과 5kg', option: '부사', unitPrice: 32000 },
  { name: '사과 5kg', option: '홍로', unitPrice: 30000 },
  { name: '감귤 3kg', option: '', unitPrice: 15000 },
  { name: '한라봉', option: '2kg', unitPrice: 25000 },
];

// [보낸 사람, 본문] 쌍으로 대화를 만든다. 시각은 메시지마다 1분씩 늦춘다.
function chatOf(...messages: Array<[string, string]>): ParsedChat {
  return {
    format: 'mobile_txt',
    messages: messages.map(([sender, text], index) => ({
      sender,
      sentAt: `2026-11-14T21:${String(index).padStart(2, '0')}`,
      text,
      line: index + 1,
    })),
  };
}

function sampleSheet(chatFile: string, productsFile = 'products.txt') {
  const products = parseProductTable(fixture(productsFile));
  if (!products.ok) throw new Error('표본 상품표를 읽지 못했다');
  return buildOrderSheet(parseKakaoChat(fixture(chatFile)), products.products);
}

function sampleFormTable(): FormTable {
  const result = parseFormCsv(fixture('i2/form-responses.csv'));
  if (!result.ok) throw new Error('표본 폼 응답을 읽지 못했다');
  return result.table;
}

function sampleProducts(): ProductRow[] {
  const products = parseProductTable(fixture('products.txt'));
  if (!products.ok) throw new Error('표본 상품표를 읽지 못했다');
  return products.products;
}

const SAMPLE_ORDERERS = [
  {
    name: '김민지',
    lines: [
      { product: '사과 5kg', option: '부사', quantity: 3, amount: 96000 },
      { product: '감귤 3kg', option: '', quantity: 1, amount: 15000 },
    ],
    total: 111000,
  },
  {
    name: '박서준',
    lines: [
      { product: '사과 5kg', option: '홍로', quantity: 1, amount: 30000 },
      { product: '사과 5kg', option: '부사', quantity: 1, amount: 32000 },
    ],
    total: 62000,
  },
  {
    name: '이하늘',
    lines: [
      { product: '한라봉', option: '2kg', quantity: 3, amount: 75000 },
      { product: '감귤 3kg', option: '', quantity: 2, amount: 30000 },
    ],
    total: 105000,
  },
  {
    name: '최유나',
    lines: [{ product: '감귤 3kg', option: '', quantity: 2, amount: 30000 }],
    total: 30000,
  },
];

describe('buildOrderSheet 표본', () => {
  it('표본 대화로 주문자 4명·품목 7행·합계 308000원이 나오고 iOS 대화도 같다', () => {
    const android = sampleSheet('chat-android.txt');
    expect(android.orderers).toEqual(SAMPLE_ORDERERS);
    expect(android.grandTotal).toBe(308000);
    expect(sampleSheet('chat-ios.txt')).toEqual(android);
  });

  it('옵션별 발주 수량이 네 줄이다', () => {
    expect(sampleSheet('chat-android.txt').optionTotals).toHaveLength(4);
    expect(sampleSheet('chat-android.txt').optionTotals).toEqual(
      expect.arrayContaining([
        { product: '사과 5kg', option: '부사', quantity: 4 },
        { product: '사과 5kg', option: '홍로', quantity: 1 },
        { product: '감귤 3kg', option: '', quantity: 5 },
        { product: '한라봉', option: '2kg', quantity: 3 },
      ]),
    );
  });

  it('확인 필요 세 건이 사유와 함께 메시지 순서로 나온다', () => {
    expect(sampleSheet('chat-android.txt').needsCheck).toEqual([
      { sender: '최유나', sentAt: '2026-11-14T21:20', text: '배 7.5kg 1개요', reason: 'unknown_product' },
      { sender: '정도윤', sentAt: '2026-11-14T21:22', text: '한라봉 주세요', reason: 'no_quantity' },
      { sender: '박서준', sentAt: '2026-11-14T21:25', text: '홍로 취소해 주세요', reason: 'change_or_cancel' },
    ]);
  });

  it('읽은 메시지 12개·상품 4종·확정 주문 메시지 7개를 센다', () => {
    const sheet = sampleSheet('chat-android.txt');
    expect(sheet.messageCount).toBe(12);
    expect(sheet.productCount).toBe(4);
    expect(sheet.confirmedMessageCount).toBe(7);
  });
});

describe('buildOrderSheet 주문 합치기', () => {
  it('주문자와 품목 순서는 처음 주문한 순서다', () => {
    const sheet = buildOrderSheet(
      chatOf(['나', '사과 5kg 부사 1개'], ['가', '감귤 3kg 1개'], ['나', '감귤 3kg 1개'], ['가', '사과 5kg 부사 1개']),
      PRODUCTS,
    );
    expect(sheet.orderers.map((o) => [o.name, o.lines.map((l) => l.product)])).toEqual([
      ['나', ['사과 5kg', '감귤 3kg']],
      ['가', ['감귤 3kg', '사과 5kg']],
    ]);
  });

  it('같은 사람의 같은 상품·옵션은 한 행으로 합쳐 수량과 금액을 더한다', () => {
    const sheet = buildOrderSheet(chatOf(['가', '감귤 3kg 1개'], ['가', '감귤 3kg 2개']), PRODUCTS);
    expect(sheet.orderers).toEqual([
      { name: '가', lines: [{ product: '감귤 3kg', option: '', quantity: 3, amount: 45000 }], total: 45000 },
    ]);
    expect(sheet.optionTotals).toEqual([{ product: '감귤 3kg', option: '', quantity: 3 }]);
  });
});

describe('buildOrderSheet 조각 판정', () => {
  it('변경·취소 낱말 여섯 가지는 주문 행을 더하지도 빼지도 않고 확인 필요가 된다', () => {
    for (const word of ['취소', '빼주세요', '빼 주세요', '변경', '바꿔', '수정']) {
      const sheet = buildOrderSheet(chatOf(['가', '감귤 3kg 2개'], ['가', `감귤 3kg 1개 ${word}`]), PRODUCTS);
      expect(sheet.orderers[0].lines).toEqual([{ product: '감귤 3kg', option: '', quantity: 2, amount: 30000 }]);
      expect(sheet.needsCheck.map((item) => item.reason)).toEqual(['change_or_cancel']);
    }
  });

  it('상품명이 없어도 옵션이 표 전체에서 하나뿐이면 그 상품으로 주문한다', () => {
    const sheet = buildOrderSheet(chatOf(['가', '홍로 1박스 부탁드려요']), PRODUCTS);
    expect(sheet.orderers[0].lines).toEqual([{ product: '사과 5kg', option: '홍로', quantity: 1, amount: 30000 }]);
  });

  it('옵션이 빈 행은 옵션만으로 상품 찾기에 쓰지 않아 수량과 단위만 있는 조각이 상품표에 없는 상품이 된다', () => {
    const sheet = buildOrderSheet(chatOf(['가', '배 1개']), PRODUCTS);
    expect(sheet.orderers).toEqual([]);
    expect(sheet.needsCheck.map((item) => item.reason)).toEqual(['unknown_product']);
  });

  it('같은 상품명이 여럿이면 조각에 든 옵션으로 행을 고른다', () => {
    const sheet = buildOrderSheet(chatOf(['가', '사과 5kg 홍로 2개']), PRODUCTS);
    expect(sheet.orderers[0].lines).toEqual([{ product: '사과 5kg', option: '홍로', quantity: 2, amount: 60000 }]);
  });

  it('같은 상품명이 여럿인데 옵션을 못 고르면 상품표에 없는 상품으로 확인 필요가 된다', () => {
    const sheet = buildOrderSheet(chatOf(['가', '사과 5kg 2개']), PRODUCTS);
    expect(sheet.orderers).toEqual([]);
    expect(sheet.needsCheck.map((item) => item.reason)).toEqual(['unknown_product']);
  });

  it('수량은 맞춘 상품명·옵션 글자를 지운 나머지의 첫 숫자다', () => {
    const sheet = buildOrderSheet(chatOf(['가', '한라봉 2kg 3개'], ['나', '사과 5kg 부사 2개요']), PRODUCTS);
    expect(sheet.orderers.map((o) => o.lines[0].quantity)).toEqual([3, 2]);
  });

  it('숫자가 없으면 한글 수 한·하나·두·둘·세·셋·네·넷·다섯을 수량으로 읽는다', () => {
    const words: Array<[string, number]> = [
      ['한 개', 1],
      ['하나', 1],
      ['두 개', 2],
      ['둘', 2],
      ['세 박스', 3],
      ['셋', 3],
      ['네 봉', 4],
      ['넷', 4],
      ['다섯', 5],
    ];
    const sheet = buildOrderSheet(chatOf(...words.map(([word]): [string, string] => ['가', `감귤 3kg ${word}`])), PRODUCTS);
    expect(sheet.orderers[0].lines[0].quantity).toBe(words.reduce((sum, [, quantity]) => sum + quantity, 0));
    expect(sheet.needsCheck).toEqual([]);
  });

  it('상품도 수량 단위도 없는 조각은 주문표에도 확인 필요에도 올리지 않는다', () => {
    const sheet = buildOrderSheet(chatOf(['가', '오늘 공구 주문 받아요'], ['나', '감사합니다~ 입금했어요']), PRODUCTS);
    expect(sheet.orderers).toEqual([]);
    expect(sheet.needsCheck).toEqual([]);
    expect(sheet.confirmedMessageCount).toBe(0);
  });

  it('쉼표·슬래시·줄바꿈으로 나눈 조각마다 따로 주문 행이 된다', () => {
    const sheet = buildOrderSheet(
      chatOf(['가', '사과 5kg 부사 1개, 감귤 3kg 2개/한라봉 3개\n홍로 1개']),
      PRODUCTS,
    );
    expect(sheet.orderers[0].lines.map((l) => [l.product, l.option, l.quantity])).toEqual([
      ['사과 5kg', '부사', 1],
      ['감귤 3kg', '', 2],
      ['한라봉', '2kg', 3],
      ['사과 5kg', '홍로', 1],
    ]);
  });

  it('한 메시지에 주문 조각과 확인 필요 조각이 함께 있으면 주문 행을 더하고 확인 필요에도 원문 전체를 올린다', () => {
    const sheet = buildOrderSheet(chatOf(['가', '감귤 3kg 1개, 배 1개']), PRODUCTS);
    expect(sheet.orderers[0].lines).toEqual([{ product: '감귤 3kg', option: '', quantity: 1, amount: 15000 }]);
    expect(sheet.needsCheck).toEqual([
      { sender: '가', sentAt: '2026-11-14T21:00', text: '감귤 3kg 1개, 배 1개', reason: 'unknown_product' },
    ]);
    expect(sheet.confirmedMessageCount).toBe(1);
  });
});

const CHAT_SAMPLE_FILES = [
  'chat-android.txt',
  'i2/chat-pc-ko.txt',
  'i2/chat-pc-ko.csv',
  'i2/chat-mobile-en.txt',
  'i2/chat-pc-en.txt',
];

describe('buildOrderSheet 다섯 대화 형식', () => {
  it.each(CHAT_SAMPLE_FILES)('%s 로 1차 기대 주문표(주문자 4명·합계 308000원·확인 필요 3건)가 나온다', (file) => {
    const sheet = sampleSheet(file);
    expect(sheet.orderers).toEqual(SAMPLE_ORDERERS);
    expect(sheet.grandTotal).toBe(308000);
    expect(sheet.needsCheck).toEqual([
      { sender: '최유나', sentAt: '2026-11-14T21:20', text: '배 7.5kg 1개요', reason: 'unknown_product' },
      { sender: '정도윤', sentAt: '2026-11-14T21:22', text: '한라봉 주세요', reason: 'no_quantity' },
      { sender: '박서준', sentAt: '2026-11-14T21:25', text: '홍로 취소해 주세요', reason: 'change_or_cancel' },
    ]);
  });

  it('다섯 형식의 주문표는 발주 수량·메시지 수까지 서로 같다', () => {
    const [android, ...others] = CHAT_SAMPLE_FILES.map((file) => sampleSheet(file));
    for (const sheet of others) expect(sheet).toEqual(android);
    expect(android.messageCount).toBe(12);
  });
});

describe('buildOrderSheet 옵션 불일치', () => {
  it('상품표에 없는 단위 숫자를 적은 메시지는 주문 행을 만들지 않고 option_mismatch 로 확인 필요가 된다', () => {
    const sheet = sampleSheet('i2/chat-007.txt', 'i2/products-007.txt');
    expect(sheet.needsCheck).toEqual([
      { sender: '박서준', sentAt: '2026-11-15T20:02', text: '한라봉 3kg 1개요', reason: 'option_mismatch' },
    ]);
    expect(sheet.orderers.map((o) => o.name)).not.toContain('박서준');
  });

  it('상품표 옵션과 같은 단위 숫자를 적은 메시지는 주문이 되고 시식 상품은 0원 주문이 된다', () => {
    const sheet = sampleSheet('i2/chat-007.txt', 'i2/products-007.txt');
    expect(sheet.orderers).toEqual([
      { name: '김민지', lines: [{ product: '한라봉', option: '2kg', quantity: 2, amount: 50000 }], total: 50000 },
      { name: '이하늘', lines: [{ product: '시식 귤', option: '', quantity: 1, amount: 0 }], total: 0 },
    ]);
  });

  it('상품명에 든 단위 숫자는 다르게 적어도 옵션 대조에서 빼고 수량으로도 읽지 않는다', () => {
    const sheet = buildOrderSheet(chatOf(['가', '사과 5키로 부사 2개요']), PRODUCTS);
    expect(sheet.orderers[0].lines).toEqual([{ product: '사과 5kg', option: '부사', quantity: 2, amount: 64000 }]);
    expect(sheet.needsCheck).toEqual([]);
  });

  it('옵션과 같은 단위를 다른 표기로 적어도 같은 옵션으로 보고 그 숫자를 수량으로 읽지 않는다', () => {
    const sheet = buildOrderSheet(chatOf(['가', '한라봉 2 키로 3개']), PRODUCTS);
    expect(sheet.orderers[0].lines).toEqual([{ product: '한라봉', option: '2kg', quantity: 3, amount: 75000 }]);
    expect(sheet.needsCheck).toEqual([]);
  });

  it('옵션이 빈 상품은 상품명에 없는 단위 숫자를 적으면 option_mismatch 가 된다', () => {
    const sheet = buildOrderSheet(chatOf(['가', '귤 3kg 1개']), [{ name: '귤', option: '', unitPrice: 5000 }]);
    expect(sheet.orderers).toEqual([]);
    expect(sheet.needsCheck.map((item) => item.reason)).toEqual(['option_mismatch']);
  });

  it('옵션 글에 단위 숫자가 일부로만 들어 있으면 같은 옵션으로 보지 않는다', () => {
    const products = [{ name: '한라봉', option: '15kg', unitPrice: 40000 }];
    for (const text of ['한라봉 5kg 1개요', '한라봉 1kg 1개요']) {
      const sheet = buildOrderSheet(chatOf(['가', text]), products);
      expect(sheet.orderers).toEqual([]);
      expect(sheet.needsCheck.map((item) => item.reason)).toEqual(['option_mismatch']);
    }
    const decimal = buildOrderSheet(chatOf(['가', '한라봉 5kg 1개요']), [{ name: '한라봉', option: '2.5kg', unitPrice: 20000 }]);
    expect(decimal.needsCheck.map((item) => item.reason)).toEqual(['option_mismatch']);
  });

  it('단위를 다른 표기로 적고 바로 뒤에 한글 수량을 붙여도 단위 숫자를 수량으로 읽지 않는다', () => {
    for (const text of ['한라봉 2키로 세 개요', '한라봉 2KG 세 개요']) {
      const sheet = buildOrderSheet(chatOf(['가', text]), PRODUCTS);
      expect(sheet.orderers[0].lines).toEqual([{ product: '한라봉', option: '2kg', quantity: 3, amount: 75000 }]);
      expect(sheet.needsCheck).toEqual([]);
    }
  });

  it('상품명에 단위 숫자와 다른 숫자가 함께 들어 있어도 상품명 속 숫자를 수량으로 읽지 않는다', () => {
    const sheet = buildOrderSheet(chatOf(['가', '사과 10kg 25과 1박스']), [{ name: '사과 10kg 25과', option: '', unitPrice: 50000 }]);
    expect(sheet.orderers[0].lines).toEqual([{ product: '사과 10kg 25과', option: '', quantity: 1, amount: 50000 }]);
  });

  it('옵션에 한글 수량 글자가 들어 있어도 그 글자를 수량으로 읽지 않는다', () => {
    const sheet = buildOrderSheet(chatOf(['가', '한라봉 5kg 한박스 세 개요']), [{ name: '한라봉', option: '5kg 한박스', unitPrice: 30000 }]);
    expect(sheet.orderers[0].lines).toEqual([{ product: '한라봉', option: '5kg 한박스', quantity: 3, amount: 90000 }]);
  });

  it('상품명 없이 적은 단위 숫자 안에 옵션이 일부로만 들어 있으면 그 옵션의 상품으로 보지 않는다', () => {
    const sheet = buildOrderSheet(chatOf(['가', '배 12kg 1개요']), [{ name: '한라봉', option: '2kg', unitPrice: 25000 }]);
    expect(sheet.orderers).toEqual([]);
    expect(sheet.needsCheck.map((item) => item.reason)).toEqual(['unknown_product']);
  });

  it('한 메시지에서 조각 하나만 옵션이 다르면 나머지 조각은 주문 행이 된다', () => {
    const sheet = buildOrderSheet(chatOf(['가', '한라봉 2kg 1개, 한라봉 3kg 1개']), PRODUCTS);
    expect(sheet.orderers[0].lines).toEqual([{ product: '한라봉', option: '2kg', quantity: 1, amount: 25000 }]);
    expect(sheet.needsCheck.map((item) => item.reason)).toEqual(['option_mismatch']);
  });
});

describe('unitTokens', () => {
  it.each([
    ['3 키로', '3kg'],
    ['1L', '1l'],
    ['500㎖', '500ml'],
    ['7.5kg', '7.5kg'],
  ])('%s 는 맞춘 단위 숫자 %s 가 된다', (fragment, token) => {
    expect(unitTokens(fragment)).toEqual([token]);
  });

  it('한 조각의 단위 숫자는 적힌 순서대로 모두 돌려준다', () => {
    expect(unitTokens('사과 5kg 부사 2 킬로')).toEqual(['5kg', '2kg']);
  });

  it('단위 뒤에 글자가 바로 붙은 숫자와 단위 없는 숫자는 단위 숫자가 아니다', () => {
    expect(unitTokens('한라봉 2kg짜리 3개')).toEqual([]);
  });
});

describe('optionUnitTokens', () => {
  it('조각의 단위 숫자가 상품명에 든 것과 같으면 옵션 단위 숫자가 없다', () => {
    expect(optionUnitTokens('사과 5kg 부사 2개요', '사과 5kg')).toEqual([]);
  });

  it('조각의 단위 숫자가 상품명에 든 것과 다르면 그 숫자를 돌려준다', () => {
    expect(optionUnitTokens('사과 3kg 부사 1개요', '사과 5kg')).toEqual(['3kg']);
  });

  it('상품명의 5kg 과 표기만 다른 5 키로 도 같은 단위 숫자라 뺀다', () => {
    expect(optionUnitTokens('사과 5 키로 부사 2개요', '사과 5kg')).toEqual([]);
  });

  it('15kg 상품명 안에는 5kg 이 들어 있지 않아 조각의 5kg 을 돌려준다', () => {
    expect(optionUnitTokens('사과 5kg 부사 2개요', '사과 15kg')).toEqual(['5kg']);
  });

  it('상품명에 단위 숫자가 없으면 조각의 단위 숫자를 모두 돌려준다', () => {
    expect(optionUnitTokens('한라봉 2kg 3kg', '한라봉')).toEqual(['2kg', '3kg']);
  });
});

describe('buildOrderSheet 상품명 안 단위 숫자', () => {
  it('상품명에 5kg 이 든 상품은 5kg 을 적은 주문만 받고 3kg 을 적은 박서준은 option_mismatch 로 확인 필요가 된다', () => {
    const sheet = sampleSheet('i3/chat-005.txt', 'i3/products-005.txt');
    expect(sheet.orderers.map((o) => o.name)).toEqual(['김민지']);
    expect(sheet.grandTotal).toBe(64000);
    expect(sheet.needsCheck.map((item) => [item.sender, item.reason])).toEqual([['박서준', 'option_mismatch']]);
  });

  it('폼 자유 주문 칸도 같은 규칙이라 5kg 상품 칸의 사과 5kg 부사 2개요 는 주문이 되고 3kg 은 확인 필요가 된다', () => {
    const table: FormTable = {
      columns: ['이름', '기타 주문'],
      rows: [
        ['김민지', '사과 5kg 부사 2개요'],
        ['박서준', '사과 3kg 부사 1개요'],
      ],
    };
    const products: ProductRow[] = [{ name: '사과 5kg', option: '부사', unitPrice: 32000 }];
    const sheet = buildOrderSheetFromForm(table, { nameColumn: 0, orderColumns: [1] }, products);
    expect(sheet.orderers.map((o) => [o.name, o.total])).toEqual([['김민지', 64000]]);
    expect(sheet.needsCheck.map((item) => [item.sender, item.reason])).toEqual([['박서준', 'option_mismatch']]);
  });
});

describe('buildOrderSheetFromForm', () => {
  const SELECTION = { nameColumn: 1, orderColumns: [4, 5, 6] };

  it('표본 폼 응답으로 주문자 3명을 응답 줄 순서로, 한 사람 안에서는 왼쪽 열 순서로 만든다', () => {
    const sheet = buildOrderSheetFromForm(sampleFormTable(), SELECTION, sampleProducts());
    expect(sheet.orderers).toEqual([
      {
        name: '김민지',
        lines: [
          { product: '사과 5kg', option: '부사', quantity: 2, amount: 64000 },
          { product: '감귤 3kg', option: '', quantity: 1, amount: 15000 },
        ],
        total: 79000,
      },
      { name: '박서준', lines: [{ product: '한라봉', option: '2kg', quantity: 1, amount: 25000 }], total: 25000 },
      { name: '이하늘', lines: [{ product: '사과 5kg', option: '부사', quantity: 1, amount: 32000 }], total: 32000 },
    ]);
    expect(sheet.grandTotal).toBe(136000);
  });

  it('수량을 알 수 없는 칸과 상품표에 없는 주문 글은 열 제목과 함께 확인 필요가 된다', () => {
    const sheet = buildOrderSheetFromForm(sampleFormTable(), SELECTION, sampleProducts());
    expect(sheet.needsCheck).toEqual([
      { sender: '이하늘', sentAt: '', text: '2개', reason: 'no_quantity', column: '감귤 3kg' },
      { sender: '최유나', sentAt: '', text: '배 1개', reason: 'unknown_product', column: '기타 주문' },
    ]);
  });

  it('응답 줄 수를 메시지 수로, 주문 행을 만든 칸 수를 확정 주문 수로 센다', () => {
    const sheet = buildOrderSheetFromForm(sampleFormTable(), SELECTION, sampleProducts());
    expect(sheet.messageCount).toBe(5);
    expect(sheet.confirmedMessageCount).toBe(4);
  });

  it('고르지 않은 열의 값은 주문표 어디에도 들어가지 않는다', () => {
    const json = JSON.stringify(buildOrderSheetFromForm(sampleFormTable(), SELECTION, sampleProducts()));
    const unselectedValues = ['010-1234-5678', '010-7777-8888', '망원로', '용봉로', '오후 9:00:00'];
    for (const value of unselectedValues) expect(json).not.toContain(value);
  });

  it('주문 열을 어떤 순서로 골라도 한 사람의 품목은 왼쪽 열부터 놓는다', () => {
    const sheet = buildOrderSheetFromForm(sampleFormTable(), { nameColumn: 1, orderColumns: [5, 4] }, sampleProducts());
    expect(sheet.orderers[0].lines.map((l) => l.product)).toEqual(['사과 5kg', '감귤 3kg']);
  });

  it('자유 주문 칸도 대화와 같은 판정으로 읽어 옵션이 다르면 option_mismatch 가 된다', () => {
    const table: FormTable = { columns: ['이름', '기타 주문'], rows: [['가', '한라봉 3kg 1개']] };
    const sheet = buildOrderSheetFromForm(table, { nameColumn: 0, orderColumns: [1] }, sampleProducts());
    expect(sheet.orderers).toEqual([]);
    expect(sheet.needsCheck).toEqual([
      { sender: '가', sentAt: '', text: '한라봉 3kg 1개', reason: 'option_mismatch', column: '기타 주문' },
    ]);
  });
});
