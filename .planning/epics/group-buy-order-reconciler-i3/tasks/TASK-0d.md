<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: group-buy-order-reconciler-i3
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-group-buy-order-reconciler-i3-001, TC-group-buy-order-reconciler-i3-002, TC-group-buy-order-reconciler-i3-003, TC-group-buy-order-reconciler-i3-004, TC-group-buy-order-reconciler-i3-005, TC-group-buy-order-reconciler-i3-006, TC-group-buy-order-reconciler-i3-007, TC-group-buy-order-reconciler-i3-008, TC-group-buy-order-reconciler-i3-009, TC-group-buy-order-reconciler-i3-010, TC-group-buy-order-reconciler-i3-011, TC-group-buy-order-reconciler-i3-012]
input-docs:
  - .planning/epics/group-buy-order-reconciler-i3/brief.md
related:
  - .planning/epics/group-buy-order-reconciler-i3/context/TASK-0d.md
supersedes: null
superseded-by: null
---

# TASK-0d: 3차 인수 시험(TC-001~012)과 1·2차 인수 시험 맞춤

## 1. 목적

lite 경로지만 인수 시험 경로(`apps/web/e2e/`·`playwright.config.ts`)가 QA 소유라 이 task 가 인수 시험을 쓴다(1·2차 에픽과 같은 배치, full 경로의 TASK-0b 몫). 테스트 계획의 자동 TC 12개(모두 Playwright integration)를 TASK-0a 의 스텁·Key 속성·표본 위에서 컴파일되고 assertion 으로 실패하게 쓰고, 1·2차 인수 시험을 테스트 계획 5절(회귀 보존)대로 맞춘다.

- 연결되는 brief 능력: 테스트 계획 1·2·4·5절, ADR-0003 7절 CIC-0015, analytics-spec 1·2절
- 끝나면: CIC-0015 명령이 3차 TC 12개를 모두 단언 실패로 돌리고, 구현 task 의 PR 이 이 시험으로 판정된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/e2e/**`(`playwright.config.ts` 는 바꿀 것이 없으면 그대로 둔다)
- 인수 시험: `apps/web/e2e/acceptance/` 아래 새 파일(예: `i3-sheet.spec.ts`·`i3-bank.spec.ts`·`i3-analytics.spec.ts`)에 TC 마다 시험을 둔다. 시험 이름 앞머리는 TC-ID 다(`test('TC-group-buy-order-reconciler-i3-001 xlsx 에 두 시트가 숫자 칸으로 들어 있다', …)`). TC 원문·표본 기대값 E1~E5·실행 환경은 `context/TASK-0d.md`.
  - 요소는 `[data-ux-key="<Key>"]` 로 찾고 Key 는 TASK-0a 의 `UX_KEYS` 새 속성(`groupBuyOrderReconcilerI301…`·`groupBuyOrderReconcilerI302…`)으로 가져온다. i3 레지스트리에 없는 2차 요소(`done_message` 등)는 2차 속성을 쓴다. 묶음 안 데이터 행은 묶음으로 좁힌 뒤 글자로 찾는다.
  - 표본은 TASK-0a 가 머지한 `apps/web/test/fixtures/i3/` 와 1·2차 표본을 읽기만 한다.
  - xlsx 는 `apps/web` 의존성 SheetJS 0.20.3 `read(buf, {type: 'buffer'})` 로 읽는다. 이벤트는 `window.dataLayer` 의 `['event', 이름, 매개변수]` 로 본다. `https://www.googletagmanager.com/gtag/js*` 는 route 로 빈 스크립트를 준다.
  - 스텁에 처음 닿는 자리는 `await expect(locator).toBeVisible()` 같은 단언으로 둔다. 실패 원인이 `click` 시간 초과가 되지 않게 한다.
  - 공통 도우미·`beforeEach` 는 페이지 열기·route·권한·에뮬레이터 비우기·「1차 표본 주문표」 만들기만 하고 단언을 두지 않는다. 다른 task 몫 요소(내려받기 단추·은행 꼴 상자)를 머리에서 견주지 않는다(plan-qa-07). 「1차 표본 주문표」 도우미는 i3 Key 의 `chat_file`·`product_table`·`process_button` 이 보이기를 기다리지 않고 첫 단언을 시험 몸에 둔다.
- 1·2차 인수 시험 맞춤(테스트 계획 5절, 그 밖의 이유로 고치거나 지우지 않는다):
  - `apps/web/e2e/support.ts` 의 `K` 에서 i3 레지스트리에 같은 요소 이름이 있는 항목을 i3 속성으로 바꾼다(01 의 40개, 02 의 8개). 나머지 2차 항목은 그대로다.
  - `reconcile_complete` 객체를 견주는 1차 TC-group-buy-order-reconciler-010, 2차 TC-group-buy-order-reconciler-i2-011·012 의 기대값에 `bank_preset: 'kb'` 를 더한다.
  - `bank_parse_failed` 객체를 견주는 1차 TC-group-buy-order-reconciler-010(붙여 넣기 → `reason: 'no_table'`), 2차 TC-group-buy-order-reconciler-i2-011(붙여 넣기 `no_table`, 열 제목 없는 xlsx `no_header`, txt `extension`)의 기대값에 `reason` 을 더한다.
  - dataLayer 이벤트를 허용 표와 견주는 1차 TC-group-buy-order-reconciler-007·2차 TC-group-buy-order-reconciler-i2-008 의 표를 2차 analytics-spec 과 이 증분 analytics-spec(EVT-01~14)을 합친 표로 바꾼다(`context/TASK-0d.md` 6절).
- 명시적 제외: 앱 코드·`package.json`·ESLint 설정·표본 파일·`scripts/`(TASK-0a, 엔지니어 소유), CI workflow(TASK-0c), `firebase.json`·`.tool-versions`, `ultra.config.json`.
- 건드리면 회귀 나는 것: `tsconfig.json` 의 include 가 `**/*.ts` 라 시험 파일의 타입 오류는 곧 typecheck 게이트 red 다. 1·2차 TC 의 기대 동작(5절에 적은 바꿈 말고).

## 3. 의존성

- 선행 task: TASK-0a(새 Key 속성, 표본 15개, 6절 스텁이 있어야 시험이 컴파일되고 단언에서 실패한다)
- 외부 자원·결정: asdf 의 `java zulu-21.54.109`(이미 `.tool-versions`), Playwright Chromium

## 4. 검증 기준

- [ ] V1: 저장소 루트에서 CIC-0015 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌리면 `apps/web/playwright-report.json` 에 TC-group-buy-order-reconciler-i3-001~012 가 각각 시험 이름 앞머리로 하나 이상 있고, 모두 failed 이며 실패 원인이 `expect(...)` 단언이다(컴파일 오류·webServer 기동 실패·동작 시간 초과가 아니다). 테스트 계획에 `baseline: green` TC 가 없으므로 예외는 없다.
- [ ] V2: `grep -c "UX_KEYS.groupBuyOrderReconcilerI30" apps/web/e2e/support.ts` 가 48 이상이고 `grep -c "UX_KEYS.groupBuyOrderReconcilerI20" apps/web/e2e/support.ts` 가 28 이하다(i3 에 같은 요소가 있는 2차 속성 48개를 더 쓰지 않는다. 남는 2차 Key 는 76 - 48 = 28 개다).
- [ ] V3: `grep -rn "bank_preset: 'kb'" apps/web/e2e/acceptance` 가 한 줄 이상이고 `grep -rnE "reason: '(no_table|no_header|extension)'" apps/web/e2e/acceptance` 가 세 값을 모두 낸다.
- [ ] V4: 시험 파일의 `beforeAll`·`beforeEach`·`afterEach` 와 `apps/web/e2e/support.ts` 에 단언이 없다(`grep -n "expect(" apps/web/e2e/support.ts` 가 0줄이고 시험 파일의 `expect(` 줄이 모두 `test(` 몸 안이다).
- [ ] V5: `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다.

## N. Notes

- stack_references: ~/.ai-config/references/infra/firebase-gcp.md, ~/.ai-config/references/infra/integrations.md
- 정본 사본: `context/TASK-0d.md`(테스트 계획 1절 기대값 E1~E5·2·4·5절과 N절, analytics-spec 1·2절 매개변수, ADR-0003 7절 CIC-0015). 표본 파일 원문은 `context/TASK-0a.md` 2절이다.
- 1·2차 TC 는 이 에픽 TC 가 아니라 `authors` 에 적지 않았다. 고친 글은 TASK-1 V1(Key·`bank_preset`·`reason`·허용 표)과 TASK-2 V1 이 회귀로 확인한다. 이 task 가 머지된 뒤 TASK-1 이 머지되기 전까지 1·2차 인수 시험은 red 다(Key 를 TASK-1 이 바꿔 단다). 인수 시험은 게이트에 들지 않는다.
- TC-001 의 단가 열 단언은 테스트 계획 TC-001 원문대로 「단가 열이 있으면 숫자 칸」 으로 쓴다. 상류 질문(ADR-0003 N절)의 답이 와서 테스트 계획이 바뀌면 그때 고친다.
- TC-012 의 거절 확인은 localStorage 키 `gonggu-jangbu.consent` 를 쓴다.
