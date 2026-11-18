<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261119
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-epic-20261119-001, TC-epic-20261119-002, TC-epic-20261119-003, TC-epic-20261119-004, TC-epic-20261119-005, TC-epic-20261119-006, TC-epic-20261119-007, TC-epic-20261119-008, TC-epic-20261119-009]
input-docs:
  - .planning/epics/epic-20261119/brief.md
related:
  - .planning/epics/epic-20261119/context/TASK-0d.md
supersedes: null
superseded-by: null
---

# TASK-0d: 재디자인 인수 시험(TC-001~009)과 1~3차 인수 시험 도우미 맞춤

## 1. 목적

lite 경로지만 인수 시험 경로(`apps/web/e2e/`·`playwright.config.ts`)가 QA 소유라 이 task 가 인수 시험을 쓴다(1~3차 에픽과 같은 배치). 테스트 계획의 자동 TC 9개(모두 Playwright integration)를 TASK-0a 의 `THEME_TOKENS`·`contrastRatio`·새 Key 속성 위에서 컴파일되고 assertion 으로 실패하게 쓰고, 1~3차 인수 시험을 테스트 계획 5절(회귀 보존)대로 맞춘다.

- 연결되는 brief 능력: 테스트 계획 1·2·4·5절, ADR-0004 2.6절·7절 CIC-0020, analytics-spec 1·2절
- 끝나면: CIC-0020 명령이 TC-001~006·008·009 를 단언 실패로, TC-007 을 통과로 돌리고, 구현 task 의 PR 이 이 시험으로 판정된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/e2e/acceptance/`(새 시험 파일), `apps/web/e2e/support.ts`(`playwright.config.ts` 는 바꿀 것이 없으면 그대로 둔다. 뷰포트와 `colorScheme` 은 TC 마다 컨텍스트 옵션으로 준다)
- 인수 시험: `apps/web/e2e/acceptance/` 아래 새 파일(`redesign-regression.spec.ts` 에 TC-007 하나, 나머지는 `redesign-theme.spec.ts`·`redesign-layout.spec.ts`·`redesign-analytics.spec.ts` 같은 이름으로 나눈다)에 TC 마다 시험을 둔다. 시험 이름 앞머리는 TC-ID 다(`test('TC-epic-20261119-003 폰 첫 화면에 서비스 이름과 얻는 것 문장과 주 행동이 보인다', …)`). TC 원문·재는 법·실행 환경은 `context/TASK-0d.md` 1~3절이다.
  - 요소는 `[data-ux-key="<Key>"]` 로 찾는다. 이 에픽 Key 는 TASK-0a 의 `UX_KEYS` 새 속성(`epic2026111901…`·`epic2026111902…`)으로, 「3차」·「2차」 요소는 지금 `support.ts` 의 `K` 에 있는 3차·2차 속성으로 가져온다.
  - 색은 `apps/web/lib/theme/tokens.ts` 의 `THEME_TOKENS`·`contrastRatio` 를 import 해 견준다. 테스트 계획 1절 표의 DESIGN.md 값 넷(`#6A2A8A`·`#C9A3F0`·`#EAE4F2`·`#17131F`)은 시험 파일에 hex 글자로도 적어 함께 견준다.
  - 옛 청록 넷과 옛 바탕 둘은 시험 파일에만 적되 hex·`rgb()`·`hsl()` 색 글자가 아니라 RGB 채널 숫자 묶음(예: `[11, 107, 91]`)으로 적고 hex 는 바로 윗줄 `//` 주석에 남긴다. `ui_lint` 가 `apps/web/e2e/**/*.ts` 도 훑어 DESIGN.md 에 없는 색 글자를 `design_color_drift` 로 내기 때문이다(주석 줄은 보지 않는다). 계산된 색과 견줄 때는 채널 숫자로 견준다.
  - 「고정 띠」 는 Key 로 고르지 않고 `document.querySelectorAll('*')` 에서 보이는 요소 가운데 계산된 `position` 이 `fixed`·`sticky` 인 것을 모으는 도우미 하나로 센다. 「보이는 컨트롤」(TC-001·003)은 Key 요소가 보이면 그 요소다. 3차 코드에서 `chat_file` Key 는 보이는 버튼(「대화 파일 고르기」)에 달려 있다.
  - TC-007 은 `baseline: green` 이다. 이 에픽 Key 를 쓰지 않고 동의 띠를 `[data-sdlc-consent="reject"]` 로 닫으며 1~3차 Key(`K` 의 3차·2차 항목)로만 요소를 찾는다. 기대값은 이미 머지된 1~3차 인수 시험(`ledger.spec.ts`·`i2-ledger.spec.ts`·`i3-sheet.spec.ts`·`i3-bank.spec.ts`)의 기대값 상수와 `support.ts` 도우미(`csvBlocks`·`readXlsx`)를 그대로 쓴다. 뷰포트 375×667 과 1280×800 두 컨텍스트에서 돈다.
  - TC-008 의 이벤트 허용 표는 `support.ts` 의 `EVENT_PARAMS`·`badEventValues` 그대로다. 표에 이름·키를 더하지 않는다.
  - 스텁·옛 화면에 처음 닿는 자리는 `await expect(locator).toBeVisible()` 같은 단언으로 둔다. 실패 원인이 `click` 시간 초과가 되지 않게 한다.
  - 공통 도우미·`beforeEach` 는 페이지 열기·route·컨텍스트 만들기·에뮬레이터 비우기·「1차 표본 주문표」 만들기만 하고 단언을 두지 않는다. 다른 task 몫 요소(머리줄·동의 띠·얻는 것 문장)를 머리에서 견주지 않는다(plan-qa-07). 동의 닫기는 TC 몸 안에서 한다.
- 1~3차 인수 시험 맞춤(테스트 계획 5절. 이 규칙에 걸리지 않는 시험은 고치거나 지우지 않는다):
  - 갈래 1(Key): `apps/web/e2e/support.ts` 의 `K` 에서 `pricingLink`·`consentBanner`·`consentText`·`consentAccept`·`consentReject` 를 이 에픽 `.01.` 속성으로, `toolLink` 를 이 에픽 `.02.tool_link` 속성으로 바꾼다. 1~3차 시험 파일은 모두 `K` 로 이 요소를 찾으므로 시험 파일을 따로 고칠 곳은 없다(2026-11-19 확인: 시험 파일이 `UX_KEYS` 를 직접 부르지 않는다). `empty_guide` 는 `K` 에도 시험 파일에도 없다.
  - 갈래 2~5(바뀐 문구·자리와 스크롤·주 버튼 모양·옛 색 값): 2026-11-19 에 `apps/web/e2e/` 를 찾아본 결과 걸리는 단언이 없다(동의 띠 문장·처음 안내 문단을 글자로 견주는 곳, `sticky`·스크롤 위치·버튼 모양·색 값을 견주는 곳이 없다). 작업 때 다시 찾아보고 있으면 5절 규칙대로 고친다.
  - `K` 를 바꾼 뒤 TC-007 이 쓰는 3차·2차 항목은 그대로 남는지 확인한다(TC-007 은 `consentReject` 를 쓰지 않는다).
- 명시적 제외: 앱 코드·`package.json`·ESLint 설정·표본 파일·`scripts/`(엔지니어 소유), CI workflow(TASK-0c), `firebase.json`·`.tool-versions`(바꿀 것 없음), `ultra.config.json`, 이벤트 허용 표와 1~3차 TC 의 기대값(처리 결과·이벤트·사전 등록·오류 문구).
- 건드리면 회귀 나는 것: `tsconfig.json` 의 include 가 `**/*.ts` 라 시험 파일의 타입 오류는 곧 typecheck 게이트 red 다. 1~3차 TC 의 기대 동작. 1~3차 시험의 기본 뷰포트 390×844(`playwright.config.ts`·`freshContext`).

## 3. 의존성

- 선행 task: TASK-0a(`THEME_TOKENS`·`contrastRatio`·`UX_KEYS` 새 속성 12개가 있어야 시험이 컴파일되고 단언에서 실패한다)
- 외부 자원·결정: asdf 의 `java zulu-21.54.109`(이미 `.tool-versions`), Playwright Chromium

## 4. 검증 기준

- [ ] V1: 저장소 루트에서 CIC-0020 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌리면 `apps/web/playwright-report.json` 에 TC-epic-20261119-001~009 가 각각 시험 이름 앞머리로 하나 이상 있다(integration 층). TC-001~006·008·009 는 모두 failed 이고 실패 원인이 `expect(...)` 단언이다(컴파일 오류·webServer 기동 실패·동작 시간 초과가 아니다). TC-007 은 승인된 테스트 계획이 `baseline: green` 을 단 TC 라 passed 다. 다른 TC 에는 green 예외가 없다.
- [ ] V2: `grep -c "UX_KEYS.epic20261119" apps/web/e2e/support.ts` 가 6 이상이고 `grep -cE "UX_KEYS.groupBuyOrderReconcilerI30(1(PricingLink|ConsentBanner|ConsentText|ConsentAccept|ConsentReject)|2ToolLink)" apps/web/e2e/support.ts` 가 0 이다.
- [ ] V3: TC-007 시험이 이 에픽 Key 를 쓰지 않는다. TC-007 은 `apps/web/e2e/acceptance/redesign-regression.spec.ts` 에 혼자 두고, `grep -c "TC-epic-20261119-007" apps/web/e2e/acceptance/redesign-regression.spec.ts` 가 1 이상, `grep -c "epic20261119" apps/web/e2e/acceptance/redesign-regression.spec.ts` 가 0, `grep -c "data-sdlc-consent" apps/web/e2e/acceptance/redesign-regression.spec.ts` 가 1 이상이다.
- [ ] V4: 이 task 가 더한 시험 파일의 `beforeAll`·`beforeEach`·`afterEach` 와 `apps/web/e2e/support.ts` 에 단언이 없다(`grep -n "expect(" apps/web/e2e/support.ts` 가 0줄이고 새 시험 파일의 `expect(` 줄이 모두 `test(` 몸 안이다).
- [ ] V5: `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이고, `git diff --stat epic/epic-20261119 -- apps/web/app apps/web/components apps/web/lib apps/web/test` 가 빈 출력이다(앱 코드와 표본을 건드리지 않았다).

## N. Notes

- stack_references: ~/.ai-config/references/infra/firebase-gcp.md, ~/.ai-config/references/infra/integrations.md
- 정본 사본: `context/TASK-0d.md`(테스트 계획 1·2·4·5절과 N절 가정, 이 에픽 Key, analytics-spec 1절 EVT 매개변수, ADR-0004 7절 CIC-0020).
- 이 task 가 머지된 뒤 TASK-1 이 머지되기 전까지 1~3차 인수 시험 가운데 동의 띠·머리줄 링크를 `K` 로 찾는 시험은 red 다(화면 Key 를 TASK-1 이 바꿔 단다). 인수 시험은 게이트에 들지 않는다. TC-007 은 그 사이에도 green 이다(`data-sdlc-consent` 속성과 바뀌지 않는 Key 만 쓴다).
- 1~3차 TC 는 이 에픽 TC 가 아니라 `authors` 에 적지 않았다. 고친 `K` 는 TASK-1 V1·TASK-2 V1 이 회귀로 확인한다.
- 테스트 계획 5절은 「그 요소를 바꾸는 task 가 같은 PR 에서 시험을 함께 고친다」 고 적었지만 시험 경로가 QA 소유라 엔지니어 PR 이 고칠 수 없다. 그래서 이 task 가 앞에서 고친다(3차 에픽 TASK-0d 와 같은 배치).
- 남은 위험: TC-002·005 의 본문 단언(대비 값, 격자 자리, Tab 순서)은 처음 단언(`consent_reject` 가 보인다)에서 red 라 구현 PR 에서 처음 검증된다. 재는 도우미(요소의 바탕, 고정 띠 모으기, Tab 기록)는 TC-007 이 쓰지 않아 3차 화면에서 한 번도 돌지 않는다. 도우미마다 3차 화면에서 값을 읽기만 하는 줄을 단언 앞에 두어 예외가 아니라 단언으로 실패하게 쓴다.
