<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: group-buy-order-reconciler-i2
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-group-buy-order-reconciler-i2-001, TC-group-buy-order-reconciler-i2-002, TC-group-buy-order-reconciler-i2-003, TC-group-buy-order-reconciler-i2-004, TC-group-buy-order-reconciler-i2-005, TC-group-buy-order-reconciler-i2-006, TC-group-buy-order-reconciler-i2-007, TC-group-buy-order-reconciler-i2-008, TC-group-buy-order-reconciler-i2-009, TC-group-buy-order-reconciler-i2-010, TC-group-buy-order-reconciler-i2-011, TC-group-buy-order-reconciler-i2-012, TC-group-buy-order-reconciler-i2-013, TC-group-buy-order-reconciler-i2-014, TC-group-buy-order-reconciler-i2-015, TC-group-buy-order-reconciler-i2-016]
input-docs:
  - .planning/epics/group-buy-order-reconciler-i2/brief.md
related:
  - .planning/epics/group-buy-order-reconciler-i2/context/TASK-0d.md
supersedes: null
superseded-by: null
---

# TASK-0d: 2차 인수 시험(TC-001~016)과 시험 실행 환경, 1차 인수 시험 맞춤

## 1. 목적

lite 경로지만 인수 시험 경로(`apps/web/e2e/`·`playwright.config.ts`)가 QA 소유라 이 task 가 인수 시험을 쓴다(1차 에픽과 같은 배치, full 경로의 TASK-0b 몫). 테스트 계획의 자동 TC 16개(모두 Playwright integration)를 TASK-0a 의 스텁 위에서 컴파일되고 assertion 으로 실패하게 쓰고, 시험 정적 서버를 ADR-0002 2.5 의 Node 서버로 바꾸고, 1차 인수 시험을 이 에픽 Key 와 설계가 바꾼 값(테스트 계획 5절)에 맞춘다.

- 연결되는 brief 능력: 테스트 계획 1·2·4·5절, ADR-0002 2.5·7절 CIC-0010
- 끝나면: CIC-0010 명령이 2차 TC 16개를 모두 단언 실패로 돌리고, 구현 task 의 PR 이 이 시험으로 판정된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/e2e/**`, `apps/web/playwright.config.ts`
- 인수 시험: `apps/web/e2e/acceptance/` 아래 새 파일(예: `i2-ledger.spec.ts`·`i2-analytics.spec.ts`)에 TC 마다 시험을 둔다. 시험 이름 앞머리는 TC-ID 다(`test('TC-group-buy-order-reconciler-i2-001 다섯 대화 형식에서 같은 주문표', …)`). TC 원문·표본 기대값·실행 환경은 `context/TASK-0d.md`.
  - 요소는 `[data-ux-key="<Key>"]` 로 찾고 Key 는 TASK-0a 의 `UX_KEYS` 새 속성(`groupBuyOrderReconcilerI201…`·`groupBuyOrderReconcilerI202…`)으로 가져온다. 묶음 안 데이터 행은 묶음으로 좁힌 뒤 글자로 찾는다.
  - 표본은 TASK-0a 가 머지한 `apps/web/test/fixtures/`·`apps/web/test/fixtures/i2/` 를 읽기만 한다.
  - 이벤트는 `window.dataLayer` 의 `['event', 이름, 매개변수]` 로 본다. `https://www.googletagmanager.com/gtag/js*` 는 route 로 빈 스크립트를 준다. 에뮬레이터 REST 는 Playwright `request` 픽스처로 부른다.
  - 스텁에 처음 닿는 자리는 `await expect(locator).toBeVisible()` 같은 단언으로 둔다. 실패 원인이 `click` 시간 초과가 되지 않게 한다.
  - 공통 도우미·`beforeEach` 는 페이지 열기·route·권한·에뮬레이터 비우기만 하고 단언을 두지 않는다. 다른 task 몫 요소를 머리에서 견주지 않는다(plan-qa-07).
- 시험 서버: `playwright.config.ts` 의 `webServer` 가 TASK-0a 의 `node scripts/serve-static.mjs out 4173` 로 `out/` 을 낸다. 서버 앞에 `npm run build:acceptance &&` 를 두는 1차 이유(검증 하네스가 playwright 만 부른다)는 그대로 지킨다. `apps/web/e2e/serve-static.py` 는 지운다.
- 1차 인수 시험 맞춤(테스트 계획 5절, 그 밖의 이유로 고치거나 지우지 않는다):
  - `apps/web/e2e/support.ts` 의 `K` 를 같은 요소 이름의 새 속성으로 바꾼다.
  - TC-group-buy-order-reconciler-003 의 기대 문구를 UX-i2-01 「형식 오류」 문구로 바꾼다.
  - TC-group-buy-order-reconciler-010 의 `bank_format` 값을 `pasted_table`→`paste`, `csv_file`→`csv` 로, `reconcile_complete` 에 `unpaid_bucket: '1-3'` 을 더하고 붙여 넣기 오류 문구를 「거래내역 표 없음」 새 문구로 바꾼다. 이 시험은 TASK-2 가 끝나야 green 이다.
- 명시적 제외: 앱 코드·`package.json`·ESLint 설정·표본 파일·`scripts/`(TASK-0a, 엔지니어 소유), CI workflow(TASK-0c), `firebase.json`·`.tool-versions`·`.gitignore`(바꿀 것 없음), `ultra.config.json`.
- 건드리면 회귀 나는 것: `tsconfig.json` 의 include 가 `**/*.ts` 라 시험 파일의 타입 오류는 곧 typecheck 게이트 red 다. 1차 TC-001~012 의 기대 동작.

## 3. 의존성

- 선행 task: TASK-0a(새 Key 속성, 표본 16개, `scripts/serve-static.mjs`, 6절 스텁이 있어야 시험이 컴파일되고 단언에서 실패한다)
- 외부 자원·결정: asdf 의 `java zulu-21.54.109`(이미 `.tool-versions`), Playwright Chromium

## 4. 검증 기준

- [ ] V1: 저장소 루트에서 CIC-0010 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌리면 `apps/web/playwright-report.json` 에 TC-group-buy-order-reconciler-i2-001~016 이 각각 시험 이름 앞머리로 하나 이상 있고, 모두 failed 이며 실패 원인이 `expect(...)` 단언이다(컴파일 오류·webServer 기동 실패·동작 시간 초과가 아니다).
- [ ] V2: `grep -rn "groupBuyOrderReconciler0[12]" apps/web/e2e` 가 0줄이고(1차 Key 속성을 더 쓰지 않는다) `grep -rnE "pasted_table|csv_file" apps/web/e2e` 가 0줄이다.
- [ ] V3: `grep -n "node scripts/serve-static.mjs out 4173" apps/web/playwright.config.ts` 가 한 줄이고 `grep -rn "python3" apps/web/playwright.config.ts apps/web/e2e` 가 0줄이다.
- [ ] V4: 시험 파일의 `beforeAll`·`beforeEach`·`afterEach` 와 `apps/web/e2e/support.ts` 에 단언이 없다(`grep -n "expect(" apps/web/e2e/support.ts` 가 0줄이고 시험 파일의 `expect(` 줄이 모두 `test(` 몸 안이다).
- [ ] V5: `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다.

## N. Notes

- stack_references: ~/.ai-config/references/infra/firebase-gcp.md, ~/.ai-config/references/infra/integrations.md
- 정본 사본: `context/TASK-0d.md`(테스트 계획 1·2·4·5절과 N절, analytics-spec 1·2절 매개변수, ADR-0002 7절 CIC-0010).
- 테스트 계획 N절 가정 A1(상품명 안의 단위 숫자는 옵션 대조에서 뺀다)이 E1 기대값의 전제다. TASK-1 이 이 가정대로 구현한다.
- 1차 TC-group-buy-order-reconciler-003·010 은 이 에픽 TC 가 아니라 `authors` 에 적지 않았다. 고친 글은 TASK-1(003)·TASK-2(010)의 V 가 회귀로 확인한다.
- TC-014 컨텍스트 다는 localStorage 키 `gonggu-jangbu.consent`(1차 `CONSENT_STORAGE_KEY`)를 쓴다.
