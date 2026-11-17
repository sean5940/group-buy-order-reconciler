// 2차 표본 중 손으로 쓰기 어려운 파일(엑셀 셋, 30·31명 대화, BOM·CRLF 가 든 csv)을 만든다.
// 사용법: npm --prefix apps/web run fixtures
// 나머지 텍스트 표본은 test/fixtures/i2/ 에 직접 둔다.
import fs from 'node:fs';
import * as XLSX from 'xlsx';

const outDir = new URL('../test/fixtures/i2/', import.meta.url);
fs.mkdirSync(outDir, { recursive: true });

const written = [];
function put(name, data) {
  fs.writeFileSync(new URL(name, outDir), data);
  written.push(name);
}

// 은행 엑셀: 거래일시는 글자 칸, 금액 칸은 숫자 칸에 표시 꼴 '#,##0'.
function bankWorkbook(rows, moneyColumns, firstMoneyRow) {
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  rows.forEach((row, r) => {
    if (r < firstMoneyRow) return;
    moneyColumns.forEach((c) => {
      const cell = sheet[XLSX.utils.encode_cell({ r, c })];
      if (cell) {
        cell.t = 'n';
        cell.z = '#,##0';
      }
    });
  });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, sheet, 'Sheet1');
  return wb;
}

const headerRows = [
  ['거래내역 조회'],
  ['계좌번호', '3333-01-1234567'],
  ['조회기간', '2026-11-14 ~ 2026-11-14'],
  [],
  ['거래일시', '보낸분', '입금액', '출금액', '잔액'],
  ['2026-11-14 21:40', '김민지', 111000, 0, 1111000],
  ['2026-11-14 21:45', '박서준', 30000, 0, 1141000],
  ['2026-11-14 21:47', '박서준', 10000, 0, 1151000],
  ['2026-11-14 21:50', '이 하늘', 105000, 0, 1256000],
  ['2026-11-14 21:52', '최유나엄마', 30000, 0, 1286000],
  ['2026-11-14 21:55', '정도윤', 25000, 0, 1311000],
  ['2026-11-14 22:00', '쿠팡', 0, 50000, 1261000],
];
const headerWb = bankWorkbook(headerRows, [2, 3, 4], 5);
put('bank-header.xlsx', XLSX.write(headerWb, { type: 'buffer', bookType: 'xlsx' }));
put('bank-header.xls', XLSX.write(headerWb, { type: 'buffer', bookType: 'biff8' }));

const noHeaderWb = bankWorkbook(
  [
    ['이름', '금액'],
    ['김민지', 111000],
  ],
  [1],
  1,
);
put('bank-noheader.xlsx', XLSX.write(noHeaderWb, { type: 'buffer', bookType: 'xlsx' }));

// 30명 안내: 주문자01~31 이 오후 8:00~8:30 에 한 줄씩. chat-30 은 마지막 줄(주문자31)을 뺀다.
const two = (n) => String(n).padStart(2, '0');
const chatHead = ['공구방 님과 카카오톡 대화', '저장한 날짜 : 2026-11-15 21:00:00', ''];
const chatLines = Array.from({ length: 31 }, (_, i) => {
  const nn = i + 1;
  return `2026년 11월 15일 오후 8:${two(nn - 1)}, 주문자${two(nn)} : 한라봉 2kg 1개`;
});
put('chat-31.txt', [...chatHead, ...chatLines].join('\n') + '\n');
put('chat-30.txt', [...chatHead, ...chatLines.slice(0, 30)].join('\n') + '\n');

// PC csv 한국어: UTF-8 BOM, 줄 끝 CRLF. 따옴표 칸(쉼표·줄바꿈 포함)은 원문 그대로.
const pcCsvLines = [
  'Date,User,Message',
  '2026-11-14 21:00:00,공구방장,오늘 공구 주문 받아요',
  '2026-11-14 21:02:00,김민지,사과 5kg 부사 2개요',
  '2026-11-14 21:05:00,박서준,홍로 1박스 부탁드려요',
  '2026-11-14 21:07:00,김민지,감귤 3kg 1개 추가할게요',
  '2026-11-14 21:10:00,이하늘,"한라봉 2kg 3개, 감귤 3kg 두 개"',
  '2026-11-14 21:12:00,박서준,사과 부사 1개',
  '2026-11-14 21:14:00,김민지,사과 5kg 부사 1개 더요',
  '2026-11-14 21:20:00,최유나,배 7.5kg 1개요',
  '2026-11-14 21:22:00,정도윤,한라봉 주세요',
  '2026-11-14 21:25:00,박서준,홍로 취소해 주세요',
  '2026-11-14 21:30:00,이하늘,감사합니다~ 입금했어요',
  '2026-11-14 21:35:00,최유나,"주문할게요',
  '감귤 3kg 2개"',
];
put('chat-pc-ko.csv', '﻿' + pcCsvLines.join('\r\n') + '\r\n');

console.log(`쓴 파일 ${written.length}개: ${written.join(', ')}`);
