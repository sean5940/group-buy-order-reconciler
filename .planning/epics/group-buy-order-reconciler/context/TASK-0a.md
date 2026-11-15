# TASK-0a 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 원문을 옮긴 사본이다. 사본마다 원본 경로와 입력 매니페스트의 해시를 적었다.
UX Key 51개의 전체 표는 Source `.planning/epics/group-buy-order-reconciler/brief.md` 4.1·4.2 절 UXKEY 표에 있다(원본 Product `epics/group-buy-order-reconciler/ux/keys.md`, git_blob f3ee50671fcd0dded94ff5dadede164d590ad3c2). UX-01 42개, UX-02 9개다.

인수 시험(TC 원문·기대값·analytics-spec 매개변수 값)은 TASK-0d 로 옮겼다(`context/TASK-0d.md`). 이 사본에는 TASK-0a 가 쓰는 표본 파일·실행 스크립트 줄·ADR 원문만 남겼다. 절 번호는 다른 사본이 가리키는 번호(1절·5절)를 지키려고 그대로 두었다.

## 1. 테스트 계획 1절 표본 파일

- 원본: Product `epics/group-buy-order-reconciler/test-plan.md` 머리말·1절
- git_blob: 2f77dac998c804e400e57454bd68c37c32d7d82f

### 표본 파일

AC-001·AC-005 가 「S3 테스트 계획이 정한 표본」 이라고 한 파일이다. `apps/web/test/fixtures/` 에 아래 내용 그대로 둔다(줄 끝 LF, 인코딩은 따로 적은 것 말고 UTF-8). 이름·금액은 지어낸 예시다.

`products.txt`(표본 상품표):

```text
사과 5kg, 부사, 32000
사과 5kg, 홍로, 30000
감귤 3kg, 15000
한라봉, 2kg, 25000
```

`chat-android.txt`(표본 대화, Android 꼴):

```text
공구방 님과 카카오톡 대화
저장한 날짜 : 2026-11-14 22:10:00

2026년 11월 14일 오후 9:00, 공구방장 : 오늘 공구 주문 받아요
2026년 11월 14일 오후 9:02, 김민지 : 사과 5kg 부사 2개요
2026년 11월 14일 오후 9:05, 박서준 : 홍로 1박스 부탁드려요
2026년 11월 14일 오후 9:07, 김민지 : 감귤 3kg 1개 추가할게요
2026년 11월 14일 오후 9:10, 이하늘 : 한라봉 2kg 3개, 감귤 3kg 두 개
2026년 11월 14일 오후 9:12, 박서준 : 사과 부사 1개
2026년 11월 14일 오후 9:14, 김민지 : 사과 5kg 부사 1개 더요
2026년 11월 14일 오후 9:20, 최유나 : 배 7.5kg 1개요
2026년 11월 14일 오후 9:22, 정도윤 : 한라봉 주세요
2026년 11월 14일 오후 9:25, 박서준 : 홍로 취소해 주세요
2026년 11월 14일 오후 9:30, 이하늘 : 감사합니다~ 입금했어요
2026년 11월 14일 오후 9:31, 최유나님이 들어왔습니다.
2026년 11월 14일 오후 9:35, 최유나 : 주문할게요
감귤 3kg 2개
```

`chat-ios.txt`(표본 대화, iOS 꼴): `chat-android.txt` 와 머리 두 줄과 메시지·순서가 같고 날짜 머리만 `2026. 11. 14. 오후 9:02, 김민지 : 사과 5kg 부사 2개요` 꼴이다. 기대값도 같다.

`not-kakao.txt`(지원하지 않는 txt):

```text
장보기 목록
사과 2개
우유 1개
```

`bank.csv`(표본 거래내역, UTF-8)와 같은 내용을 EUC-KR 로 인코딩한 `bank-euckr.csv`:

```text
거래일시,보낸분,입금액,출금액,잔액
2026-11-14 21:40,김민지,111000,0,1111000
2026-11-14 21:45,박서준,30000,0,1141000
2026-11-14 21:47,박서준,10000,0,1151000
2026-11-14 21:50,이 하늘,105000,0,1256000
2026-11-14 21:52,최유나엄마,30000,0,1286000
2026-11-14 21:55,정도윤,25000,0,1311000
2026-11-14 22:00,쿠팡,0,50000,1261000
```

## 2. (TASK-0d 로 옮김)

테스트 계획 2절 테스트 케이스 전문과 1절 표본 기대값은 `context/TASK-0d.md` 1·2절에 있다.

## 3. 테스트 계획 4절 실행 환경 가운데 이 task 가 쓰는 줄

- 원본: Product `epics/group-buy-order-reconciler/test-plan.md` 4절
- git_blob: 2f77dac998c804e400e57454bd68c37c32d7d82f

- 실행: CIC-0005 명령(`npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`). `test:acceptance` 의 빌드는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 과 함께 `GA4_MEASUREMENT_ID=G-TESTTC0000`(시험용 가짜 값)을 넣는다. 측정 ID 가 비면 `track` 이 아무 일도 하지 않아 TC-007·009~012 의 이벤트를 관측할 수 없다. Playwright `webServer` 가 `apps/web/out/` 을 정적 서버로 띄운다(경로 `/`·`/pricing/`, `trailingSlash: true`).
- 도구 판: Node 는 `apps/web/.nvmrc`, Playwright·vitest 는 `apps/web/package-lock.json` 의 판, Java 는 `.tool-versions` 의 `zulu-21.54.109`(Firestore 에뮬레이터).

나머지 줄(테스트 루트·gtag 처리·브라우저·리포트)은 `context/TASK-0d.md` 5절에 있다.

## 4. (TASK-0d 로 옮김)

analytics-spec 1절 매개변수 고정 값(TC-007 단언용)은 `context/TASK-0d.md` 4절에 있다.

## 5. ADR-0001 6절 공개 API 시그니처(전문)

- 원본: Product `decisions/adr/0001-static-nextjs-ledger-on-firebase.md` 6절
- git_blob: 9c1024c9e09380965aa8d63e27324ae664f3e54a

경로는 Source 저장소 기준이다. 모든 `lib/` 함수는 DOM·네트워크에 닿지 않는 순수 함수다(네트워크는 `lib/analytics/`·`lib/preregister/` 만).
화면 요소는 `ux/keys.md` 의 Key 를 `data-ux-key` 속성에 `uxkey:` 를 뗀 값 그대로 단다. 인수 테스트는 그 속성으로 요소를 찾는다.

```text
apps/web/lib/chat/parse-kakao.ts
  export type ChatFormat = 'mobile_txt' | 'unknown'
  export interface ChatMessage { sender: string; sentAt: string /* 'YYYY-MM-DDTHH:mm' 로컬 */; text: string; line: number /* 1부터 */ }
  export interface ParsedChat { format: ChatFormat; messages: ChatMessage[] }
  export function parseKakaoChat(text: string): ParsedChat

apps/web/lib/products/parse-product-table.ts
  export interface ProductRow { name: string; option: string; unitPrice: number }
  export type ProductTableResult = { ok: true; products: ProductRow[] } | { ok: false; line: number /* 읽지 못한 첫 줄, 1부터 */ }
  export function parseProductTable(text: string): ProductTableResult

apps/web/lib/orders/build-order-sheet.ts
  export type NeedsCheckReason = 'unknown_product' | 'no_quantity' | 'change_or_cancel'
  export interface OrderLine { product: string; option: string; quantity: number; amount: number }
  export interface OrdererSheet { name: string; lines: OrderLine[]; total: number }
  export interface NeedsCheckItem { sender: string; sentAt: string; text: string; reason: NeedsCheckReason }
  export interface OptionTotal { product: string; option: string; quantity: number }
  export interface OrderSheet { orderers: OrdererSheet[]; optionTotals: OptionTotal[]; grandTotal: number; needsCheck: NeedsCheckItem[]; messageCount: number; productCount: number }
  export function buildOrderSheet(chat: ParsedChat, products: ProductRow[]): OrderSheet

apps/web/lib/export/order-csv.ts
  export function orderSheetCsv(sheet: OrderSheet): string            // '﻿' 로 시작, CRLF
  export function orderSheetFileName(today: Date): string             // '공구주문표_YYYYMMDD.csv'
  export function downloadText(content: string, fileName: string, mime: string): void   // Blob + a[download] 클릭

apps/web/lib/bank/parse-bank.ts
  export type BankInputKind = 'csv_file' | 'pasted_table'
  export interface BankTable { columns: string[]; rows: string[][] }
  export type BankParseResult = { ok: true; table: BankTable } | { ok: false }
  export function decodeBankFile(bytes: ArrayBuffer): string          // UTF-8, 대체 문자가 있으면 EUC-KR
  export function parseBankTable(text: string, kind: BankInputKind): BankParseResult
  export interface ColumnGuess { name: number | null; amount: number | null; time: number | null }
  export function guessColumns(columns: string[]): ColumnGuess        // 이름: 보낸분·입금자명·적요, 금액: 입금액·입금·맡기신금액, 시각: 거래일시·거래일자
  export interface Deposit { id: string /* 'd<행 번호>' */; name: string; amount: number; at: string | null }
  export function toDeposits(table: BankTable, nameCol: number, amountCol: number, timeCol: number | null): Deposit[]

apps/web/lib/reconcile/reconcile.ts
  export type ReconcileStatus = 'paid' | 'unpaid' | 'mismatch'
  export interface OrdererResult { name: string; orderTotal: number; paidTotal: number; status: ReconcileStatus; manualDepositIds: string[] }
  export interface ReconcileResult { orderers: OrdererResult[]; unmatched: Deposit[] }
  export type ManualLinks = Readonly<Record<string /* Deposit.id */, string /* 주문자 이름 */>>
  export function normalizeName(name: string): string
  export function reconcile(sheet: OrderSheet, deposits: Deposit[], links: ManualLinks): ReconcileResult

apps/web/lib/analytics/events.ts
  export type CountBucket = '0' | '1-10' | '11-30' | '31+'
  export type PeopleBucket = '1-10' | '11-30' | '31+'
  export type RatioBucket = '0' | '1-10' | '11-30' | '31+'            // 백분율
  export type UnmatchedBucket = '0' | '1-3' | '4-10' | '11+'
  export type AnalyticsEvent =
    | { name: 'chat_parsed'; params: { format: ChatFormat; orders_bucket: CountBucket; needs_check_ratio_bucket: RatioBucket } }
    | { name: 'order_sheet_download'; params: { format: 'csv'; people_bucket: PeopleBucket } }
    | { name: 'reconcile_complete'; params: { bank_format: BankInputKind; unmatched_bucket: UnmatchedBucket } }
    | { name: 'bank_parse_failed'; params: { bank_format: BankInputKind } }
    | { name: 'pricing_view'; params: { trigger: 'nav' } }
    | { name: 'preregister_submit'; params: Record<string, never> }
  export const ALLOWED_PARAM_VALUES: Readonly<Record<string, readonly string[]>>
  export function countBucket(n: number): CountBucket
  export function peopleBucket(n: number): PeopleBucket
  export function ratioBucket(part: number, whole: number): RatioBucket
  export function unmatchedBucket(n: number): UnmatchedBucket
  export function track(event: AnalyticsEvent): void                 // 동의 accept 이고 측정 ID 가 있을 때만 gtag 로 보낸다

apps/web/lib/analytics/consent.ts
  export type Consent = 'accept' | 'reject' | null
  export const CONSENT_STORAGE_KEY = 'gonggu-jangbu.consent'
  export function readConsent(): Consent
  export function writeConsent(value: 'accept' | 'reject'): void     // accept 이면 loadGa4 를 부른다

apps/web/lib/analytics/ga4.ts
  export const GA4_MEASUREMENT_ID: string                             // process.env.GA4_MEASUREMENT_ID ?? ''
  export function loadGa4(measurementId: string): void                // gtag.js 를 한 번만 넣는다

apps/web/lib/preregister/submit.ts
  export type PreregisterResult = 'ok' | 'invalid_email' | 'offline' | 'failed'
  export const PREREGISTER_TIMEOUT_MS = 10000
  export function isValidEmail(value: string): boolean                // /^[^\s@]+@[^\s@]+\.[^\s@]+$/ 이고 254자 이하
  export function preregisterUrl(): string                            // 운영 또는 PREREGISTER_EMULATOR_HOST
  export function submitPreregistration(email: string, deps?: { fetchImpl?: typeof fetch; isOnline?: () => boolean; timeoutMs?: number }): Promise<PreregisterResult>

apps/web/lib/ux-keys.ts
  export const UX_KEYS: { readonly [id: string]: string }             // 속성 이름은 dart_identifier 규칙(groupBuyOrderReconciler01PricingLink), 값은 keys.md 의 Key

apps/web/components/ledger-tool.tsx                                   // 'use client'
  export function LedgerTool(): JSX.Element                          // UX-01 의 모든 Key 요소

apps/web/components/consent-banner.tsx                                // 'use client'
  export function ConsentBanner(): JSX.Element | null                // consent_banner·consent_text·consent_accept·consent_reject

apps/web/components/preregister-form.tsx                              // 'use client'
  export function PreregisterForm(props: { submit?: typeof submitPreregistration }): JSX.Element

apps/web/app/layout.tsx
  export const metadata: Metadata
  export default function RootLayout(props: { children: React.ReactNode }): JSX.Element   // ConsentBanner 를 둔다

apps/web/app/page.tsx
  export const metadata: Metadata
  export default function ToolPage(): JSX.Element                    // LedgerTool, WebApplication JSON-LD

apps/web/app/pricing/page.tsx
  export const metadata: Metadata
  export default function PricingPage(): JSX.Element                 // UX-02, PreregisterForm, pricing_view

apps/web/app/sitemap.ts      export default function sitemap(): MetadataRoute.Sitemap
apps/web/app/robots.ts       export default function robots(): MetadataRoute.Robots
apps/web/app/llms.txt/route.ts
  export const dynamic = 'force-static'
  export function GET(): Response

firestore.rules                                                       // preregistrations 생성만 허용
```

## 6. ADR-0001 2절 가운데 이 task 가 쓰는 줄

- 원본: Product `decisions/adr/0001-static-nextjs-ledger-on-firebase.md` 2절
- git_blob: 9c1024c9e09380965aa8d63e27324ae664f3e54a

- 라우트: `next.config.ts` 에 `output: 'export'`, `trailingSlash: true` 를 둔다. 빌드 결과는 `apps/web/out/index.html`, `apps/web/out/pricing/index.html` 이다. 서버 라우트와 미들웨어는 두지 않는다(정적 내보내기라 둘 수도 없다).
- 네트워크 경계(REQ-005): ESLint `no-restricted-globals`·`no-restricted-properties` 로 `fetch`·`XMLHttpRequest`·`WebSocket`·`EventSource`·`navigator.sendBeacon` 을 `lib/analytics/**`·`lib/preregister/**` 밖에서 막는다(CIC-0001). 분석 이벤트 매개변수는 6절 리터럴 유니언 타입으로만 만들 수 있다(CIC-0002).
- 분석(동의 전에는 GA4 를 부르지 않는다): 측정 ID 는 빌드 때 환경 변수 `GA4_MEASUREMENT_ID`(release.json `analytics.measurement_env`)로 받는다. `next.config.ts` 의 `env` 에 같은 이름으로 옮겨 클라이언트 번들에 넣는다. 값을 코드에 적지 않는다. 값이 비면 `track` 은 아무 일도 하지 않는다. 동의 배너에서 「허용」을 누르기 전에는 gtag 스크립트를 넣지 않고 요청을 하나도 보내지 않는다. 「허용 안 함」 이면 끝까지 넣지 않는다. 동의 선택은 localStorage `gonggu-jangbu.consent` 에 `accept`·`reject` 로 둔다. 배너의 수락 버튼은 `data-sdlc-consent="accept"` 를 단다(S6 스모크 계약, keys.md consent_accept). 이벤트 이름과 매개변수는 `analytics-spec.md` 가 정본이다.
- 사전 등록: `POST https://firestore.googleapis.com/v1/projects/gonggu-jangbu-sean5940/databases/(default)/documents/preregistrations` 에 `{fields: {email: {stringValue}, source: {stringValue: 'pricing'}}}` 를 보낸다. SDK 를 싣지 않고 `fetch` 하나로 한다. 빌드 환경 변수 `PREREGISTER_EMULATOR_HOST`(예 `127.0.0.1:8080`)가 있으면 `http://<host>/v1/projects/demo-gonggu-jangbu/...` 로 보낸다(인수 테스트 전용, 운영 빌드에는 없다). 10초 안에 응답이 없으면 실패다. Firestore 보안 규칙(Source 루트 `firestore.rules`)은 `preregistrations` 에 생성만 허용한다. 키는 `email`·`source` 둘뿐, `email` 은 254자 이하 문자열이고 이메일 꼴 정규식에 맞아야 한다. 읽기·수정·삭제는 모두 막는다.
- 검색 노출(design-infra-07·08): … 제목·설명·Open Graph 는 각 `page.tsx` 의 `metadata` 가, `metadataBase`·canonical 은 빌드 환경 변수 `SDLC_SITE_URL` 이 만든다. `sitemap.xml`·`robots.txt` 는 `app/sitemap.ts`·`app/robots.ts`, `llms.txt` 는 `app/llms.txt/route.ts`(`dynamic = 'force-static'`)가 빌드 때 만든다.

(「…」 는 이 task 가 쓰지 않는 앞부분을 줄였다는 표시다. 전문은 `context/TASK-2.md` 4절에 있다.)

## 7. ADR-0001 7절 CIC-0003·CIC-0005

- 원본·git_blob: 위와 같다(9c1024c9e09380965aa8d63e27324ae664f3e54a)

- CIC-0003 명령: `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json`. `apps/web/package.json` 의 `test` 스크립트는 `vitest run --exclude "test/acceptance/**" --exclude "e2e/**"` 다. 인수 시험은 이 체크에서 돌지 않는다(design-infra-05).
- CIC-0005 명령: `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`. `test:acceptance` 는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 로 빌드한 뒤 `vitest run --dir test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 과 `playwright test` 를 차례로 돈다.
