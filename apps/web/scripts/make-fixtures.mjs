// 2차 표본 중 손으로 쓰기 어려운 파일(엑셀 셋, 30·31명 대화, BOM·CRLF 가 든 csv)을 만든다.
// 사용법: npm --prefix apps/web run fixtures
// 나머지 텍스트 표본은 test/fixtures/i2/ 에 직접 둔다.
// 3차 표본 중 엑셀 일곱(은행 꼴 다섯, 암호 걸린 파일, 깨진 파일)은 test/fixtures/i3/ 에 만든다.
// 암호 파일의 첫 8바이트와 깨진 파일이 XLSX.read 를 던지는지는 쓴 직후 스스로 확인하고, 어긋나면 0 이 아닌 코드로 끝난다.
// 글 표본(csv·txt·pdf)은 test/fixtures/i3/ 에 직접 둔다.
import fs from 'node:fs';
import process from 'node:process';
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

// 3차 은행 꼴 엑셀 다섯. 거래 일곱 행은 위 headerRows 의 거래(1차 bank.csv 와 같다)에서 가져온다.
const outDirI3 = new URL('../test/fixtures/i3/', import.meta.url);
fs.mkdirSync(outDirI3, { recursive: true });

const writtenI3 = [];
function putI3(name, data) {
  fs.writeFileSync(new URL(name, outDirI3), data);
  writtenI3.push(name);
}

const bankHeadRows = headerRows.slice(0, 4);
const bankTransactions = headerRows.slice(5);
const MONEY_ROLES = ['deposit', 'withdraw', 'balance'];

// 역할 목록 [제목, 역할] 로 열 순서를 정하고, 역할에 맞는 값을 거래 행에서 골라 담는다.
function bankRowsFor(columns) {
  const header = columns.map(([title]) => title);
  const body = bankTransactions.map(([time, name, deposit, withdraw, balance]) => {
    const [date, clock] = time.split(' ');
    const byRole = { time, date, clock, memo: '타행이체', name, deposit, withdraw, balance };
    return columns.map(([, role]) => byRole[role]);
  });
  const moneyColumns = columns.flatMap(([, role], c) => (MONEY_ROLES.includes(role) ? [c] : []));
  return { rows: [...bankHeadRows, header, ...body], moneyColumns };
}

function putBankXlsx(name, columns) {
  const { rows, moneyColumns } = bankRowsFor(columns);
  const wb = bankWorkbook(rows, moneyColumns, 5);
  const bytes = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  putI3(name, bytes);
  return bytes;
}

const kbBytes = putBankXlsx('bank-kb.xlsx', [
  ['거래일시', 'time'],
  ['적요', 'memo'],
  ['보낸분/받는분', 'name'],
  ['찾으신금액', 'withdraw'],
  ['맡기신금액', 'deposit'],
  ['잔액', 'balance'],
]);
putBankXlsx('bank-shinhan.xlsx', [
  ['거래일자', 'date'],
  ['거래시간', 'clock'],
  ['적요', 'memo'],
  ['출금(원)', 'withdraw'],
  ['입금(원)', 'deposit'],
  ['내용', 'name'],
  ['잔액(원)', 'balance'],
]);
putBankXlsx('bank-woori.xlsx', [
  ['거래일시', 'time'],
  ['적요', 'memo'],
  ['기재내용', 'name'],
  ['찾으신금액', 'withdraw'],
  ['맡기신금액', 'deposit'],
  ['거래후잔액', 'balance'],
]);
putBankXlsx('bank-hana.xlsx', [
  ['거래일시', 'time'],
  ['적요', 'memo'],
  ['의뢰인/수취인', 'name'],
  ['입금', 'deposit'],
  ['출금', 'withdraw'],
  ['거래후잔액', 'balance'],
]);
putBankXlsx('bank-nh.xlsx', [
  ['거래일시', 'time'],
  ['출금금액', 'withdraw'],
  ['입금금액', 'deposit'],
  ['거래후잔액', 'balance'],
  ['거래내용', 'memo'],
  ['거래기록사항', 'name'],
]);

// 암호 걸린 xlsx: 엑셀의 암호 상자와 같은 CFB 구조(EncryptionInfo, EncryptedPackage)만 흉내 낸다.
// 다시 만들어도 바이트가 같도록 EncryptedPackage 는 난수 없이 고정 바이트 64개다.
const encryptionInfo = Buffer.concat([
  Buffer.from([0x04, 0x00, 0x04, 0x00]),
  Buffer.from([0x40, 0x00, 0x00, 0x00]),
  Buffer.from(
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><encryption xmlns="http://schemas.microsoft.com/office/2006/encryption"/>',
    'utf8',
  ),
]);
const cfb = XLSX.CFB.utils.cfb_new();
XLSX.CFB.utils.cfb_add(cfb, 'EncryptionInfo', encryptionInfo);
XLSX.CFB.utils.cfb_add(cfb, 'EncryptedPackage', Buffer.alloc(64, 0x5a));
putI3('bank-encrypted.xlsx', XLSX.CFB.write(cfb, { type: 'buffer' }));

// 깨진 xlsx: 정상 파일의 앞 BROKEN_XLSX_LENGTH 바이트만 남긴다. ZIP 서명은 있고 끝이 잘려 있다.
// 이 길이로 XLSX.read 가 던지지 않으면 아래 자가 확인이 실패하니 길이를 바꾸고 그 값을 적는다.
const BROKEN_XLSX_LENGTH = 100;
putI3('bank-broken.xlsx', kbBytes.slice(0, BROKEN_XLSX_LENGTH));

console.log(`쓴 3차 파일 ${writtenI3.length}개: ${writtenI3.join(', ')}`);

// 자가 확인. 어긋나면 표본이 시험의 전제를 깨므로 0 이 아닌 코드로 끝낸다.
const CFB_SIGNATURE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const encryptedHead = [...fs.readFileSync(new URL('bank-encrypted.xlsx', outDirI3)).subarray(0, 8)];
if (encryptedHead.join(',') !== CFB_SIGNATURE.join(',')) {
  console.error(`bank-encrypted.xlsx 첫 8바이트가 CFB 서명이 아니다: ${encryptedHead.join(',')}`);
  process.exit(1);
}

let brokenReadThrew = false;
try {
  XLSX.read(fs.readFileSync(new URL('bank-broken.xlsx', outDirI3)), { type: 'buffer' });
} catch {
  brokenReadThrew = true;
}
if (!brokenReadThrew) {
  console.error(`bank-broken.xlsx(${BROKEN_XLSX_LENGTH}바이트)를 XLSX.read 가 오류 없이 읽었다. 자르는 길이를 바꾼다.`);
  process.exit(1);
}
console.log('자가 확인 통과: 암호 파일은 CFB 서명으로 시작하고 깨진 파일은 XLSX.read 가 던진다');
