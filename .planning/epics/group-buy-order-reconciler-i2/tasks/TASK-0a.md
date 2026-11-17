<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: group-buy-order-reconciler-i2
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0002, UXDR-0002]
input-docs:
  - .planning/epics/group-buy-order-reconciler-i2/brief.md
related:
  - .planning/epics/group-buy-order-reconciler-i2/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-0a: 2차 Key·인터페이스 스텁·표본 파일·엑셀 의존성·시험 서버

## 1. 목적

1차 앱(`apps/web`) 위에 2차 증분이 기댈 자리를 깐다. ADR-0002 6절의 새 시그니처를 타입 기본값 스텁으로 두고, 화면 요소의 `data-ux-key` 를 이 에픽 Key 로 바꿔 달고, 테스트 계획 1절 표본 파일과 SheetJS 의존성·인수 시험 정적 서버·ESLint 예외를 만든다. 인수 시험(TC 작성)은 QA 소유 경로라 TASK-0d 가 쓴다.

- 연결되는 brief 능력: ADR-0002 2.1(엑셀 의존성)·2.5(엔지니어링 몫)·6절·7절, UX Key 레지스트리(brief 4.1·4.2 표)
- 끝나면: TASK-0d 가 새 Key 와 표본 파일로 인수 시험을 쓰고, 구현 task 둘이 이미 있는 시그니처의 몸만 채운다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/lib/`(새 파일 스텁과 `ux-keys.ts`·`analytics/events.ts`), `apps/web/components/`(`data-ux-key` 값 바꾸기, 새 자리 컴포넌트), `apps/web/app/`(`data-ux-key` 값 바꾸기), `apps/web/package.json`·`package-lock.json`, `apps/web/eslint.config.mjs`, `apps/web/scripts/`, `apps/web/test/fixtures/i2/`
- UX Key:
  - `lib/ux-keys.ts` 에 이 에픽 Key 76개(UX-i2-01 67개, UX-i2-02 9개, brief 4.1·4.2 표)를 더한다. 속성 이름은 Key 에서 `ux.` 를 떼고 낙타 표기로 이은 이름이다(`ux.group_buy_order_reconciler_i2.01.chat_file` → `groupBuyOrderReconcilerI201ChatFile`).
  - 1차 Key 51개 항목은 이 task 에서 지우지 않는다. 1차 인수 시험 도우미(`apps/web/e2e/support.ts`, QA 소유)가 그 속성 이름을 import 해서 지우면 typecheck 가 깨진다. TASK-0d 가 도우미를 새 속성으로 바꾸고 TASK-2 가 옛 항목을 지운다.
  - 화면 코드(`app/`·`components/`)가 다는 `data-ux-key` 는 모두 같은 요소 이름의 이 에픽 Key 로 바꾼다(ADR-0002 6절 「1차 Key 는 이 에픽 Key 로 바꿔 단다」). 요소 이름과 동작은 그대로다.
  - `lib/ux-keys.test.ts` 를 고친다: 이 에픽 Key 76개가 모두 `ux.group_buy_order_reconciler_i2.` 로 시작하고 중복이 없다.
- 분석 이벤트 타입(`lib/analytics/events.ts`): 두 구현 task 가 함께 부르는 계약 파일이라 이 task 가 ADR-0002 6절 그대로 완성한다. `AnalyticsEvent` 유니언 17종, 버킷 타입, `ALLOWED_PARAM_VALUES`(analytics-spec 1절 값 전부), `countBucket`·`peopleBucket`·`ratioBucket`·`unmatchedBucket`·`unpaidBucket`·`suggestBucket`·`pricingTrigger`. 단위 시험을 함께 둔다. 기존 도우미(`chatParsedEvent`·`reconcileCompleteEvent`·`bankParseFailedEvent`·`gtagArgs`·`track`)는 새 타입으로 컴파일되게 고친다. `chatFormatParam` 은 ADR 표대로 바로 구현한다(영어 두 형식 → `en_txt`). 그 밖의 값 맞춤(`bank_format` 의 xls·xlsx, `unpaid_bucket`)은 구현 task 몫이다.
- 스텁(ADR-0002 6절 시그니처 그대로, 몸은 타입 기본값): `lib/text/decode.ts`, `lib/csv/parse-csv.ts`, `lib/form/parse-form.ts`, `lib/bank/bank-format.ts`, `lib/bank/read-workbook.ts`(`{ ok: false, reason: 'unreadable' }`), `lib/bank/load-workbook-reader.ts`, `lib/reconcile/suggest.ts`(빈 객체), `lib/reminder/reminder-text.ts`, `lib/reminder/copy.ts`(`false`), `lib/site.ts`, `lib/limits.ts`(`overFreeLimit` 은 `false`), `lib/seo/faq.ts`(빈 배열), `lib/session/ledger-store.ts`, `lib/analytics/referral.ts`(`false`), `components/faq-section.tsx`. 바뀌는 시그니처: `parse-kakao.ts` 의 `ChatFormat`·`CHAT_FORMAT_LABEL`·`ChatFormatParam`, `build-order-sheet.ts` 의 `NeedsCheckReason`·`NeedsCheckItem.column?`·`FormSelection`·`buildOrderSheetFromForm`(빈 주문표)·`unitTokens`(빈 배열), `reconcile.ts` 의 `ReconcileStatus` 에 `amount_check`·`remainingAmount`·`reminderTargets`(빈 배열), `PreregisterForm` 의 `entry?` 칸. 1차 동작은 바꾸지 않는다.
  - 이미 있는 같은 역할 파일(`components/ledger/faq-section.tsx`·`components/ledger/ledger-store.ts`·`components/ledger/format.ts` 의 `formatWon`·`lib/site-url.ts`)은 그대로 둔다. ADR 경로의 새 파일로 옮기는 일은 구현 task 몫이다.
- 엑셀 의존성: `apps/web/package.json` dependencies 에 `"xlsx": "https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz"` 를 넣고 `package-lock.json` 의 integrity 로 고정한다(ADR-0002 2.1, 4절 대안 A 거절). 브라우저 코드가 이 주소를 부르지 않는다.
- 표본 파일: `apps/web/test/fixtures/i2/` 에 테스트 계획 1절 표본 16개를 `context/TASK-0a.md` 2절 원문 그대로 둔다(따로 적지 않으면 UTF-8·BOM 없음·LF, `chat-pc-ko.csv` 는 BOM·CRLF). 엑셀 셋(`bank-header.xlsx`·`bank-header.xls`·`bank-noheader.xlsx`)은 `apps/web/scripts/make-fixtures.mjs` 가 SheetJS 0.20.3 로 만들고(xls 는 `bookType: 'biff8'`), `chat-31.txt`·`chat-30.txt` 도 같은 스크립트가 규칙대로 쓴다. `package.json` scripts 에 `"fixtures": "node scripts/make-fixtures.mjs"` 를 더한다. 스크립트와 결과 파일을 함께 커밋한다.
- 인수 시험 정적 서버: `apps/web/scripts/serve-static.mjs`(의존성 없이 `node:http`·`node:fs` 스트림, `node scripts/serve-static.mjs <디렉토리> <포트>`, `trailingSlash` 경로는 `index.html`, `.js`·`.css`·`.html`·`.json`·`.txt`·`.xml`·`.png` MIME). `playwright.config.ts` 가 이 서버를 쓰게 바꾸는 일은 TASK-0d(QA 소유)다.
- ESLint(`eslint.config.mjs`): 네트워크 금지 규칙을 `test/**`·`e2e/**`·`scripts/**`·`playwright.config.ts` 에서 끈다(ADR-0002 2.5). `app/`·`components/`·`lib/` 의 경계는 그대로다.
- `package.json` 의 `typecheck` 스크립트를 `next typegen && tsc --noEmit` 으로 바꾼다(ADR-0002 2.5, `next-env.d.ts` 는 이미 `apps/web/.gitignore` 에 있다).
- 화면 자리(뒤 task 가 자기 파일만 채우게): `components/ledger/limit-notice.tsx`(`LimitNotice(): JSX.Element | null`, 스텁 `null`)를 주문표 바로 위에, `components/ledger/reminder-section.tsx`(`ReminderSection(): JSX.Element | null`, 스텁 `null`)를 대조 결과 바로 아래에 `ledger-tool.tsx` 가 그리게 둔다. `LedgerTool` 은 마운트 뒤 `prefetchWorkbookReader()` 를 부른다(스텁은 아무것도 안 한다).
- 명시적 제외: 인수 시험·`playwright.config.ts`·`e2e/serve-static.py`(QA, TASK-0d), CI workflow(인프라, TASK-0c), 형식 판별·폼·엑셀·제안·안내 문구·30명 안내·FAQ·SEO 의 실제 동작(TASK-1·TASK-2), `ultra.config.json`(고치지 않는다).
- 건드리면 회귀 나는 것: 1차 주문표·대조·손으로 잇기·가격 안내·사전 등록 동작과 1차 단위 시험(`npm --prefix apps/web test` 가 그대로 green), `firestore.rules`, `app/globals.css` 토큰, 네트워크 경계 규칙.

## 3. 의존성

- 선행 task: 없음(진입 웨이브 첫 task. 앱은 1차에서 이미 있다)
- 외부 자원·결정: npm 레지스트리, SheetJS 배포처 tarball `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz`(설치 때만)

## 4. 검증 기준

- [ ] V1: `npm --prefix apps/web run lint`, `npm --prefix apps/web run typecheck`, `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 가 모두 종료 코드 0 이고 마지막 명령의 리포트에 `TC-` 로 시작하는 시험이 없다(인수 시험을 CI 필수 체크에서 빼는 제외. vitest 는 태그가 없어 `test` 스크립트의 `--exclude "test/acceptance/**" --exclude "e2e/**"` 가 `--exclude-tags acceptance` 와 같은 제외다).
- [ ] V2: `npm --prefix apps/web run build` 가 종료 코드 0 이고 `grep -c "ux.group_buy_order_reconciler_i2.01.chat_file" apps/web/out/index.html` 가 1 이상, `grep -c "data-ux-key=\"ux.group_buy_order_reconciler\.0" apps/web/out/index.html apps/web/out/pricing/index.html` 가 두 파일 모두 0 이다.
- [ ] V3: `npm --prefix apps/web test -- lib/ux-keys.test.ts lib/analytics/events.test.ts` 가 통과한다(이 에픽 Key 76개·접두·중복 없음, 17개 이벤트의 `ALLOWED_PARAM_VALUES`, 버킷 경계 `unpaidBucket(0)='0'`·`unpaidBucket(3)='1-3'`·`suggestBucket(4)='4-10'`·`pricingTrigger('?from=limit_30')='limit_30'`·`pricingTrigger('')='nav'`).
- [ ] V4: `npm --prefix apps/web run fixtures` 가 종료 코드 0 이고 `git diff --stat epic/group-buy-order-reconciler-i2 -- apps/web/test/fixtures/i2` 에 2절의 16개 파일이 모두 있다.
- [ ] V5: `grep -n "cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz" apps/web/package.json` 이 한 줄, `grep -n "next typegen && tsc --noEmit" apps/web/package.json` 이 한 줄, `grep -nE "test/\*\*|e2e/\*\*|scripts/\*\*|playwright.config.ts" apps/web/eslint.config.mjs` 가 네 경로를 모두 낸다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 정본 사본: `context/TASK-0a.md`(테스트 계획 1절 표본 파일, ADR-0002 2.1 엑셀 의존성·2.5·6절·7절 명령).
- `events.ts` 를 이 task 가 완성하는 이유: TASK-1·TASK-2 가 모두 `track` 에 새 이벤트를 넘기는데 `gtagArgs` 가 `ALLOWED_PARAM_VALUES` 밖 값을 버린다. 계약 파일을 앞에서 한 번 고정해 두 task 가 같은 파일을 고치지 않게 한다.
- `data-ux-key` 를 이 task 에서 바꾸면 1차 인수 시험(옛 Key 값)이 TASK-0d 머지 전까지 red 다. 인수 시험은 게이트에 들지 않는다. TASK-0d 가 같은 웨이브에서 새 Key 로 맞춘다.
- `xlsx` 를 tarball 주소로 설치하려면 워커가 `npm --prefix apps/web install <주소>` 를 돌려야 한다. 허용 목록이 이 명령을 막으면 `needs_human` 으로 멈추고 사람이 설치한 lock 을 받는다.
- 남은 위험: 화면 스텁이 빈 자리라 새 기능 TC 는 첫 새 요소 단언에서 red 다. 본문 단언은 구현 PR 에서 처음 검증된다.
