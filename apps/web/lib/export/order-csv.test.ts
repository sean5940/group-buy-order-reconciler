import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { parseKakaoChat } from '@/lib/chat/parse-kakao';
import { buildOrderSheet, type OptionTotal, type OrderSheet, type OrdererSheet } from '@/lib/orders/build-order-sheet';
import { parseProductTable } from '@/lib/products/parse-product-table';

import { orderSheetCsv, orderSheetFileName, orderSheetXlsxFileName } from './order-csv';

const BOM = String.fromCharCode(0xfeff);

// TC-004 의 첫 묶음. 줄 끝은 CRLF 다.
const TC004_ORDERS = [
  '주문자,상품,옵션,수량,금액',
  '김민지,사과 5kg,부사,3,96000',
  '김민지,감귤 3kg,,1,15000',
  '박서준,사과 5kg,홍로,1,30000',
  '박서준,사과 5kg,부사,1,32000',
  '이하늘,한라봉,2kg,3,75000',
  '이하늘,감귤 3kg,,2,30000',
  '최유나,감귤 3kg,,2,30000',
].join('\r\n');

function fixture(name: string): string {
  return readFileSync(new URL(`../../test/fixtures/${name}`, import.meta.url), 'utf8');
}

function sampleSheet(): OrderSheet {
  const products = parseProductTable(fixture('products.txt'));
  if (!products.ok) throw new Error('표본 상품표를 읽지 못했다');
  return buildOrderSheet(parseKakaoChat(fixture('chat-android.txt')), products.products);
}

function sheetOf(orderers: OrdererSheet[], optionTotals: OptionTotal[] = []): OrderSheet {
  return {
    orderers,
    optionTotals,
    grandTotal: 0,
    needsCheck: [],
    messageCount: 0,
    productCount: 0,
    confirmedMessageCount: 0,
  };
}

function lineOf(name: string, product: string, option: string): OrdererSheet {
  return { name, lines: [{ product, option, quantity: 1, amount: 1000 }], total: 1000 };
}

describe('orderSheetCsv', () => {
  it('BOM 으로 시작하고 줄 끝이 모두 CRLF 다', () => {
    const csv = orderSheetCsv(sampleSheet());

    expect(csv.startsWith(BOM)).toBe(true);
    expect(csv.match(/(?<!\r)\n/g) ?? []).toEqual([]);
  });

  it('표본 주문표의 첫 묶음이 TC-004 의 기대 줄과 글자까지 같다', () => {
    const body = orderSheetCsv(sampleSheet()).slice(BOM.length);

    expect(body.split('\r\n\r\n')[0]).toBe(TC004_ORDERS);
  });

  it('첫 묶음 뒤 빈 줄 하나를 두고 옵션별 발주 수량 네 줄이 머리와 함께 이어진다', () => {
    const body = orderSheetCsv(sampleSheet()).slice(BOM.length);
    const blocks = body.replace(/\r\n$/, '').split('\r\n\r\n');
    const [header, ...optionRows] = (blocks[1] ?? '').split('\r\n');

    expect(blocks).toHaveLength(2);
    expect(header).toBe('상품,옵션,발주 수량');
    expect([...optionRows].sort()).toEqual(['감귤 3kg,,5', '사과 5kg,부사,4', '사과 5kg,홍로,1', '한라봉,2kg,3'].sort());
  });

  it('쉼표·큰따옴표·줄바꿈이 든 칸은 큰따옴표로 감싸고 안의 큰따옴표를 두 번 쓴다', () => {
    const csv = orderSheetCsv(sheetOf([lineOf('김,민지', '사과 "특"', '두 줄\n옵션')]));

    expect(csv).toContain('"김,민지","사과 ""특""","두 줄\n옵션",1,1000\r\n');
  });

  it('=·+·-·@ 로 시작하는 글자 칸은 앞에 작은따옴표를 붙이고 숫자 칸은 그대로 둔다', () => {
    const csv = orderSheetCsv(
      sheetOf(
        [lineOf('=SUM(A1)', '+1', '-2'), lineOf('@a', '=b,c', '일반')],
        [{ product: '@합계', option: '', quantity: 2 }],
      ),
    );

    expect(csv).toContain("'=SUM(A1),'+1,'-2,1,1000\r\n");
    expect(csv).toContain('\'@a,"\'=b,c",일반,1,1000\r\n');
    expect(csv).toContain("'@합계,,2\r\n");
  });
});

describe('orderSheetFileName', () => {
  it('날짜를 월·일 두 자리로 채워 공구주문표_YYYYMMDD.csv 로 쓴다', () => {
    expect(orderSheetFileName(new Date(2026, 10, 4))).toBe('공구주문표_20261104.csv');
  });
});

describe('orderSheetXlsxFileName', () => {
  it('날짜를 공구주문표_YYYYMMDD.xlsx 로 쓴다', () => {
    expect(orderSheetXlsxFileName(new Date(2026, 10, 18))).toBe('공구주문표_20261118.xlsx');
  });
});

describe('orderSheetCsv 의 빈 주문표', () => {
  it('주문이 0건이면 머리 줄 둘을 빈 줄 하나로 가른 바이트를 낸다', () => {
    expect(orderSheetCsv(sheetOf([]))).toBe(`${BOM}주문자,상품,옵션,수량,금액\r\n\r\n상품,옵션,발주 수량\r\n`);
  });
});
