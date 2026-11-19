<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: epic-20261119
task-id: TASK-0d
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-0d.md
related:
  - .planning/epics/epic-20261119/context/TASK-0d.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 재디자인 인수 시험(TC-001~009)과 1~3차 인수 시험 도우미 맞춤

## 판정 요약

- 만드는 것: 인수 시험 새 파일 넷(`redesign-regression`·`redesign-theme`·`redesign-layout`·`redesign-analytics` `.spec.ts`)과 `support.ts` 의 Key 맞춤·측정 도우미. TC-001~006·008·009 는 3차 화면 위에서 `expect` 단언 실패로 red, TC-007 은 green 이다.
- 지금 판정할 것: task V·brief·테스트 계획과 다르게 가는 결정은 없다. 무인 경로라 아래 가정을 관습적으로 골랐고 근거는 1절에 있다.
  - A3: 「보이는 컨트롤」 은 `chat_file` Key 요소 그 자체다.
  - A4: TC-002 의 「설명 문장」 은 결과 전표 안에서 직접 글자가 10자 이상인 첫 요소다(문구를 test-plan 이 적지 않았다).
  - A8: TC-009 「다시 열어도 늘지 않는다」 는 다시 연 페이지의 `footer_first_visit` 이 0건이라는 뜻이다.
  - A9: TC-007 의 기대값 상수는 1~3차 시험 파일에서 복사한다(시험 파일끼리 import 할 수 없다).
- 남은 위험:
  - red·green 실측은 CIC-0020 환경(에뮬레이터·Java·Chromium)이 있어야 한다. 없으면 V1 은 미확인으로 남고 워커는 typecheck·lint·grep 까지만 확인한다.
  - TC-002·005 의 본문 단언(대비 값, 격자 자리, Tab 순서)은 구현 PR 에서 처음 검증된다. 도우미는 3차 화면에서 값을 읽는 줄로만 돌려 본다.
  - V2~V4 의 grep 은 CI 에 상시 검사로 걸려 있지 않다. 워커가 batch 마다 돌려 6절에 적는다.
  - Product `pipeline.yaml` 의 `trace.test_roots` 가 템플릿 기본값이라는 요청(테스트 계획 N절)은 이 task 가 못 고친다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 쓸 수 있는 코드 경로는 `apps/web/e2e/acceptance/redesign-*.spec.ts` 와 `apps/web/e2e/support.ts` 뿐이다. 새 도우미 파일을 만들지 않고 모든 도우미를 `support.ts` 에 둔다. `playwright.config.ts` 는 바꿀 것이 없다(뷰포트·`colorScheme` 은 컨텍스트 옵션으로 준다).
- A2: TC 하나는 `test()` 하나다. 뷰포트·테마·화면은 시험 안에서 for 로 돈다(1~3차 시험과 같다). JSON 리포트에 TC 당 한 줄이 나와 V1 의 「각각 하나 이상」 에 맞고, 대가는 첫 실패가 뒤 경우를 가린다는 것이다. 느린 시험은 `test.slow()` 나 `test.setTimeout(180_000)` 을 건다.
- A3: 「보이는 컨트롤」 은 `ux(page, K.chatFile)` 이다. 근거는 task 2절 「3차 코드에서 `chat_file` Key 는 보이는 버튼에 달려 있다」 다. 도우미를 따로 늘리지 않는다. 구현이 숨은 input 에 Key 를 달면 `toBeVisible()` 이 red 라 TASK-1 이 알게 된다.
- A4: TC-002 본문 글자색은 두 곳이다. 주문 행은 `ux(order).getByText('사과 5kg').first()`, 대조 설명 문장은 `proseColors(ux(page, K.reconcileSection))`(직접 글자가 10자 이상인 첫 요소의 글자색과 바탕)다. 전표 제목 같은 짧은 글자가 걸리지 않게 10자 문턱을 쓴다.
- A5: TC-002 의 키보드 포커스는 `bank_file` 에서 Tab(최대 20번)으로 `bank_paste` 에 닿게 하고, 못 닿으면 Shift+Tab 으로 같은 횟수를 시도한다. 칸 순서가 바뀌어도 흔들리지 않게 하려는 것이다. 못 닿으면 `false` 라 `toBe(true)` 단언이 red 다.
- A6: TC-005 의 Tab 기록은 `<body>` 맨 앞에 크기 0 임시 요소(`tabindex=-1`)를 꽂아 포커스한 뒤 Tab 을 누르는 방식으로 시작하고, 끝나면 임시 요소를 지운다. 문서 맨 앞에서 시작하는 가장 결정적인 방법이다.
- A7: TC-008 의 사전 등록 요청 「정확히 한 번」 은 `OPTIONS` 를 뺀 요청 수다. `RequestRecord` 에 `method` 칸을 더한다(기존 소비처는 그대로다).
- A8: TC-009 컨텍스트 1 의 「다시 열어도 늘지 않는다」 는 같은 주소를 다시 연 페이지의 `footer_first_visit` 이 0건이라는 뜻이다(새 페이지는 dataLayer 가 비어 시작하므로 다시 보내면 1건이 된다).
- A9: TC-007 기대값은 `ledger.spec.ts`·`i2-ledger.spec.ts`·`i3-sheet.spec.ts`·`i3-bank.spec.ts` 의 상수를 새 파일에 복사한다. 시험 파일끼리 import 하면 Playwright 가 `test()` 를 다시 등록해 오류를 낸다. 기존 시험을 건드리지 않으려고 `support.ts` 로 옮기지 않고 복사를 고른다.
- A10: 색 비교는 `getComputedStyle` 의 `rgb`·`rgba` 만 읽는다(알파는 보지 않는다). 모르는 꼴은 `unparsed:<원문>` 이 되어 기대값과 다르게 비교되고, `contrastRatio` 가 던지는 `RangeError` 는 `contrastOf` 가 삼켜 0 을 돌려준다. 예외가 아니라 단언으로 red 가 되게 하려는 것이다.
- A11: 공통 도우미·`beforeEach` 에는 단언이 없다. 시험 파일 최상위에도 `expect(` 가 든 함수를 두지 않는다(보조 함수는 `test()` 콜백 안 클로저로만 둔다). `beforeEach` 는 TC-008 이 있는 파일에서 `clearEmulator(request)` 만 한다.
- A12: `ui_lint` 의 `design_color_drift` 때문에 새 파일의 색 글자는 DESIGN.md 의 네 값(`#6A2A8A`·`#C9A3F0`·`#EAE4F2`·`#17131F`)뿐이다. 옛 색 여섯은 채널 숫자 묶음이고 hex 는 바로 윗줄 `//` 주석에 둔다. 색 파서·색상각 계산은 채널 숫자로만 하고, 정규식에도 `rgb(`·`hsl(` 글자가 붙어 나오지 않게 `rgba?\(` 꼴로 쓴다.

## 2. 영향 파일

탐색 메모: graphify MCP 연결 실패와 재귀 grep 차단 때문에 단일 파일 Read·Grep 으로 확인했다. 수정 파일과 참고 파일은 실재를 확인했고, 신규 파일 넷은 1~3차 시험 파일 열 개가 있는 같은 디렉토리에 둔다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/e2e/support.ts` | 수정 | `K` 여섯 항목을 이 에픽 Key 로 바꾸고(갈래 1), 새 Key 여섯과 컨텍스트·측정·분석 도우미를 더한다. `UX_KEYS` 직접 호출은 이 파일뿐이다 | read |
| `apps/web/e2e/acceptance/redesign-regression.spec.ts` | 신규 | TC-007(baseline green) 혼자 둔다 | read |
| `apps/web/e2e/acceptance/redesign-theme.spec.ts` | 신규 | TC-001·002 색·대비·대조 상태 | read |
| `apps/web/e2e/acceptance/redesign-layout.spec.ts` | 신규 | TC-003·004·005·006 첫 화면·고정 띠·넓은 화면 격자·머리줄 링크 | read |
| `apps/web/e2e/acceptance/redesign-analytics.spec.ts` | 신규 | TC-008·009 이벤트·화면 경로·수집 항목·꼬리말 첫 방문 | read |

확인한 근거(읽기만 한 파일):

- `apps/web/lib/ux-keys.ts` 97~110줄에 `epic2026111901…`(SiteHeader·Brand·PricingLink·PageBody·ValueLine·ConsentBanner·ConsentText·ConsentAccept·ConsentReject)와 `epic2026111902…`(SiteHeader·Brand·ToolLink) 열두 속성이 있다. task 가 적은 이름과 같다.
- `apps/web/lib/theme/tokens.ts`: `THEME_TOKENS` 는 이미 값이 채워져 있고(스텁 아님) `contrastRatio` 는 `#RRGGBB` 가 아니면 `RangeError` 를 던진다(A10).
- `apps/web/playwright.config.ts`: `testDir: 'e2e'`, `workers: 1`, 기본 뷰포트 390×844, `expect` 5초. `browser.newContext()` 는 프로젝트 `use` 를 받지 않는다.
- `apps/web/test/fixtures/` 에 `bank.csv`·`chat-android.txt`·`products.txt`·`i2/form-responses.csv`·`i3/bank-kakaobank.csv` 가 있다.
- 1~3차 시험 열 파일은 `K` 로만 Key 요소를 찾는다(`UX_KEYS` 직접 호출 0). 갈래 2~5 재탐색(`sticky|fixed|position|scrollY|#RRGGBB|방문 통계|분석 쿠키|EmptyGuide|toHaveCSS|getComputedStyle|backgroundColor|처음 안내`)은 걸리는 줄이 없었다(`boundingBox`·`scrollIntoViewIfNeeded` 는 자리·스크롤 단언이 아니다).

**손대지 말 것**:

- 앱 코드(`apps/web/app`·`components`·`lib`·`test`)와 `package.json`·ESLint 설정·표본 파일·`scripts/`·CI workflow·`firebase.json`·`.tool-versions`·`ultra.config.json`. 앱 코드는 읽지도 않는다.
- 1~3차 시험 파일 열 개 본문(갈래 2~5 에 걸리는 줄이 없으므로 고치지 않는다)과 `support.ts` 의 `EVENT_PARAMS`·`BANK_ERROR_TEXT`·`freshContext` 및 기존 도우미. 이벤트 허용 표에 이름·키를 더하지 않는다.
- 1~3차 TC 의 기대값(처리 결과·이벤트·사전 등록·오류 문구)과 기본 뷰포트 390×844.

## 3. Commit 로드맵

일곱 batch 다. 1 → 2 → 3 → 4 → 5 → 6 → 7 순서로 이어 간다(앞 batch 가 `support.ts` 에 더한 도우미를 뒤 batch 가 쓴다). 모든 batch 의 검증에 `npm --prefix apps/web run typecheck` 와 `lint`(종료 코드 0)와 `support.ts` 의 `expect(` 0줄 확인(Grep `expect\(`)이 들어간다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | `K` 를 이 에픽 Key 로 맞추고 새 Key·컨텍스트·표본 도우미를 더한다 | `apps/web/e2e/support.ts` | V2 두 grep(6 이상 / 0), typecheck·lint, 갈래 2~5 재탐색 결과 기록 |
| 2 | TC-007 회귀 시험(baseline green) | `apps/web/e2e/acceptance/redesign-regression.spec.ts` | V3 세 grep과 `K.` 금지 grep, typecheck·lint, CIC-0020 가능하면 TC-007 두 뷰포트 passed |
| 3 | 색 재는 도우미와 TC-001 | `apps/web/e2e/support.ts`, `apps/web/e2e/acceptance/redesign-theme.spec.ts` | typecheck·lint, `expect(` 0, TC-001 이 3차 화면에서 `expect` 단언 실패 |
| 4 | 키보드 포커스 도우미와 TC-002 | `apps/web/e2e/support.ts`, `apps/web/e2e/acceptance/redesign-theme.spec.ts` | typecheck·lint, TC-002 가 첫 단언(`consent_reject` 가 보인다)에서 단언 실패 |
| 5 | 상자·고정 띠 도우미와 TC-003·004 | `apps/web/e2e/support.ts`, `apps/web/e2e/acceptance/redesign-layout.spec.ts` | typecheck·lint, TC-003·004 단언 실패 |
| 6 | Tab 기록 도우미와 TC-005·006 | `apps/web/e2e/support.ts`, `apps/web/e2e/acceptance/redesign-layout.spec.ts` | typecheck·lint, TC-005·006 단언 실패 |
| 7 | 분석·경로·수집 도우미와 TC-008·009 | `apps/web/e2e/support.ts`, `apps/web/e2e/acceptance/redesign-analytics.spec.ts` | typecheck·lint, V4 의 최상위 함수 grep, TC-008·009 단언 실패, 마지막에 V5 `git diff --stat` 빈 출력 |

batch 별 작업 명세(코드 모양은 워커가 `support.ts` 의 기존 스타일을 따라 쓴다).

**공통 규칙**: 새 시험은 `@playwright/test` 와 `../support` 에서만 가져온다. 시험 몸 안 순서는 (가) 3차 Key 로 3차 화면이 떴는지 `toBeVisible()` → (나) 그 화면에서 새 도우미를 값만 읽게 부르는 줄(단언 없음. 반환값을 쓰지 않는 `await helper(...)` 문장 한 줄이다. 변수에 담으면 미사용 변수 lint 가 걸린다) → (다) 이 에픽 Key 가 보이는지 `toBeVisible()` → (라) 본문 단언이다. (나)가 도우미를 3차 화면에서 한 번 돌려, 도우미 자체의 예외를 V1 의 「실패 원인이 `expect`」 검사가 잡게 한다. 이 에픽 Key 는 `K.consentBanner` 처럼 `K` 속성으로만 쓰고 `UX_KEYS` 를 직접 부르지 않는다.

**Batch 1 (`support.ts`)**

- `K` 의 `pricingLink`·`consentBanner`·`consentText`·`consentAccept`·`consentReject` 값을 `UX_KEYS.epic2026111901PricingLink`·`…ConsentBanner`·`…ConsentText`·`…ConsentAccept`·`…ConsentReject` 로, `toolLink` 를 `UX_KEYS.epic2026111902ToolLink` 로 바꾼다. 속성 이름은 그대로라 1~3차 시험 열 파일의 호출부는 고칠 곳이 없다. 이 여섯 줄 위 주석(「3차 Key …」)을 「이 에픽 Key 로 바꾼 여섯」 으로 갈라 쓴다. 옛 속성 이름 문자열 `groupBuyOrderReconcilerI301(PricingLink|Consent…)`·`…I302ToolLink` 는 이 파일에 한 줄도 남기지 않는다(주석에도).
- 새 속성 여섯을 `K` 에 더한다: `siteHeader`(`epic2026111901SiteHeader`)·`brand`(`…Brand`)·`pageBody`(`…PageBody`)·`valueLine`(`…ValueLine`)·`pricingSiteHeader`(`epic2026111902SiteHeader`)·`pricingBrand`(`…Brand`). 이로써 `UX_KEYS.epic20261119` 줄이 열둘이다.
- `VIEWPORT = { phone: {width: 375, height: 667}, wide: {width: 1280, height: 800} } as const` 와 `contextFor(browser, { viewport, colorScheme = 'light' })`: `freshContext` 와 같은 `baseURL`·`timezoneId`·`locale`·`acceptDownloads: true` 에 뷰포트와 `colorScheme` 을 얹어 컨텍스트를 만들고 `routeGtag(context)` 까지 해 돌려준다.
- `submitFormSample(page)`: `chooseSource(page, 'form')` → `fillProducts(page)` → `pickFile(page, ux(page, K.formFile), 'i2/form-responses.csv')` → `ux(page, K.formOrderColumns).getByRole('checkbox', { name: '기타 주문', exact: true }).check()` → `ux(page, K.processButton).click()`(2차 TC-002 동작을 단언 없이 옮긴 것이다. TC-007·008 이 같이 쓴다).
- 갈래 2~5 재탐색은 2절의 패턴으로 한 번 더 하고, 걸리는 줄이 있으면 테스트 계획 5절 규칙대로 고친 뒤 6절에 적는다(작성 시점 결과는 0건).

**Batch 2 (`redesign-regression.spec.ts`, TC-007 하나)**

- 이름: `TC-epic-20261119-007 1~3차 표본 흐름의 주문표·내려받은 파일·대조 결과가 재디자인 뒤에도 같다`. `for (const viewport of [VIEWPORT.phone, VIEWPORT.wide])` 로 `contextFor(browser, { viewport })` 를 만들어 같은 동작을 돈다. 파일에 `epic20261119` 라는 글자가 없어야 하고(Key 속성·주석 모두) `K.` 에서는 3차·2차 항목만 쓴다.
- 동의 띠: 첫 페이지에서 `page.locator('[data-sdlc-consent="reject"]').first()` 가 `toBeVisible()` 인 것을 단언하고 누른다. 파일에 `data-sdlc-consent` 가 한 번 이상 나온다.
- 동작 가: `submitChat(page, 'chat-android.txt')` → `orderSection` 에 `주문자 4명`·`ORDER_ROWS`·`/전체 합계[\s\S]*?308,000원/`, `needsCheckSection` 에 `3건`과 세 메시지(`itemWith` 로 보낸 사람·시각·원문·사유 한 항목) → `clickAndDownload` 로 CSV·xlsx → CSV 바이트(`ledger.spec.ts` TC-004 단언)와 xlsx(`i3-sheet.spec.ts` TC-001 단언: `readXlsx`, `withoutColumn` 으로 `단가` 를 뺀 행이 CSV 와 같고 `SHEETS` 와 같으며 머리 칸 `s`·숫자 열 `n`) → `reconcileWith(page, 'bank.csv')` 뒤 네 묶음은 `ledger.spec.ts` TC-005 와 같은 `toContainText`·`not.toContainText` 줄이다(주인 없는 입금 최유나엄마 30,000원·정도윤 25,000원, 금액 불일치 박서준 주문 62,000원·입금 40,000원·22,000원 덜 냄, 미입금 최유나, 입금 완료 김민지·이하늘).
- 동작 나: `context.newPage()` 후 `/` → `submitFormSample(page)` → `orderSection` 에 `주문자 3명`과 2차 E2 행(`i2-ledger.spec.ts` 169~176줄)·`136,000원`, `needsCheckSection` 에 `2건`.
- 동작 다: 새 페이지 → `submitChat` → `pickFile(page, ux(page, K.bankFile), 'i3/bank-kakaobank.csv')` → `bankPreset` 에 `카카오뱅크 거래내역으로 알아봤어요`, `expect.poll(() => selectedOption(...))` 로 `nameColumn`=`내용`·`amountColumn`=`거래금액` → `reconcileButton` 을 누른 뒤 동작 가와 같은 네 묶음. 네 묶음 단언은 `test()` 안 클로저 하나로 가·다가 같이 쓴다.
- 상수(`ORDER_ROWS`·`CSV_ORDERS`·`CSV_OPTION_ROWS`·`SHEETS`)는 원본에서 글자 그대로 복사하고 줄 단위로 대조한다(A9). `test.setTimeout(180_000)`.

**Batch 3 (`support.ts` 색 도우미 + `redesign-theme.spec.ts` TC-001)**

- 도우미(단언 없음): `parseRgb(css)`(`rgb`·`rgba` 쉼표·공백 꼴, 실패 시 `null`) → `hexOf(css)`(대문자 `#RRGGBB`, 실패 시 `unparsed:<원문>`) → `hueOf(rgb)`·`hueGap(a, b)`(원 위 짧은 쪽 0~180) → `contrastOf(fgCss, bgCss)`(hex 로 바꿔 `contrastRatio`, 실패·`RangeError` 면 0) → `styleOf(locator, props)`(계산된 값 맵) → `backgroundOf(locator)`(요소에서 조상으로 올라가며 알파 1 인 첫 `background-color`, 없으면 `''`) → `pageBackground(page)`(`body` 값, 투명이면 `html` 값) → `proseColors(scope)`(직접 글자 10자 이상인 첫 요소의 `{ text, color, background }`).
- TC-001 `TC-epic-20261119-001 …`: `for mode of ['light', 'dark']` 로 `contextFor(browser, { viewport: VIEWPORT.phone, colorScheme: mode })`. 화면 둘(`/`: `ux(page, K.chatFile)`, `/pricing/`: `ux(page, K.submitButton)`)마다 `goto` → 그 컨트롤 `toBeVisible()`(3차 Key 라 3차 화면에서도 통과) → 바탕 `backgroundOf`, 글자색 `styleOf(['color'])`, 페이지 바탕 `pageBackground`.
  - 단언: 주 버튼 바탕 hex 가 `THEME_TOKENS[mode].primary` 및 시험 파일 상수 `DESIGN`(`#6A2A8A`·`#C9A3F0`)과 같다. 페이지 바탕 hex 가 `THEME_TOKENS[mode].canvas` 및 `DESIGN`(`#EAE4F2`·`#17131F`)과 같다. 주 버튼 바탕 색상각이 `OLD_TEAL` 넷(채널 `[11, 107, 91]`·`[10, 107, 87]`·`[11, 110, 79]`·`[15, 107, 87]`, 각 윗줄 주석에 `#0B6B5B`·`#0A6B57`·`#0B6E4F`·`#0F6B57`)과 60도 이상 다르다. 페이지 바탕이 라이트에서 `[243, 245, 244]`(`#F3F5F4`)가 아니고 다크에서 `[16, 22, 20]`(`#101614`)가 아니다. 글자색이 `THEME_TOKENS[mode]['on-primary']` 와 같다. 3차 화면의 주 버튼은 옛 청록이라 이 단언들에서 실패한다.

**Batch 4 (`support.ts` 포커스 도우미 + `redesign-theme.spec.ts` TC-002)**

- `focusByKeyboard(page, from, target, max = 20)`: `from.focus()` 후 Tab 을 `max` 번까지 눌러 `target.evaluate(el => el.contains(document.activeElement))` 가 참이 되면 `true`. 못 닿으면 `from` 에 다시 포커스하고 Shift+Tab 으로 같은 횟수를 시도한다. 끝내 못 닿으면 `false`(A5).
- TC-002: `for mode` 컨텍스트 둘(폰). 순서: `goto('/')` → `ux(page, K.chatFile)` `toBeVisible()` → (나) 3차 화면 값 읽기 줄: `backgroundOf`·`styleOf`·`contrastOf`·`proseColors(page.locator('body'))`·`focusByKeyboard(page, ux(page, K.chatFile), ux(page, K.productTable), 6)` 각 한 줄 → `K.consentReject` `toBeVisible()` 후 누름(여기서 3차 화면은 red) → `submitChat` → `orderSection`·`bankFile` `toBeVisible()` → `pickFile(page, ux(page, K.bankFile), 'bank.csv')` → `chooseBankColumns(page)` → `reconcileButton` `toBeVisible()`.
  - 대조 전 읽기: 주 버튼 글자색·바탕(`btnFg`·`btnBg`), 주문 행(`getByText('사과 5kg').first()`)의 글자색과 바탕. 대조를 누른 뒤 `reconcileSection` `toBeVisible()` → `proseColors(ux(page, K.reconcileSection))`.
  - 키보드 포커스: `focusByKeyboard(page, ux(page, K.bankFile), ux(page, K.bankPaste))` 가 `true` 인 뒤 `bankPaste` 의 `outline-style`·`outline-width`·`outline-color` 를 읽는다.
  - 단언(두 테마 모두): 주문 행·설명 문장의 `contrastOf(글자, 바탕)` ≥ 4.5. 주 버튼 `contrastOf` ≥ 4.5 이고 `hexOf(btnBg)` = `THEME_TOKENS[mode].primary`. `bank_paste` 와 `controlOf(page, K.nameColumn, 'combobox')` 의 `border-top-color` 와 `parseFloat(border-top-width)` ≥ 1, 칸의 부모(`locator('xpath=..')`)에서 잰 `backgroundOf` 와의 `contrastOf` ≥ 3. 포커스: `outline-style` ≠ `none`, `outline-width` ≥ 2px, `outline-color` 와 전표 바탕의 대비 ≥ 3. 대조 상태 넷(`unmatchedTitle`·`mismatchTitle`·`unpaidTitle`·`paidTitle`)이 보이고 각각 `svg` 하나 이상과 글자 `주인 없는 입금`·`금액 불일치`·`미입금`·`입금 완료` 를 담는다. 라벨 글자색 hex 가 차례로 `status-unmatched`·`status-mismatch`·`status-unpaid`·`status-paid`(`THEME_TOKENS[mode]`)와 같고, 네 글자색과 네 칩 바탕(`styleOf(['background-color'])` 의 hex)이 모두 `btnBg` 의 hex 와 다르다. `test.slow()`.

**Batch 5 (`support.ts` 상자·고정 띠 도우미 + `redesign-layout.spec.ts` TC-003·004)**

- 도우미: `Box = { x, y, width, height, right, bottom }`. `boxOf(locator)`(`getBoundingClientRect`, 호출 전에 `toBeVisible()` 로 기다린다). `firstVisibleChildBox(locator)`(넓이가 0 보다 큰 첫 자식의 상자). `fixedBands(page)`: `querySelectorAll('*')` 에서 넓이가 0 보다 크고 계산된 `position` 이 `fixed`·`sticky` 인 요소의 `{ key(가장 가까운 data-ux-key 또는 null), position, box }`. `insideViewport(box, size)`(왼쪽·위 ≥ -1, 오른쪽·아래 ≤ 뷰포트 + 1). `overlapX`·`overlapY`(겹친 길이, 없으면 0), `overlaps`(둘 다 1 초과). `sharedEdge(bands, size)`(둘 이상이 위 끝 0 이나 아래 끝 뷰포트 높이에 함께 닿으면 참).
- TC-003: 폰, `goto('/')`, `chatFile` `toBeVisible()`, (나) `fixedBands(page)`·`boxOf(ux(page, K.chatFile))`·`overlaps`·`insideViewport` 한 줄씩, `K.consentBanner` `toBeVisible()`(기다림). 단언: `brand` `toHaveText('공구장부')`, `valueLine` `toHaveText('카톡 대화나 폼 응답을 넣으면 사람별 주문표를 만들고 입금까지 맞춰 봐요.')`, `chatFile` `toHaveText('대화 파일 고르기')`, 셋 모두 `insideViewport`, 셋 중 어느 것도 고정 띠 어느 것과도 `overlaps` 가 아니다(`fixedBands` 에 `consent_banner` 가 들어 있다는 단언도 둔다). 컨트롤을 누르면 `filechooser` 가 열린다(`page.waitForEvent('filechooser', { timeout: 5000 }).then(() => true, () => false)` 를 먼저 걸고 누른 뒤 `true` 단언). 이어서 `submitChat(page, 'chat-android.txt')` → `orderSection` `toBeVisible()` → `valueLine` `toHaveCount(0)`.
- TC-004: `for 화면 of ['/', '/pricing/']`, 컨텍스트 둘(폰). `goto` → 3차 Key(`/`: `chatFile`, `/pricing/`: `pricingTitle`) `toBeVisible()` → (나) `fixedBands`·`sharedEdge` 줄 → `consentBanner` `toBeVisible()`. 단언: 고정 띠 높이 합 ≤ 100, 둘 이상이면 어느 쌍도 `overlaps` 가 아니고 `sharedEdge` 가 거짓. 머리줄(`/`: `K.siteHeader`, `/pricing/`: `K.pricingSiteHeader`)의 `position` 이 `fixed`·`sticky` 가 아니다. `consentBanner` 가 `insideViewport`, 안의 `consentText` `toHaveText('방문 통계용 분석 쿠키를 써도 될까요? 파일 내용은 담지 않아요.')`, `consentReject` `toHaveText('허용 안 함')`+`data-sdlc-consent="reject"`, `consentAccept` `toHaveText('허용')`+`data-sdlc-consent="accept"`, 두 버튼 `insideViewport`. `consentReject` 를 누르면 `consentBanner` `toHaveCount(0)`, `fixedBands` 길이 0, `consentValue(page)` 가 `reject`.

**Batch 6 (`support.ts` Tab 기록 도우미 + `redesign-layout.spec.ts` TC-005·006)**

- `tabTrace(page, { order, bank }, max = 80)`: `<body>` 맨 앞에 `tabindex=-1` 임시 요소를 꽂고 포커스한 뒤 Tab 을 눌러 가며 포커스된 요소마다 `{ label(aria-label 이나 글자 앞 40자), inOrder(가장 가까운 `[data-ux-key=order]` 안), inBank }` 를 적는다. `inBank` 가 참이 되거나 `max` 에 닿으면 멈추고 임시 요소를 지운다(A6).
- TC-005: 넓은 화면, `goto('/')`, `chatFile` `toBeVisible()`, (나) `firstVisibleChildBox(page.locator('main').first())`·`tabTrace(page, { order: K.chatFile, bank: K.productTable })` 한 줄씩, `consentReject` `toBeVisible()` 후 누름, `submitChat`, `orderSection`·`bankSection` `toBeVisible()`.
  - 가: `pageBody` 폭 ≥ 960. `brand` 의 `x` 와 `firstVisibleChildBox(ux(page, K.pageBody))` 의 `x` 가 1px 안에서 같다. 두 영역 `overlapY` > 1, `overlapX` ≤ 1, `order.x` < `bank.x`. `document.documentElement.scrollWidth` ≤ 1280. `tabTrace` 에서 `파일 다시 넣기` 항목의 색인 < 첫 `inOrder` 항목 < 마지막(= 첫 `inBank`) 항목이고 그 앞에 `inOrder` 가 하나 이상이다.
  - 나: `page.setViewportSize` 1024×800 → `expect.poll` 로 두 영역이 나란할 때까지 기다린 뒤 가의 셋째·넷째 단언과 `pageBody` 폭 ≥ 960. 1023×800 → `expect.poll` 로 `overlapX` > 1 이 될 때까지 기다린 뒤 `order.bottom` ≤ `bank.y` + 1.
  - 다: 375×667 → `getByRole('button', { name: '파일 다시 넣기' })`·`orderSection`·`bankSection` 이 위에서 아래 순서(앞 `bottom` ≤ 뒤 `y` + 1), 두 영역 `overlapX` > 1, `scrollWidth` ≤ 375. 뷰포트를 바꾼 뒤 읽기는 `expect.poll` 로 한다.
- TC-006: `for viewport of [VIEWPORT.phone, VIEWPORT.wide]` 컨텍스트 둘. `goto('/')` → `chatFile` `toBeVisible()` → (나) `boxOf(chatFile)`·`insideViewport` 한 줄 → `consentBanner` `toBeVisible()`. 단언: `pricingLink` `toHaveText('가격 안내')`, `insideViewport`, `consentBanner` 와 `overlaps` 아님. 누르면 `toHaveURL(/\/pricing\/$/)`, `pricingBrand` `toHaveText('공구장부')`, `pricingTitle` `toHaveText('가격 안내')`, `emailInput` 이 보이고 `page.getByText('구독 출시 알림 받을 이메일').first()` 가 보인다. `consentBanner` 가 그대로 보인다. `toolLink` `toHaveText('주문 정리로 돌아가기')` 를 누르면 `expect.poll(() => new URL(page.url()).pathname)` 이 `/`.

**Batch 7 (`support.ts` 분석 도우미 + `redesign-analytics.spec.ts` TC-008·009)**

- 도우미: `RequestRecord` 에 `method` 칸을 더하고 `recordContextRequests` 가 `request.method()` 를 담는다. `dataLayerConfigs(page)`(`dataLayer` 의 `['config', id, 옵션]` 항목을 `{ id, options }` 로). `pathOf(url)`(경로에서 끝 `/` 를 떼고 빈 값은 `/`). `trackMainFrameUrls(page)`(`framenavigated` 가운데 주 프레임 주소를 모은 배열을 돌려준다. 같은 문서 안 이동도 잡힌다). `sameOriginPaths(page)`(`a[href]` 가운데 같은 출처의 `pathOf` 를 중복 없이). `readPreregistrationFields(request)`(`readPreregistrations` 와 같은 REST 호출로 문서마다 `{ name, value }[]` 를 돌려준다. 에뮬레이터가 없으면 빈 목록).
- TC-008: 폰 `contextFor`, `recordContextRequests(context)`, `trackMainFrameUrls`. `beforeEach` 는 `clearEmulator(request)`. `goto('/')` → `chatFile` `toBeVisible()` → (나) `dataLayerConfigs`·`sameOriginPaths`·`readPreregistrationFields`·`dataLayerEvents` 한 줄씩 → `consentAccept` `toBeVisible()`.
  - 동의 전: `googleHosts(records)` 빈 배열, `dataLayerJson(page)` 가 `[]`. 누른 뒤: `expect.poll` 로 `https://www.googletagmanager.com/gtag/js` 요청이 `id=G-TESTTC0000` 으로 정확히 하나, `dataLayerConfigs` 에 `G-TESTTC0000` 이 있고 `options.send_page_view` 가 `false` 가 아니다.
  - ① `submitChat` 뒤 `chat_parsed` 하나(`format: 'mobile_txt'`·`orders_bucket: '1-10'`), `input_processed` `{ source: 'chat' }` 하나. `clickAndDownload` 로 CSV·xlsx 를 받아 `order_sheet_download` 가 차례로 `csv`·`xlsx`(`people_bucket: '1-10'`). `reconcileWith(page, 'bank.csv')` 뒤 `reconcile_complete` `{ bank_format: 'csv', bank_preset: 'kb', unmatched_bucket: '1-3', unpaid_bucket: '1-3' }` 하나.
  - ② `pricingLink` 를 눌러 `pricingTitle` `toBeVisible()`, `pricing_view` `{ trigger: 'nav' }` 하나. 폼 안 입력 요소(`page.locator('form').filter({ has: ux(page, K.emailInput) }).locator('input, textarea, select')`)가 하나. `emailInput` 에 `tc008@example.com` 을 넣고 `submitButton` 을 누른 뒤 `doneMessage` `toBeVisible()`, `preregister_submit` 이 매개변수 없이 하나, `dataLayerJson` 에 그 이메일이 없다. `PREREGISTER_PATH` 요청 가운데 `method` 가 `OPTIONS` 가 아닌 것이 하나이고 본문에 이메일이 있다. `readPreregistrationFields` 문서가 하나이고 값에 `tc008` 이 든 칸의 이름이 `email` 하나. 이 화면에서도 `sameOriginPaths` 를 읽는다.
  - ③ `context.newPage()` → `/` → `consentBanner` `toHaveCount(0)`, `chatFile` `toBeVisible()`, 같은 `config` 항목 → `submitFormSample` → `form_parsed` `{ format: 'form_csv', orders_bucket: '1-10' }` 하나, `input_processed` `{ source: 'form' }` 하나. `sameOriginPaths` 도 읽는다.
  - 마무리: 세 단계에서 모은 `dataLayerEvents(page)` 전체에 `badEventValues` 가 빈 배열(허용 표는 `EVENT_PARAMS` 그대로). `trackMainFrameUrls` 를 `pathOf` 로 줄인 집합이 `['/', '/pricing']` 뿐. 두 화면의 `sameOriginPaths` 가 `/`·`/pricing`·`/privacy`·`/operator` 밖의 경로를 담지 않는다. `leaks(records, [김민지·박서준·이하늘·최유나·정도윤·최유나엄마])` 가 빈 배열. `test.setTimeout(180_000)`.
- TC-009: 폰 컨텍스트 셋을 `contextFor` 로 따로 만든다(셋째는 `recordContextRequests` 도 건다). `goto` → `chatFile` `toBeVisible()` → (나) `dataLayerEvents(page)` 한 줄 → `consentAccept` `toBeVisible()`. 컨텍스트 1(`/?utm_source=reminder_footer`): 허용을 누르면 `expect.poll` 로 `footer_first_visit` 이 `evt('footer_first_visit')` 하나. 같은 주소를 다시 열면 `chatFile` 이 보이고 `consentBanner` `toHaveCount(0)`, `footer_first_visit` 0건(A8). 컨텍스트 2(`/`): 허용 뒤 `consentValue` 가 `accept`, `footer_first_visit` 0건. 컨텍스트 3(`/?utm_source=reminder_footer`): `consentReject` 뒤 `dataLayerEvents(page)` 와 `googleHosts(records)` 가 빈 배열. 끝에서 컨텍스트를 닫는다.

## 4. 검증 매핑

V1~V5 모두 범위 밖 표기가 없다. Playwright 인수 시험은 `integration`, grep·npm 스크립트 확인은 `static` 으로 받는다. `unit`·`widget`·`device` 는 배정하지 않는다(앱 코드·판정 함수를 새로 쓰지 않는다). V 문구의 `|` 는 표 칸 나눔과 겹치지 않게 `\|` 로 적었다(글자는 그대로다).

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2, 3, 4, 5, 6, 7 | integration | CIC-0020 명령 실행 뒤 `playwright-report.json` 에서 TC-001~009 이름 앞머리, 001~006·008·009 의 오류가 `expect(` 단언 형식인지(`TypeError`·`RangeError`·컴파일·동작 시간 초과면 red 로 치지 않는다), 007 passed 인지 본다 | V1: 저장소 루트에서 CIC-0020 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌리면 `apps/web/playwright-report.json` 에 TC-epic-20261119-001~009 가 각각 시험 이름 앞머리로 하나 이상 있다(integration 층). TC-001~006·008·009 는 모두 failed 이고 실패 원인이 `expect(...)` 단언이다(컴파일 오류·webServer 기동 실패·동작 시간 초과가 아니다). TC-007 은 승인된 테스트 계획이 `baseline: green` 을 단 TC 라 passed 다. 다른 TC 에는 green 예외가 없다. |
| V2 | 1 | static | `apps/web/e2e/support.ts` 에 대해 `grep -c "UX_KEYS.epic20261119"` 결과가 12(6 이상)이고 옛 속성 grep 결과가 0 인지 Grep 으로 센다 | V2: `grep -c "UX_KEYS.epic20261119" apps/web/e2e/support.ts` 가 6 이상이고 `grep -cE "UX_KEYS.groupBuyOrderReconcilerI30(1(PricingLink\|ConsentBanner\|ConsentText\|ConsentAccept\|ConsentReject)\|2ToolLink)" apps/web/e2e/support.ts` 가 0 이다. |
| V3 | 2 | static | `redesign-regression.spec.ts` 에 `TC-epic-20261119-007` 1 이상, `epic20261119` 0, `data-sdlc-consent` 1 이상. 덧붙여 `K\.(pricingLink\|consent\|toolLink\|siteHeader\|brand\|pageBody\|valueLine\|pricingSiteHeader\|pricingBrand)` 가 0줄이고 `redesign-regression.spec.ts` 에 `test(` 가 하나뿐인지 본다 | V3: TC-007 시험이 이 에픽 Key 를 쓰지 않는다. TC-007 은 `apps/web/e2e/acceptance/redesign-regression.spec.ts` 에 혼자 두고, `grep -c "TC-epic-20261119-007" apps/web/e2e/acceptance/redesign-regression.spec.ts` 가 1 이상, `grep -c "epic20261119" apps/web/e2e/acceptance/redesign-regression.spec.ts` 가 0, `grep -c "data-sdlc-consent" apps/web/e2e/acceptance/redesign-regression.spec.ts` 가 1 이상이다. |
| V4 | 1, 3, 4, 5, 6, 7 | static | `grep -n "expect(" apps/web/e2e/support.ts` 가 0줄(주석·문자열에도 `expect(` 글자를 쓰지 않는다). 새 시험 파일은 `expect(` 줄이 모두 `test(` 콜백 안이라는 것을 (1) `beforeAll`·`beforeEach`·`afterEach` 몸에 `expect(` 가 없고 (2) 최상위(들여쓰기 0)에 `function`·`const x = (async )?(` 선언이 없는지(`^(export )?(async )?function \|^const \w+ = (async )?\(` 0줄) Grep 으로 본다 | V4: 이 task 가 더한 시험 파일의 `beforeAll`·`beforeEach`·`afterEach` 와 `apps/web/e2e/support.ts` 에 단언이 없다(`grep -n "expect(" apps/web/e2e/support.ts` 가 0줄이고 새 시험 파일의 `expect(` 줄이 모두 `test(` 몸 안이다). |
| V5 | 1, 2, 3, 4, 5, 6, 7 | static | `npm --prefix apps/web run lint`·`npm --prefix apps/web run typecheck` 종료 코드 0. 마지막 batch 뒤 `git diff --stat epic/epic-20261119 -- apps/web/app apps/web/components apps/web/lib apps/web/test` 가 빈 출력 | V5: `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이고, `git diff --stat epic/epic-20261119 -- apps/web/app apps/web/components apps/web/lib apps/web/test` 가 빈 출력이다(앱 코드와 표본을 건드리지 않았다). |

task 2절·N절 조항을 빠짐없이 받는 자리(전수).

| task 조항 | 받는 batch | 어떻게 받나 |
|---|---|---|
| 2절 영향 모듈(`e2e/acceptance/` 새 파일·`support.ts`, `playwright.config.ts` 그대로, 뷰포트·`colorScheme` 은 컨텍스트 옵션) | 1~7 | A1, `contextFor` |
| 2절 인수 시험 파일 구성, TC-007 혼자, 이름 앞머리 TC-ID | 2~7 | TC 마다 `test('TC-epic-20261119-00N …')` 하나(A2) |
| 2절 요소는 `[data-ux-key]` 로: 이 에픽 Key 는 `UX_KEYS` 새 속성, 3차·2차는 `K` | 1 | `K` 여섯 값 교체와 새 여섯 추가 |
| 2절 색은 `THEME_TOKENS`·`contrastRatio` import, hex 넷은 글자로도 | 3, 4 | `DESIGN` 상수와 `THEME_TOKENS` 를 둘 다 견준다 |
| 2절 옛 청록 넷·옛 바탕 둘은 채널 숫자, hex 는 윗줄 `//` 주석 | 3 | `OLD_TEAL`·`OLD_CANVAS`(A12) |
| 2절 「고정 띠」 는 `querySelectorAll('*')` 도우미 하나, 「보이는 컨트롤」 은 Key 요소 | 5, 3 | `fixedBands`, A3 |
| 2절 TC-007(baseline green, 이 에픽 Key 없음, `[data-sdlc-consent="reject"]`, 1~3차 기대값·`csvBlocks`·`readXlsx`, 두 뷰포트) | 2 | batch 2, A9 |
| 2절 TC-008 허용 표는 `EVENT_PARAMS`·`badEventValues` 그대로 | 7 | 표를 건드리지 않는다 |
| 2절 처음 닿는 자리는 `await expect(locator).toBeVisible()`, 실패 원인이 `click` 시간 초과가 아니게 | 3~7 | 공통 규칙 (가)·(다), `click` 앞 `toBeVisible()` |
| 2절 공통 도우미·`beforeEach` 단언 없음, 다른 task 몫 요소를 머리에서 견주지 않음, 동의 닫기는 몸 안(plan-qa-07) | 1~7 | A11, V4 |
| 2절 갈래 1(Key 바꿔 달기), 갈래 2~5 재탐색, `K` 교체 뒤 TC-007 이 쓰는 3차·2차 항목이 남는지 확인 | 1, 2 | `K` 교체, 재탐색 패턴(2절)과 결과를 6절에 기록, V3 의 `K.` 금지 grep |
| 2절 명시적 제외와 건드리면 회귀 나는 것(`tsconfig` include 라 타입 오류는 typecheck red, 1~3차 기대 동작·기본 뷰포트 390×844) | 전부 | 2절 「손대지 말 것」, batch 마다 typecheck, V5 `git diff --stat` |
| N절 도우미마다 3차 화면에서 값을 읽기만 하는 줄을 단언 앞에 둔다(TC-002·005 본문은 구현 PR 에서 처음 검증) | 3~7 | 공통 규칙 (나). 위치: 색 도우미는 TC-001 이 3차 컨트롤을 직접 읽는다. 보조 색·포커스는 TC-002, 상자·고정 띠는 TC-003·004, Tab 기록은 TC-005, 분석·경로·수집은 TC-008 의 (나) |
| N절 머지 뒤 TASK-1 전까지 1~3차 동의 띠·머리줄 시험은 red 이고 TC-007 은 green, 1~3차 TC 는 `authors` 에 없음, 엔지니어 PR 대신 이 task 가 앞에서 고침 | 1, 2 | 아래 N절에 옮겼다 |

## 5. 리스크·트레이드오프

- 리스크 1(공용 심볼 fan-in): `K` 는 export 된 공용 객체이고 바꾸는 여섯 항목의 사용처가 시험 파일 열 곳 81줄이다(`i2-analytics` 25, `i2-ledger` 14, `i3-analytics` 10, `privacy-analytics` 10, `i3-privacy` 5, 나머지 다섯 파일 17). caller 가 5 를 넘지만 속성 이름은 두고 값만 바꾸므로 호출부 수정이 0 이다. 대조군: 같은 방식으로 센 `K.chatFile` 은 아홉 파일 54줄로 잡혀 질의가 살아 있다. graphify skip 사유: MCP 연결 실패(`CONNECTION_CLOSED`)라 Grep 개수로 대체했다. 대응: batch 1 직후 typecheck 로 호출부가 깨지지 않았음을 확인하고, 새 도우미 이름(`boxOf`·`hexOf` 등)이 기존과 겹치지 않는지 batch 마다 Grep 으로 본다.
- 리스크 2(red 의 이유): 구현 전 3차 화면에는 이 에픽 Key 요소가 없어 `toBeVisible()` 이 5초 뒤 단언 오류를 낸다. 이것도 `expect(...)` 단언 실패라 V1 이 허용한다. `click` 이 요소를 못 찾아 30초 시간 초과가 나지 않게 `click` 앞에는 항상 `toBeVisible()` 을 두고, 느린 TC(002·007·008)는 시간 제한을 늘린다.
- 리스크 3(TC-007 이 green 이 아닐 위험): 375×667 에서 3차 화면의 붙는 머리줄·동의 띠가 클릭 대상을 가리면 TC-007 이 흔들릴 수 있다. 동의 띠를 먼저 닫고 Playwright 가 스크롤해 누르므로 낮게 보지만 CIC-0020 실측이 없으면 확인할 수 없다. 대응: 실측 가능한 환경에서 batch 2 직후 TC-007 만 돌려 두 뷰포트 passed 를 본다. 못 돌리면 6절에 미확인으로 적는다.
- 리스크 4(추정 위에 선 단언): A4·A5·A6 은 test-plan 이 정하지 않아 고른 방식이라 구현이 다르면 TC-002·005 가 거짓 red 가 날 수 있다. 10자 문턱·양방향 Tab·임시 요소로 덜어 두었다. 임시 요소는 `orderSection` 이 보인 뒤(하이드레이션 뒤)에만 꽂는다. 구현 PR 에서 거짓 red 가 나오면 시험 쪽을 고친다.
- 리스크 5(색 파서 범위): 앱이 `oklch()` 처럼 `rgb` 가 아닌 꼴로 색을 내면 `unparsed:` 가 되어 모든 색 단언이 red 가 된다. DESIGN.md 가 hex 라 가능성은 낮고, 어긋나면 구현 PR 에서 처음 드러난다.
- 리스크 6(grep 검사의 부재): V2~V4 의 grep 은 CI 에 걸려 있지 않고 스크립트·CI 는 이 task 가 건드릴 수 없다. 워커가 batch 마다 돌려 6절에 적는 것으로 갈음한다.
- 트레이드오프: 상수 복사(A9)는 1~3차 기대값이 바뀌면 두 곳이 어긋날 수 있다. 그 기대값은 이 에픽이 고치지 않기로 못 박았고(테스트 계획 5절) 시험 파일 간 import 가 안 되므로 복사를 고른다. 도우미를 `support.ts` 한 파일에 모으는 것(A1)은 파일이 길어지는 대가다.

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
| 1 | V2 충족 · static Grep `UX_KEYS.epic20261119` 12줄(6 이상), 옛 속성 `UX_KEYS.groupBuyOrderReconcilerI30(1(PricingLink\|ConsentBanner\|ConsentText\|ConsentAccept\|ConsentReject)\|2ToolLink)` 0줄, 옛 이름 문자열 `I301(PricingLink\|Consent)\|I302ToolLink` 0줄(주석 포함)<br>V4 충족 · static Grep `expect\(` support.ts 0줄(주석·문자열 포함)<br>V5 충족 · static `gate_verify.sh --base origin/epic/epic-20261119` GATE_VERIFY_RESULT=green(build·lint·typecheck·test 4건 ok), `git status` 변경은 `apps/web/e2e/support.ts` 하나뿐이라 앱 코드·표본 변경 0(마지막 batch 의 `git diff --stat` 확인은 batch 7 몫)<br>갈래 2~5 재탐색 · `apps/web/e2e/acceptance/*.spec.ts` 열 파일에 `sticky\|fixed\|position\|scrollY\|#RRGGBB 꼴\|방문 통계\|분석 쿠키\|EmptyGuide\|toHaveCSS\|getComputedStyle\|backgroundColor\|처음 안내` 0건, 고칠 줄 없음<br>V1·V3 은 이 batch 에 배정되지 않음(batch 2~7) | skip: graphify MCP 가 이 worktree 에서 막혀 있다(CONNECTION_CLOSED). `K` 는 export 공용 객체이고 값만 바꾼 여섯 항목의 호출부는 impl-plan 5절 Grep 집계로 시험 열 파일 81줄(5 초과)이다. 속성 이름을 두고 값만 바꿨고 호출부는 한 줄도 고치지 않아 호환된다(signature·이름 변경 없음, 새 속성 여섯과 `VIEWPORT`·`contextFor`·`submitFormSample` 추가뿐). typecheck 통과로 호출부 무손상을 확인했다 | 해당 없음: 판정 로직 없는 상수 값 교체와 도우미 추가라 되돌려 빨갛게 할 테스트가 없다. 새 Key 속성이 `ux-keys.ts` 에 없으면 typecheck 가 실패하므로 그 방향은 typecheck 가 잡는다 | - 테스트: 미작성 — 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치지 않았다. 상수 값 교체와 단언 없는 도우미(`VIEWPORT`·`contextFor`·`submitFormSample`) 추가뿐이고 이 도우미를 거는 시험은 batch 2 이후가 쓴다<br>- 테스트 이름: 새로 쓴 테스트 제목 0개, 걸린 것 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(TC-007 몫) 충족 · integration `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 에서 `TC-epic-20261119-007` passed(두 뷰포트를 한 시험 안에서 돌고 9.2s, `playwright-report.json` 의 `ok: true`). 같은 실행에서 1~3차 시험 34건이 red 였고 TC-007 을 뺀 통과는 6건이다(task N절이 적은 예정된 결과, 이 batch 가 고치지 않음). TC-001~006·008·009 의 red 확인은 batch 3~7 몫<br>V3 충족 · static Grep `redesign-regression.spec.ts`: `TC-epic-20261119-007` 1줄(1 이상), `epic20261119` 0줄, `data-sdlc-consent` 2줄(1 이상), `K\.(pricingLink\|consent\|toolLink\|siteHeader\|brand\|pageBody\|valueLine\|pricingSiteHeader\|pricingBrand)` 0줄, `test(` 1줄<br>V4 충족 · static 최상위 `^(export )?(async )?function \|^const \w+ = (async )?\(` 0줄, 들여쓰기 0 의 `expect(` 0줄(단언은 모두 `test()` 몸 안 클로저·루프 안)<br>V5 충족 · static `gate_verify.sh --base origin/epic/epic-20261119` GATE_VERIFY_RESULT=green(build·lint·typecheck·test 4건 ok), `git diff --stat origin/epic/epic-20261119 -- apps/web/app apps/web/components apps/web/lib apps/web/test` 빈 출력<br>V1 의 나머지(TC-001~006·008·009 red)와 V2 는 이 batch 에 배정되지 않음 | skip: graphify MCP 가 이 worktree 에서 막혀 있다(CONNECTION_CLOSED). 새 시험 파일 하나만 더했고 export 한 심볼(함수·상수·타입)이 없어 공용 심볼 변경이 없다 | 기대 합계를 `308,000원` 에서 `309,000원` 으로 잠깐 바꿔 인수 시험을 돌리니 TC-007 이 `expect(locator).toContainText(expected) failed` (`Expected pattern: /전체 합계[\s\S]*?309,000원/`, `redesign-regression.spec.ts:129`)로 red 가 됐다. 되돌린 뒤 `308,000원` 으로 green 이고 `git diff --stat` 는 빈 출력(새 파일은 untracked) | - 테스트: apps/web/e2e/acceptance/redesign-regression.spec.ts ← V1(TC-007), V3 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1(재디자인 뒤에도 같은 주문표·내려받은 파일·대조 결과가 화면에서 나오는지, 새 판정 코드를 쓰지 않는 회귀 시험)<br>- 테스트 이름: 제목 1개 대조, 걸린 것 없음 (`TC-epic-20261119-007 1~3차 표본 흐름의 주문표·내려받은 파일·대조 결과가 재디자인 뒤에도 같다`)<br>- 케이스 판단: 시나리오 1개 = 케이스 1개, V1 의 TC-007 줄에 대응(한 TC 는 `test()` 하나, 뷰포트는 시험 안 for 로 돈다는 A2 를 따름)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1(TC-001 몫) 충족 · integration 인수 시험(CIC-0020 명령은 8080 포트가 다른 세션 에뮬레이터에 점유돼 `port taken` 이라, 떠 있는 같은 프로젝트 에뮬레이터에 `npm --prefix apps/web run test:acceptance` 를 직접 부름). `playwright-report.json` 에서 `TC-epic-20261119-001` failed, 오류가 `Error: expect(received).toBe(expected)`(redesign-theme.spec.ts:70:39, Expected `#6A2A8A`, Received `#FFFFFF` — light `/` 의 `chat_file` 바탕, `unparsed:` 아님)이라 단언 실패. 같은 실행에서 `TC-epic-20261119-007` ok true(passed). 전체 42건 중 passed 7·failed 35(1~3차 34건은 batch 1 의 예정된 red, TC-001 1건)<br>V4 충족 · static Grep `expect\(` support.ts 0줄(주석·문자열 포함), `rgb\(`·`hsl\(`·`#RRGGBB` 꼴 support.ts 0줄. redesign-theme.spec.ts 최상위 `^(export )?(async )?function \|^const \w+ = (async )?\(`·들여쓰기 0 `expect(`·`beforeAll\|beforeEach\|afterEach` 0줄, `expect(` 는 모두 `test()` 몸 안, hex 는 DESIGN.md 넷(24·25줄)과 옛 색 여섯의 바로 윗줄 `//` 주석뿐, `rgb(`·`hsl(` 0줄<br>V5 충족 · static `gate_verify.sh --base origin/epic/epic-20261119` GATE_VERIFY_RESULT=green(build·lint·typecheck·test 4건 ok), 변경 파일은 `apps/web/e2e/support.ts`·`redesign-theme.spec.ts` 둘뿐이라 앱 코드·표본 변경 0(마지막 batch 의 `git diff --stat` 확인은 batch 7 몫)<br>미확인 · TC-001 은 첫 단언에서 떨어져 다크·`/pricing/`·색상각·글자색 단언과 `parseRgb`·`hexOf` 의 `#FFFFFF` 밖 값 읽기는 3차 화면에서 돌아 보지 못했다(구현 PR 에서 처음 검증). `contrastOf`·`proseColors` 는 TC-002(batch 4)가 처음 부른다<br>V1 의 나머지와 V2·V3 은 이 batch 에 배정되지 않음 | skip: graphify MCP 가 이 worktree 에서 막혀 있다(CONNECTION_CLOSED). `support.ts` 에 export 심볼(`Rgb`·`parseRgb`·`hexOf`·`hueOf`·`hueGap`·`contrastOf`·`styleOf`·`backgroundOf`·`pageBackground`·`proseColors`)을 새로 더했을 뿐 기존 export 의 이름·signature 는 바꾸지 않아 호환된다(추가 전용, 기존 caller 수정 0). 같은 이름이 파일에 이미 있는지 Grep 으로 확인했고 겹침 없음 | 해당 없음: 이 batch 가 쓴 시험 자체가 3차 화면에서 red 인 `TC-epic-20261119-001` 이라 구현을 되돌려 빨갛게 할 대상이 없다. red 의 원인이 시험 쪽 파서가 아니라 화면 색(Received `#FFFFFF`, Expected `#6A2A8A`)임을 위 오류 원문으로 확인했다 | - 테스트: apps/web/e2e/acceptance/redesign-theme.spec.ts ← V1(TC-001) — 케이스 1개 / 경계값 1(색상각 차이 60도 이상 문턱)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 1개 대조, 걸린 것 없음 (`TC-epic-20261119-001 두 화면의 주 버튼과 바탕 색이 라이트·다크 모두 DESIGN.md 값이고 주 색이 옛 청록과 60도 이상 다르다`)<br>- 케이스 판단: 시나리오 1개 = 케이스 1개, V1 의 TC-001 줄에 대응(한 TC 는 `test()` 하나, 두 테마·두 화면은 시험 안 for 로 돈다는 A2 를 따름). 단언에 사용자 메시지를 달지 않았다 — 메시지를 달면 오류 첫 줄이 `Error: <메시지>` 로 바뀌어 V1 의 `Error: expect(` 검사에 걸리지 않는다(첫 실행에서 확인해 고침)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1(TC-002 몫) 충족 · integration `npm --prefix apps/web run test:acceptance -- -g TC-epic-20261119-002`(떠 있는 에뮬레이터 사용). `TC-epic-20261119-002` failed, 오류가 `Error: expect(locator).toBeVisible() failed`(`redesign-theme.spec.ts:121`, 대상 `ux.epic_20261119.01.consent_reject`, element(s) not found)이라 단언 실패다. 3차 화면에서 (나) 읽기 줄(`styleOf`·`backgroundOf`·`contrastOf`·`proseColors`·`focusByKeyboard`)은 예외 없이 지나갔다<br>V4 충족 · static Grep `expect\(` support.ts 0줄, redesign-theme.spec.ts 최상위 함수·`beforeAll\|beforeEach\|afterEach`·`rgb(`·`hsl(` 0건<br>V5 충족 · static `gate_verify.sh --base origin/epic/epic-20261119` GATE_VERIFY_RESULT=green(build·lint·typecheck·test 4건 ok)<br>미확인 · TC-002 본문 단언(대비 값·경계·포커스·대조 상태 넷)은 첫 단언에서 떨어져 구현 PR 에서 처음 검증된다 | skip: graphify MCP 가 이 worktree 에서 막혀 있다(CONNECTION_CLOSED). `support.ts` 에 export `focusByKeyboard` 하나만 더했고 기존 export 는 바꾸지 않았다 | 해당 없음: 이 batch 의 시험이 3차 화면에서 red 인 TC 라 되돌릴 구현이 없다. red 원인이 시험 쪽 예외가 아니라 이 에픽 Key 요소 부재임을 위 오류 원문으로 확인했다 | - 테스트: apps/web/e2e/acceptance/redesign-theme.spec.ts ← V1(TC-002) — 케이스 1개 / 경계값 2(대비 4.5·3 문턱, 선 두께 1px)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>- 테스트 이름: 제목 1개 대조, 걸린 것 없음 (`TC-epic-20261119-002 라이트·다크 모두 대비 기준을 지키고 대조 상태 넷이 색·아이콘·글자로 보인다`)<br>- 케이스 판단: 시나리오 1개 = 케이스 1개, V1 의 TC-002 줄에 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1(TC-003·004 몫) 충족 · integration `npm --prefix apps/web run test:acceptance -- -g TC-epic-20261119-003` 과 `-g TC-epic-20261119-004`(떠 있는 에뮬레이터 사용). 두 TC 모두 failed 이고 오류가 `Error: expect(locator).toBeVisible() failed`(대상 `ux.epic_20261119.01.consent_banner`, element(s) not found)다. 003 은 `redesign-layout.spec.ts:37`, 004 는 `:89` 이다. 3차 화면에서 (나) 읽기 줄(`fixedBands`·`boxOf`·`overlaps`·`insideViewport`·`sharedEdge`)은 예외 없이 지나갔다(컴파일·TypeError·click 시간 초과 아님)<br>V4 충족 · static Grep `expect\(` support.ts 0줄, `rgb\(`·`hsl\(`·`#RRGGBB` 꼴 support.ts 0줄. redesign-layout.spec.ts 최상위 `^(export )?(async )?function \|^const \w+ = (async )?\(`·`beforeAll\|beforeEach\|afterEach`·`rgb\(`·`hsl\(`·`#RRGGBB` 0줄, `expect(` 는 모두 `test()` 몸 안이다<br>V5 충족 · static `gate_verify.sh --base origin/epic/epic-20261119` GATE_VERIFY_RESULT=green(build·lint·typecheck·test 4건 ok), `git diff --stat origin/epic/epic-20261119 -- apps/web/app apps/web/components apps/web/lib apps/web/test` 빈 출력<br>미확인 · TC-003·004 본문 단언(글 일치·화면 안 위치·고정 띠 겹침·높이 합·동의 띠 닫힘)은 동의 띠 Key 가 없어 첫 단언에서 떨어져 구현 PR 에서 처음 검증된다. `fixedBands` 가 3차 화면에서 돌려주는 값의 정확성도 이 단계에서는 확인하지 못했다<br>V1 의 나머지와 V2·V3 은 이 batch 에 배정되지 않음 | skip: graphify MCP 가 이 worktree 에서 막혀 있다(CONNECTION_CLOSED). `support.ts` 에 export 심볼(`Box`·`Size`·`FixedBand`·`boxOf`·`firstVisibleChildBox`·`fixedBands`·`insideViewport`·`overlapX`·`overlapY`·`overlaps`·`sharedEdge`)을 새로 더했을 뿐 기존 export 의 이름·signature 는 바꾸지 않아 호환된다(추가 전용, 기존 caller 수정 0). 같은 이름이 파일에 이미 있는지 Grep 으로 확인했고 겹침 없음 | 해당 없음: 이 batch 의 시험이 3차 화면에서 red 인 TC 라 되돌릴 구현이 없다. red 원인이 시험 쪽 예외가 아니라 이 에픽 Key 요소 부재임을 위 오류 원문으로 확인했다 | - 테스트: apps/web/e2e/acceptance/redesign-layout.spec.ts ← V1(TC-003·004) — 케이스 2개 / 경계값 2(상자 1px 어긋남 허용·겹침 1px 문턱, 고정 띠 높이 합 100px)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음 (`TC-epic-20261119-003 폰 첫 화면에서 서비스 이름·한 줄 설명·파일 고르기가 고정 띠와 겹치지 않고 화면 안에 보인다`, `TC-epic-20261119-004 두 화면의 고정 띠가 겹치지 않고 높이 합이 100px 이하이며 동의 띠가 화면 안에서 닫힌다`)<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, V1 의 TC-003·004 줄에 대응(한 TC 는 `test()` 하나, 화면·테마는 시험 안 for 로 돈다는 A2 를 따름). 단언에 사용자 메시지를 달지 않았다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1(TC-005·006 몫) 충족 · integration `npm --prefix apps/web run test:acceptance -- -g TC-epic-20261119-005` 와 `-g TC-epic-20261119-006`(떠 있는 에뮬레이터 사용). 두 TC 모두 failed 이고 오류가 `Error: expect(locator).toBeVisible() failed`다. 005 는 대상 `ux.epic_20261119.01.consent_reject`(`redesign-layout.spec.ts:144`), 006 은 대상 `ux.epic_20261119.01.consent_banner`(`:221`)이고 둘 다 element(s) not found 다. 3차 화면에서 (나) 읽기 줄(`firstVisibleChildBox`·`tabTrace`·`boxOf`·`insideViewport`)은 예외 없이 지나갔다(컴파일·TypeError·click 시간 초과 아님)<br>V4 충족 · static Grep `expect\(`·`rgb\(`·`hsl\(`·`#RRGGBB` 꼴 support.ts 0줄. redesign-layout.spec.ts 최상위 `^(export )?(async )?function \|^const \w+ = (async )?\(`·`beforeAll\|beforeEach\|afterEach`·`rgb\(`·`hsl\(`·`#RRGGBB` 0줄, 들여쓰기 0 의 `expect(` 0줄(단언은 모두 `test()` 몸 안, 보조 함수 `scrollWidth`·`sideBySide` 는 `test()` 안 클로저)<br>V5 충족 · static `gate_verify.sh --base origin/epic/epic-20261119` GATE_VERIFY_RESULT=green(build·lint·typecheck·test 4건 ok), `git diff --stat origin/epic/epic-20261119 -- apps/web/app apps/web/components apps/web/lib apps/web/test` 빈 출력<br>미확인 · TC-005·006 본문 단언(나란한 두 영역·1024/1023px 경계·폰 순서·Tab 순서·가격 안내 왕복)은 동의 띠 Key 가 없어 첫 단언에서 떨어져 구현 PR 에서 처음 검증된다. `tabTrace` 가 임시 요소에서 시작해 `파일 다시 넣기` 와 주문표·입금 대조를 순서대로 잡는지, `firstVisibleChildBox` 와 머리줄 왼쪽 맞춤은 3차 화면에서 확인하지 못했다(A4~A6 가정과 같은 위험)<br>V1 의 나머지와 V2·V3 은 이 batch 에 배정되지 않음 | skip: graphify MCP 가 이 worktree 에서 막혀 있다(CONNECTION_CLOSED). `support.ts` 에 export 심볼(`TabStop`·`tabTrace`)을 새로 더했을 뿐 기존 export 의 이름·signature 는 바꾸지 않아 호환된다(추가 전용, 기존 caller 수정 0). 같은 이름이 파일에 이미 있는지 Grep 으로 확인했고 겹침 없음 | 해당 없음: 이 batch 의 시험이 3차 화면에서 red 인 TC 라 되돌릴 구현이 없다. red 원인이 시험 쪽 예외가 아니라 이 에픽 Key 요소 부재임을 위 오류 원문으로 확인했다 | - 테스트: apps/web/e2e/acceptance/redesign-layout.spec.ts ← V1(TC-005·006) — 케이스 2개 / 경계값 2(1024px 나란함·1023px 쌓임 경계, 겹침 1px 문턱)·단위 변환 0·판정 순서 1(Tab 이 다시 넣기, 주문표, 입금 대조 순으로 닿음)·null 빈값 0·화면 동작 2<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음 (`TC-epic-20261119-005 주문표와 입금 대조가 넓은 화면에서 나란히 놓이고 좁은 화면에서 위아래로 쌓이며 Tab 순서가 화면 순서를 따른다`, `TC-epic-20261119-006 머리줄의 가격 안내 링크가 화면 안에서 동의 띠와 겹치지 않고 가격 안내와 주문 정리 화면을 오간다`)<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, V1 의 TC-005·006 줄에 대응(한 TC 는 `test()` 하나, 화면 크기는 시험 안에서 바꾼다는 A2 를 따름). 단언에 사용자 메시지를 달지 않았다<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1(TC-008·009 몫) 충족 · integration `npm --prefix apps/web run test:acceptance -- -g TC-epic-20261119-008` 과 `-g TC-epic-20261119-009`(떠 있는 에뮬레이터 사용). 두 TC 모두 failed 이고 오류가 `Error: expect(locator).toBeVisible() failed`(대상 `ux.epic_20261119.01.consent_accept`, element(s) not found)다. 008 은 `redesign-analytics.spec.ts:64`, 009 는 `:178` 이다. 3차 화면에서 (나) 읽기 줄(`dataLayerConfigs`·`sameOriginPaths`·`readPreregistrationFields`·`dataLayerEvents`)은 예외 없이 지나갔다(컴파일·TypeError·click 시간 초과 아님)<br>V4 충족 · static Grep `expect\(` support.ts 0줄. 새 시험 파일 넷의 최상위 `^(export )?(async )?function \|^const \w+ = (async )?\(` 0줄, `beforeAll\|afterEach` 0줄, `beforeEach` 는 redesign-analytics.spec.ts 의 `clearEmulator(request)` 하나뿐이다<br>V2·V3 전체 확인 · static Grep `UX_KEYS.epic20261119` support.ts 12줄(6 이상), 옛 속성 0줄. redesign-regression.spec.ts 에 `TC-epic-20261119-007` 1줄, `epic20261119` 0줄, `data-sdlc-consent` 2줄. 새 시험 파일 넷에 TC-epic-20261119-001~009 이름 앞머리가 각각 있다<br>V5 충족 · static `gate_verify.sh --base origin/epic/epic-20261119` GATE_VERIFY_RESULT=green(build·lint·typecheck·test 4건 ok), `git diff --stat origin/epic/epic-20261119 -- apps/web/app apps/web/components apps/web/lib apps/web/test` 빈 출력<br>미확인 · TC-008·009 본문 단언(동의 전후 요청·gtag 한 번·이벤트 매개변수·사전 등록 요청 한 번·화면 경로·개인 값 누출 없음·첫 방문 이벤트 한 번)은 동의 띠 Key 가 없어 첫 단언에서 떨어져 구현 PR 에서 처음 검증된다. `trackMainFrameUrls`·`readPreregistrationFields` 의 값 정확성과 폼 응답 단계의 이벤트 매개변수는 3차 화면에서 확인하지 못했다 | graphify: MCP 연결 실패(CONNECTION_CLOSED)라 호출하지 못했다. `support.ts` 에서 export 인 `RequestRecord` 에 `method` 칸을 더했다(필수 칸 추가). 이 타입을 만드는 곳은 같은 파일의 `recordContextRequests` 하나뿐이고 다른 곳은 읽기만 해 Grep 으로 확인한 caller 는 6곳(`leaks`·`foreignScriptHosts`·`googleHosts`·`sameOriginScriptPaths` 인자 타입과 `recordContextRequests` 반환 타입)이며 모두 호환된다(typecheck 통과). 새 export(`GtagConfig`·`dataLayerConfigs`·`pathOf`·`trackMainFrameUrls`·`sameOriginPaths`·`PreregistrationField`·`readPreregistrationFields`)는 추가뿐이고 이름은 파일에 이미 있는지 Grep 으로 확인해 겹침이 없다 | 해당 없음: 이 batch 의 시험이 3차 화면에서 red 인 TC 라 되돌릴 구현이 없다. red 원인이 시험 쪽 예외가 아니라 이 에픽 Key 요소 부재임을 위 오류 원문으로 확인했다 | - 테스트: apps/web/e2e/acceptance/redesign-analytics.spec.ts ← V1(TC-008·009) — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음 (`TC-epic-20261119-008 동의 뒤 전체 흐름에서 화면 경로와 분석 이벤트와 수집 항목이 3차와 같다`, `TC-epic-20261119-009 꼬리말 링크로 처음 온 사용자가 새 동의 띠에서 허용하면 첫 방문 이벤트가 한 번 난다`)<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, V1 의 TC-008·009 줄에 대응(한 TC 는 `test()` 하나, 세 단계·세 컨텍스트는 시험 안에서 차례로 돈다는 A2 를 따름). 단언에 사용자 메시지를 달지 않았다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: e114cb2
- stack_references: `~/.ai-config/references/infra/firebase-gcp.md`, `~/.ai-config/references/infra/integrations.md`(Firestore 에뮬레이터 REST 와 gtag 처리는 기존 `support.ts` 도우미가 이미 쓰는 방식을 따른다).
- 이 task 가 머지된 뒤 TASK-1 이 머지되기 전까지 1~3차 인수 시험 가운데 동의 띠·머리줄 링크를 `K` 로 찾는 시험은 red 다(화면 Key 를 TASK-1 이 바꿔 단다). 인수 시험은 게이트에 들지 않는다. TC-007 은 그 사이에도 green 이다(`data-sdlc-consent` 속성과 바뀌지 않는 Key 만 쓴다).
- 1~3차 TC 는 이 에픽 TC 가 아니라 `authors` 에 적지 않았다. 고친 `K` 는 TASK-1 V1·TASK-2 V1 이 회귀로 확인한다.
- 테스트 계획 5절은 「그 요소를 바꾸는 task 가 같은 PR 에서 시험을 함께 고친다」 고 적었지만 시험 경로가 QA 소유라 엔지니어 PR 이 고칠 수 없다. 그래서 이 task 가 앞에서 고친다(3차 에픽 TASK-0d 와 같은 배치).
- 테스트 계획 N절이 사람 확인을 요청한 것: Product `pipeline.yaml` `trace.test_roots` 를 `["apps/web/e2e/", "apps/web/test/acceptance/"]` 로 바꿔야 S4b 의 TC 앵커(`anchored-by`)가 잡힌다. 이 task 도 워커도 고칠 수 없다.
- task 명세와 코드의 어긋남: Key 속성 이름(`epic2026111901…`·`epic2026111902…`)과 `K` 여섯 항목 이름은 실제와 같다. 다른 점은 TASK-0a 의 `THEME_TOKENS`·`contrastRatio` 가 스텁이 아니라 값이 채워진 실제 구현이라는 것 하나다(A10 이 `RangeError` 를 받는다).
