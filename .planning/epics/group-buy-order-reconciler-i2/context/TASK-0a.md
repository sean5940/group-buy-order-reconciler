# TASK-0a 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 상류 원문을 옮긴 것이다. 절마다 원본 경로와 S4a 입력 매니페스트의 `git_blob` 을 적었다. 원문과 다르면 원문이 앞선다.

## 1. 출처

| 사본 절 | 원본 경로(Product) | git_blob |
|---|---|---|
| 2 | epics/group-buy-order-reconciler-i2/test-plan.md 1절 「표본 파일」 | d31e5593aa742c32ec5351204de8ef69aaa2883e |
| 3 | decisions/adr/0002-increment-2-inputs-and-reminder.md 2.1절(엑셀 의존성 줄)·2.5절 | ff0b493e86e7c990156980b71e13ff549eab22be |
| 4 | decisions/adr/0002-increment-2-inputs-and-reminder.md 6절 | ff0b493e86e7c990156980b71e13ff549eab22be |
| 5 | decisions/adr/0002-increment-2-inputs-and-reminder.md 7절 명령 | ff0b493e86e7c990156980b71e13ff549eab22be |
| - | UX Key 76개: Source `brief.md` 4.1·4.2 의 UXKEY 표(Product `ux/keys.md`, blob c035ca1ced8a0a9c4888db13a53b5f826dcb8a65 와 같은 값) | - |

## 2. 테스트 계획 1절 「표본 파일」(원문)

AC 가 「S3 테스트 계획이 정한 표본」 이라고 한 파일이다. 새 표본은 `apps/web/test/fixtures/i2/` 에 아래 내용 그대로 둔다. 따로 적지 않으면 UTF-8(BOM 없음), 줄 끝 LF 다. 이름·금액·연락처·주소는 지어낸 예시다.
1차 표본(`apps/web/test/fixtures/` 의 `products.txt`·`chat-android.txt`·`not-kakao.txt`·`bank.csv`)은 1차 테스트 계획 1절 그대로 쓰고 아래에서는 경로를 `fixtures/` 로 줄여 적는다.

**대화 다섯 형식**(AC-001). 1차 `chat-android.txt` 와 같은 대화(보낸 사람·시각·본문·순서가 같다)를 다섯 꼴로 담는다. 모바일 두 꼴에는 입장 알림 줄이 있고 PC 세 꼴에는 없다(PC 내보내기의 알림 줄 꼴은 ADR 이 정하지 않았다). 2026-11-14 은 토요일이다.

1. 모바일 txt 한국어: 1차 `fixtures/chat-android.txt` 를 그대로 쓴다.
2. `i2/chat-pc-ko.txt`(PC txt 한국어):

```text
공구방 님과 카카오톡 대화
저장한 날짜 : 2026-11-14 22:10:00

--------------- 2026년 11월 14일 토요일 ---------------
[공구방장] [오후 9:00] 오늘 공구 주문 받아요
[김민지] [오후 9:02] 사과 5kg 부사 2개요
[박서준] [오후 9:05] 홍로 1박스 부탁드려요
[김민지] [오후 9:07] 감귤 3kg 1개 추가할게요
[이하늘] [오후 9:10] 한라봉 2kg 3개, 감귤 3kg 두 개
[박서준] [오후 9:12] 사과 부사 1개
[김민지] [오후 9:14] 사과 5kg 부사 1개 더요
[최유나] [오후 9:20] 배 7.5kg 1개요
[정도윤] [오후 9:22] 한라봉 주세요
[박서준] [오후 9:25] 홍로 취소해 주세요
[이하늘] [오후 9:30] 감사합니다~ 입금했어요
[최유나] [오후 9:35] 주문할게요
감귤 3kg 2개
```

3. `i2/chat-pc-ko.csv`(PC csv, UTF-8 BOM 포함, 줄 끝 CRLF). 본문에 쉼표나 줄바꿈이 있는 칸은 큰따옴표로 감싼다.

```text
Date,User,Message
2026-11-14 21:00:00,공구방장,오늘 공구 주문 받아요
2026-11-14 21:02:00,김민지,사과 5kg 부사 2개요
2026-11-14 21:05:00,박서준,홍로 1박스 부탁드려요
2026-11-14 21:07:00,김민지,감귤 3kg 1개 추가할게요
2026-11-14 21:10:00,이하늘,"한라봉 2kg 3개, 감귤 3kg 두 개"
2026-11-14 21:12:00,박서준,사과 부사 1개
2026-11-14 21:14:00,김민지,사과 5kg 부사 1개 더요
2026-11-14 21:20:00,최유나,배 7.5kg 1개요
2026-11-14 21:22:00,정도윤,한라봉 주세요
2026-11-14 21:25:00,박서준,홍로 취소해 주세요
2026-11-14 21:30:00,이하늘,감사합니다~ 입금했어요
2026-11-14 21:35:00,최유나,"주문할게요
감귤 3kg 2개"
```

4. `i2/chat-mobile-en.txt`(모바일 txt 영어):

```text
KakaoTalk Chats with 공구방
Date Saved : Nov 14, 2026 at 10:10 PM

Saturday, November 14, 2026
November 14, 2026, 9:00 PM, 공구방장 : 오늘 공구 주문 받아요
November 14, 2026, 9:02 PM, 김민지 : 사과 5kg 부사 2개요
November 14, 2026, 9:05 PM, 박서준 : 홍로 1박스 부탁드려요
November 14, 2026, 9:07 PM, 김민지 : 감귤 3kg 1개 추가할게요
November 14, 2026, 9:10 PM, 이하늘 : 한라봉 2kg 3개, 감귤 3kg 두 개
November 14, 2026, 9:12 PM, 박서준 : 사과 부사 1개
November 14, 2026, 9:14 PM, 김민지 : 사과 5kg 부사 1개 더요
November 14, 2026, 9:20 PM, 최유나 : 배 7.5kg 1개요
November 14, 2026, 9:22 PM, 정도윤 : 한라봉 주세요
November 14, 2026, 9:25 PM, 박서준 : 홍로 취소해 주세요
November 14, 2026, 9:30 PM, 이하늘 : 감사합니다~ 입금했어요
November 14, 2026, 9:31 PM, 최유나 joined this chatroom.
November 14, 2026, 9:35 PM, 최유나 : 주문할게요
감귤 3kg 2개
```

5. `i2/chat-pc-en.txt`(PC txt 영어): `chat-pc-ko.txt` 와 메시지 줄 순서·본문이 같고 머리 셋과 줄 꼴만 다르다.

```text
KakaoTalk Chats with 공구방
Date Saved : 2026-11-14 22:10:00

--------------- Saturday, November 14, 2026 ---------------
[공구방장] [9:00 PM] 오늘 공구 주문 받아요
[김민지] [9:02 PM] 사과 5kg 부사 2개요
[박서준] [9:05 PM] 홍로 1박스 부탁드려요
[김민지] [9:07 PM] 감귤 3kg 1개 추가할게요
[이하늘] [9:10 PM] 한라봉 2kg 3개, 감귤 3kg 두 개
[박서준] [9:12 PM] 사과 부사 1개
[김민지] [9:14 PM] 사과 5kg 부사 1개 더요
[최유나] [9:20 PM] 배 7.5kg 1개요
[정도윤] [9:22 PM] 한라봉 주세요
[박서준] [9:25 PM] 홍로 취소해 주세요
[이하늘] [9:30 PM] 감사합니다~ 입금했어요
[최유나] [9:35 PM] 주문할게요
감귤 3kg 2개
```

지원하지 않는 txt 는 1차 `fixtures/not-kakao.txt` 를 그대로 쓴다.

**폼 응답 CSV**(AC-002). `i2/form-responses.csv`(구글폼 꼴. 넷째 응답은 이름 칸이 비었다):

```text
타임스탬프,이름,연락처,배송 주소,사과 5kg 부사,감귤 3kg,기타 주문
2026. 11. 14 오후 9:00:00,김민지,010-1234-5678,서울시 마포구 망원로 12 301호,2,1,
2026. 11. 14 오후 9:05:00,박서준,010-2222-3333,경기도 고양시 일산동구 호수로 45,0,,한라봉 2kg 1개
2026. 11. 14 오후 9:10:00,이하늘,010-3333-4444,부산시 해운대구 센텀로 7,1,2개,
2026. 11. 14 오후 9:12:00,,010-5555-6666,대구시 중구 동성로 3,1,1,
2026. 11. 14 오후 9:20:00,최유나,010-7777-8888,"광주시 북구 용봉로 9, 2층",,,배 1개
```

`i2/form-noheader.csv`(첫 줄에 비지 않은 칸이 하나뿐이라 열 제목 줄이 아니다):

```text
주문
김민지 사과 부사 2개
```

**은행 엑셀**(AC-003). 바이너리라 내용을 표로 적는다. 시험 작성 task 가 SheetJS 0.20.3 로 아래 첫 시트 하나짜리 통합 문서를 만들어 커밋한다(`XLSX.writeFile(wb, 경로, {bookType})`, xlsx 는 `bookType: 'xlsx'`, xls 는 `bookType: 'biff8'`). 만드는 스크립트는 `apps/web/scripts/make-fixtures.mjs` 에 함께 둔다.

- `i2/bank-header.xlsx`·`i2/bank-header.xls`: 같은 내용. 1~4행은 안내·계좌 줄이고 5행이 열 제목 줄이다. 거래일시 칸은 글자 칸, 금액 칸은 숫자 칸에 표시 꼴 `#,##0`(보이는 글자가 `111,000`)이다. 거래는 1차 `fixtures/bank.csv` 와 같다.

| 행 | A | B | C | D | E |
|---|---|---|---|---|---|
| 1 | 거래내역 조회 | | | | |
| 2 | 계좌번호 | 3333-01-1234567 | | | |
| 3 | 조회기간 | 2026-11-14 ~ 2026-11-14 | | | |
| 4 | | | | | |
| 5 | 거래일시 | 보낸분 | 입금액 | 출금액 | 잔액 |
| 6 | 2026-11-14 21:40 | 김민지 | 111000 | 0 | 1111000 |
| 7 | 2026-11-14 21:45 | 박서준 | 30000 | 0 | 1141000 |
| 8 | 2026-11-14 21:47 | 박서준 | 10000 | 0 | 1151000 |
| 9 | 2026-11-14 21:50 | 이 하늘 | 105000 | 0 | 1256000 |
| 10 | 2026-11-14 21:52 | 최유나엄마 | 30000 | 0 | 1286000 |
| 11 | 2026-11-14 21:55 | 정도윤 | 25000 | 0 | 1311000 |
| 12 | 2026-11-14 22:00 | 쿠팡 | 0 | 50000 | 1261000 |

- `i2/bank-noheader.xlsx`: 열 제목 낱말(`HEADER_KEYWORDS`)이 든 칸이 어느 줄에도 없다.

| 행 | A | B |
|---|---|---|
| 1 | 이름 | 금액 |
| 2 | 김민지 | 111000 |

**유사 이름 제안**(AC-004). `i2/bank-suggest.csv`. 어느 입금자명도 주문자 이름과 공백을 빼고 같지 않다.

```text
거래일시,보낸분,입금액,출금액,잔액
2026-11-14 21:40,김민지(301호),111000,0,1111000
2026-11-14 21:45,서준,62000,0,1173000
2026-11-14 21:52,최유나엄마,30000,0,1203000
2026-11-14 21:55,이하눌,50000,0,1253000
2026-11-14 22:00,쿠팡환불,7000,0,1260000
```

**안내 문구**(AC-005). `i2/bank-reminder.csv`:

```text
거래일시,보낸분,입금액,출금액,잔액
2026-11-14 21:45,박서준,30000,0,1030000
2026-11-14 21:47,박서준,10000,0,1040000
2026-11-14 21:50,이하늘,110000,0,1150000
```

**30명 안내**(AC-006). `i2/chat-31.txt` 는 1차 Android 꼴로 머리 두 줄(`공구방 님과 카카오톡 대화`, `저장한 날짜 : 2026-11-15 21:00:00`)과 빈 줄 뒤에 메시지 31줄이다. NN 이 01~31 일 때 N번째 줄은 `2026년 11월 15일 오후 8:MM, 주문자NN : 한라봉 2kg 1개` 이고 MM 은 NN − 1 을 두 자리로 쓴 값이다(첫 줄 `오후 8:00, 주문자01`, 끝 줄 `오후 8:30, 주문자31`). `i2/chat-30.txt` 는 `chat-31.txt` 에서 마지막 메시지 줄(주문자31)을 뺀 것이다.

**옵션 불일치와 0원 주문자**(AC-007). `i2/products-007.txt`:

```text
한라봉, 2kg, 25000
시식 귤, 0
```

`i2/chat-007.txt`:

```text
공구방 님과 카카오톡 대화
저장한 날짜 : 2026-11-15 20:10:00

2026년 11월 15일 오후 8:00, 김민지 : 한라봉 2kg 2개요
2026년 11월 15일 오후 8:02, 박서준 : 한라봉 3kg 1개요
2026년 11월 15일 오후 8:04, 이하늘 : 시식 귤 1개요
```

`i2/bank-007.csv`:

```text
거래일시,보낸분,입금액,출금액,잔액
2026-11-15 20:30,김민지,20000,0,1020000
2026-11-15 20:31,이하늘,5000,0,1025000
```

이 task 의 메모: 위 「시험 작성 task 가 … 만들어 커밋한다」 는 S4a 계획에서 표본 파일과 `scripts/` 가 엔지니어 소유라 TASK-0a 가 맡는다(1차 에픽과 같은 배치). 16개 파일 이름: `chat-pc-ko.txt`, `chat-pc-ko.csv`, `chat-mobile-en.txt`, `chat-pc-en.txt`, `form-responses.csv`, `form-noheader.csv`, `bank-header.xlsx`, `bank-header.xls`, `bank-noheader.xlsx`, `bank-suggest.csv`, `bank-reminder.csv`, `chat-31.txt`, `chat-30.txt`, `products-007.txt`, `chat-007.txt`, `bank-007.csv`.

## 3. ADR-0002 2.1절 엑셀 의존성 줄과 2.5절(원문)

2.1절에서:

- 엑셀 읽기 모듈(`lib/bank/read-workbook.ts`)은 `import()` 로 불러 Next 가 같은 출처의 별도 청크(`/_next/static/chunks/…`)로 낸다. 정리 도구가 화면에 붙은 뒤 `requestIdleCallback`(없으면 `setTimeout` 1초)에서 미리 불러 둔다. 그래서 첫 화면 무게는 늘지 않고, 페이지를 연 뒤 연결이 끊겨도(UX-i2-01 offline `na`) 엑셀을 읽을 수 있다. 외부 주소에서 스크립트를 받지 않는다(REQ-008, AC-008).
- SheetJS 는 npm 레지스트리의 `xlsx` 대신 배포처 tarball `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` 를 `apps/web/package.json` 의존성으로 적고 `package-lock.json` 의 integrity 로 고정한다. 이 주소는 설치 때(`npm ci`)만 쓰고 브라우저는 부르지 않는다.

2.5절 1차 발견의 엔지니어링 몫:

- 시험 폴더 네트워크 lint: `eslint.config` 의 네트워크 금지 규칙에 `test/**`·`e2e/**`·`scripts/**`·`playwright.config.ts` 예외를 둔다. 시험 도우미가 Node `fetch` 로 Firestore 에뮬레이터를 읽을 수 있다. 앱 코드(`app/`·`components/`·`lib/`)의 경계는 그대로다.
- 인수 시험 서버: Playwright `webServer` 의 `python3 -m http.server` 를 저장소 안 Node 스크립트 `apps/web/scripts/serve-static.mjs`(의존성 없이 `node:http`·`node:fs` 스트림으로 `out/` 을 내고 `trailingSlash` 경로의 `index.html` 을 돌려준다)로 바꾼다. JS 청크 요청이 끊겨 하이드레이션되지 않던 문제(1차 TASK-1 PR #5)를 없앤다.
- 테마 `--accent`: 값은 DESIGN.md 몫이라 바꾸지 않는다. 열 고르기(폼 이름 열·입금자명 열·입금액 열)는 기본 `<select>`, 주문 열은 기본 체크 칸으로 그려 팝오버 선택 강조에 `--accent` 를 쓰지 않는다.
- og 이미지: 1차대로 `app/og.png/route.ts` 가 빌드 때 `next/og` 로 그려 `out/og.png` 정적 파일로 낸다. 외부 요청이 없고 운영 결과가 정적 파일이라 그대로 둔다.
- `next-env.d.ts`: 추적하지 않는다(`.gitignore`). `typecheck` 스크립트를 `next typegen && tsc --noEmit` 으로 두어 빌드 전에도 `.next/types` 를 만든다.
- 동의 시험이 가격 안내 제목을 찾는 문제(1차 TASK-1 PR #5): 가격 안내 화면은 1차에서 이미 배포됐다. 2차 시험은 그 화면이 있다고 보고 그대로 판정한다.
- 바꾸지 않는 동작: 워드마크를 눌러 비우는 동작(spec N절), 수신처 실패 문구 자리와 완료 뒤 포커스(1차 TASK-2 PR #8)는 1차 그대로다.

## 4. ADR-0002 6절 공개 API 시그니처(원문)

경로는 Source 저장소 기준이다. 아래에 없는 ADR-0001 6절 심볼은 그대로다. `lib/` 함수는 DOM·네트워크에 닿지 않는 순수 함수다(예외는 주석에 적었다).
화면 요소는 `epics/group-buy-order-reconciler-i2/ux/keys.md` 의 Key 를 `data-ux-key` 속성에 `uxkey:` 를 뗀 값 그대로 단다. 1차 Key(`ux.group_buy_order_reconciler.*`)는 이 에픽 Key 로 바꿔 단다. 인수 시험은 그 속성으로 요소를 찾는다.
바뀐 타입은 유니언 값을 더하거나 선택 칸을 더하는 꼴만 쓴다. 필수 칸을 더한 것은 `reconcile_complete` 이벤트의 `unpaid_bucket` 하나다(2.3절).

```text
apps/web/lib/text/decode.ts                                            // 새 파일
  export function decodeText(bytes: ArrayBuffer): string              // BOM 제거, UTF-8 → U+FFFD 가 있으면 EUC-KR

apps/web/lib/csv/parse-csv.ts                                          // 새 파일
  export function parseCsv(text: string): string[][]                  // RFC 4180, 따옴표 안 줄바꿈 유지, 빈 줄 버림

apps/web/lib/chat/parse-kakao.ts                                       // 바뀜
  export type ChatFormat = 'mobile_txt' | 'pc_txt' | 'pc_csv' | 'en_mobile_txt' | 'en_pc_txt' | 'unknown'
  export interface ChatMessage { sender: string; sentAt: string /* 'YYYY-MM-DDTHH:mm', 날짜를 모르면 '0000-00-00T…' */; text: string; line: number }
  export interface ParsedChat { format: ChatFormat; messages: ChatMessage[] }
  export function parseKakaoChat(text: string): ParsedChat           // 다섯 문법 중 메시지가 가장 많은 것
  export const CHAT_FORMAT_LABEL: Readonly<Record<Exclude<ChatFormat, 'unknown'>, string>>   // '모바일 txt' | 'PC txt' | 'PC csv' | '영어 모바일 txt' | '영어 PC txt'
  export type ChatFormatParam = 'mobile_txt' | 'pc_txt' | 'pc_csv' | 'en_txt' | 'unknown'
  export function chatFormatParam(format: ChatFormat): ChatFormatParam

apps/web/lib/form/parse-form.ts                                        // 새 파일
  export interface FormTable { columns: string[]; rows: string[][] }
  export type FormParseResult = { ok: true; table: FormTable } | { ok: false }
  export function parseFormCsv(text: string): FormParseResult
  export function guessNameColumn(columns: readonly string[]): number | null          // 이름·닉네임·대화명
  export function quantityColumnProduct(title: string, products: readonly ProductRow[]): ProductRow | null
  export function guessOrderColumns(columns: readonly string[], products: readonly ProductRow[], nameColumn: number | null): number[]

apps/web/lib/orders/build-order-sheet.ts                               // 바뀜
  export type NeedsCheckReason = 'unknown_product' | 'no_quantity' | 'change_or_cancel' | 'option_mismatch'
  export interface NeedsCheckItem { sender: string; sentAt: string; text: string; reason: NeedsCheckReason; column?: string /* 폼 응답 열 제목 */ }
  export interface FormSelection { nameColumn: number; orderColumns: readonly number[] }
  export function buildOrderSheet(chat: ParsedChat, products: ProductRow[]): OrderSheet          // 시그니처 같음, 2.2절 옵션 불일치 규칙
  export function buildOrderSheetFromForm(table: FormTable, selection: FormSelection, products: ProductRow[]): OrderSheet   // messageCount = 응답 행 수
  export function unitTokens(fragment: string): string[]                                         // 맞춘 단위 숫자, 예 ['3kg']

apps/web/lib/bank/parse-bank.ts                                        // 그대로(decodeBankFile 은 decodeText 를 부른다)

apps/web/lib/bank/bank-format.ts                                       // 새 파일
  export type BankFormat = 'csv' | 'xls' | 'xlsx' | 'paste' | 'unknown'
  export const BANK_FILE_ACCEPT = '.csv,.xls,.xlsx'
  export function bankFormatOf(fileName: string | null): BankFormat   // null 은 붙여 넣기

apps/web/lib/bank/read-workbook.ts                                     // 새 파일. import() 로만 부른다(별도 청크)
  export type WorkbookFailReason = 'no_header' | 'encrypted' | 'unreadable'
  export type WorkbookResult = { ok: true; table: BankTable } | { ok: false; reason: WorkbookFailReason }
  export const HEADER_KEYWORDS: readonly string[]                     // 입금·입금액·맡기신금액·보낸분·입금자명·적요·거래일시
  export function findHeaderRow(rows: readonly (readonly string[])[]): number | null   // 위 30줄 안, 0부터
  export function readBankWorkbook(bytes: ArrayBuffer): WorkbookResult

apps/web/lib/bank/load-workbook-reader.ts                              // 새 파일
  export function loadWorkbookReader(): Promise<typeof import('./read-workbook')>   // 한 번만 import(), 결과 약속을 캐시
  export function prefetchWorkbookReader(): void                      // requestIdleCallback(없으면 setTimeout 1000)에서 loadWorkbookReader

apps/web/lib/reconcile/reconcile.ts                                    // 바뀜
  export type ReconcileStatus = 'paid' | 'unpaid' | 'mismatch' | 'amount_check'
  export function reconcile(sheet: OrderSheet, deposits: Deposit[], links: ManualLinks): ReconcileResult   // 시그니처 같음, 합계 0원은 amount_check
  export function remainingAmount(orderer: OrdererResult): number    // orderTotal - paidTotal
  export function reminderTargets(result: ReconcileResult): OrdererResult[]   // 남은 금액 > 0, amount_check 제외, 미입금 순서 다음 불일치 순서

apps/web/lib/reconcile/suggest.ts                                      // 새 파일
  export const MAX_SUGGESTIONS = 3
  export interface NameSuggestion { name: string; remaining: number; sameAmount: boolean }
  export function similarityKey(name: string): string
  export function isSimilarName(a: string, b: string): boolean
  export function suggestOrderers(result: ReconcileResult): Readonly<Record<string /* Deposit.id */, readonly NameSuggestion[]>>

apps/web/lib/reminder/reminder-text.ts                                 // 새 파일
  export const REMINDER_UTM_SOURCE = 'reminder_footer'
  export function formatWon(amount: number): string                   // '51,000원'
  export function footerLine(siteOrigin: string): string              // '공구장부로 정리했어요 <origin>/?utm_source=reminder_footer'
  export function buildReminderText(result: ReconcileResult, footer: string | null): string   // 줄은 '\n', 대상 없으면 ''
  export function hasFooter(text: string, footer: string): boolean
  export function setFooter(text: string, footer: string, on: boolean): string

apps/web/lib/reminder/copy.ts                                          // 새 파일(클립보드만, 네트워크 아님)
  export function copyText(text: string, deps?: { clipboard?: Pick<Clipboard, 'writeText'> }): Promise<boolean>

apps/web/lib/site.ts                                                   // 새 파일
  export const SITE_URL: string                                       // process.env.SDLC_SITE_URL ?? ''
  export function siteOrigin(): string                                // SITE_URL 끝 '/' 제거, 비면 window.location.origin

apps/web/lib/limits.ts                                                 // 새 파일
  export const FREE_LIMIT_PEOPLE = 30
  export const LIMIT_PRICING_HREF = '/pricing/?from=limit_30'
  export function overFreeLimit(sheet: OrderSheet): boolean           // orderers.length > 30

apps/web/lib/seo/faq.ts                                                // 새 파일
  export interface FaqItem { question: string; answer: string }
  export const FAQ_ITEMS: readonly FaqItem[]                          // UX-i2-01 3절 질문 1~4·답 1~4
  export function faqJsonLd(items: readonly FaqItem[]): Record<string, unknown>   // FAQPage

apps/web/lib/session/ledger-store.ts                                   // 새 파일. 모듈 범위 메모리만
  export interface LedgerState { /* 입력·주문표·거래내역·잇기·안내 문구·꼬리말·한도 진입 표지 */ }
  export function useLedgerStore(): [LedgerState, (update: (prev: LedgerState) => LedgerState) => void]
  export function resetLedgerStore(): void

apps/web/lib/analytics/events.ts                                       // 바뀜
  export type CountBucket = '0' | '1-10' | '11-30' | '31+'
  export type PeopleBucket = '1-10' | '11-30' | '31+'
  export type RatioBucket = '0' | '1-10' | '11-30' | '31+'
  export type UnmatchedBucket = '0' | '1-3' | '4-10' | '11+'
  export type UnpaidBucket = '0' | '1-3' | '4-10' | '11+'
  export type SuggestBucket = '1-3' | '4-10' | '11+'
  export type InputSource = 'chat' | 'form'
  export type PricingTrigger = 'nav' | 'limit_30'
  export type AnalyticsEvent =
    | { name: 'order_sheet_download'; params: { format: 'csv'; people_bucket: PeopleBucket } }
    | { name: 'chat_parsed'; params: { format: ChatFormatParam; orders_bucket: CountBucket; needs_check_ratio_bucket: RatioBucket } }
    | { name: 'form_parsed'; params: { format: 'form_csv' | 'unknown'; orders_bucket: CountBucket } }
    | { name: 'input_processed'; params: { source: InputSource } }
    | { name: 'input_unreadable'; params: { source: InputSource } }
    | { name: 'reconcile_complete'; params: { bank_format: Exclude<BankFormat, 'unknown'>; unmatched_bucket: UnmatchedBucket; unpaid_bucket: UnpaidBucket } }
    | { name: 'bank_parse_failed'; params: { bank_format: BankFormat } }
    | { name: 'name_suggest_shown'; params: { suggest_bucket: SuggestBucket } }
    | { name: 'name_suggest_accept'; params: Record<string, never> }
    | { name: 'reminder_shown'; params: { unpaid_bucket: Exclude<UnpaidBucket, '0'> } }
    | { name: 'reminder_copy'; params: { footer: 'on' | 'off'; unpaid_bucket: Exclude<UnpaidBucket, '0'> } }
    | { name: 'footer_first_visit'; params: Record<string, never> }
    | { name: 'pricing_view'; params: { trigger: PricingTrigger } }
    | { name: 'limit_pricing_view'; params: Record<string, never> }
    | { name: 'upgrade_click'; params: Record<string, never> }
    | { name: 'preregister_submit'; params: Record<string, never> }
    | { name: 'limit_preregister_submit'; params: Record<string, never> }
  export const ALLOWED_PARAM_VALUES: Readonly<Record<string, readonly string[]>>   // 매개변수 이름 → 허용 값 전부
  export function countBucket(n: number): CountBucket
  export function peopleBucket(n: number): PeopleBucket
  export function ratioBucket(part: number, whole: number): RatioBucket
  export function unmatchedBucket(n: number): UnmatchedBucket
  export function unpaidBucket(n: number): UnpaidBucket
  export function suggestBucket(n: number): SuggestBucket             // n >= 1
  export function pricingTrigger(search: string): PricingTrigger     // ?from=limit_30 이면 limit_30
  export function track(event: AnalyticsEvent): void                 // 동의 accept 이고 측정 ID 가 있을 때만 gtag 로 보낸다(네트워크, lib/analytics)

apps/web/lib/analytics/referral.ts                                     // 새 파일
  export function footerFirstVisitPending(search: string, consentAtLoad: Consent): boolean   // utm_source=reminder_footer 이고 동의 기록이 없었다

apps/web/components/ledger-tool.tsx                                    // 'use client', 바뀜
  export function LedgerTool(): JSX.Element                          // UX-i2-01 의 모든 Key 요소, 마운트 뒤 prefetchWorkbookReader

apps/web/components/faq-section.tsx                                    // 새 파일, 서버 컴포넌트
  export function FaqSection(props: { items: readonly FaqItem[] }): JSX.Element   // <details> 묶음

apps/web/components/pricing-view-tracker.tsx                           // 새 파일, 'use client'
  export function PricingViewTracker(): null                         // pricing_view(trigger), limit_30 이면 limit_pricing_view

apps/web/components/preregister-form.tsx                               // 'use client', 바뀜
  export function PreregisterForm(props: { submit?: typeof submitPreregistration; entry?: PricingTrigger }): JSX.Element   // 성공 시 preregister_submit, entry 가 limit_30 이면 limit_preregister_submit 도

apps/web/components/consent-banner.tsx                                 // 'use client', 바뀜
  export function ConsentBanner(): JSX.Element | null                // 허용 시 footerFirstVisitPending 이면 footer_first_visit

apps/web/app/page.tsx                                                  // 바뀜
  export const metadata: Metadata                                    // title.absolute·description 에 2차 검색어
  export default function ToolPage(): JSX.Element                    // LedgerTool, FaqSection, WebApplication·FAQPage JSON-LD

apps/web/app/pricing/page.tsx                                          // 바뀜
  export default function PricingPage(): JSX.Element                 // UX-i2-02, PricingViewTracker, PreregisterForm

apps/web/scripts/serve-static.mjs                                      // 새 파일, 인수 시험 전용
  // node scripts/serve-static.mjs <디렉토리> <포트>
```

S4a 메모(원문 아님): 지금 Source 에 같은 역할 파일이 이미 있다. `components/ledger/faq-section.tsx`(1차 PR #10 의 `FAQ_ITEMS`·`faqJsonLd`·`FaqSection()`), `components/ledger/ledger-store.ts`(`getLedgerState`·`updateLedgerState`·`useLedgerState`), `components/ledger/format.ts`(`formatWon`), `lib/site-url.ts`(`SITE_URL`·`siteUrl`), `components/pricing-view-tracker.tsx`(이미 있다, `PricingViewTracker(): null`). 이 task 는 ADR 경로의 새 파일을 스텁으로 만들고 옛 파일은 그대로 둔다. 옮기기는 TASK-1(`ledger-store`)·TASK-2(FAQ·`formatWon`·`site`)다.

## 5. ADR-0002 7절 명령(원문 요약)

명령은 저장소 루트에서 돌고 Source `ultra.config.json` 의 `gates` 와 같다.

| CIC | job | 명령 | 필수 |
|---|---|---|---|
| CIC-0006 | ci.yml#lint | `npm --prefix apps/web run lint` | 예 |
| CIC-0007 | ci.yml#typecheck | `npm --prefix apps/web run typecheck`(`next typegen && tsc --noEmit`) | 예 |
| CIC-0008 | ci.yml#test | `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` | 예 |
| CIC-0009 | ci.yml#build | `npm --prefix apps/web ci && npm --prefix apps/web run build` | 예 |
| CIC-0010 | ci.yml#acceptance | `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` | 아니오 |

CIC-0008 원문: vitest. `apps/web/package.json` 의 `test` 스크립트는 1차대로 `vitest run --exclude "test/acceptance/**" --exclude "e2e/**"` 라 인수 시험이 돌지 않는다(design-infra-05).
CIC-0010 원문: `test:acceptance` 는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080`·`GA4_MEASUREMENT_ID=G-TESTTC0000` 으로 빌드한 뒤 `vitest run --dir test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 과 `playwright test --reporter=list,json`(JSON 은 `playwright-report.json`)을 차례로 돈다. Playwright `webServer` 는 `node scripts/serve-static.mjs out 4173` 이다(2.5절).
