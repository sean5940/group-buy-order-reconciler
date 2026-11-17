# TASK-0a 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 상류 원문을 옮긴 것이다. 원문과 다르면 원문이 앞선다. UX Key 목록은 Source `brief.md` 4.1(UX-i3-01 46개)·4.2(UX-i3-02 8개) 표다.

## 1. 출처

| 사본 절 | 원본 경로(Product) | git_blob |
|---|---|---|
| 2 | epics/group-buy-order-reconciler-i3/test-plan.md 1절 「표본 파일」 | 749107449ec1513d4778a40fd2dc5e943e25f9a9 |
| 3·4·5·6 | decisions/adr/0003-xlsx-and-bank-presets.md 2.2 표·2.3 표본·2.7·2.9·6절·7절 CIC-0011 | feb2033981a64cd860888482bf5d0e5680b6e315 |
| 7 | epics/group-buy-order-reconciler-i3/analytics-spec.md 1절 매개변수 | c985bb8b03879ddb35809f69b7006f676dae169f |
| 8 | epics/group-buy-order-reconciler-i3/ux/screens/UX-group-buy-order-reconciler-i3-01.md error 상태 문구 | 98e770604d289ce3c548ee7186fe00a5fbacd5e2 |

## 2. 표본 파일(테스트 계획 1절 원문)

AC 가 「S3 테스트 계획이 정한 표본」 이라고 한 파일이다. 새 표본은 `apps/web/test/fixtures/i3/` 에 둔다. 따로 적지 않으면 UTF-8(BOM 없음), 줄 끝 LF 다. 이름·금액·계좌번호는 지어낸 예시다.
1차 표본(`fixtures/products.txt`·`chat-android.txt`·`bank.csv`)은 1차 테스트 계획 1절, 2차 표본(`fixtures/i2/form-responses.csv`·`i2/bank-noheader.xlsx`)은 2차 테스트 계획 1절 그대로 쓴다. 아래에서는 경로를 `fixtures/` 아래 상대 경로로 줄여 적는다.
엑셀·바이너리 표본은 시험 작성 task 가 `apps/web/scripts/make-fixtures.mjs`(SheetJS 0.20.3, ADR-0003 6절)로 만들고 스크립트와 결과 파일을 함께 커밋한다.

**은행 꼴 표본**(AC-002). 일곱 파일 모두 1차 `bank.csv` 와 같은 거래(입금자명·입금액·순서)를 그 은행 꼴의 열 제목으로 담는다. 열 제목은 ADR-0003 2.2절 은행 꼴 표의 첫 후보다. 각 파일의 열 제목 줄은 그 은행 하나에만 맞고 다른 은행의 입금자명·입금액 후보 쌍을 함께 담지 않는다(아래 열 목록으로 대조했다).

1. `i3/bank-kakaobank.csv`(앞에 안내 줄 둘이 있다. `findHeaderRow` 가 CSV 에서도 건너뛰는지 본다):

```text
카카오뱅크 거래내역
조회기간,2026-11-14 ~ 2026-11-14
거래일시,구분,거래금액,거래 후 잔액,내용
2026-11-14 21:40,입금,111000,1111000,김민지
2026-11-14 21:45,입금,30000,1141000,박서준
2026-11-14 21:47,입금,10000,1151000,박서준
2026-11-14 21:50,입금,105000,1256000,이 하늘
2026-11-14 21:52,입금,30000,1286000,최유나엄마
2026-11-14 21:55,입금,25000,1311000,정도윤
```

2. `i3/bank-tossbank.csv`:

```text
거래 일시,적요,거래 유형,거래 금액,거래 후 잔액
2026-11-14 21:40,김민지,입금,111000,1111000
2026-11-14 21:45,박서준,입금,30000,1141000
2026-11-14 21:47,박서준,입금,10000,1151000
2026-11-14 21:50,이 하늘,입금,105000,1256000
2026-11-14 21:52,최유나엄마,입금,30000,1286000
2026-11-14 21:55,정도윤,입금,25000,1311000
```

거래금액 열이 하나인 두 꼴에는 출금 행(1차 `bank.csv` 의 쿠팡)을 넣지 않았다. 음수 금액 행을 어떻게 다루는지는 ADR 이 정하지 않았다(N절).

3. xlsx 다섯 파일. 2차 `i2/bank-header.xlsx` 와 같이 1행 「거래내역 조회」, 2행 「계좌번호 | 3333-01-1234567」, 3행 「조회기간 | 2026-11-14 ~ 2026-11-14」, 4행 빈 줄이고 5행이 열 제목 줄, 6~12행이 거래다. 거래일시 칸은 글자 칸, 금액·잔액 칸은 숫자 칸(`#,##0`)이다. 6~11행은 1차 `bank.csv` 의 입금 여섯 행(김민지 111000, 박서준 30000, 박서준 10000, 이 하늘 105000, 최유나엄마 30000, 정도윤 25000), 12행은 쿠팡 출금 50000(입금 칸 0)이다. 적요·거래내용 칸은 「타행이체」, 잔액 칸은 1차 `bank.csv` 의 잔액이다.

| 파일 | 5행 열 제목(왼쪽부터) | 입금자명 열 | 입금액 열 |
|---|---|---|---|
| `i3/bank-kb.xlsx` | 거래일시, 적요, 보낸분/받는분, 찾으신금액, 맡기신금액, 잔액 | 보낸분/받는분 | 맡기신금액 |
| `i3/bank-shinhan.xlsx` | 거래일자, 거래시간, 적요, 출금(원), 입금(원), 내용, 잔액(원) | 내용 | 입금(원) |
| `i3/bank-woori.xlsx` | 거래일시, 적요, 기재내용, 찾으신금액, 맡기신금액, 거래후잔액 | 기재내용 | 맡기신금액 |
| `i3/bank-hana.xlsx` | 거래일시, 적요, 의뢰인/수취인, 입금, 출금, 거래후잔액 | 의뢰인/수취인 | 입금 |
| `i3/bank-nh.xlsx` | 거래일시, 출금금액, 입금금액, 거래후잔액, 거래내용, 거래기록사항 | 거래기록사항 | 입금금액 |

신한 꼴은 거래일자 칸에 `2026-11-14`, 거래시간 칸에 `21:40` 꼴로 나눠 적는다. 출금 칸은 쿠팡 행만 50000 이고 나머지는 0 이다.

4. `i3/bank-unknown.csv`(어느 은행 꼴과도 맞지 않는다. `입금 금액` 은 공백을 빼면 `입금금액` 이지만 농협 입금자명 후보 「거래기록사항」 이 없고, 하나 입금액 후보 「입금」 과는 정확히 같지 않다):

```text
거래일시,입금자,입금 금액,출금 금액,잔액
2026-11-14 21:40,김민지,111000,0,1111000
2026-11-14 21:45,박서준,30000,0,1141000
2026-11-14 21:47,박서준,10000,0,1151000
2026-11-14 21:50,이 하늘,105000,0,1256000
2026-11-14 21:52,최유나엄마,30000,0,1286000
2026-11-14 21:55,정도윤,25000,0,1311000
2026-11-14 22:00,쿠팡,0,50000,1261000
```

5. `i3/bank-ambiguous.csv`(두 은행이 함께 맞는다: 카카오뱅크 「내용」+「거래금액」, 토스뱅크 「적요」+「거래금액」. spec REQ-002 판정 규칙대로 알아보지 못한 것으로 친다):

```text
거래일시,적요,내용,거래금액
2026-11-14 21:40,타행이체,김민지,111000
```

**거래내역 실패 표본**(AC-003, TC-010).

- `i3/bank-encrypted.xlsx`: ADR-0003 2.3절대로 `XLSX.CFB` 로 `EncryptionInfo`(agile 암호 머리: 판 4.4, 플래그 0x40, 짧은 XML)와 `EncryptedPackage`(임의 바이트 64개) 두 스트림을 담은 CFB 파일. 바이트가 `D0 CF 11 E0 A1 B1 1A E1` 로 시작한다.
- 열 제목 행 없는 xlsx: 2차 `i2/bank-noheader.xlsx` 를 그대로 쓴다.
- `i3/bank-statement.pdf`: 내용 `%PDF-1.4\n%fixture\n`(바이트 내용과 상관없이 확장자로 거른다).
- `i3/bank-broken.xlsx`: 정상 xlsx(`i3/bank-kb.xlsx`)의 앞 100바이트만 잘라 낸 파일. ZIP 서명으로 시작하지만 끝이 잘려 SheetJS `read` 가 던진다(N절).
- 표 없는 붙여 넣기 글: `오늘 저녁 입금 확인 부탁` 한 줄(2차 TC-011 과 같다).

**상품명 안 단위 숫자**(AC-005). `i3/products-005.txt`:

```text
사과 5kg, 부사, 32000
사과 5kg, 홍로, 30000
```

`i3/chat-005.txt`(1차 Android 꼴):

```text
공구방 님과 카카오톡 대화
저장한 날짜 : 2026-11-18 20:10:00

2026년 11월 18일 오후 8:00, 김민지 : 사과 5kg 부사 2개요
2026년 11월 18일 오후 8:02, 박서준 : 사과 3kg 부사 1개요
```

**폼 응답과 상품표 순서**(AC-006). 2차 `i2/form-responses.csv` 와 1차 `products.txt` 를 그대로 쓴다. 상품표를 둘로 바꿔 넣는 단계에서 쓰는 앞 상품표는 `i3/products-citrus.txt` 한 줄 `감귤 3kg, 15000` 이다.

테스트 계획 N절의 해당 원문: 「읽기 실패 표본: ADR-0003 2.3절은 읽기 실패 표본을 「ZIP·CFB 서명이 아닌 깨진 바이트」 로 적었다. SheetJS 는 서명이 없는 바이트를 글자 표로 읽어 던지지 않을 수 있어 `unreadable` 대신 `no_table`·`no_header` 가 날 수 있다. 이 계획은 ZIP 서명으로 시작하고 끝이 잘린 xlsx(`i3/bank-broken.xlsx`)를 쓴다. 이 표본으로도 `read` 가 던지지 않으면 시험 작성 task 가 바이트를 바꾸고 이 절에 적는다.」

## 3. ADR-0003 2.2 은행 꼴 표(원문)

- 은행 꼴 표 `BANK_PRESETS`(`lib/bank/presets.ts`). 열 제목은 `normalizeHeader`(NFC, 모든 공백 제거)로 맞춘 뒤 정확히 같은지 본다. 담는지(부분 일치)로 보지 않는다. 그래서 `입금(원)` 과 `입금` 이 갈린다.

| id | 화면 이름 | 입금자명 열 후보 | 입금액 열 후보 | 근거 |
|---|---|---|---|---|
| kakaobank | 카카오뱅크 | 내용 | 거래금액 | 추론(카카오뱅크 앱 CSV 내려받기 열, venture-brief A-04) |
| tossbank | 토스뱅크 | 적요 | 거래금액 | 추론(토스뱅크 엑셀 내려받기, A-02 funissu) |
| kb | 국민은행 | 보낸분/받는분, 보낸분 | 맡기신금액, 입금액 | 조사(lido 「찾으신금액·맡기신금액」) + 추론 |
| shinhan | 신한은행 | 내용 | 입금(원), 입금액 | 조사(lido 「출금액·입금액」) + 추론 |
| woori | 우리은행 | 기재내용 | 맡기신금액 | 추론 |
| hana | 하나은행 | 의뢰인/수취인 | 입금 | 추론 |
| nh | 농협은행 | 거래기록사항 | 입금금액 | 추론 |

## 4. ADR-0003 2.3 표본 만드는 길·2.7·2.9(원문)

2.3 가운데:

- 암호 걸린 xlsx 표본(spec N절): 시험 작성 task 가 `apps/web/scripts/make-fixtures.mjs` 에서 SheetJS 0.20.3 이 함께 내는 `XLSX.CFB`(`utils.cfb_new`·`utils.cfb_add`·`write`)로 `EncryptionInfo`(agile 암호 머리: 판 4.4, 플래그 0x40 과 짧은 XML)·`EncryptedPackage`(임의 바이트) 두 스트림을 담은 CFB 파일 `test/fixtures/i3/bank-encrypted.xlsx` 를 만들어 스크립트와 함께 커밋한다. 엑셀로 실제 암호를 건 파일이 같은 구조임은 MS-OFFCRYPTO 의 암호 상자 정의에 기댄 추론이다(Risks).
- 확장자 표본은 바이트 내용과 상관없이 이름이 `.pdf` 등인 파일이면 된다. 읽기 실패 표본은 확장자가 xlsx 이고 ZIP·CFB 서명이 아닌 깨진 바이트다.

2.7 분석과 동의:

- 측정 ID·동의 규칙은 ADR-0001·0002 그대로다(`GA4_MEASUREMENT_ID`, 「허용」 전에는 gtag 를 넣지 않음).
- 이벤트 이름·매개변수·세는 시점의 정본은 `epics/group-buy-order-reconciler-i3/analytics-spec.md` 이고 타입은 6절 `AnalyticsEvent` 다. 2차 이벤트 가운데 이 spec 이 다시 적지 않은 것(chat_parsed·form_parsed·input_processed·input_unreadable·name_suggest_*·reminder_*·footer_first_visit·limit_*)은 2차 spec 그대로 보낸다.
- 필수 매개변수가 늘어나는 이벤트는 둘이다: `reconcile_complete` 에 `bank_preset`, `bank_parse_failed` 에 `reason`. 이 두 이벤트의 객체를 통째로 견주는 2차 인수 시험은 이 값을 더하는 task 가 같은 PR 에서 고친다. 그 밖은 유니언 값(`format`=xlsx, `trigger`=sheet_upsell)을 더하거나 새 이벤트를 더하는 꼴이다.
- 매개변수 값은 고정 값뿐이다. 은행 꼴 이름은 id(`kakaobank` 등)이고 열 제목·파일 이름·금액은 담지 않는다(REQ-007).

2.9 2차 발견의 엔지니어링 몫(이 task 몫):

- 이벤트 허용 값 표의 키(TASK-0a PR #13): 구현대로 「이벤트 이름 → 매개변수 이름 → 허용 값」 으로 둔다. ADR-0002 6절 주석 「매개변수 이름 → 허용 값」 은 이 ADR 6절이 대신한다.
- lock 의 `peer` 표시(TASK-0a PR #13): `npm ci` 가 통과하므로 그대로 둔다.
- `events.ts` 함수가 거래내역 형식을 받게 바뀐 것(TASK-2 PR #16): 받아들인다. 6절 시그니처가 그 꼴이다.
- 상태 모양 위치(TASK-1 PR #15, TASK-2 PR #16): `LedgerState` 타입과 그 순수 갱신 함수를 `lib/session/ledger-state.ts` 로 옮기고 `components/ledger/ledger-state.ts` 는 지운다. `lib` 이 `components` 를 import 하지 않는다.
- 선택 칸 Key 자리(TASK-0d PR #14): 이번 레지스트리대로 `name_column`·`amount_column` 은 선택 칸을 감싼 묶음에 단다. 주문 열은 `form_order_columns` 묶음에 단다. 시험 도우미 `controlOf` 는 그대로 둔다.

## 5. ADR-0003 6절 공개 API 시그니처(원문)

경로는 Source 저장소 기준이다. 여기 없는 ADR-0001·ADR-0002 6절 심볼은 그대로다. `lib/` 함수는 DOM·네트워크에 닿지 않는 순수 함수다(예외는 주석에 적었다).
화면 요소는 `epics/group-buy-order-reconciler-i3/ux/keys.md` 표의 요소에 그 Key 를, 표에 없는 2차 요소에는 2차 Key 를 `data-ux-key` 속성으로 단다(keys.md 1절). `UX_KEYS` 에 이번 Key 를 더하고 표의 요소에 대응하는 2차 항목은 뺀다.
필수 칸을 더한 것은 `reconcile_complete` 의 `bank_preset` 과 `bank_parse_failed` 의 `reason` 둘이다(2.7절). `OrderSheet`·`BankTable`·`ReconcileResult` 같은 결과 타입에는 필수 칸을 더하지 않는다.

```text
apps/web/lib/export/order-tables.ts                                    // 새 파일
  export type SheetCell = string | number
  export interface SheetTable { header: readonly string[]; rows: readonly (readonly SheetCell[])[] }
  export interface OrderSheetTables { people: SheetTable; totals: SheetTable }
  export const PEOPLE_SHEET_NAME = '사람별 주문표'
  export const TOTALS_SHEET_NAME = '상품별 합계'
  export function orderSheetTables(sheet: OrderSheet): OrderSheetTables   // 머리 '주문자,상품,옵션,수량,금액' / '상품,옵션,발주 수량'(사람별 머리의 단가 열은 N절 상류 확인 요청 답을 따른다), 숫자 칸은 number

apps/web/lib/export/order-csv.ts                                       // 바뀜(출력 바이트 같음)
  export function orderSheetCsv(sheet: OrderSheet): string            // orderSheetTables 를 직렬화. BOM, CRLF, ' 접두
  export function orderSheetFileName(today: Date): string             // '공구주문표_YYYYMMDD.csv'
  export function orderSheetXlsxFileName(today: Date): string         // '공구주문표_YYYYMMDD.xlsx'
  export function downloadText(content: string, fileName: string, mime: string): void
  export function downloadBytes(bytes: Uint8Array, fileName: string, mime: string): void   // Blob + a[download](DOM)
  export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

apps/web/lib/export/order-xlsx.ts                                      // 새 파일. import() 로만 부른다(SheetJS 청크)
  export function buildOrderWorkbook(tables: OrderSheetTables): Uint8Array   // 시트 둘(이 순서), 숫자 칸 t:'n', 금액 '#,##0', 수량 '0'

apps/web/lib/sheet/load-sheet-modules.ts                               // 새 파일(ADR-0002 load-workbook-reader.ts 를 대신한다)
  export function loadWorkbookReader(): Promise<typeof import('../bank/read-workbook')>
  export function loadWorkbookWriter(): Promise<typeof import('../export/order-xlsx')>
  export function prefetchSheetModules(): void                        // requestIdleCallback(없으면 setTimeout 1000)에서 둘 다
  export const XLSX_BUSY_DELAY_MS = 300

apps/web/lib/bank/presets.ts                                           // 새 파일
  export type BankPresetId = 'kakaobank' | 'tossbank' | 'kb' | 'shinhan' | 'woori' | 'hana' | 'nh'
  export type BankPresetParam = BankPresetId | 'none'
  export interface BankPreset { id: BankPresetId; label: string; nameHeaders: readonly string[]; amountHeaders: readonly string[] }
  export const BANK_PRESETS: readonly BankPreset[]                    // 2.2절 표, 이 순서
  export interface BankPresetMatch { preset: BankPreset; nameColumn: number; amountColumn: number }
  export function normalizeHeader(cell: string): string               // NFC, 모든 공백 제거
  export function matchBankPreset(columns: readonly string[]): BankPresetMatch | null   // 정확히 한 은행만 맞으면
  export function bankPresetParam(match: BankPresetMatch | null): BankPresetParam

apps/web/lib/bank/bank-format.ts                                       // 바뀜
  export type BankFormat = 'csv' | 'xls' | 'xlsx' | 'paste' | 'unknown'
  export const BANK_FILE_ACCEPT = '.csv,.xls,.xlsx'
  export function bankFormatOf(fileName: string | null): BankFormat
  export type BankFailReason = 'encrypted' | 'no_header' | 'no_table' | 'extension' | 'unreadable'
  export const BANK_FAIL_MESSAGE: Readonly<Record<BankFailReason, string>>   // UX-i3-01 3절 다섯 문구
  export function isEncryptedContainer(bytes: ArrayBuffer): boolean   // CFB 서명 + EncryptionInfo·EncryptedPackage 스트림

apps/web/lib/bank/parse-bank.ts                                        // 바뀜
  export type BankTextResult = { ok: true; table: BankTable } | { ok: false; reason: 'no_table' }
  export function parseBankText(text: string): BankTextResult         // CSV·붙여 넣기 공통. findHeaderRow, 없으면 칸 둘 이상인 첫 줄
  export function guessColumns(columns: string[]): ColumnGuess        // 그대로. 화면은 time 만 쓴다

apps/web/lib/bank/read-workbook.ts                                     // 바뀜. import() 로만 부른다
  export type WorkbookFailReason = 'encrypted' | 'no_header' | 'no_table' | 'unreadable'
  export type WorkbookResult = { ok: true; table: BankTable } | { ok: false; reason: WorkbookFailReason }
  export const HEADER_KEYWORDS: readonly string[]                     // 2차 그대로
  export function findHeaderRow(rows: readonly (readonly string[])[]): number | null   // 위 30줄, matchBankPreset 이나 키워드 칸 둘 이상
  export function readBankWorkbook(bytes: ArrayBuffer): WorkbookResult   // 2.3절 2~6 순서

apps/web/lib/bank/bank-input.ts                                        // 새 파일
  export interface BankInput { format: BankFormat; table: BankTable; preset: BankPresetMatch | null; timeColumn: number | null }
  export type BankInputResult = { ok: true; input: BankInput } | { ok: false; format: BankFormat; reason: BankFailReason }
  export function bankInputFromText(text: string, format: 'csv' | 'paste'): BankInputResult
  export function bankInputFromWorkbook(result: WorkbookResult, format: 'xls' | 'xlsx'): BankInputResult
  export function initialColumns(input: BankInput): { name: number | null; amount: number | null }   // 꼴이 없으면 둘 다 null

apps/web/lib/orders/build-order-sheet.ts                               // 바뀜
  export function unitTokens(fragment: string): string[]              // 2차 그대로
  export function optionUnitTokens(fragment: string, productName: string): string[]   // 상품명 안 단위 숫자를 뺀 것(2.4절)
  export function buildOrderSheet(chat: ParsedChat, products: ProductRow[]): OrderSheet          // 시그니처 같음
  export function buildOrderSheetFromForm(table: FormTable, selection: FormSelection, products: ProductRow[]): OrderSheet   // 시그니처 같음

apps/web/lib/form/parse-form.ts                                        // 바뀜
  export function repickOrderColumns(columns: readonly string[], products: readonly ProductRow[], nameColumn: number | null, current: { orderColumns: readonly number[]; touched: boolean }): number[]

apps/web/lib/limits.ts                                                 // 바뀜
  export const SHEET_UPSELL_PRICING_HREF = '/pricing/?from=sheet_upsell'

apps/web/lib/seo/faq.ts                                                // 바뀜
  export const FAQ_ITEMS: readonly FaqItem[]                          // UX-i2-01 질문 1~4 + UX-i3-01 질문 5·6

apps/web/lib/session/ledger-state.ts                                   // 새 자리(components/ledger/ledger-state.ts 에서 옮김)
  export interface LedgerState { /* 2차 칸 + bankInput: BankInput | null, bankColumnsEdited: boolean, formOrderColumnsTouched: boolean, xlsxDownloadedThisRound: boolean */ }
  export const INITIAL_LEDGER_STATE: LedgerState

apps/web/lib/session/ledger-store.ts                                   // 그대로(타입은 ledger-state.ts 에서 가져온다)

apps/web/lib/analytics/events.ts                                       // 바뀜
  export type PricingTrigger = 'nav' | 'limit_30' | 'sheet_upsell'
  export type AnalyticsEvent =
    | { name: 'order_sheet_download'; params: { format: 'csv' | 'xlsx'; people_bucket: PeopleBucket } }
    | { name: 'order_sheet_xlsx_download'; params: Record<string, never> }
    | { name: 'bank_parsed'; params: { bank_format: Exclude<BankFormat, 'unknown'>; bank_preset: BankPresetParam } }
    | { name: 'bank_preset_recognized'; params: Record<string, never> }
    | { name: 'bank_columns_edit'; params: { bank_preset: BankPresetId } }
    | { name: 'bank_input_attempt'; params: Record<string, never> }
    | { name: 'bank_parse_failed'; params: { bank_format: BankFormat; reason: BankFailReason } }
    | { name: 'bank_encrypted_fail'; params: Record<string, never> }
    | { name: 'reconcile_complete'; params: { bank_format: Exclude<BankFormat, 'unknown'>; bank_preset: BankPresetParam; unmatched_bucket: UnmatchedBucket; unpaid_bucket: UnpaidBucket } }
    | { name: 'upgrade_click'; params: Record<string, never> }                    // 30명 안내(2차 그대로)
    | { name: 'upgrade_click'; params: { trigger: 'sheet_upsell' } }             // xlsx 뒤 구독 안내
    | { name: 'pricing_view'; params: { trigger: PricingTrigger } }
    | { name: 'upsell_pricing_view'; params: Record<string, never> }
    | { name: 'upsell_preregister_submit'; params: Record<string, never> }
    | /* 2차 나머지 이벤트(chat_parsed·form_parsed·input_processed·input_unreadable·name_suggest_shown·name_suggest_accept·reminder_shown·reminder_copy·footer_first_visit·limit_pricing_view·preregister_submit·limit_preregister_submit) 그대로 */
  export const ALLOWED_PARAM_VALUES: Readonly<Record<AnalyticsEvent['name'], Readonly<Record<string, readonly string[]>>>>   // 이벤트 이름 → 매개변수 이름 → 허용 값
  export function pricingTrigger(search: string): PricingTrigger     // from=sheet_upsell | from=limit_30 | 그 밖 nav
  export function track(event: AnalyticsEvent): void                 // 그대로(네트워크, lib/analytics)

apps/web/components/ledger-tool.tsx                                    // 'use client', 바뀜
  export function LedgerTool(): JSX.Element                          // UX-i3-01 Key 요소, 마운트 뒤 prefetchSheetModules

apps/web/components/pricing-view-tracker.tsx                           // 바뀜
  export function PricingViewTracker(): null                         // pricing_view(trigger), limit_30 이면 limit_pricing_view, sheet_upsell 이면 upsell_pricing_view

apps/web/components/preregister-form.tsx                               // 바뀜
  export function PreregisterForm(props: { submit?: typeof submitPreregistration; entry?: PricingTrigger }): JSX.Element   // 성공 시 preregister_submit, entry 에 따라 limit_/upsell_preregister_submit

apps/web/app/page.tsx                                                  // 바뀜
  export const metadata: Metadata                                    // title.absolute·description 에 3차 검색어

apps/web/scripts/make-fixtures.mjs                                     // 바뀜, 시험 전용
  // node scripts/make-fixtures.mjs → test/fixtures/i3/ 은행 꼴 표본과 bank-encrypted.xlsx 를 만든다(SheetJS 0.20.3, XLSX.CFB)
```

## 6. ADR-0003 7절 CIC-0011(원문)

### CIC-0011 lint(네트워크 경계 포함)
checks: AC-group-buy-order-reconciler-i3-007

- job: .github/workflows/ci.yml#lint
- 명령: `npm --prefix apps/web run lint`
- 필수: 예
- 무엇을 보나: ESLint. `app/`·`components/`·`lib/` 에서 `lib/analytics/**`·`lib/preregister/**` 밖의 `fetch`·`XMLHttpRequest`·`WebSocket`·`EventSource`·`navigator.sendBeacon` 사용을 오류로 낸다(2차 그대로). `lib/` 가 `components/` 를 import 하면 오류로 내는 `no-restricted-imports` 규칙을 더한다(2.9절).

## 7. analytics-spec 1절 매개변수 값(원문 발췌)

- `bank_preset` 값: `kakaobank`|`tossbank`|`kb`|`shinhan`|`woori`|`hana`|`nh`|`none`(ADR-0003 2.2절 은행 꼴 표).
- EVT-01 `order_sheet_download`: `format`=`csv`|`xlsx`, `people_bucket`=`1-10`|`11-30`|`31+`.
- EVT-02 `order_sheet_xlsx_download`: 매개변수 없음.
- EVT-03 `bank_parsed`: `bank_format`=`csv`|`xls`|`xlsx`|`paste`, `bank_preset`=위 여덟 값.
- EVT-04 `bank_preset_recognized`: 매개변수 없음.
- EVT-05 `bank_columns_edit`: `bank_preset`=`kakaobank`|`tossbank`|`kb`|`shinhan`|`woori`|`hana`|`nh`.
- EVT-06 `bank_input_attempt`: 매개변수 없음.
- EVT-07 `bank_parse_failed`: `bank_format`=`csv`|`xls`|`xlsx`|`paste`|`unknown`, `reason`=`encrypted`|`no_header`|`no_table`|`extension`|`unreadable`.
- EVT-08 `reconcile_complete`: `bank_format`=`csv`|`xls`|`xlsx`|`paste`, `bank_preset`=위 여덟 값, `unmatched_bucket`=`0`|`1-3`|`4-10`|`11+`, `unpaid_bucket`=`0`|`1-3`|`4-10`|`11+`.
- EVT-09 `bank_encrypted_fail`: 매개변수 없음.
- EVT-10 `upgrade_click`: xlsx 뒤 구독 안내 줄에서는 `trigger`=`sheet_upsell`. 2차 30명 안내 버튼은 2차대로 매개변수 없이 보낸다.
- EVT-11 `pricing_view`: `trigger`=`nav`|`limit_30`|`sheet_upsell`.
- EVT-12 `upsell_pricing_view`·EVT-13 `preregister_submit`·EVT-14 `upsell_preregister_submit`: 매개변수 없음.
- 2차 이벤트(chat_parsed·form_parsed·input_processed·input_unreadable·name_suggest_shown·name_suggest_accept·reminder_shown·reminder_copy·footer_first_visit·limit_pricing_view·limit_preregister_submit)는 2차 spec 그대로다. 지금 `events.ts` 의 2차 허용 값이 그 정본 사본이다.

## 8. 거래내역 실패 문구(UX-i3-01 error 상태 원문)

- 암호 걸린 파일(encrypted): 「암호가 걸린 파일이라 열 수 없어요. 은행 앱에서 암호 없이 다시 받거나, CSV 파일로 받거나, 거래내역 표를 복사해 아래 칸에 붙여 넣어 주세요.」
- 열 제목 행 없음(no_header): 「거래내역에서 열 제목 줄을 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.」(2차와 같다)
- 표 없음(no_table): 「거래내역에서 표를 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.」(2차와 같다)
- 지원하지 않는 확장자(extension): 「CSV, xls, xlsx 파일만 넣을 수 있어요.」(2차와 같다)
- 읽을 수 없는 파일(unreadable): 「파일을 읽지 못했어요. 파일이 깨졌을 수 있어요. 은행 앱에서 다시 받거나 거래내역 표를 복사해 아래 칸에 붙여 넣어 주세요.」(새 문구)
