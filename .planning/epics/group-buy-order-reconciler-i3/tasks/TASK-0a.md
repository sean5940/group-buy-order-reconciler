<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: group-buy-order-reconciler-i3
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0003, UXDR-0003]
input-docs:
  - .planning/epics/group-buy-order-reconciler-i3/brief.md
related:
  - .planning/epics/group-buy-order-reconciler-i3/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-0a: 3차 Key 레지스트리·인터페이스 스텁·이벤트 계약·상태 자리 옮기기·표본 파일

## 1. 목적

2차 앱(`apps/web`) 위에 3차 증분이 기댈 자리를 깐다. ADR-0003 6절의 새 심볼을 타입 기본값 스텁으로 두고, 두 구현 task 가 함께 부르는 분석 이벤트 계약(`lib/analytics/events.ts`)을 완성하고, 상태 모양을 `lib/session/ledger-state.ts` 로 옮기고, `UX_KEYS` 에 이 에픽 Key 54개를 더하고, 테스트 계획 1절 표본 파일 15개를 만든다. 인수 시험은 QA 소유 경로라 TASK-0d 가 쓴다.

- 연결되는 brief 능력: ADR-0003 2.2(은행 꼴 표)·2.3(표본 만드는 길)·2.7·2.9·6절·7절 CIC-0011, UX Key 레지스트리(brief 4.1·4.2 표)
- 끝나면: TASK-0d 가 새 Key 속성과 표본으로 인수 시험을 쓰고, 구현 task 둘이 이미 있는 시그니처의 몸만 채운다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/lib/`(새 파일 스텁, `ux-keys.ts`·`ux-keys.test.ts`, `analytics/events.ts`·`events.test.ts`, `session/`), `apps/web/components/ledger/ledger-state.ts`·`ledger-state.test.ts`(옮겨 지운다)와 그것을 import 하는 화면 파일의 import 줄, `apps/web/eslint.config.mjs`, `apps/web/scripts/make-fixtures.mjs`, `apps/web/test/fixtures/i3/`
- UX Key:
  - `lib/ux-keys.ts` 에 이 에픽 Key 54개(UX-i3-01 46개, UX-i3-02 8개, brief 4.1·4.2 표)를 더한다. 속성 이름 규칙은 2차와 같다(`ux.group_buy_order_reconciler_i3.01.bank_preset` → `groupBuyOrderReconcilerI301BankPreset`).
  - 2차 Key 76개는 지우지 않는다. 1·2차 인수 시험 도우미(`apps/web/e2e/support.ts`, QA 소유)가 import 한다. 대응하는 2차 항목은 TASK-1 이 지운다.
  - 화면 코드의 `data-ux-key` 값은 이 task 에서 바꾸지 않는다. 테스트 계획 1절 「구현이 Key 를 바꿔 달기 전에는 red 다」 가 TC 의 red-first 근거라 Key 바꿔 달기는 TASK-1 몫이다.
  - `lib/ux-keys.test.ts` 를 고친다: 이 에픽 Key 가 brief 4.1·4.2 표의 54개와 같고(01 이 46, 02 가 8), 2차 76개는 그대로이며, 전체 130개, 값 중복 없음, 속성 이름 규칙.
- 분석 이벤트 계약(`lib/analytics/events.ts`): ADR-0003 6절 그대로 완성한다. `PricingTrigger` 에 `sheet_upsell`, `AnalyticsEvent` 유니언에 이 증분 이벤트(2차 이벤트 그대로 + `order_sheet_xlsx_download`·`bank_parsed`·`bank_preset_recognized`·`bank_columns_edit`·`bank_input_attempt`·`bank_encrypted_fail`·`upsell_pricing_view`·`upsell_preregister_submit`, `upgrade_click` 두 꼴), `ALLOWED_PARAM_VALUES` 를 「이벤트 이름 → 매개변수 이름 → 허용 값」 으로 바꾸고 analytics-spec 1절 값과 2차 값을 모두 담는다. `gtagArgs` 는 매개변수마다 그 이름의 허용 값으로 거른다. `pricingTrigger` 는 `from=sheet_upsell`·`from=limit_30`·그 밖 `nav` 다(계약 함수라 바로 구현한다). 단위 시험을 함께 고친다.
  - 필수 칸이 는 `reconcile_complete`(`bank_preset`)·`bank_parse_failed`(`reason`)의 기존 호출 자리는 컴파일되게 지금 값(`bank_preset: 'none'`, 2차 오류 종류에 맞는 `reason`)을 넘긴다. 정확한 값은 TASK-1 몫이다.
- 스텁(ADR-0003 6절 시그니처 그대로, 새 심볼의 몸은 타입 기본값): `lib/export/order-tables.ts`(빈 표 둘), `lib/export/order-xlsx.ts`(`new Uint8Array()`), `lib/export/order-csv.ts` 의 `orderSheetXlsxFileName`(`''`)·`downloadBytes`(아무것도 안 함)·`XLSX_MIME`(상수 값), `lib/sheet/load-sheet-modules.ts`(`loadWorkbookReader` 는 2차 `lib/bank/load-workbook-reader.ts` 동작을 옮기고 옛 파일은 지운다, `loadWorkbookWriter` 는 `import()`, `prefetchSheetModules` 는 아무것도 안 함, `XLSX_BUSY_DELAY_MS`), `lib/bank/presets.ts`(`BANK_PRESETS` 는 ADR 2.2 표 값 그대로, `matchBankPreset` 은 `null`, `normalizeHeader` 는 입력 그대로, `bankPresetParam` 은 `'none'`), `lib/bank/bank-format.ts` 의 `BankFailReason`·`BANK_FAIL_MESSAGE`(UX-i3-01 문구 다섯)·`isEncryptedContainer`(`false`), `lib/bank/bank-input.ts`(실패 꼴 기본값), `lib/bank/read-workbook.ts` 의 `findHeaderRow` 와 `WorkbookFailReason`, `lib/bank/parse-bank.ts` 의 `parseBankText`, `lib/orders/build-order-sheet.ts` 의 `optionUnitTokens`(`[]`), `lib/form/parse-form.ts` 의 `repickOrderColumns`(지금 고른 열 그대로), `lib/limits.ts` 의 `SHEET_UPSELL_PRICING_HREF`(상수 값).
  - 이미 있는 심볼의 시그니처가 바뀌면 지금 동작을 지키는 얇은 꼴로 둔다. 1·2차 화면 동작과 단위 시험은 그대로 green 이다.
- 상태 자리(ADR-0003 2.9): `components/ledger/ledger-state.ts` 와 그 시험을 `lib/session/ledger-state.ts`·`ledger-state.test.ts` 로 옮기고 옛 파일을 지운다. `LedgerState` 에 `bankInput`(`null`)·`bankColumnsEdited`·`formOrderColumnsTouched`·`xlsxDownloadedThisRound`(모두 `false`) 칸을 더하고 `INITIAL_LEDGER_STATE` 에 기본값을 둔다. import 하는 파일(`ledger-store.ts`·`components/`)의 import 줄을 고친다.
- ESLint(`eslint.config.mjs`): `lib/**` 가 `@/components/*`·`../components/*` 를 import 하면 오류로 내는 `no-restricted-imports` 규칙을 더한다(CIC-0011). 네트워크 경계 규칙은 그대로다.
- 표본 파일: `apps/web/test/fixtures/i3/` 에 테스트 계획 1절 표본 15개를 `context/TASK-0a.md` 2절 원문 그대로 둔다(UTF-8·BOM 없음·LF).
  - 글 파일 여덟: `bank-kakaobank.csv`·`bank-tossbank.csv`·`bank-unknown.csv`·`bank-ambiguous.csv`·`bank-statement.pdf`·`products-005.txt`·`chat-005.txt`·`products-citrus.txt`.
  - 엑셀 일곱: `bank-kb.xlsx`·`bank-shinhan.xlsx`·`bank-woori.xlsx`·`bank-hana.xlsx`·`bank-nh.xlsx` 는 `scripts/make-fixtures.mjs` 가 SheetJS 0.20.3 으로 만든다. `bank-encrypted.xlsx` 는 `XLSX.CFB`(`utils.cfb_new`·`utils.cfb_add`·`write`)로 `EncryptionInfo`·`EncryptedPackage` 두 스트림을 담는다. `bank-broken.xlsx` 는 `bank-kb.xlsx` 앞 100바이트다.
  - 스크립트는 만든 직후 스스로 확인하고 어긋나면 0 이 아닌 코드로 끝난다: `bank-encrypted.xlsx` 첫 8바이트가 `D0 CF 11 E0 A1 B1 1A E1`, `XLSX.read(bank-broken.xlsx)` 가 던진다(던지지 않으면 자르는 길이를 바꾸고 그 길이를 `context/TASK-0a.md` 가 아닌 PR 본문에 적는다).
  - 2차 표본(`i2/`)과 1차 표본은 바꾸지 않는다. 스크립트가 다시 써도 바이트가 같아야 한다(V4).
- 명시적 제외: 인수 시험·`playwright.config.ts`·`e2e/**`(QA, TASK-0d), CI workflow(인프라, TASK-0c), 화면 `data-ux-key` 바꿔 달기·은행 꼴·실패 이유·단위 숫자·다시 고르기의 실제 동작(TASK-1), xlsx 쓰기·구독 안내·가격 안내 진입·FAQ·SEO 의 실제 동작(TASK-2), `ultra.config.json`(고치지 않는다).
- 건드리면 회귀 나는 것: 1·2차 주문표·대조·엑셀 읽기·안내 문구·가격 안내·사전 등록 동작과 단위 시험, 1차 CSV 바이트, `firestore.rules`, `app/globals.css` 토큰, 네트워크 경계 lint.

## 3. 의존성

- 선행 task: 없음(진입 웨이브 첫 task. 앱은 2차에서 이미 있다)
- 외부 자원·결정: 없음(SheetJS 0.20.3 은 2차에서 이미 의존성이다)

## 4. 검증 기준

- [ ] V1: `npm --prefix apps/web run lint`, `npm --prefix apps/web run typecheck`, `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 가 모두 종료 코드 0 이고 마지막 명령의 리포트에 `TC-` 로 시작하는 시험이 없다(인수 시험을 CI 필수 체크에서 빼는 제외. vitest 는 태그가 없어 `test` 스크립트의 `--exclude "test/acceptance/**" --exclude "e2e/**"` 가 `--exclude-tags acceptance` 와 같은 제외다).
- [ ] V2: `npm --prefix apps/web test -- lib/ux-keys.test.ts lib/analytics/events.test.ts lib/session/ledger-state.test.ts` 가 통과한다. 단언: 이 에픽 Key 54개가 brief 표와 같고 전체 130개, `ALLOWED_PARAM_VALUES.reconcile_complete.bank_preset` 이 여덟 값(`kakaobank`·`tossbank`·`kb`·`shinhan`·`woori`·`hana`·`nh`·`none`), `ALLOWED_PARAM_VALUES.bank_parse_failed.reason` 이 다섯 값, `pricingTrigger('?from=sheet_upsell')='sheet_upsell'`·`pricingTrigger('?from=limit_30')='limit_30'`·`pricingTrigger('')='nav'`, `gtagArgs` 가 허용 값 밖 매개변수 값을 가진 이벤트에 `null`.
- [ ] V3: `npm --prefix apps/web run build` 가 종료 코드 0 이다. `grep -c "data-ux-key=\"ux.group_buy_order_reconciler_i3" apps/web/out/index.html` 가 0 이다(Key 바꿔 달기는 TASK-1 몫).
- [ ] V4: `npm --prefix apps/web run fixtures` 가 종료 코드 0 이고 `ls apps/web/test/fixtures/i3` 가 2절의 15개 파일 이름을 모두 내며, 그 뒤 `git diff --stat epic/group-buy-order-reconciler-i3 -- apps/web/test/fixtures/i2 apps/web/test/fixtures/bank.csv apps/web/test/fixtures/products.txt` 가 빈 출력이다(1·2차 표본 바이트가 그대로다).
- [ ] V5: `grep -rnE "from ['\"](@/components|(\.\./)+components)/" apps/web/lib` 가 0줄이고(`lib` 가 `components` 를 import 하지 않는다), `ls apps/web/components/ledger/ledger-state.ts apps/web/lib/bank/load-workbook-reader.ts` 가 두 파일 모두 없다고 낸다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 정본 사본: `context/TASK-0a.md`(테스트 계획 1절 표본 파일 원문, ADR-0003 2.2 은행 꼴 표·2.3 표본·2.7·2.9·6절·7절 CIC-0011, analytics-spec 매개변수 값, UX Key 목록은 brief 4.1·4.2).
- `events.ts` 를 이 task 가 완성하는 이유: TASK-1·TASK-2 가 모두 `track` 에 새 이벤트를 넘기는데 `gtagArgs` 가 `ALLOWED_PARAM_VALUES` 밖 값을 버린다. 계약 파일을 앞에서 한 번 고정해 두 task 가 같은 파일을 고치지 않게 한다.
- 표본과 `scripts/` 는 1·2차에서 엔지니어 task 가 썼던 자리라 이 task 가 만든다(테스트 계획 1절의 「시험 작성 task」 몫 가운데 표본 만들기).
- 남은 위험: 스텁이 빈 자리라 새 기능 TC 는 첫 새 요소 단언에서 red 다. 본문 단언은 구현 PR 에서 처음 검증된다.
