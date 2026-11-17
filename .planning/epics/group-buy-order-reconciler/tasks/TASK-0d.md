<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: blocked
epic-key: group-buy-order-reconciler
task-id: TASK-0d
deps: [TASK-0a, TASK-0c]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-group-buy-order-reconciler-001, TC-group-buy-order-reconciler-002, TC-group-buy-order-reconciler-003, TC-group-buy-order-reconciler-004, TC-group-buy-order-reconciler-005, TC-group-buy-order-reconciler-006, TC-group-buy-order-reconciler-007, TC-group-buy-order-reconciler-008, TC-group-buy-order-reconciler-009, TC-group-buy-order-reconciler-010, TC-group-buy-order-reconciler-011, TC-group-buy-order-reconciler-012]
input-docs:
  - .planning/epics/group-buy-order-reconciler/brief.md
related:
  - .planning/epics/group-buy-order-reconciler/context/TASK-0d.md
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 시험과 실행 환경

## 1. 목적

lite 경로라 이 task 가 인수 시험과 그 실행 환경을 함께 쓴다. 테스트 계획의 자동 TC 12개(모두 Playwright integration)를 인수 시험으로 써서 TASK-0a 의 스텁 위에서 컴파일되고 assertion 으로 실패하게 하고, Firestore 에뮬레이터 안에서 돌 수 있게 저장소 루트의 런타임 판과 무시 목록을 깐다. 앱 뼈대·스텁(`apps/web`, `package.json` 의 `test:acceptance` 스크립트, `@playwright/test`·`iconv-lite` 의존성, `firestore.rules` 스텁)은 TASK-0a 가, 에뮬레이터 설정 `firebase.json` 은 TASK-0c 가 이미 만들었다.

- 연결되는 brief 능력: 테스트 계획 1·2·4절, ADR-0001 7절 CIC-0005, 연동 등록부 3절 「Firestore 에뮬레이터」
- 끝나면: 저장소 루트에서 asdf 가 Java 21 을 고르고, 에뮬레이터·시험이 남기는 파일이 `git status` 에 나오지 않는다. CIC-0005 명령이 TC-001~TC-012 를 돌려 모두 단언에서 실패하고, 구현 task(TASK-1·TASK-2)의 PR 이 그 시험으로 판정된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 저장소 루트 `.tool-versions`, `.gitignore`, `apps/web/e2e/**`, `apps/web/playwright.config.ts`
- `.tool-versions`: `java zulu-21.54.109` 한 줄(asdf 에 설치돼 있다. 워커 머신 기본 Java 는 17 이라 firebase-tools 15 가 돌지 않는다).
- `.gitignore`: `node_modules/`, `apps/web/.next/`, `apps/web/out/`, `firestore-debug.log`, `*-debug.log`, `apps/web/test-report.json`, `apps/web/acceptance-report.json`, `apps/web/playwright-report.json`, `apps/web/test-results/`, `apps/web/playwright-report/`. `firestore-debug.log` 가 빠지면 검증 worktree 에 추적 안 된 파일이 남는다(등록부 3절).
- `apps/web/playwright.config.ts`: `testDir: 'e2e'`, Chromium 하나, 뷰포트 390×844, `timezoneId: 'Asia/Seoul'`, `locale: 'ko-KR'`, `acceptDownloads: true`, `expect.timeout` 5000, 리포터 `[['list'], ['json', { outputFile: 'playwright-report.json' }]]`, `webServer` 는 `python3 -m http.server 4173 --directory out` 을 `http://127.0.0.1:4173` 으로 띄운다(`reuseExistingServer: false`).
- 인수 시험: `apps/web/e2e/` 에 TC 마다 시험을 둔다(`context/TASK-0d.md` 2절 TC 원문). 시험 이름 앞머리는 TC-ID 다(`test('TC-group-buy-order-reconciler-001 표본 대화로 사람별 주문표가 나온다', …)`). 요소는 `[data-ux-key="<Key>"]` 로 TASK-0a 의 `UX_KEYS` 값을 써서 찾는다. 묶음 안 데이터 행은 묶음으로 범위를 좁힌 뒤 글자로 찾는다. 이벤트는 `window.dataLayer` 의 `['event', 이름, 매개변수]` 항목으로 본다. `https://www.googletagmanager.com/gtag/js*` 는 route 로 빈 스크립트를 돌려준다. 에뮬레이터 REST 는 `http://127.0.0.1:8080/v1/projects/demo-gonggu-jangbu/databases/(default)/documents/preregistrations` 에 `Authorization: Bearer owner` 로 읽고, 시험 앞에 `DELETE http://127.0.0.1:8080/emulator/v1/projects/demo-gonggu-jangbu/databases/(default)/documents` 로 비운다.
- 표본 입력: `apps/web/test/fixtures/` 의 `products.txt`·`chat-android.txt`·`chat-ios.txt`·`not-kakao.txt`·`bank.csv` 는 TASK-0a 가 이미 머지했다. 시험은 읽기만 한다. `bank-euckr.csv` 는 파일을 두지 않고 시험 도우미가 `bank.csv` 를 `iconv-lite`(TASK-0a 가 의존성으로 설치)로 EUC-KR 바이트로 바꿔 `setInputFiles({ name: 'bank-euckr.csv', mimeType: 'text/csv', buffer })` 로 넣는다.
- 린트 경계: TASK-0a 의 ESLint 설정이 `e2e/` 에도 걸려 전역 `fetch`·`XMLHttpRequest` 를 막는다. 시험의 에뮬레이터 REST 호출은 Playwright 의 `request` 픽스처(`APIRequestContext`)로 한다. `eslint.config.mjs`·`package.json` 은 엔지니어 소유라 이 task 가 고치지 못한다.
- 명시적 제외: `firebase.json`(인프라 소유, TASK-0c), `apps/web/` 아래 e2e·Playwright 설정 밖의 파일(앱·스텁·`package.json`·ESLint 설정·표본 파일은 TASK-0a), `apps/web/test/acceptance/`(vitest 인수 시험은 없다), CI workflow(TASK-0c), `ultra.config.json`(S4a 가 이미 썼다. 고치지 않는다).
- 건드리면 회귀 나는 것: TASK-0a 의 린트·타입 검사(`tsconfig.json` 의 include 가 `**/*.ts` 라 시험·설정 파일도 `typecheck` 에 든다)와 TASK-0c 의 CI job. 시험 파일의 타입 오류는 곧 이 게이트 red 다.

## 3. 의존성

- 선행 task: TASK-0a(`apps/web` 앱과 스텁, `test:acceptance` 스크립트, `@playwright/test`·`iconv-lite` 의존성, `firestore.rules` 스텁, 표본 파일이 있어야 시험이 컴파일되고 단언에서 실패한다. 게이트·CI job 도 앱이 있어야 돈다), TASK-0c(`emulators:exec` 가 `firebase.json` 의 에뮬레이터 설정과 규칙 경로를 읽는다)
- 외부 자원·결정: asdf 의 `java zulu-21.54.109`, Playwright Chromium(`npx playwright install chromium`)

## 4. 검증 기준

- [ ] V1: 저장소 루트에서 `java -version` 출력에 `21.` 이 든다(`.tool-versions` 가 asdf 로 Java 21 을 고른다).
- [ ] V2: `grep -nx "java zulu-21.54.109" .tool-versions` 가 한 줄을 낸다.
- [ ] V3: `grep -nxE "firestore-debug.log|apps/web/out/|apps/web/playwright-report.json|apps/web/acceptance-report.json|apps/web/test-report.json|node_modules/" .gitignore` 가 여섯 줄을 낸다.
- [ ] V4: 저장소 루트에서 ADR-0001 7절 CIC-0005 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌리면 `apps/web/playwright-report.json` 에 TC-001~TC-012 가 각각 시험 이름 앞머리로 하나 이상 있고, 모두 failed 이며 실패 원인이 `expect(...)` 단언이다(컴파일 오류·webServer 기동 실패·`page.click` 시간 초과가 아니다). 각 시험은 스텁에 처음 닿는 자리를 `await expect(locator).toBeVisible()` 같은 단언으로 둔다.
- [ ] V5: 인수 시험 파일의 `beforeAll`·`beforeEach`·`afterEach` 는 페이지 열기·route·에뮬레이터 비우기만 하고 단언을 두지 않는다(`grep -n "expect(" apps/web/e2e/*.ts` 의 줄이 모두 `test(` 몸 안이다).
- [ ] V6: V4 를 돌린 뒤 저장소 루트에서 `git status --short` 에 `firestore-debug.log`·`apps/web/out/`·`apps/web/playwright-report.json`·`apps/web/acceptance-report.json` 이 나오지 않는다(이 task 의 무시 목록이 에뮬레이터·시험 산출물을 가린다).

## N. Notes

- stack_references: ~/.ai-config/references/infra/firebase-gcp.md, ~/.ai-config/references/infra/integrations.md
- 정본 사본: `context/TASK-0d.md`(테스트 계획 1·2·4절과 N절 가정, analytics-spec 1절 매개변수 값, ADR-0001 7절 CIC-0005, 등록부 3절).
- 테스트 계획 N절 가정: 옵션이 빈 상품표 행은 「옵션만으로 상품 찾기」 에 쓰지 않는다. 시험 기대값이 이 가정 위에 있다.
- TC-007·009·010·011·012 는 측정 ID 를 넣은 `build:acceptance` 빌드(TASK-0a 의 스크립트)에서만 이벤트를 관측한다.
- 순서: lite 규칙은 인수 시험을 쓰는 TASK-0a 의 deps 를 비우라고 했다. 이 에픽은 `authors`(인수 시험)를 이 task 로 옮겨 TASK-0a 를 deps 없는 첫 task 로 두었다. red-first 실행이 에뮬레이터로 감싸여 `firebase.json`(TASK-0c)과 Java 21(이 task)을 먼저 요구하고, 게이트(`npm --prefix apps/web ...`)가 앱(TASK-0a)을 먼저 요구해서다. 이 task 는 full 경로의 TASK-0b 에 해당하고 TASK-0a → TASK-0c → TASK-0d 순으로 돈다(INDEX N절).
- 에뮬레이터가 실제로 Java 21 로 뜨고 `firestore-debug.log` 가 무시되는지는 V4·V6 이 확인한다(앱·`firebase.json` 이 있어야 돌릴 수 있다).

### blocked 사유 (2026-11-16)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 게이트가 앱 디렉터리를 전제하는데 이 task 범위는 앱 디렉터리를 바꿀 수 없음. 게이트 red인 채 머지할지 사람이 정해야 함. · 세션 b51ed8ea-7cb4-471f-9353-d086a4cf913e · 기록: ultra_run_one (2026-11-16)
