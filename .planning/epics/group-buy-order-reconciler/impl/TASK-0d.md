---
doc-type: impl
epic-key: group-buy-order-reconciler
task-id: TASK-0d
created: 2026-11-16
status: draft
---

# TASK-0d 구현 문서: 인수 시험과 실행 환경

## 판정 요약

- 지금 판정할 것: 없음. 앞 판에서 막혔던 "게이트가 앱 디렉터리를 전제한다" 는 TASK-0a(앱 뼈대)와 TASK-0c(에뮬레이터 설정)가 epic 에 머지되고 하네스가 그 끝을 이 가지에 합쳐 풀렸다. 게이트 다섯 개가 green 이다.
- 앞 판의 `scope_violation` 근거(`.planning/ultra-logs/*` 세 파일, Product `discoveries.md`)는 이 PR diff 에 없다. 이 가지가 epic 대비 바꾸는 파일은 아래 1절 목록뿐이다(`git diff --stat origin/epic/group-buy-order-reconciler`).
- 루트 `.tool-versions`·`.gitignore` 는 QA 소유 밖이라 하네스 수리 세션이 별도 PR(#4)로 epic 에 먼저 머지했고 이 가지는 그 epic 끝을 합쳤다(4c7d3db). 그래서 두 파일은 이 PR diff 에 없다. V1·V2·V3·V6 은 epic 에 있는 두 파일로 확인했다.
- 미결 사안: 없음.
- 가정: task 2절이 Playwright 설정에 적지 않은 `workers: 1` 을 더했다. TC-008·011 이 같은 Firestore 에뮬레이터를 비우고 읽어서 병렬로 돌면 서로의 문서를 지운다.
- 작은 변경 예외: batch 가 하나이고 바꾸는 파일이 시험 묶음 하나라 impl-plan·impl-worker subagent 없이 워커 세션이 직접 썼다.

## 1. 범위

- `.tool-versions`: `java zulu-21.54.109` 한 줄. 이 PR 이 아니라 PR #4 로 epic 에 들어갔다.
- `.gitignore`: task 2절 목록 열 줄. 이 PR 이 아니라 PR #4 로 epic 에 들어갔다.
- `apps/web/playwright.config.ts`: `testDir: 'e2e'`, Chromium 하나(뷰포트 390×844), `timezoneId: 'Asia/Seoul'`, `locale: 'ko-KR'`, `acceptDownloads: true`, `expect.timeout` 5000, 리포터 list·json(`playwright-report.json`), `webServer` 는 `npm run build:acceptance && python3 -m http.server 4173 --directory out`(`reuseExistingServer: false`, `timeout` 300초), `workers: 1`.
- `apps/web/e2e/support.ts`: 공용 도우미. 단언을 두지 않는다. UX Key 는 `lib/ux-keys.ts` 의 `UX_KEYS` 값을 쓴다. 에뮬레이터 REST 는 Playwright `request` 픽스처로 부른다(전역 `fetch` 금지 린트 경계). `bank-euckr.csv` 는 `iconv-lite` 로 `bank.csv` 를 EUC-KR 로 바꾼 버퍼다.
- `apps/web/e2e/acceptance/ledger.spec.ts`: TC-001~006.
- `apps/web/e2e/acceptance/privacy-analytics.spec.ts`: TC-007·009·010·012.
- `apps/web/e2e/acceptance/pricing.spec.ts`: TC-008·011.
- 시험 파일은 `e2e/` 바로 아래가 아니라 `e2e/acceptance/` 에 둔다. 아래 「red_first_missing 다시 연 판」 참조.
- 바꾸지 않은 것: `firebase.json`, `apps/web/` 아래 e2e·Playwright 설정 밖 파일(앱·스텁·`package.json`·ESLint 설정·표본 파일), CI workflow, `ultra.config.json`.

## 2. batch

- batch 1: Playwright 설정과 인수 시험 12개. 커밋 하나.

## 3. 시험 설계

- 요소는 `[data-ux-key="<Key>"]` 로 찾고 묶음 안 데이터 행은 묶음으로 좁힌 뒤 글자로 찾는다. 행 순서는 조각들이 그 순서로 나오는지 보는 정규식(`inOrder`)으로 본다. DOM 구조를 가정하지 않으려는 것이다.
- 각 시험은 스텁에 처음 닿는 자리를 `await expect(locator).toBeVisible()` 로 둔다. 그래서 스텁 위에서는 클릭 시간 초과가 아니라 단언으로 실패한다.
- 훅(`beforeEach`)은 gtag route·페이지 열기·에뮬레이터 비우기만 한다. 요청을 기록해야 하는 TC-007·008 나·012 는 기록을 켠 뒤 시험 몸 안에서 페이지를 연다.
- 파일 고르기 요소가 `input` 이면 `setInputFiles`, 버튼이면 파일 선택 창(`filechooser`)으로 넣는다. 화면 명세가 `chat_file`·`bank_file` 을 버튼으로 적어서다.
- 열 고르기는 묶음 안 `select` 가 있으면 `selectOption`, 없으면 `combobox`·`option` 역할로 고른다(shadcn Select 대비).
- 이벤트는 `window.dataLayer` 의 `['event', 이름, 매개변수]` 항목으로 보고 `expect.poll` 로 기다린다. 매개변수가 없으면 빈 객체로 본다(TC-011).
- 오늘 날짜(TC-004 파일 이름)는 `Asia/Seoul` 기준 `YYYYMMDD` 다.
- 옵션별 발주 수량과 CSV 둘째 묶음은 순서를 보지 않는다(테스트 계획 N절).

## 4. 검증 매핑

| V | 방법 | 결과 |
|---|---|---|
| V1 | 저장소 루트에서 `java -version` | `openjdk version "21.0.13.0.3"`, `Zulu21.54+109-CA` |
| V2 | `.tool-versions` 에서 `java zulu-21.54.109` 전체 줄 찾기 | 1줄 |
| V3 | `.gitignore` 에서 여섯 패턴 전체 줄 찾기 | 6줄 |
| V4 | 저장소 루트에서 CIC-0005 명령 그대로 | `playwright-report.json` 에 TC-001~TC-012 각 1건, 12건 모두 failed. 오류 메시지 24줄(시험마다 2줄)이 모두 `expect(locator)` 로 시작하고 passed·skipped·timedOut·interrupted 는 0건 |
| V5 | `e2e/*.ts` 의 `expect(` 위치 | `support.ts` 0건. 세 spec 파일의 `expect(` 는 모두 `test(` 몸 안이다. 훅은 `routeGtag`·`page.goto`·`clearEmulator` 만 부른다 |
| V6 | V4 뒤 `git status --short` | `apps/web/e2e/`·`apps/web/playwright.config.ts`(커밋 전)만 나온다. `firestore-debug.log`·`apps/web/out/`·`apps/web/playwright-report.json`·`apps/web/acceptance-report.json` 은 `--ignored` 에서만 보인다 |

## 6. 자가검증 기록

| batch | 테스트 | 게이트 | 비고 |
|---|---|---|---|
| 1 | `apps/web/e2e/ledger.spec.ts`(TC-group-buy-order-reconciler-001 표본 대화로 사람별 주문표가 나온다, TC-group-buy-order-reconciler-002 확정할 수 없는 메시지가 원문과 함께 「확인 필요」에 보인다, TC-group-buy-order-reconciler-003 지원하지 않는 txt 는 오류와 지원 형식이 보인다, TC-group-buy-order-reconciler-004 내려받은 CSV 에 사람별 행과 옵션별 합계가 있다, TC-group-buy-order-reconciler-005 표본 거래내역을 넣으면 네 갈래로 나뉜다, TC-group-buy-order-reconciler-006 주인 없는 입금을 미입금 주문자에게 이으면 상태가 바뀐다), `apps/web/e2e/privacy-analytics.spec.ts`(TC-group-buy-order-reconciler-007 처리 중 파일 내용이 네트워크로 나가지 않는다, TC-group-buy-order-reconciler-009 대화 처리와 내려받기 이벤트가 정해진 매개변수로 한 번씩 난다, TC-group-buy-order-reconciler-010 입금 대조와 거래내역 실패 이벤트가 정해진 매개변수로 난다, TC-group-buy-order-reconciler-012 동의 전이나 거절 뒤에는 GA4 를 부르지 않는다), `apps/web/e2e/pricing.spec.ts`(TC-group-buy-order-reconciler-008 가격 안내에서 이메일을 내면 등록 완료가 보인다, TC-group-buy-order-reconciler-011 가격 안내 열람과 사전 등록 이벤트가 난다) | `GATE_VERIFY_RESULT=green checks=5 sha=7bddf74` | 스텁 위 red-first: CIC-0005 로 12건 모두 단언 실패 |

- 실행 메모: 첫 CIC-0005 실행은 8080·4173 포트가 다른 프로세스에 잡혀 에뮬레이터가 뜨지 않았다. 그때 포트를 4179 로 잠깐 바꿔 Playwright 만 돌려 같은 결과(12건 단언 실패)를 봤고 설정은 4173 으로 되돌렸다. 조금 뒤 다시 돌린 CIC-0005 는 포트가 비어 명령 그대로 돌았고 위 V4 는 그 결과다.
- 자율 리뷰 반영(커밋 둘째): TC-003 오류 문구를 정확 일치에서 포함으로 바꿨다(TC 원문이 「보인다」). 옵션별 발주 수량 정규식의 상품·옵션 사이를 공백만에서 숫자 아닌 글자 6자까지로 넓혔다. 제목은 heading 역할 대신 글자 일치로 찾는다. TC-002 의 「배」 는 낱말 단위로 좁혔다. 열 고르기 도우미는 묶음이 나타날 때까지 기다린다. TC-010 은 붙여 넣은 뒤 칸을 벗어나게 하고 끝에 `bank_parse_failed` 건수를 다시 본다. TC-008 가에서 수신처 경로 요청이 한 건 이상 있는지 양성 대조를 더해 나의 「0건」 단언이 빈 단언이 되지 않게 했다.
- 리뷰 반영 뒤 확인: 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5`. CIC-0005 는 세 번 다시 돌렸으나 8080·4400 포트를 다른 프로세스가 잡아 에뮬레이터가 뜨지 않았다(한 번은 뜬 직후 `An unexpected error` 로 끝났다). 그래서 포트를 4179 로 잠깐 바꿔 Playwright 만 돌렸고 12건 모두 failed, 오류 메시지 24줄 모두 `expect(locator)`, passed·skipped·timedOut 0건이었다. 설정은 4173 으로 되돌렸다. V4 의 CIC-0005 그대로 실행 결과는 리뷰 반영 전 판이다(바뀐 곳은 모두 첫 단언 뒤라 스텁 위 결과에는 영향이 없다).
- 리뷰가 남긴 한계: 스텁 위에서는 12건 모두 첫 단언에서 멈춰 그 뒤의 도우미(행 찾기·고르기·파일 선택 창·CSV 파싱·dataLayer 읽기)는 실제 DOM 에서 돈 적이 없다. 구현 task 가 green 으로 가는 길에서 처음 돈다.
- 실수로 저장소 루트에서 설정 없이 `playwright test` 를 한 번 돌려 루트에 `test-results/` 가 생겼다. `git add` 뒤 `git rm -r -f` 로 지웠다.

### epic 합친 뒤 다시 확인 (2026-11-17, head 4c7d3db)

- 남은 일은 V4·V5 확인이었다. 시험 코드는 8d4a9bf 뒤로 바뀌지 않았고 이번에도 고치지 않았다.
- V1: 저장소 루트 `java -version` 이 `openjdk version "21.0.13.0.3"`, `Zulu21.54+109-CA` 를 냈다.
- 게이트 래퍼: `GATE_VERIFY_RESULT=green checks=5 sha=4c7d3db`.
- 처음 돌린 시험은 Chromium 판(1255)이 이 기기에 없어 브라우저 띄우기에서 12건이 실패했다. 단언 실패가 아니라 환경 문제라 `npm --prefix apps/web exec -- playwright install chromium` 으로 받았다(task 3절 외부 자원).
- V4: CIC-0005 명령 그대로는 세 번 모두 에뮬레이터가 뜨지 못했다. 두 번은 `Port 8080 is not open`(4400·4500 도 잡힘), 한 번은 포트 확인을 지난 뒤 `firestore-debug.log` 에 `java.net.BindException: Address already in use` 를 남기고 끝났다. 이 기기에 앞 세션이 남긴 에뮬레이터가 떠 있는 것으로 보고, 워커는 프로세스를 끌 수 없다. 감싸기 없이 `test:acceptance` 를 돌렸을 때는 4173 을 다른 프로세스가 잡아 webServer 가 뜨지 않았다. 그래서 앞 판처럼 설정 포트를 4179 로 잠깐 바꿔 `out/`(바로 앞 `build:acceptance` 결과)에 Playwright 만 돌렸고 설정은 4173 으로 되돌렸다(커밋에 포트 변경 없음).
- V4 결과(`apps/web/playwright-report.json`): TC-001~TC-012 각 1건, `unexpected` 12·`expected` 0·`skipped` 0·`flaky` 0. 오류 메시지 24줄(시험마다 2줄)이 모두 `expect(` 로 시작한다. 첫 실패 자리는 스텁에 처음 닿는 `toBeVisible()` 단언이다.
- V5: `support.ts` 의 `expect(` 0건. 세 spec 파일의 `expect(` 줄은 모두 `test(` 와 그 닫는 `});` 사이에 있다. 훅은 `routeGtag`·`page.goto`·`clearEmulator` 만 부른다.
- V6: 위 실행 뒤 `git status --short` 는 빈 출력이다(루트 `test-results/` 는 루트에서 잘못 부른 `npx playwright test` 가 남긴 것이라 지웠다). `firestore-debug.log`·`apps/web/out/`·`apps/web/playwright-report.json`·`apps/web/acceptance-report.json` 은 `--ignored` 에서만 보인다.
- 한계: CIC-0005 명령 그대로의 실행(에뮬레이터 안)은 이번 판에서 확인하지 못했다. 스텁 위에서는 모든 시험이 에뮬레이터 REST 를 부르기 전 첫 단언에서 멈춘다. `pricing.spec.ts` 의 `beforeEach` 만 `clearEmulator` 를 부르는데 이번 실행에서 그 훅이 실패하지 않았다. `request.delete` 는 상태 코드로 던지지 않아서 8080 에서 무언가 연결을 받았다는 것까지만 알 수 있고 그것이 Firestore 에뮬레이터였는지는 확인하지 못했다. 에뮬레이터 안 실행은 검증의 tc_runners 가 다시 돈다.
- PR #2 본문에는 두 루트 파일을 더한다고 적힌 앞 판 서술이 남아 있을 수 있다. 무인 워커는 게시한 본문을 고치지 않아 이 문서에 사실을 적는다.

### red_first_missing 다시 연 판 (2026-11-17, head 5a31824 위)

- 막힌 까닭: 검증 하네스의 「인수 시험을 뺀 실행」 은 `apps/web` 에서 `vitest run --exclude "**/acceptance/**" --exclude "**/node_modules/**" --exclude ".worktrees/**"` 를 돈다. 시험 파일이 `e2e/*.spec.ts` 에 있어 이 제외에 걸리지 않았고 vitest 가 Playwright 시험을 읽다 로딩 실패를 냈다(근거의 `exclude_failed` 세 줄). 또 저장소에 `ultra.config.json` 이 없어 하네스가 추론한 Playwright 실행은 인수 시험 디렉터리를 `e2e/acceptance` 로 넘긴다. 그 디렉터리가 없어 인수 실행 TC 수가 0(`counts: {}`)이었다.
- 고친 것 (1) 세 spec 파일을 `apps/web/e2e/acceptance/` 로 옮겼다. 시험 몸은 그대로고 `support` import 경로만 `../support` 로 바뀌었다. `testDir: 'e2e'` 는 그대로라 CIC-0005 의 `playwright test` 도 같은 12건을 돈다.
- 고친 것 (2) `playwright.config.ts` 의 `webServer` 가 서버를 띄우기 전에 `npm run build:acceptance` 를 돈다(`timeout` 300초). 하네스 추론 실행에는 준비 빌드가 없어 `out/` 이 없거나 게이트의 일반 빌드(측정 ID 없음)로 남는다. 그러면 webServer 가 404 로 뜨지 못하거나 이벤트 TC 가 구현 뒤에도 측정 ID 없이 돈다. 대가로 CIC-0005 경로에서는 빌드를 두 번 한다. 가정: task 2절은 webServer 명령을 `python3 -m http.server ...` 하나로 적었는데 앞에 빌드를 붙였다.
- 고친 것 (3) `support.ts` 의 `clearEmulator`·`readPreregistrations` 가 연결 오류를 삼킨다. 하네스 추론 실행은 에뮬레이터로 감싸지 않아서 `beforeEach` 의 `request.delete` 가 연결 거부 예외를 던지면 TC-008·011 이 단언이 아니라 예외로 red 가 된다. 에뮬레이터가 없으면 읽기는 빈 목록을 내 TC-008 의 `toHaveLength(1)` 단언에서 실패한다.
- 게이트 래퍼: `GATE_VERIFY_RESULT=green checks=5`(cut base `origin/epic/group-buy-order-reconciler`).
- 인수 시험을 뺀 실행(하네스와 같은 제외 세 개, `apps/web` 에서 `npx vitest run`): 시험 파일 1개, 4건 통과(`lib/ux-keys.test.ts`).
- 인수 실행(하네스 추론과 같은 꼴, 에뮬레이터 없이 `apps/web` 에서 `npx playwright test e2e/acceptance`): `playwright-report.json` 의 `expected` 0·`unexpected` 12·`skipped` 0·`flaky` 0, 최상위 `errors` 빈 배열. 오류 메시지 24줄(시험마다 2줄)이 모두 `Error: expect(locator)` 로 시작한다. TC-001~TC-012 각 1건.
- V4 CIC-0005 그대로: 이번에도 `Port 8080 is not open on 127.0.0.1` 로 에뮬레이터가 뜨지 못했다. 이 기기에 남은 다른 에뮬레이터가 포트를 잡고 있고 워커는 프로세스를 끌 수 없다. 스텁 위 시험은 에뮬레이터 REST 에 닿기 전 첫 단언에서 멈추므로 위 인수 실행 결과와 같을 것으로 보지만 감싼 실행 그대로는 확인하지 못했다.
- V5: `support.ts` 의 `expect(` 0건. 훅은 이번에도 `routeGtag`·`page.goto`·`clearEmulator` 만 부른다. 시험 파일이 `e2e/acceptance/` 로 내려가 V5 의 `apps/web/e2e/*.ts` 꼴은 `apps/web/e2e/acceptance/*.ts` 로 읽는다.

| batch | 테스트 | 게이트 | 비고 |
|---|---|---|---|
| 2 | `apps/web/e2e/acceptance/ledger.spec.ts`(TC-group-buy-order-reconciler-001 표본 대화로 사람별 주문표가 나온다, TC-group-buy-order-reconciler-002 확정할 수 없는 메시지가 원문과 함께 「확인 필요」에 보인다, TC-group-buy-order-reconciler-003 지원하지 않는 txt 는 오류와 지원 형식이 보인다, TC-group-buy-order-reconciler-004 내려받은 CSV 에 사람별 행과 옵션별 합계가 있다, TC-group-buy-order-reconciler-005 표본 거래내역을 넣으면 네 갈래로 나뉜다, TC-group-buy-order-reconciler-006 주인 없는 입금을 미입금 주문자에게 이으면 상태가 바뀐다), `apps/web/e2e/acceptance/privacy-analytics.spec.ts`(TC-group-buy-order-reconciler-007 처리 중 파일 내용이 네트워크로 나가지 않는다, TC-group-buy-order-reconciler-009 대화 처리와 내려받기 이벤트가 정해진 매개변수로 한 번씩 난다, TC-group-buy-order-reconciler-010 입금 대조와 거래내역 실패 이벤트가 정해진 매개변수로 난다, TC-group-buy-order-reconciler-012 동의 전이나 거절 뒤에는 GA4 를 부르지 않는다), `apps/web/e2e/acceptance/pricing.spec.ts`(TC-group-buy-order-reconciler-008 가격 안내에서 이메일을 내면 등록 완료가 보인다, TC-group-buy-order-reconciler-011 가격 안내 열람과 사전 등록 이벤트가 난다) | `GATE_VERIFY_RESULT=green checks=5` | 경로 이동과 에뮬레이터 호출 감싸기. 스텁 위 12건 모두 단언 실패 |
