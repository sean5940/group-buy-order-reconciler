<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: group-buy-order-reconciler-i3
task-id: TASK-0a
input-docs:
  - .planning/epics/group-buy-order-reconciler-i3/brief.md
  - .planning/epics/group-buy-order-reconciler-i3/tasks/TASK-0a.md
related:
  - .planning/epics/group-buy-order-reconciler-i3/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 3차 Key 레지스트리·인터페이스 스텁·이벤트 계약·상태 자리 옮기기·표본 파일

## 판정 요약

- 만드는 것: 새 심볼을 타입 기본값 스텁으로 깔고, `events.ts` 계약을 「이벤트 이름 → 매개변수 이름 → 허용 값」 표로 완성하고, 상태 모듈을 `lib/session/` 으로 옮기고 `lib` 이 `components` 를 못 보게 ESLint 로 막고, `UX_KEYS` 에 3차 Key 54개를 더하고, 표본 15개를 만든다. 화면 동작과 `data-ux-key` 값은 바꾸지 않는다(UI task 아님).
- 지금 판정할 것 (task 원문과 다르거나 task 가 적지 않은 결정. 무인 모드라 아래대로 가정하고 진행한다):
  - J1. `reminder-state.ts`(와 시험)도 `lib/session/` 으로 옮긴다. task 2절은 `ledger-state` 만 적었으나 `ledger-state.ts:29` 가 `./reminder-state` 를 import 해서 따로 두면 `lib` 이 `components` 를 import 하게 되어 V5 가 깨진다.
  - J2. `initialLedgerState` 를 `INITIAL_LEDGER_STATE` 로 바꾼다(task 2절 상태 자리 항·ADR 6절 이름). 호출 자리는 `ledger-store.ts` 와 옮긴 시험뿐이다.
  - J3. 옮긴 `ledger-state.test.ts` 의 이벤트 기대값 다섯 곳을 고친다. task 2절은 "1·2차 단위 시험은 그대로 green" 이라 했으나 이 시험은 이벤트 객체를 통째 `toEqual` 로 견주어서 필수 칸(`reason`·`bank_preset`)이 늘면 기대값도 늘어야 한다. 시험 의도는 그대로다.
  - J4. 같은 이유로 2차 인수 시험(`e2e/acceptance/i2-analytics.spec.ts`·`privacy-analytics.spec.ts`, `e2e/support.ts` 허용 표)은 이 PR 뒤 red 다. ADR 2.7 은 "같은 PR 에서 고친다" 하나 task 2절이 `e2e/**` 를 QA(TASK-0d)로 제외했다. task 쪽을 따르고 미결 사안으로 올린다.
  - J5. ADR 6절 목록에 없는 `prefetchWorkbookReader` 를 `load-sheet-modules.ts` 로 같이 옮긴다(A5).
  - J6. batch 1·8·9 는 파일이 5개를 넘는다(이동과 import 줄, 자료 파일. 사유는 3절).
- 남은 위험: 스텁이 빈 자리라 새 기능 TC 는 구현 PR 에서야 처음 검증된다. 엑셀 표본 바이트 동일성(V4)은 SheetJS 소스를 읽어 확인했을 뿐 실행 전이다. `bank-broken.xlsx` 가 `read` 를 던지는지는 스크립트 자가 확인이 처음 본다. ESLint 규칙은 임시 위반 파일로 한 번 빨갛게 만들어 본다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 2차 인수 시험(`i2-analytics.spec.ts`·`privacy-analytics.spec.ts`·`support.ts` 허용 표)이 `reason`·`bank_preset` 추가로 red 가 된다 | TASK-0d(QA) | TASK-0d 가 기대 객체와 허용 표를 갱신한다. 이 PR 은 인수 시험을 CI 필수에서 뺀 V1 로 통과한다 |

## 1. 가정·전제

- A1. 탐색은 Glob·Read·Grep 으로 했다. qmd 는 이 worktree 에서 문서 0건, graphify MCP 는 연결 실패였다.
- A2. 스텁의 "타입 기본값"은 반환 타입의 가장 빈 값(`[]`·`''`·`null`·`false`·빈 표·실패 꼴)이다. 쓰지 않는 인자는 `void x;` 로 받는다(`parse-bank.ts` 의 `void kind;` 와 같은 꼴. `no-unused-vars` 회피).
- A3. 실패 꼴 기본값(`bank-input.ts`·`parseBankText`)의 `reason` 은 `'no_table'` 이다. TASK-1 이 몸을 채운다.
- A4. `gtagArgs` 는 이벤트 이름이 표에 없거나 매개변수 이름이 표에 없거나 값이 허용 밖이면 `null` 이다(기본 거부. 지금은 표에 없는 이름도 빈 허용 값으로 보고 매개변수가 비면 통과시킨다).
- A5. `prefetchSheetModules` 는 task 대로 빈 스텁이다. 그러면 `ledger-tool.tsx` 의 엑셀 읽기 청크 미리 받기(2차 동작)가 사라지므로, 옛 `prefetchWorkbookReader` 를 `load-sheet-modules.ts` 로 같이 옮겨 `ledger-tool.tsx` 가 계속 부른다. TASK-2 가 `prefetchSheetModules` 를 채우며 지운다.
- A6. 새 `LedgerState` 칸 넷은 `INITIAL_LEDGER_STATE` 에만 기본값을 둔다. `NO_RECONCILE`(「파일 다시 넣기」 때 지움)에 넣을지는 쓰는 task(TASK-1·2)가 정한다.
- A7. `orderSheetCsv` 는 바꾸지 않는다. ADR 은 `orderSheetTables` 직렬화로 바꾸라 하나 그 함수가 빈 표 스텁이라 연결하면 1차 CSV 바이트가 깨진다. 연결은 TASK-2 몫이다.
- A8. `read-workbook.ts` 의 `findHeaderRow` 몸과 `isEncrypted` 는 그대로 둔다(시그니처가 이미 ADR 과 같다). 몸 변경과 `isEncryptedContainer` 연결은 TASK-1 몫이다. `WorkbookFailReason` 에 `'no_table'` 만 더한다.
- A9. 신규 텍스트 표본은 끝에 LF 하나를 둔다. `bank-statement.pdf` 는 원문 그대로 `%PDF-1.4\n%fixture\n`.
- A10. `e2e/support.ts` 가 2차 Key 76개를 import 하므로 2차 Key 는 지우지 않는다.

## 2. 영향 파일

기존 경로는 모두 읽어 실재를 확인했다. 신규 경로는 부모 폴더가 실재한다(`lib/sheet/` 만 새 폴더). 출처가 모두 `read` 인 이유는 trace·seed·qmd 가 쓰이지 않아서다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/ledger/ledger-state.ts` | 삭제(이동) | `lib/session/` 으로 `git mv` | read |
| `apps/web/components/ledger/ledger-state.test.ts` | 삭제(이동) | `lib/session/` 으로 `git mv` | read |
| `apps/web/components/ledger/reminder-state.ts` | 삭제(이동) | `lib/session/` 으로 `git mv`(J1) | read |
| `apps/web/components/ledger/reminder-state.test.ts` | 삭제(이동) | `lib/session/` 으로 `git mv`, 내용 그대로 | read |
| `apps/web/lib/session/ledger-state.ts` | 신규(이동) | `WORKBOOK_ERROR` 한 줄, 이벤트 호출 2곳, 새 칸 넷, 상수 이름 | read |
| `apps/web/lib/session/ledger-state.test.ts` | 신규(이동) | 이벤트 기대값 5곳, 새 칸 기본값 시험, 상수 이름 | read |
| `apps/web/lib/session/reminder-state.ts` | 신규(이동) | 내용 그대로 | read |
| `apps/web/lib/session/reminder-state.test.ts` | 신규(이동) | 내용 그대로 | read |
| `apps/web/lib/session/ledger-store.ts` | 수정 | import 줄, 상수 이름 4곳 | read |
| `apps/web/components/ledger-tool.tsx` | 수정 | import 줄 둘 | read |
| `apps/web/components/ledger/bank-section.tsx` | 수정 | import 줄 둘 | read |
| `apps/web/components/ledger/intake-section.tsx` | 수정 | import 줄 | read |
| `apps/web/components/ledger/link-picker.tsx` | 수정 | import 줄 | read |
| `apps/web/components/ledger/reconcile-section.tsx` | 수정 | import 줄 | read |
| `apps/web/components/ledger/reminder-section.tsx` | 수정 | import 줄 둘 | read |
| `apps/web/components/ledger/summary-bar.tsx` | 수정 | import 줄 | read |
| `apps/web/eslint.config.mjs` | 수정 | `lib/**` 의 `no-restricted-imports`(CIC-0011) | read |
| `apps/web/lib/analytics/events.ts` | 수정 | 유니언·허용 값 표·`gtagArgs`·`pricingTrigger`·도우미 시그니처 | read |
| `apps/web/lib/analytics/events.test.ts` | 수정 | 새 계약 단언 | read |
| `apps/web/lib/bank/presets.ts` | 신규 | `BANK_PRESETS` 와 스텁 셋 | read |
| `apps/web/lib/bank/bank-format.ts` | 수정 | `BankFailReason`·`BANK_FAIL_MESSAGE`·`isEncryptedContainer` | read |
| `apps/web/lib/bank/bank-input.ts` | 신규 | `BankInput`·`BankInputResult` 와 스텁 셋 | read |
| `apps/web/lib/bank/read-workbook.ts` | 수정 | `WorkbookFailReason` 에 `no_table` | read |
| `apps/web/lib/bank/parse-bank.ts` | 수정 | `BankTextResult`·`parseBankText` 스텁 | read |
| `apps/web/lib/bank/load-workbook-reader.ts` | 삭제 | `load-sheet-modules.ts` 로 동작 이동 | read |
| `apps/web/lib/sheet/load-sheet-modules.ts` | 신규 | 로더 둘, 스텁, 상수, `prefetchWorkbookReader`(A5) | read |
| `apps/web/lib/export/order-tables.ts` | 신규 | 표 타입·시트 이름·빈 표 스텁 | read |
| `apps/web/lib/export/order-xlsx.ts` | 신규 | `buildOrderWorkbook` 스텁(`xlsx` 를 아직 import 하지 않는다) | read |
| `apps/web/lib/export/order-csv.ts` | 수정 | 새 심볼 셋 추가. 기존 함수는 그대로 | read |
| `apps/web/lib/limits.ts` | 수정 | `SHEET_UPSELL_PRICING_HREF` | read |
| `apps/web/lib/orders/build-order-sheet.ts` | 수정 | `optionUnitTokens` 스텁 | read |
| `apps/web/lib/form/parse-form.ts` | 수정 | `repickOrderColumns` 스텁 | read |
| `apps/web/lib/ux-keys.ts` | 수정 | 3차 Key 54개 | read |
| `apps/web/lib/ux-keys.test.ts` | 수정 | 3차 54개·전체 130개 단언 | read |
| `apps/web/scripts/make-fixtures.mjs` | 수정 | `i3/` 엑셀 일곱과 자가 확인. `i2/` 부분은 그대로 | read |
| `apps/web/test/fixtures/i3/` 아래 15개 | 신규 | 글 8개(`bank-kakaobank.csv`·`bank-tossbank.csv`·`bank-unknown.csv`·`bank-ambiguous.csv`·`bank-statement.pdf`·`products-005.txt`·`chat-005.txt`·`products-citrus.txt`)와 엑셀 7개(`bank-kb.xlsx`·`bank-shinhan.xlsx`·`bank-woori.xlsx`·`bank-hana.xlsx`·`bank-nh.xlsx`·`bank-encrypted.xlsx`·`bank-broken.xlsx`) | read |

코드를 읽어 확정한 사실:

- `ledger-state.ts` import 파일(시험 제외 8개): `lib/session/ledger-store.ts`, `components/ledger-tool.tsx`, `components/ledger/{bank-section,intake-section,link-picker,reconcile-section,reminder-section,summary-bar}.tsx`. 시험은 `ledger-state.test.ts`. `reminder-state.ts` import 는 `reminder-section.tsx`·`ledger-state.ts`·두 시험뿐이다. `lib/` 안에서 `components` 를 import 하는 곳은 지금 `ledger-store.ts` 한 줄뿐이다.
- `load-workbook-reader.ts` import 파일: `ledger-tool.tsx`(`prefetchWorkbookReader`), `bank-section.tsx`(`loadWorkbookReader`) 둘.
- 시험의 표본 경로 `../../test/fixtures/` 는 `components/ledger/` 와 `lib/session/` 이 같은 깊이라 이동 뒤에도 맞는다.
- 현재 `events.ts`: `ALLOWED_PARAM_VALUES` 는 「이벤트 이름 → 평평한 허용 값 배열」 17개(2차 이벤트 전부). `gtagArgs` 는 동의가 `accept` 가 아니거나 측정 ID 가 비면 `null`, 모든 매개변수 값이 그 배열에 있으면 통과한다(매개변수 이름은 보지 않아 `format: '1-10'` 도 통과한다). `pricingTrigger` 는 `from=limit_30` 만 `limit_30`, 나머지 `nav`.
- `track` 호출 자리: `reconcile_complete`·`bank_parse_failed` 는 도우미 `reconcileCompleteEvent(bankFormat, unmatched, unpaid)`·`bankParseFailedEvent(bankFormat)` 가 만든다. 부르는 곳은 `ledger-state.ts` 의 `runReconcile`(넘길 값: `read.format`, `result.unmatched.length`, `targets`)과 `failBank`(넘길 값: `format`, 그리고 `kind`)뿐이다. `track` 에 넘기는 `bank-section.tsx`·`reconcile-section.tsx` 는 이벤트 모양을 모르니 고치지 않는다.
- `make-fixtures.mjs` 현재: `i2/` 에 `bank-header.xlsx`·`bank-header.xls`·`bank-noheader.xlsx`·`chat-31.txt`·`chat-30.txt`·`chat-pc-ko.csv` 여섯을 쓰고 `bankWorkbook(rows, moneyColumns, firstMoneyRow)` 가 금액 칸을 숫자 칸 `#,##0` 으로 만든다. `package.json` 에 `"fixtures": "node scripts/make-fixtures.mjs"` 가 이미 있어 스크립트 항목은 더하지 않는다.
- 바이트 재현성(V4): SheetJS 0.20.3 소스(`node_modules/xlsx/xlsx.mjs`)에서 `compression` 기본값이 `false`(zip 저장 방식), `zip_add_file` 이 수정 시각을 넘기지 않아 시각 0, CFB 쓰기는 시각을 쓰지 않는다. 같은 입력이면 같은 바이트다(실행 확인은 batch 9).
- `ux-keys.ts` 속성 이름: Key 에서 `ux.` 를 떼고 `.`·`_` 뒤 글자를 대문자로 이은 낙타 표기(`...i3.01.bank_preset` → `groupBuyOrderReconcilerI301BankPreset`). 시험의 `expectedPropertyName`(`/[._]([a-z0-9])/g`)이 같은 규칙이고 2차 76개를 brief 목록과 비교한다.

**손대지 말 것**:

- 화면 파일의 `data-ux-key` 값·마크업(TASK-1), `e2e/**`·`test/acceptance/**`·`playwright.config.ts`(TASK-0d), CI workflow(TASK-0c), `ultra.config.json`.
- `orderSheetCsv`·`orderSheetFileName`·`downloadText` 의 몸(1차 CSV 바이트), `parseBankTable`·`guessColumns`, `read-workbook.ts` 의 `findHeaderRow`·`readBankWorkbook`·`isEncrypted` 몸.
- `test/fixtures/i2/`·`fixtures/{bank.csv,products.txt,chat-android.txt,chat-ios.txt}`(1·2차 표본), `firestore.rules`, `app/globals.css`, 네트워크 경계 lint, `lib/seo/faq.ts`(TASK-2).

## 3. Commit 로드맵

순서: 1 → 2 → 3 은 차례로(앞 batch 의 타입을 뒤 batch 가 쓴다). 5 는 1 뒤. 4·6·7·8·9 는 서로 독립이다. 게이트 명령: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/group-buy-order-reconciler-i3`(batch 시험만은 `--only <시험 파일>`).

결함 종류 다섯 중 새로 쓰는 판정은 batch 3(`gtagArgs` 매개변수별 거름·`pricingTrigger` 셋째 값·새 칸 기본값)과 batch 7(`UX_KEYS` 단언)이다. 두 batch 포함 파일에 시험 파일을 넣었다. 나머지 스텁은 판정이 없는 빈 몸이라 시험 없이 컴파일과 기존 시험 green 으로 받는다(몸과 시험은 TASK-1·2).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 상태 자리 옮기기와 lib→components 금지 규칙 | `git mv` 4쌍(`ledger-state.ts`·`ledger-state.test.ts`·`reminder-state.ts`·`reminder-state.test.ts`, `components/ledger/` → `lib/session/`), `lib/session/ledger-store.ts`, `components/ledger-tool.tsx`, `components/ledger/{bank-section,intake-section,link-picker,reconcile-section,reminder-section,summary-bar}.tsx`, `eslint.config.mjs` | `--only lib/session/ledger-state.test.ts`, `--only lib/session/reminder-state.test.ts`, `typecheck`, `lint`, V5 grep 과 `ls` |
| 2 | 은행 새 타입과 스텁 | `lib/bank/presets.ts`, `lib/bank/bank-format.ts`, `lib/bank/bank-input.ts`, `lib/bank/read-workbook.ts`, `lib/session/ledger-state.ts` | `typecheck`, `lint`, 기존 `read-workbook.test.ts`·`bank-format.test.ts` green |
| 3 | 이벤트 계약·호출 자리·상태 새 칸 | `lib/analytics/events.ts`, `lib/analytics/events.test.ts`, `lib/session/ledger-state.ts`, `lib/session/ledger-state.test.ts`, `lib/session/ledger-store.ts` | `--only lib/analytics/events.test.ts`, `--only lib/session/ledger-state.test.ts`, `typecheck` |
| 4 | 내보내기 새 심볼 스텁 | `lib/export/order-tables.ts`, `lib/export/order-xlsx.ts`, `lib/export/order-csv.ts`, `lib/limits.ts` | `typecheck`, `lint`, 기존 `order-csv.test.ts`·`limits.test.ts` green |
| 5 | 시트 모듈 로더로 옮기기 | `lib/sheet/load-sheet-modules.ts`, `lib/bank/load-workbook-reader.ts`(삭제), `components/ledger-tool.tsx`, `components/ledger/bank-section.tsx` | `typecheck`, `lint`, `build`, V5 `ls` |
| 6 | 읽기 쪽 순수 스텁 | `lib/bank/parse-bank.ts`, `lib/orders/build-order-sheet.ts`, `lib/form/parse-form.ts` | `typecheck`, `lint`, 기존 `parse-bank`·`build-order-sheet`·`parse-form` 시험 green |
| 7 | UX Key 54개와 시험 | `lib/ux-keys.ts`, `lib/ux-keys.test.ts` | `--only lib/ux-keys.test.ts`, `build` 와 `out/index.html` grep |
| 8 | 글 표본 8개 | `test/fixtures/i3/` 의 `bank-kakaobank.csv`·`bank-tossbank.csv`·`bank-unknown.csv`·`bank-ambiguous.csv`·`bank-statement.pdf`·`products-005.txt`·`chat-005.txt`·`products-citrus.txt` | 파일 8개 존재, BOM·CR 없음 |
| 9 | 엑셀 표본과 `make-fixtures.mjs` | `scripts/make-fixtures.mjs`, `test/fixtures/i3/` 의 `bank-kb.xlsx`·`bank-shinhan.xlsx`·`bank-woori.xlsx`·`bank-hana.xlsx`·`bank-nh.xlsx`·`bank-encrypted.xlsx`·`bank-broken.xlsx` | `npm --prefix apps/web run fixtures` 두 번, V4 명령 전부, 마지막으로 V1 전체 |

batch 1·8·9 가 5개를 넘는 사유: batch 1 은 `git mv` 와 import 한 줄씩이고 변경이 40줄 안쪽이다. 쪼개면 중간 커밋이 컴파일되지 않는다. batch 8 은 원문 그대로 두는 자료 파일, batch 9 는 스크립트 하나(약 110줄)와 그 출력 바이너리 일곱이다.

### batch 1

- `git mv` 4쌍. 옮긴 `ledger-state.ts`·시험의 `./reminder-state`·`./ledger-state` 는 같은 폴더라 그대로 맞다.
- import 줄: `components/ledger/*.tsx` 의 `'./ledger-state'` → `'@/lib/session/ledger-state'`, `reminder-section.tsx` 의 `'./reminder-state'` → `'@/lib/session/reminder-state'`, `ledger-tool.tsx` 의 `'@/components/ledger/ledger-state'` → `'@/lib/session/ledger-state'`, `ledger-store.ts` 의 `'@/components/ledger/ledger-state'` → `'./ledger-state'`. 상수 이름은 batch 3 에서 바꾼다.
- `eslint.config.mjs` 에 `files: ['lib/**']` 블록: `'no-restricted-imports': ['error', { patterns: [{ group: ['@/components', '@/components/**', '**/components', '**/components/**'], message: 'lib 은 components 를 import 하지 않는다(CIC-0011).' }] }]`. 네트워크 경계 블록과 다른 규칙이라 서로 덮지 않는다.

### batch 2

- `presets.ts`: ADR 6절 시그니처대로 `BankPresetId`·`BankPresetParam`·`BankPreset`·`BankPresetMatch`. `BANK_PRESETS` 는 이 순서와 값이다(`context/TASK-0a.md` 3절):

  | id | label | nameHeaders | amountHeaders |
  |---|---|---|---|
  | kakaobank | 카카오뱅크 | 내용 | 거래금액 |
  | tossbank | 토스뱅크 | 적요 | 거래금액 |
  | kb | 국민은행 | 보낸분/받는분, 보낸분 | 맡기신금액, 입금액 |
  | shinhan | 신한은행 | 내용 | 입금(원), 입금액 |
  | woori | 우리은행 | 기재내용 | 맡기신금액 |
  | hana | 하나은행 | 의뢰인/수취인 | 입금 |
  | nh | 농협은행 | 거래기록사항 | 입금금액 |

  스텁: `normalizeHeader` 는 입력 그대로, `matchBankPreset` 은 `null`, `bankPresetParam` 은 `'none'`.
- `bank-format.ts`: `BankFailReason`(다섯 값), `BANK_FAIL_MESSAGE`(`Readonly<Record<BankFailReason, string>>`, 문구 다섯은 `context/TASK-0a.md` 8절을 한 글자도 바꾸지 않고 옮긴다), `isEncryptedContainer(bytes)` 는 `false`. 기존 심볼은 그대로.
- `bank-input.ts`: ADR 6절 타입. `WorkbookResult` 는 `import type` 으로만 가져와 엑셀 모듈이 정적으로 묶이지 않게 한다. `bankInputFromText`·`bankInputFromWorkbook` 은 `{ ok: false, format, reason: 'no_table' }`, `initialColumns` 는 `{ name: null, amount: null }`.
- `read-workbook.ts`: `WorkbookFailReason = 'encrypted' | 'no_header' | 'no_table' | 'unreadable'`. 다른 줄은 그대로.
- `lib/session/ledger-state.ts`: `WORKBOOK_ERROR` 에 `no_table: 'no_table'` 한 줄(없으면 `Record<WorkbookFailReason, ...>` 이 컴파일되지 않는다).

### batch 3

- `events.ts`: `PricingTrigger = 'nav' | 'limit_30' | 'sheet_upsell'`. `AnalyticsEvent` 는 `context/TASK-0a.md` 5절 유니언 그대로(`upgrade_click` 두 꼴 포함). `BankFailReason`·`BankFormat`·`BankPresetParam`·`BankPresetId` 는 type import. `ALLOWED_PARAM_VALUES` 는 `Readonly<Record<AnalyticsEvent['name'], Readonly<Record<string, readonly string[]>>>>` 라 이벤트를 빠뜨리면 컴파일 오류다. 25개 이벤트:

  | 이벤트 | 매개변수 이름 → 허용 값 |
  |---|---|
  | order_sheet_download | format: csv, xlsx / people_bucket: 1-10, 11-30, 31+ |
  | chat_parsed | format: mobile_txt, pc_txt, pc_csv, en_txt, unknown / orders_bucket, needs_check_ratio_bucket: 0, 1-10, 11-30, 31+ |
  | form_parsed | format: form_csv, unknown / orders_bucket: 0, 1-10, 11-30, 31+ |
  | input_processed, input_unreadable | source: chat, form |
  | bank_parsed | bank_format: csv, xls, xlsx, paste / bank_preset: 여덟 값(kakaobank, tossbank, kb, shinhan, woori, hana, nh, none) |
  | bank_columns_edit | bank_preset: 일곱 값(none 없음) |
  | bank_parse_failed | bank_format: csv, xls, xlsx, paste, unknown / reason: encrypted, no_header, no_table, extension, unreadable |
  | reconcile_complete | bank_format: csv, xls, xlsx, paste / bank_preset: 여덟 값 / unmatched_bucket, unpaid_bucket: 0, 1-3, 4-10, 11+ |
  | name_suggest_shown | suggest_bucket: 1-3, 4-10, 11+ |
  | reminder_shown | unpaid_bucket: 1-3, 4-10, 11+ |
  | reminder_copy | footer: on, off / unpaid_bucket: 1-3, 4-10, 11+ |
  | pricing_view | trigger: nav, limit_30, sheet_upsell |
  | upgrade_click | trigger: sheet_upsell(30명 안내는 매개변수 없이 보내 빈 매개변수는 통과한다) |
  | 매개변수 없음(빈 객체) | order_sheet_xlsx_download, bank_preset_recognized, bank_input_attempt, bank_encrypted_fail, name_suggest_accept, footer_first_visit, limit_pricing_view, preregister_submit, limit_preregister_submit, upsell_pricing_view, upsell_preregister_submit |

  `gtagArgs`: 동의·측정 ID 검사는 그대로. `Object.entries(event.params)` 의 `[이름, 값]` 마다 `ALLOWED_PARAM_VALUES[event.name][이름]` 에 값이 있어야 하고 하나라도 어긋나면 `null`(A4). `pricingTrigger`: `from` 이 `sheet_upsell`·`limit_30` 이면 그 값, 그 밖은 `nav`. 도우미: `reconcileCompleteEvent(bankFormat, bankPreset, unmatchedCount, unpaidCount)`, `bankParseFailedEvent(bankFormat, reason)`. `orderSheetDownloadEvent` 는 `format: 'csv'` 그대로.
- 호출 자리(`lib/session/ledger-state.ts`): `failBank` 는 `bankParseFailedEvent(format, kind)` 로 `BankError['kind']`(2차 오류 종류)가 곧 `reason` 이다. 깨진 엑셀은 2차가 `no_table` 오류로 보이므로 `reason` 도 `no_table`. `runReconcile` 은 `reconcileCompleteEvent(read.format, 'none', result.unmatched.length, targets)`.
- 새 칸: `LedgerState` 에 `bankInput: BankInput | null`(`@/lib/bank/bank-input` type import)·`bankColumnsEdited`·`formOrderColumnsTouched`·`xlsxDownloadedThisRound`(boolean). `initialLedgerState` → `INITIAL_LEDGER_STATE`, 새 칸 기본값(`null`·`false` 셋). `pressWordmark` 안 참조, `ledger-store.ts` 4곳, 옮긴 시험 24곳도 같은 이름으로 바꾼다(찾아 바꾸기가 아니라 파일마다 `Edit`).
- `events.test.ts`: `pricingTrigger` 는 `?from=sheet_upsell`→`sheet_upsell`, `?from=limit_30`→`limit_30`, `''`→`nav`(기존 `?from=x` 등 유지). `ALLOWED_PARAM_VALUES` 는 위 표 전체 `toEqual`(이벤트 25개)과 `reconcile_complete.bank_preset` 여덟 값·`bank_parse_failed.reason` 다섯 값 단언. `gtagArgs` 는 허용 밖 `bank_preset`·`reason` → `null`, 다른 매개변수의 값을 끼운 `format: '1-10'` → `null`(평평한 표는 통과시키던 경우), 표에 없는 매개변수 이름 → `null`, `format: 'xlsx'` 통과, `upgrade_click` 의 `{}` 와 `{ trigger: 'sheet_upsell' }` 통과, 기존 네 경우 유지.
- `ledger-state.test.ts`: 이벤트 기대값 5곳(옮기기 전 줄 314·334·366·381·477)을 고친다. `bank_parse_failed` 는 붙여 넣기 `reason: 'no_table'`, 엑셀 `it.each` 의 `reason: kind`, 확장자 `reason: 'extension'`. `reconcile_complete` 둘은 `bank_preset: 'none'` 추가. 새 `it`: `INITIAL_LEDGER_STATE` 의 `bankInput` 은 `null`, 나머지 셋은 `false`.

### batch 4

- `order-tables.ts`: `SheetCell`·`SheetTable`·`OrderSheetTables`, `PEOPLE_SHEET_NAME = '사람별 주문표'`, `TOTALS_SHEET_NAME = '상품별 합계'`, `orderSheetTables` 는 빈 표 둘(`header: []`, `rows: []`).
- `order-xlsx.ts`: `buildOrderWorkbook(tables)` 는 `new Uint8Array()`. `import type` 만 쓴다.
- `order-csv.ts`: `orderSheetXlsxFileName` 은 `''`, `downloadBytes` 는 빈 몸, `XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'`. 기존 함수는 한 글자도 바꾸지 않는다(A7). `limits.ts`: `SHEET_UPSELL_PRICING_HREF = '/pricing/?from=sheet_upsell'`.
- `test/boundary/source-scan.test.ts` 가 `lib/export`·`lib/bank` 소스에서 네트워크 낱말(`fetch` 등)과 저장소 낱말을 센다. 주석에도 쓰지 않는다.

### batch 5

- `load-sheet-modules.ts`: `loadWorkbookReader` 는 옛 파일의 캐시와 거절 시 캐시 비우기를 그대로 옮기고 경로만 `import('../bank/read-workbook')`. `loadWorkbookWriter()` 는 `import('../export/order-xlsx')`. `prefetchSheetModules()` 는 빈 몸, `XLSX_BUSY_DELAY_MS = 300`, `prefetchWorkbookReader()` 는 옛 구현(`requestIdleCallback`, 없으면 `setTimeout 1000`) 이동(A5).
- `ledger-tool.tsx`·`bank-section.tsx` 의 import 경로를 `@/lib/sheet/load-sheet-modules` 로. 옛 파일은 `git rm`.

### batch 6

- `parse-bank.ts`: `BankTextResult` 타입, `parseBankText(text)` 는 `{ ok: false, reason: 'no_table' }`. `readBank` 의 `parseBankTable` 호출은 그대로.
- `build-order-sheet.ts`: `optionUnitTokens(fragment, productName)` 은 `[]`. `parse-form.ts`: `repickOrderColumns(columns, products, nameColumn, current)` 는 `[...current.orderColumns]`.

### batch 7

- `ux-keys.ts` 에 `// UX-i3-01 정리 도구`(46개)와 `// UX-i3-02 가격 안내`(8개)를 2차 뒤에 더한다. 정본은 brief 4.1 표 46줄·4.2 표 8줄이고 `uxkey:` 를 뗀 값을 글자 그대로 옮긴다. 속성 이름은 값에서 만든 낙타 표기(01 은 `I301...`, 02 는 `I302...`). 머리 주석의 "76개" 설명은 "2차 76개 + 3차 54개"로 고친다. 2차 줄은 지우지 않는다(A10).
- `ux-keys.test.ts`: `I3_PREFIX` 와 brief 에서 옮긴 `I3_KEYS_FROM_BRIEF`(54개) 목록을 더한다. 단언: 3차 값 54개(01 이 46, 02 가 8)가 목록과 정렬 후 같음, 2차 76개 그대로, 전체 `130`(기존 `76` 을 바꾼다), 값 중복 없음, 속성 이름 규칙(기존 단언이 3차도 덮는다).
- 새 Key 는 어느 컴포넌트도 import 하지 않아 `out/index.html` 에 3차 속성이 0개다(V3).

### batch 8

- `context/TASK-0a.md` 2절 코드 블록 그대로 `Write` 로 만든다: `bank-kakaobank.csv`(안내 줄 둘 포함)·`bank-tossbank.csv`·`bank-unknown.csv`·`bank-ambiguous.csv`·`bank-statement.pdf`·`products-005.txt`·`chat-005.txt`·`products-citrus.txt`(`감귤 3kg, 15000` 한 줄). UTF-8·BOM 없음·LF(A9). `이 하늘` 의 공백은 보통 공백이다.

### batch 9

- `make-fixtures.mjs`: 머리 주석에 3차 표본 설명과 `import process from 'node:process'` 를 더한다. `i2/` 를 쓰는 기존 코드는 바꾸지 않고 그 뒤에 `i3/` 구역을 더한다.
- 은행 꼴 다섯: 거래 일곱 행은 `i2` 의 `headerRows.slice(5)`(거래일시·이름·입금·출금·잔액, 1차 `bank.csv` 와 같은 거래)에서 뽑고, 앞 네 줄(`거래내역 조회`/`계좌번호`/`조회기간`/빈 줄)은 공통이다. 열은 역할(`time`·`date`·`clock`·`memo`·`name`·`deposit`·`withdraw`·`balance`) 목록으로 적고, `memo` 칸은 `타행이체`, 금액 역할 열 번호를 기존 `bankWorkbook(rows, moneyColumns, 5)` 에 넘겨 숫자 칸 `#,##0` 으로 만든다. 쿠팡 행은 입금 0·출금 50000·잔액 1261000. 열 제목 줄은 5행(인덱스 4), 거래는 6~12행, 시트 이름 `Sheet1`.

  | 파일 | 열 제목과 역할(왼쪽부터) |
  |---|---|
  | `bank-kb.xlsx` | 거래일시 time, 적요 memo, 보낸분/받는분 name, 찾으신금액 withdraw, 맡기신금액 deposit, 잔액 balance |
  | `bank-shinhan.xlsx` | 거래일자 date, 거래시간 clock, 적요 memo, 출금(원) withdraw, 입금(원) deposit, 내용 name, 잔액(원) balance |
  | `bank-woori.xlsx` | 거래일시 time, 적요 memo, 기재내용 name, 찾으신금액 withdraw, 맡기신금액 deposit, 거래후잔액 balance |
  | `bank-hana.xlsx` | 거래일시 time, 적요 memo, 의뢰인/수취인 name, 입금 deposit, 출금 withdraw, 거래후잔액 balance |
  | `bank-nh.xlsx` | 거래일시 time, 출금금액 withdraw, 입금금액 deposit, 거래후잔액 balance, 거래내용 memo, 거래기록사항 name |

  신한은 거래일시를 `date` 칸 `2026-11-14` 와 `clock` 칸 `21:40` 으로 나눈다.
- `bank-encrypted.xlsx`: `XLSX.CFB.utils.cfb_new()` 에 `cfb_add(cfb, 'EncryptionInfo', info)`·`cfb_add(cfb, 'EncryptedPackage', pkg)` 한 뒤 `XLSX.CFB.write(cfb, { type: 'buffer' })`. `info` 는 `04 00 04 00`(판 4.4) + `40 00 00 00`(플래그 0x40) + 짧은 XML 글(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><encryption xmlns="http://schemas.microsoft.com/office/2006/encryption"/>`), `pkg` 는 `Buffer.alloc(64, 0x5a)`(난수를 쓰면 다시 쓸 때 바이트가 달라진다). `bank-broken.xlsx` 는 `bank-kb.xlsx` 바이트의 `slice(0, 100)` 이다.
- 자가 확인(쓴 직후, 실패하면 `console.error` 뒤 `process.exit(1)`): ① `bank-encrypted.xlsx` 첫 8바이트가 `D0 CF 11 E0 A1 B1 1A E1`. ② `XLSX.read(bank-broken.xlsx 바이트, { type: 'buffer' })` 가 던진다. 던지지 않으면 자르는 길이 상수를 바꾸고 그 길이를 PR 본문에 적는다(task 2절).
- 두 번 돌려도 바이트가 같은지 실행으로 본다. `i2/`·1차 표본에 변경이 생기면 덮어쓰지 말고 멈춰서 보고한다(`i2/` 쓰기를 "없을 때만" 으로 바꾸는 것은 승인자 결정).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 9 | static | `npm --prefix apps/web run lint`·`npm --prefix apps/web run typecheck` 종료 코드 0. 모든 batch 끝에 `gate_verify.sh` 로도 돈다 | `npm --prefix apps/web run lint`, `npm --prefix apps/web run typecheck`, `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 가 모두 종료 코드 0 이고 마지막 명령의 리포트에 `TC-` 로 시작하는 시험이 없다(인수 시험을 CI 필수 체크에서 빼는 제외. vitest 는 태그가 없어 `test` 스크립트의 `--exclude "test/acceptance/**" --exclude "e2e/**"` 가 `--exclude-tags acceptance` 와 같은 제외다). |
| V1 | 9 | unit | 위 `test` 명령 종료 코드 0, `test-report.json` 의 시험 이름에 `TC-` 시작이 0건 | `npm --prefix apps/web run lint`, `npm --prefix apps/web run typecheck`, `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 가 모두 종료 코드 0 이고 마지막 명령의 리포트에 `TC-` 로 시작하는 시험이 없다(인수 시험을 CI 필수 체크에서 빼는 제외. vitest 는 태그가 없어 `test` 스크립트의 `--exclude "test/acceptance/**" --exclude "e2e/**"` 가 `--exclude-tags acceptance` 와 같은 제외다). |
| V2 | 3 | unit | `events.test.ts`: 허용 값 표 전체 `toEqual`, `bank_preset` 여덟 값, `reason` 다섯 값, `pricingTrigger` 셋, `gtagArgs` 의 허용 밖 값·바뀐 자리 값에 `null`. `ledger-state.test.ts`: 새 칸 기본값과 바뀐 이벤트 기대값 | `npm --prefix apps/web test -- lib/ux-keys.test.ts lib/analytics/events.test.ts lib/session/ledger-state.test.ts` 가 통과한다. 단언: 이 에픽 Key 54개가 brief 표와 같고 전체 130개, `ALLOWED_PARAM_VALUES.reconcile_complete.bank_preset` 이 여덟 값(`kakaobank`·`tossbank`·`kb`·`shinhan`·`woori`·`hana`·`nh`·`none`), `ALLOWED_PARAM_VALUES.bank_parse_failed.reason` 이 다섯 값, `pricingTrigger('?from=sheet_upsell')='sheet_upsell'`·`pricingTrigger('?from=limit_30')='limit_30'`·`pricingTrigger('')='nav'`, `gtagArgs` 가 허용 값 밖 매개변수 값을 가진 이벤트에 `null`. |
| V2 | 7 | unit | `ux-keys.test.ts`: 3차 54개(01 이 46, 02 가 8)가 brief 목록과 같음, 2차 76개 그대로, 전체 130개, 값 중복 없음, 속성 이름 규칙 | `npm --prefix apps/web test -- lib/ux-keys.test.ts lib/analytics/events.test.ts lib/session/ledger-state.test.ts` 가 통과한다. 단언: 이 에픽 Key 54개가 brief 표와 같고 전체 130개, `ALLOWED_PARAM_VALUES.reconcile_complete.bank_preset` 이 여덟 값(`kakaobank`·`tossbank`·`kb`·`shinhan`·`woori`·`hana`·`nh`·`none`), `ALLOWED_PARAM_VALUES.bank_parse_failed.reason` 이 다섯 값, `pricingTrigger('?from=sheet_upsell')='sheet_upsell'`·`pricingTrigger('?from=limit_30')='limit_30'`·`pricingTrigger('')='nav'`, `gtagArgs` 가 허용 값 밖 매개변수 값을 가진 이벤트에 `null`. |
| V3 | 7 | static | `npm --prefix apps/web run build` 종료 코드 0(batch 5 뒤에도 한 번 돌려 `import()` 경로 이동을 본다)과 `grep -c "data-ux-key=\"ux.group_buy_order_reconciler_i3" apps/web/out/index.html` 출력 0 | `npm --prefix apps/web run build` 가 종료 코드 0 이다. `grep -c "data-ux-key=\"ux.group_buy_order_reconciler_i3" apps/web/out/index.html` 가 0 이다(Key 바꿔 달기는 TASK-1 몫). |
| V4 | 9 | integration | `npm --prefix apps/web run fixtures` 두 번 종료 코드 0(실제 파일 쓰기, 스크립트 자가 확인 둘 포함), `ls apps/web/test/fixtures/i3` 가 15개 이름, `git diff --stat epic/group-buy-order-reconciler-i3 -- apps/web/test/fixtures/i2 apps/web/test/fixtures/bank.csv apps/web/test/fixtures/products.txt` 빈 출력. batch 8 끝에는 글 표본 8개의 BOM·CR 없음을 먼저 본다 | `npm --prefix apps/web run fixtures` 가 종료 코드 0 이고 `ls apps/web/test/fixtures/i3` 가 2절의 15개 파일 이름을 모두 내며, 그 뒤 `git diff --stat epic/group-buy-order-reconciler-i3 -- apps/web/test/fixtures/i2 apps/web/test/fixtures/bank.csv apps/web/test/fixtures/products.txt` 가 빈 출력이다(1·2차 표본 바이트가 그대로다). |
| V5 | 1 | static | `grep -rnE "from ['\"](@/components\|(\.\./)+components)/" apps/web/lib` 0줄, `ls apps/web/components/ledger/ledger-state.ts` 없음, `lint` 통과, 임시 위반 파일로 규칙이 실제로 오류를 내는지 확인. `lib/bank/load-workbook-reader.ts` 가 없다는 `ls` 는 batch 5 끝에 확인 | `grep -rnE "from ['\"](@/components\|(\.\./)+components)/" apps/web/lib` 가 0줄이고(`lib` 가 `components` 를 import 하지 않는다), `ls apps/web/components/ledger/ledger-state.ts apps/web/lib/bank/load-workbook-reader.ts` 가 두 파일 모두 없다고 낸다. |

## 5. 리스크·트레이드오프

- 리스크(공용 심볼 fan-in). graphify skip 사유: MCP 연결 실패(CONNECTION_CLOSED). 대신 Grep 으로 호출 파일을 센 결과이고, 대조군으로 호출한다고 아는 `reconcileCompleteEvent` 를 같은 Grep 으로 돌려 `ledger-state.ts` 에서 잡힘을 확인했다.
  - `ledger-state.ts` 이동: import 8개 파일 + 시험 1. caller 가 5를 넘어도 옛 경로 re-export 를 남기지 않는다(`lib`→`components` 금지와 부딪힘). 한 batch 에서 모두 바꾼다.
  - `events.ts`: `ALLOWED_PARAM_VALUES` 를 읽는 곳은 `gtagArgs` 와 시험뿐이다(`e2e/support.ts` 는 자기 사본). `PricingTrigger` 를 쓰는 `preregister-form.tsx`·`pricing-view-tracker.tsx` 는 값만 늘어 영향이 없다. 두 이벤트 도우미는 호출이 각 1곳이다. `pricingTrigger` 는 호출 2곳이고 `from=sheet_upsell` 을 `nav` 대신 `sheet_upsell` 로 읽게 되나 그 링크가 아직 어디에도 없다.
  - `WorkbookFailReason`: 사용처가 `ledger-state.ts`·`bank-section.tsx`·`read-workbook.ts`·시험이고 `WORKBOOK_ERROR` 한 곳만 맞추면 컴파일된다. `UX_KEYS` 는 더하기뿐이라 기존 사용처에 영향이 없다.
- 리스크: `no-restricted-imports` 의 `group` 패턴(gitignore 꼴)이 의도한 경로만 막는지 설정만 읽어서는 모른다. 대응: batch 1 에서 임시 위반 파일 세 꼴(`@/components/ui/button`, `../components/x`, `../../components/x`)이 오류를 내고 `./reminder-state` 같은 정상 import 는 통과함을 본 뒤 파일을 지운다(6절 `revert-to-red`). 과하게 막으면 패턴을 좁힌다.
- 리스크: 2차 인수 시험 일부가 이 PR 뒤 red 다(J4). 대응: V1 이 인수 시험을 CI 필수에서 뺀 제외 위에 서 있고 TASK-0d 가 갱신한다.
- 리스크: `bank-broken.xlsx` 가 `read` 를 던지는지는 실행해야 안다. 저장 방식 zip 이라 앞 100바이트에 중앙 디렉터리가 없어 던질 가능성이 높다고 본다(추정). 대응: 자가 확인이 0 이 아닌 코드로 끝나고 조정 절차는 task 2절을 따른다.
- 트레이드오프: `prefetchWorkbookReader` 를 임시로 남겨(A5) ADR 목록 밖 export 하나가 생기는 대신 엑셀 청크 미리 받기를 지킨다. 새 칸을 `INITIAL_LEDGER_STATE` 에만 두어(A6) 「파일 다시 넣기」 때 `xlsxDownloadedThisRound` 가 남을 수 있으나 쓰는 곳이 아직 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V5 충족 · static `grep -rnE "from ['\"](@/components\|(\.\./)+components)/" apps/web/lib` 0줄, `components/ledger/` 의 옛 상태 파일 4개 없음, `gate_verify.sh` 전체(lint·typecheck·test·build) green. 이동한 `ledger-state.test.ts`·`reminder-state.test.ts` 는 내용 그대로 green | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 대신 Grep 으로 `ledger-state`·`reminder-state` 참조 파일 11곳을 전수 확인해 import 줄 8곳(ledger-tool·ledger-store·bank-section·intake-section·link-picker·reconcile-section·reminder-section·summary-bar)을 모두 새 경로로 바꿨다. 옛 경로 re-export 없음 | `lib/session/` 에 임시 파일을 만들어 `@/components/ui/button`·`../components/x`·`../../components/x` 세 꼴이 모두 `no-restricted-imports` 오류(3건)임을 gate lint 로 확인했고 같은 파일의 `./reminder-state` 는 걸리지 않았다. 확인 뒤 `git rm -f` 로 지움 | 테스트: 미작성 — 파일 이동과 import 줄 변경뿐이고 판정을 새로 쓰거나 고치지 않는다(내용 그대로 옮긴 기존 시험이 같은 케이스로 green)<br>테스트 이름: 옮긴 시험 제목 그대로 두어 대조할 새 제목 없음<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건(eslint.config.mjs 의 새 주석 1줄 점검) |
| 2 | 이 batch 에 매핑된 V 항목 없음(4절 매핑 표에 batch 2 행이 없다). V1 의 static 게이트는 `gate_verify.sh` 전체(lint·typecheck·test·build)가 green 이라 충족. 기존 `read-workbook.test.ts`·`bank-format.test.ts` 도 green | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 대신 Grep 으로 `WorkbookFailReason`·`BankFailReason` 사용 파일 5곳(ledger-state·read-workbook·bank-input·bank-format·bank-section)을 확인했다. `WorkbookFailReason` 은 합집합에 `no_table` 하나만 더했고 `Record` 로 받는 곳은 `WORKBOOK_ERROR` 한 곳이라 그 한 줄만 맞췄다. 새 심볼(presets·bank-input·`BANK_FAIL_MESSAGE`·`isEncryptedContainer`)은 아직 호출하는 곳이 없다 | 안 돌림: 판정 몸이 없는 타입 기본값 스텁이라 되돌려 빨갛게 만들 새 시험이 없다 | 테스트: 미작성 — 이 batch 는 타입·상수·빈 몸 스텁이고 판정 몸은 TASK-1 이 채운다(`BANK_PRESETS` 값과 `BANK_FAIL_MESSAGE` 문구는 원문 사본에서 옮긴 자료다)<br>테스트 이름: 새 제목 없음<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건(presets·bank-format·bank-input 의 새 주석 점검) |
| 3 | V2(3 몫) 충족 · unit `lib/analytics/events.test.ts`(25개)·`lib/session/ledger-state.test.ts` — `ALLOWED_PARAM_VALUES` 25개 이벤트 전체 `toEqual`(`reconcile_complete.bank_preset` 여덟 값·`bank_parse_failed.reason` 다섯 값 포함), `pricingTrigger` 셋(`sheet_upsell`·`limit_30`·`nav`), `gtagArgs` 의 허용 밖 값·바뀐 자리 값·표에 없는 이름에 `null`, 새 칸 기본값, 바뀐 이벤트 기대값 5곳. `gate_verify.sh` 전체(lint·typecheck·test·build) green. V2 의 `ux-keys.test.ts`(54개·130개)는 batch 7 몫이라 이 batch 에서 대조하지 않는다 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 대신 Grep 으로 호출 파일을 센 결과다. `ALLOWED_PARAM_VALUES`·`gtagArgs` 는 `events.ts` 와 시험뿐(2곳, e2e 는 자기 사본), `pricingTrigger`·`PricingTrigger` 사용은 `pricing-view-tracker.tsx`·`preregister-form.tsx` 2곳(값만 늘어 영향 없음), `reconcileCompleteEvent`·`bankParseFailedEvent` 는 시그니처에 인자를 하나씩 더했고 호출은 `ledger-state.ts` 각 1곳이라 그 줄을 함께 고쳤다. `initialLedgerState` → `INITIAL_LEDGER_STATE` 는 `ledger-store.ts` 4곳과 시험뿐. caller 5 이하라 호환성 주석 없음 | (1) `gtagArgs` 를 옛 평평한 검사(모든 값이 허용 값 합집합에 있으면 통과)로 임시로 되돌려 `events.test.ts` 가 2건(바뀐 자리 값과 표에 없는 이름을 끼운 시험) 빨개짐을 확인했다. (2) `pricingTrigger` 를 `limit_30` 만 읽던 옛 몸으로 되돌려 `sheet_upsell` 시험이 빨개짐을 확인했다. 둘 다 Edit 로 새 몸을 되돌려 놓고 전체 게이트 green 을 다시 봤다 | 테스트: `lib/analytics/events.test.ts` ← V2 — 신규 케이스 6개 / 경계값 5(허용 값 경계)·판정 순서 1(`pricingTrigger` 분기)·단위 변환 0·null 빈값 0·화면 동작 0. 개정 1개(`ALLOWED_PARAM_VALUES` 전체 `toEqual` 를 17개에서 25개 매개변수별 표로)<br>테스트: `lib/session/ledger-state.test.ts` ← V2 — 신규 케이스 1개 / null 빈값 1(`INITIAL_LEDGER_STATE` 새 칸 기본값). 기존 5개 케이스의 이벤트 기대값만 `reason`·`bank_preset` 을 더해 고쳤다(J3)<br>테스트 이름: 제목 8개 대조(새 7개와 개정 `toEqual` 제목 1개), 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V2·결함 종류 대응. 계획이 적은 `bank_preset` 여덟 값·`reason` 다섯 값 단언은 전체 `toEqual` 이 이미 잡아(지워도 같은 변이를 문다) 별도 케이스로 쓰지 않고 합쳤다. 참고: 분석 이벤트를 보낼지 가르는 판정은 test-conventions 의 비대상이나 V2 가 `gtagArgs` 의 거름을 명시해 계획대로 쓴 것이다<br>주석 문체: 직역·의인화·자리 0건(events.ts·ledger-state.ts 의 새 주석과 시험 제목 점검) |
| 4 | 이 batch 에 매핑된 V 항목 없음(4절 매핑 표에 batch 4 행이 없다). V1 의 static 게이트는 `gate_verify.sh` 전체(lint·typecheck·test·build)가 green 이라 충족. 기존 `order-csv.test.ts`·`limits.test.ts` 도 green 이고 `source-scan.test.ts` 도 통과한다(새 주석에 네트워크·저장소 낱말 없음) | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 대신 변경이 모두 추가뿐이다. 새 export(`order-tables.ts`·`order-xlsx.ts` 전체, `order-csv.ts` 의 `orderSheetXlsxFileName`·`downloadBytes`·`XLSX_MIME`, `limits.ts` 의 `SHEET_UPSELL_PRICING_HREF`)는 호출하는 곳이 아직 없다. 기존 `orderSheetCsv`·`orderSheetFileName`·`downloadText` 는 한 글자도 바꾸지 않아 1차 CSV 바이트가 그대로다 | 안 돌림: 판정 몸이 없는 타입 기본값 스텁이라 되돌려 빨갛게 만들 새 시험이 없다 | 테스트: 미작성 — 이 batch 는 타입·상수·빈 몸 스텁이고 판정 몸은 TASK-2 가 채운다. 기존 `order-csv.test.ts` 가 1차 CSV 바이트를 그대로 지킨다<br>테스트 이름: 새 제목 없음<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건(order-tables·order-xlsx·order-csv 의 새 주석 4줄 점검) |
| 5 | V5(5 몫) 충족 · static `lib/bank/load-workbook-reader.ts` 를 `git rm` 해 없음. `gate_verify.sh` 전체(lint·typecheck·test·build) green 이라 `import()` 경로 이동 뒤에도 `build` 가 통과한다. V1 의 static 게이트도 같은 실행으로 충족 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 대신 Grep 으로 `load-workbook-reader`·`loadWorkbookReader`·`prefetchWorkbookReader` 참조를 전수 확인했다. 옛 파일 호출은 `ledger-tool.tsx`(`prefetchWorkbookReader`)와 `bank-section.tsx`(`loadWorkbookReader`) 둘뿐이라 import 줄을 모두 `@/lib/sheet/load-sheet-modules` 로 바꿨다(caller 2, 5 이하). 옛 경로 re-export 없음 | 안 돌림: 판정 몸이 없는 이동과 import 줄 변경뿐이라 되돌려 빨갛게 만들 새 시험이 없다. 캐시와 거절 시 비우기는 옛 몸을 그대로 옮겼다 | 테스트: 미작성 — 파일 이동과 import 줄 변경이고 `loadWorkbookWriter`·`prefetchSheetModules` 는 몸이 없는 스텁이다. 옮긴 캐시 판정은 옛 파일에도 시험이 없었고 새로 쓰거나 고친 판정이 아니다<br>테스트 이름: 새 제목 없음<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건(load-sheet-modules 의 새 주석 4줄 점검) |
| 6 | 이 batch 에 매핑된 V 항목 없음(4절 매핑 표에 batch 6 행이 없다). V1 의 static 게이트는 `gate_verify.sh` 전체(lint·typecheck·test·build)가 green 이라 충족. 기존 `parse-bank`·`build-order-sheet`·`parse-form` 시험도 green 이고 `source-scan.test.ts` 도 통과한다 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 대신 변경이 모두 추가뿐이다. 새 export(`BankTextResult`·`parseBankText`·`optionUnitTokens`·`repickOrderColumns`)는 호출하는 곳이 아직 없고 `readBank`·`parseBankTable`·`guessColumns`·`unitTokens`·`guessOrderColumns` 는 한 글자도 바꾸지 않았다 | 안 돌림: 판정 몸이 없는 타입 기본값 스텁이라 되돌려 빨갛게 만들 새 시험이 없다 | 테스트: 미작성 — 이 batch 는 타입과 빈 몸 스텁(`parseBankText` 는 실패 꼴, `optionUnitTokens` 는 `[]`, `repickOrderColumns` 는 지금 고른 열 복사)이고 판정 몸은 TASK-1 이 채운다<br>테스트 이름: 새 제목 없음<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건(parse-bank·build-order-sheet·parse-form 의 새 주석 3줄 점검) |
| 7 | V2(7 몫) 충족 · unit `lib/ux-keys.test.ts` — 3차 54개가 brief 표 목록과 정렬 뒤 같음(01 이 46, 02 가 8), 2차 76개 그대로, 전체 130개, 값 중복 없음, 속성 이름 규칙이 3차까지 덮음. V3 충족 · static `gate_verify.sh` 전체(lint·typecheck·test·build) green 이고 `data-ux-key="ux.group_buy_order_reconciler_i3` 가 `apps/web/out/index.html` 에 0개 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED)이고 CLI 도 `graphify-out/graph.json` 이 없어 실행되지 않는다. 대신 Grep 으로 `UX_KEYS` 참조 파일 16곳(시험·e2e/support.ts·화면 14곳 포함)을 확인했다. 변경은 상수 멤버 추가뿐이라 기존 76개 이름과 값은 한 글자도 바꾸지 않았다. caller 5 초과이나 호환성에 영향 없음(삭제·이름 변경 없음) | `lib/ux-keys.ts` 에서 3차 Key 한 줄(`paid_group`)을 임시로 지워 `--only apps/web/lib/ux-keys.test.ts` 를 돌렸다. 시험 2건(54개 비교, 전체 130개)이 빨개짐을 확인했고 Edit 로 그 줄을 되돌린 뒤 전체 게이트 green 을 다시 봤다 | 테스트: `apps/web/lib/ux-keys.test.ts` ← V2 — 신규 케이스 1개 / 경계값 1(54개 개수와 01·02 개수 경계, 목록 비교). 개정 1개(전체 개수 76 → 130, 제목도 130개로)<br>테스트 이름: 제목 5개 대조(새 1개와 개정 1개 포함), 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V2·결함 종류 대응. 개수와 목록 비교를 한 케이스에 둔 것은 결과가 "3차 Key 집합이 brief 표와 같다" 하나라서다<br>주석 문체: 직역·의인화·자리 0건(ux-keys.ts 머리 주석과 시험 주석 점검) |
| 8 | 이 batch 에 매핑된 V 항목 없음(4절 매핑 표에 batch 8 행이 없다. V4 의 글 표본 BOM·CR 없음 확인은 이 batch 끝에 먼저 본다는 3절 지시다). 글 표본 8개가 `i3/` 에 있고 Grep 으로 CR(`\r`)과 BOM(`U+FEFF`)이 0건임을 확인했다. 줄 수가 원문과 같다(카카오뱅크 9·토스뱅크 7·알 수 없는 꼴 8·모호한 꼴 2·pdf 2·products-005 2·chat-005 4(빈 줄 제외)·citrus 1). 기존 1·2차 표본 네 개(`bank.csv`·`i2/bank-007.csv`·`i2/chat-007.txt`·`products.txt`)가 모두 끝에 LF 하나를 두는 것을 `tail -c 1` 로 확인해 같은 관례를 따랐다. V1 의 static 게이트는 `gate_verify.sh` 전체(lint·typecheck·test·build)가 green 이라 충족 | skip: 표본 파일만 더해 export 심볼 변경이 없다 | 안 돌림: 판정 몸 없이 원문을 옮긴 자료 파일이라 되돌려 빨갛게 만들 시험이 없다 | 테스트: 미작성 — 이 batch 는 `context/TASK-0a.md` 2절 원문을 그대로 옮긴 자료 파일이고 판정을 새로 쓰거나 고치지 않는다. 표본을 읽는 시험은 TASK-1·2·0d 가 쓴다<br>테스트 이름: 새 제목 없음<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건(새 주석 없음) |
| 9 | V4 충족 · integration `npm --prefix apps/web run fixtures` 세 번 종료 코드 0(스크립트 자가 확인 둘 포함. 암호 파일 첫 8바이트 `D0 CF 11 E0 A1 B1 1A E1`, `XLSX.read(bank-broken.xlsx)` 가 던짐). 두 번째 실행 뒤 `git status --short apps/web/test/fixtures` 에 i3 파일이 `A ` 뿐이고 `AM` 이 없어 i3 xlsx 바이트가 같고, `git diff --stat origin/epic/group-buy-order-reconciler-i3 -- apps/web/test/fixtures/i2 apps/web/test/fixtures/bank.csv apps/web/test/fixtures/products.txt` 가 빈 출력이다. `ls apps/web/test/fixtures/i3` 가 15개 이름을 모두 낸다. `bank-broken.xlsx` 는 100바이트로 `read` 가 던져 길이를 바꾸지 않았다. V1 충족 · static `gate_verify.sh` 전체(lint·typecheck·test·build) green(시험 299개 통과, 실패 0), unit `test-report.json` 에 `TC-` 로 시작하는 시험 0건 | skip: 스크립트와 표본 파일만 바꿔 export 심볼 변경이 없다 | 스크립트 자가 확인이 실제로 막는지 보려고 `BROKEN_XLSX_LENGTH` 를 100000 으로 임시로 바꿔 `fixtures` 를 돌렸다. `bank-broken.xlsx` 를 `read` 가 읽어 버려 종료 코드 1 과 오류 문구가 나왔다. 100 으로 되돌려 다시 돌린 뒤 표본이 커밋 대상 바이트로 돌아옴을 `git status` 로 확인했다 | 테스트: 미작성 — 이 batch 는 표본을 만드는 스크립트와 그 출력이다. 스크립트가 스스로 확인하는 둘(암호 파일 서명, 깨진 파일 읽기 실패)이 위 `fixtures` 실행의 게이트이고 표본을 읽는 시험은 TASK-1·2·0d 가 쓴다<br>테스트 이름: 새 제목 없음<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건(make-fixtures.mjs 의 새 주석 점검) |

## N. Notes

- 게이트 명령: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/group-buy-order-reconciler-i3`. batch 시험만 볼 때는 `--only <시험 파일>`.
- UI task 가 아니다. 화면 파일은 import 줄만 고치고 `data-ux-key` 값과 마크업은 바꾸지 않는다.
- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`(화면을 바꾸지 않아 읽을 절이 없다).
- 정본 사본: `context/TASK-0a.md`. 원문과 이 문서가 다르면 원문이 앞선다.
