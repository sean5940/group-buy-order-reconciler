<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: group-buy-order-reconciler-i3
task-id: TASK-0d
input-docs:
  - .planning/epics/group-buy-order-reconciler-i3/brief.md
  - .planning/epics/group-buy-order-reconciler-i3/tasks/TASK-0d.md
related:
  - .planning/epics/group-buy-order-reconciler-i3/context/TASK-0d.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 3차 인수 시험(TC-001~012)과 1·2차 인수 시험 맞춤

## 판정 요약

- 만드는 것: `e2e/support.ts` 의 `K` 를 3차 Key 로 바꾸고 이벤트 허용 표를 3차 몫까지 합치며, 1·2차 시험의 이벤트 기대값(`bank_preset`·`reason`)을 맞춘다. 그 위에 3차 TC 12개를 `apps/web/e2e/acceptance/i3-*.spec.ts` 다섯 파일에 한 TC 한 시험으로 쓴다. 앱 코드는 읽지도 고치지도 않는다.
- 지금 판정할 것 (task 가 적지 않아 무인 모드로 아래대로 가정하고 진행한다):
  - J1. 단가 열(TC-001): task Notes 대로 「단가 열이 있으면 숫자 칸」 으로 쓴다. 단가 열이 생겨도 어느 선택지든 green 이 되게, 칸 비교는 CSV·xlsx 양쪽에서 `단가` 열을 뺀 나머지 열로 한다. 열이 빠진 뒤 머리는 E1 의 다섯 열(`주문자,상품,옵션,수량,금액`)과 같아야 한다.
  - J2. `K` 에 3차 Key 54개를 모두 속성으로 둔다(V2 가 줄 수를 센다). 이름이 겹치는 30개는 기존 이름에 값만 3차로 바꾸고 새 24개는 새 이름을 쓴다. 02 의 `paid_title` 은 01 의 `paidTitle` 과 부딪혀 `paidPlanTitle` 로 둔다. 3차에 없는 2차 20개만 `I20` 속성으로 남긴다.
  - J3. `EVENT_PARAMS` 를 2차 표 + 3차 허용 값(`context/TASK-0d.md` 6절)으로 바꾼다. 1차 TC-007 과 2차 TC-i2-008 이 이 표를 같이 써서 한 번에 맞춰진다. 이벤트는 17개에서 25개가 된다.
  - J4. 파일을 task 예시(세 파일)보다 잘게 나눈다: 시트(TC-001·004), 입력(TC-005·006), 은행(TC-002·003), 개인정보·동의(TC-007·012), 이벤트(TC-008~011). 한 commit 이 200줄을 넘지 않게 하려는 것이다.
  - J5. TC-007 의 「엑셀 코드를 담은 script 요청」 은 내용으로 가릴 수 없어, 페이지 출처 script 요청이 1개 이상이고 모두 `/_next/static/chunks/` 아래라는 판정으로 쓴다.
  - J6. 「1차 표본 주문표」 도우미는 새로 만들지 않고 기존 `submitChat(page, 'chat-android.txt')` 를 쓴다. 이 함수는 보이기를 기다리지 않는 꼴이라 task 2절 조건을 이미 맞춘다.
- 남은 위험: 구현 task 가 머지되기 전에는 모든 3차 TC 가 첫 단언(3차 Key 요소 보임)에서 실패한다. 이 시험들이 구현 뒤에 green 이 되는지는 TASK-1·2 PR 이 처음 본다. 인수 시험이 요소 마크업(선택 칸이 `select` 인지 콤보 상자인지, Key 가 입력에 달리는지 감싸는 요소에 달리는지)에 기대는 자리는 기존 도우미(`chooseColumn`·`selectedOption`·`controlOf`)로 둘 다 받게 했다. TC-006 나의 「다시 고르기가 손으로 고른 열을 건드리지 않는다」 단언은 렌더 직후 상태를 본다(5절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 단가 열을 xlsx 에 둘지(ADR-0003 N절 상류 확인 요청) | 상류 Product 의 답 | 답이 오면 테스트 계획 E1·TC-001 이 바뀐다. 이 문서의 비교는 어느 답이든 통과하게 짰으니 그때 `단가` 값 단언만 보탠다 |

## 1. 가정·전제

- A1. 탐색은 Glob·Read·Grep 으로 했다(qmd 는 이 worktree 에서 문서 0건, graphify MCP 는 연결 실패). `apps/web/lib/**` 의 구현 코드와 `app/`·`components/` 는 읽지 않았다(오라클 독립). `lib/ux-keys.ts` 의 3차 54개(86~142행)만 읽었다.
- A2. TASK-0a 가 머지되어 있다. `UX_KEYS` 의 `groupBuyOrderReconcilerI301…`(46개)·`I302…`(8개)와 `test/fixtures/i3/` 15개가 실재한다(Glob 확인). 앱 화면은 아직 옛 2차 Key 를 달고 있어 3차 Key 로 찾는 모든 시험은 요소를 못 찾아 단언에서 실패한다. 이것이 V1 이 바라는 red 다.
- A3. 실패 원인이 시험 시간 초과가 되지 않게 규칙을 하나 둔다. 클릭·`pickFile`·`chooseColumn`·`chooseSource`·`submitChat` 은 요소를 기다리다 시험 전체 시간 초과로 끝난다. 그래서 그 앞에는 항상 그 요소의 `await expect(locator).toBeVisible()` 를 시험 몸에 둔다. 아래 「머리」 가 그 모음이다.
  - 머리(일반): `consent_reject` 보임 → 클릭 → `chat_file`·`product_table`·`process_button` 보임. 이어 `submitChat(page, 'chat-android.txt')`.
  - 머리(이벤트·개인정보): `consent_accept` 보임 → 클릭 → 나머지는 같다.
  - 같은 컨텍스트의 둘째 페이지부터는 동의 기록이 남아 배너 단계가 없다. `pageFor(context, page, n)` 이 새 페이지를 열어 `/` 로 간다.
- A4. `beforeEach` 는 `routeGtag(context)`·`clearEmulator(request)` 와 (개인정보 파일만 빼고) `page.goto('/')` 뿐이다. 요청 기록이 필요한 시험은 `goto` 앞에 `recordContextRequests(context)` 를 걸어야 해서 시험 몸에서 연다.
- A5. 시험은 `expect(` 를 `test(` 몸 안(`test.step` 콜백 포함)에만 둔다. 파일 최상위에는 상수 데이터만 두고 단언 함수를 만들지 않는다(V4). 반복은 데이터 배열을 `for` 로 도는 시험 몸 코드로 한다.
- A6. 기존 도우미를 그대로 쓴다: `pickFile`·`chooseColumn`·`selectedOption`·`controlOf`·`chooseSource`·`fillProducts`·`itemWith`·`inOrder`·`pageFor`·`dataLayerEvents`·`dataLayerJson`·`evt`·`recordContextRequests`·`leaks`·`foreignScriptHosts`·`badEventValues`·`consentValue`·`clearEmulator`·`todayYmd`.
- A7. `playwright.config.ts` 는 바꿀 것이 없다(`workers: 1`, 단언 시간 5초, `webServer` 는 `build:acceptance` 뒤 정적 서버). 열 개 안팎 페이지를 도는 TC-002 와 TC-007·009·010·011 은 2차처럼 `test.slow()` 로 시간을 늘린다.
- A8. 1·2차 맞춤은 5절(`context/TASK-0d.md` 6절)이 정한 것만 한다. 표본 `bank.csv`·`i2/bank-header.xls`·`i2/bank-suggest.csv` 는 열 제목 「보낸분」·「입금액」 이라 모두 `kb` 로 알아본다(같은 절).

## 2. 영향 파일

기존 경로는 모두 Glob 과 Read 로 실재를 확인했다. 신규 파일의 부모 폴더 `apps/web/e2e/acceptance/` 가 실재한다. 출처가 `read` 뿐인 것은 이 task 가 코드 탐색 없이 인수 시험 파일만 만지기 때문이다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/e2e/support.ts` | 수정 | `K` 를 3차 Key 로(54개), `EVENT_PARAMS` 를 25개 이벤트 합친 표로, 새 도우미·상수 추가(단언 없음) | read |
| `apps/web/e2e/acceptance/privacy-analytics.spec.ts` | 수정 | 1차 TC-010 의 `bank_parse_failed`(124행)·`reconcile_complete`(128행) 기대값. TC-007 의 표는 `EVENT_PARAMS` 교체로 맞춰진다 | read |
| `apps/web/e2e/acceptance/i2-analytics.spec.ts` | 수정 | 2차 TC-i2-011(283·291·292·301~303·313행)·TC-i2-012(353행) 기대값. TC-i2-008 의 표는 `badEventValues` 가 `EVENT_PARAMS` 를 써서 맞춰진다 | read |
| `apps/web/e2e/acceptance/i3-sheet.spec.ts` | 신규 | TC-001·004 | read |
| `apps/web/e2e/acceptance/i3-input.spec.ts` | 신규 | TC-005·006 | read |
| `apps/web/e2e/acceptance/i3-bank.spec.ts` | 신규 | TC-002·003 | read |
| `apps/web/e2e/acceptance/i3-privacy.spec.ts` | 신규 | TC-007·012 | read |
| `apps/web/e2e/acceptance/i3-analytics.spec.ts` | 신규 | TC-008·009·010·011 | read |

읽기만 하는 것: `apps/web/lib/ux-keys.ts`(Key 값), `apps/web/test/fixtures/i3/` 15개와 1·2차 표본, `apps/web/playwright.config.ts`, 기존 인수 시험 `ledger.spec.ts`·`i2-ledger.spec.ts`·`pricing.spec.ts`(문구·기대 주문표 상수를 옮겨 쓰는 출처).

**손대지 말 것**: 앱 코드(`app/`·`components/`·`lib/` 의 `ux-keys.ts` 제외)·`package.json`·ESLint 설정·표본 파일·`scripts/`(TASK-0a), CI workflow(TASK-0c), `firebase.json`·`.tool-versions`·`ultra.config.json`, `playwright.config.ts`. `ledger.spec.ts`·`i2-ledger.spec.ts`·`pricing.spec.ts` 는 `K` 이름을 유지해 고칠 일이 없다. 1·2차 시험을 5절에 적은 바꿈 말고 다른 이유로 고치거나 지우지 않는다.

## 3. Commit 로드맵

순서: 1 → 2 → … → 7 차례로(5·6·7 은 2 의 도우미를 쓴다). 게이트 명령은 batch 마다 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/group-buy-order-reconciler-i3`(lint·typecheck·test·build, 시험 파일 단독 `--only` 는 쓰지 않는다. e2e 는 vitest 대상이 아니다). 인수 시험(V1)은 게이트 밖이라 메인이 끝에서 CIC-0015 명령으로 따로 돌린다. 워커는 batch 끝에 TC 이름이 수집되는지 `npm --prefix apps/web exec -- playwright test --list` 로만 본다(웹 서버를 띄우지 않는다).

이 task 가 쓰는 것은 인수 시험이라 `test-conventions.md` 의 결함 종류 다섯 판정을 새로 만들지 않는다(앱 판정 코드가 없다). 그래서 "테스트 파일 칸"은 곧 각 batch 의 spec 파일이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | `K` 를 3차 Key 로, 허용 표 합치기, 1·2차 기대값 맞춤 | `e2e/support.ts`, `e2e/acceptance/privacy-analytics.spec.ts`, `e2e/acceptance/i2-analytics.spec.ts` | `gate_verify.sh`, V2·V3 Grep, `support.ts` 에 `expect(` 0줄 |
| 2 | 내려받기 도우미와 시트·구독 안내 시험(TC-001·004) | `e2e/support.ts`, `e2e/acceptance/i3-sheet.spec.ts` | `gate_verify.sh`, `playwright test --list` 로 TC 둘 수집 |
| 3 | 단위 숫자·상품표 나중에 넣기 시험(TC-005·006) | `e2e/acceptance/i3-input.spec.ts` | `gate_verify.sh`, `--list` 로 TC 둘 |
| 4 | 은행 꼴·읽기 실패 시험(TC-002·003) | `e2e/support.ts`, `e2e/acceptance/i3-bank.spec.ts` | `gate_verify.sh`, `--list` 로 TC 둘 |
| 5 | 개인정보·동의 시험(TC-007·012) | `e2e/support.ts`, `e2e/acceptance/i3-privacy.spec.ts` | `gate_verify.sh`, `--list` 로 TC 둘 |
| 6 | 내려받기·거래내역 이벤트 시험(TC-008·009) | `e2e/acceptance/i3-analytics.spec.ts` | `gate_verify.sh`, `--list` 로 TC 둘 |
| 7 | 실패·구독 안내 이벤트 시험(TC-010·011) | `e2e/acceptance/i3-analytics.spec.ts` | `gate_verify.sh`, `--list` 로 TC 열둘 전부, V1~V5 확인 |

batch 를 이렇게 쪼갠 사유: 한 batch 가 200줄을 넘지 않게 하려는 것이다. 시험 한 개가 40~70줄이고 도우미와 합치면 두 TC 가 한계다. batch 6·7 은 같은 파일(`i3-analytics.spec.ts`)을 이어서 키운다.

### batch 1

- `K`: 기존 이름은 그대로 두고 값만 3차로 바꾼다.
  - 값이 `UX_KEYS.groupBuyOrderReconcilerI301…` 가 되는 기존 이름 26개: `pricingLink`·`consentBanner`·`consentAccept`·`consentReject`·`sourceChat`·`sourceForm`·`chatFile`·`formFile`·`formOrderColumns`·`productTable`·`processButton`·`orderSection`·`downloadButton`·`needsCheckSection`·`bankSection`·`bankFile`·`bankPaste`·`bankError`·`nameColumn`·`amountColumn`·`reconcileButton`·`reconcileSection`·`unmatchedGroup`·`mismatchGroup`·`unpaidGroup`·`paidGroup`.
  - `…I302…` 가 되는 기존 이름 4개: `pricingTitle`·`emailInput`·`submitButton`·`emailError`.
  - 새 이름 24개(01 의 20, 02 의 4): `consentText`·`orderSource`·`chatPaste`·`formOrderColumnsTitle`·`orderTitle`·`downloadXlsxButton`·`upsellNotice`·`upsellTitle`·`upsellText`·`upsellButton`·`needsCheckTitle`·`bankTitle`·`bankPreset`·`nameColumnLabel`·`amountColumnLabel`·`reconcileTitle`·`unmatchedTitle`·`mismatchTitle`·`unpaidTitle`·`paidTitle`(01), `toolLink`·`freeTitle`·`paidPlanTitle`·`offlineMessage`(02).
  - 3차에 없어 `…I201…`·`…I202…` 로 남는 20개: `formNameColumn`·`formatError`·`limitNotice`·`limitTitle`·`limitText`·`upgradeButton`·`suggestList`·`suggestAccept`·`linkButton`·`linkPicker`·`linkConfirm`·`amountCheckGroup`·`amountCheckTitle`·`reminderSection`·`reminderTitle`·`reminderText`·`reminderFooter`·`reminderCopy`·`reminderCopied`·`doneMessage`.
  - 속성 하나에 줄 하나(V2 가 줄을 센다). 결과는 3차 54줄(≥ 48), 2차 20줄(≤ 28).
- `EVENT_PARAMS`: 위 J3 대로 25개 이벤트, 「이벤트 이름 → 매개변수 이름 → 허용 값」. 2차 17개에서 바뀌는 것: `order_sheet_download.format` 에 `xlsx`, `reconcile_complete` 에 `bank_preset`(kakaobank·tossbank·kb·shinhan·woori·hana·nh·none), `bank_parse_failed` 에 `reason`(encrypted·no_header·no_table·extension·unreadable), `pricing_view.trigger` 에 `sheet_upsell`, `upgrade_click` 은 `trigger: ['sheet_upsell']`(30명 안내는 매개변수 없음이라 빈 매개변수는 그대로 통과). 새 8개: `order_sheet_xlsx_download`·`bank_preset_recognized`·`bank_input_attempt`·`bank_encrypted_fail`·`upsell_pricing_view`·`upsell_preregister_submit` 은 `{}`, `bank_parsed`(`bank_format`·`bank_preset` 여덟 값), `bank_columns_edit`(`bank_preset` 일곱 값, `none` 없음). 위 주석의 「열일곱 개」 설명도 고친다.
- 1차 `privacy-analytics.spec.ts`: 124행 `params: { bank_format: 'paste', reason: 'no_table' }`, 128행 `params: { bank_format: 'csv', bank_preset: 'kb', unmatched_bucket: '1-3', unpaid_bucket: '1-3' }`.
- 2차 `i2-analytics.spec.ts`: 283·291·301 행 `{ bank_format: 'paste', reason: 'no_table' }`, 292·302 행 `{ bank_format: 'xlsx', reason: 'no_header' }`, 303 행 `{ bank_format: 'unknown', reason: 'extension' }`, 313 행 `{ bank_format: 'xls', bank_preset: 'kb', unmatched_bucket: '1-3', unpaid_bucket: '1-3' }`, 353 행 `{ bank_format: 'csv', bank_preset: 'kb', unmatched_bucket: '4-10', unpaid_bucket: '4-10' }`. 따옴표·공백은 V3 grep 이 찾는 그대로다.

### batch 2

`support.ts` 도우미(단언 없음):

- `clickAndDownload(trigger: Locator): Promise<Download>`: `trigger.page().waitForEvent('download')` 를 먼저 걸고 클릭한 뒤 download 를 돌려준다(기존 `clickDownload` 는 CSV 단추 고정이라 그대로 둔다). `downloadBytes(download): Promise<Buffer>` 는 `readFileSync(await download.path())`.
- `csvBlocks(bytes: Buffer): string[][][]`: BOM 3바이트를 떼고 끝 CRLF 를 떼어 `\r\n\r\n` 으로 묶음을, `\r\n` 으로 줄을, 따옴표를 아는 쉼표 분리로 칸을 나눈다. 칸의 앞 `'` 는 `unguard(text)` 가 뗀다.
- `readXlsx(bytes: Buffer): { names: string[]; grids: Record<string, GridCell[][]> }`: `import { read, utils } from 'xlsx'`, `read(bytes, { type: 'buffer' })`. 시트마다 `utils.decode_range(sheet['!ref'])` 범위를 돌며 `utils.encode_cell` 로 칸을 꺼내 `{ text: String(cell.v), type: cell.t }`(빈 칸은 `{ text: '', type: '' }`)로 격자를 만든다.
- `withoutColumn(rows: string[][], header: string): string[][]`: 첫 행에서 그 머리의 열 번호를 찾아 모든 행에서 뺀다(없으면 그대로).

**TC-001**(`i3-sheet.spec.ts`)
- 이름: `TC-group-buy-order-reconciler-i3-001 xlsx 에 사람별 시트와 상품별 합계 시트가 숫자 칸으로 들어 있다`
- 첫 단언: 머리(일반). 이어 `page.getByText('공구 주문서를 엑셀로 정리할 수 있나요?', { exact: true }).first()` 를 `toBeAttached()` → `scrollIntoViewIfNeeded()` → `toBeVisible()`.
- 동작: 표본 주문표 → `order_section`·`download_button`·`download_xlsx_button` 보임. `clickAndDownload` 로 CSV, 같은 페이지에서 xlsx.
- 단언: `order_section` 안 두 단추의 글이 「주문표 엑셀(xlsx) 내려받기」·「주문표 CSV 내려받기」, xlsx 뒤 `download_button` 이 여전히 보임. 파일 이름 `공구주문표_${todayYmd()}.xlsx`. `names` 가 정확히 `['사람별 주문표', '상품별 합계']`. 각 격자 글(`withoutColumn(…, '단가')`, 서로 `unguard` 뒤)이 CSV 첫째·둘째 묶음과 차례로 같고, 사람별 머리가 `주문자,상품,옵션,수량,금액`, 합계 머리가 `상품,옵션,발주 수량`. 데이터는 E1(사람별 일곱 행은 1차 `CSV_ORDERS` 와 같은 값, 합계는 `사과 5kg,부사,4`·`사과 5kg,홍로,1`·`감귤 3kg,,5`·`한라봉,2kg,3` 을 정렬해 견줌). 머리 칸은 `type === 's'`. 사람별의 「수량」·「금액」, 합계의 「발주 수량」 열(그리고 머리에 `단가` 가 있으면 그 열) 데이터 칸은 `type === 'n'`, 주문자·상품·옵션 데이터 칸은 `'n'` 이 아니다.

**TC-004**
- 이름: `TC-group-buy-order-reconciler-i3-004 xlsx 를 받은 뒤에만 구독 안내 줄이 보이고 가격 안내를 연다`
- 첫 단언: 머리(일반). 이어 `download_xlsx_button` 보임.
- 동작·단언: CSV 만 받은 뒤 `upsell_notice` 가 `toHaveCount(0)`. xlsx 를 받으면 `order_section` 안 `upsell_notice` 보임, 그 위치가 `download_button` 아래(`boundingBox().y` 가 단추의 `y + height` 이상). `upsell_title`·`upsell_text`·`upsell_button` 이 context 문구와 같고(`toContainText`), 기대 주문 일곱 행(`inOrder`)과 `bank_file` 이 보이고 `bank_paste` 가 `toBeEditable()`, `getByRole('dialog')` 가 0개. `upsell_button` 클릭 뒤 `toHaveURL(/\/pricing\/\?.*from=sheet_upsell/)`, `pricing_title` 「가격 안내」, `email_input` 과 글 「구독 출시 알림 받을 이메일」 보임.

### batch 3

**TC-005**(`i3-input.spec.ts`)
- 이름: `TC-group-buy-order-reconciler-i3-005 상품명 안 단위 숫자는 주문을 막지 않고 다른 단위 숫자는 확인 필요로 간다`
- 첫 단언: 머리(일반). 동작: `pickFile(chat_file, 'i3/chat-005.txt')`, `fillProducts(page, 'i3/products-005.txt')`, `process_button` 클릭(`submitChat` 은 상품표가 고정이라 못 쓴다).
- 단언: `order_section` 에 「주문자 1명」, `inOrder(['김민지','사과 5kg','부사','2','64,000원'])`, `/전체 합계[\s\S]*?64,000원/`. 수량 5 행이 없음은 `not.toContainText(/사과 5kg\D{0,6}부사\D{0,10}5(?![\d,])/)` 와 `160,000원` 없음으로, 박서준·`3kg` 이 `order_section` 에 없음. `needs_check_section` 에 「1건」과 `itemWith(…, ['박서준','11월 18일 20:02','사과 3kg 부사 1개요','상품표와 다른 옵션'], ['김민지'])` 보임, 「김민지」 없음.

**TC-006**
- 이름: `TC-group-buy-order-reconciler-i3-006 상품표를 나중에 넣어도 손대지 않은 주문 열은 다시 골라진다`
- 첫 단언: 머리(일반)에서 `process_button` 까지. 가는 `source_form` 보임 → `chooseSource(page, 'form')` → `product_table`·`form_file` 보임 → `pickFile(form_file, 'i2/form-responses.csv')`(상품표는 빈 채).
- 가: `form_order_columns` 보임 뒤 `fillProducts(page, 'i3/products-citrus.txt')`. `box(라벨)` = `form_order_columns` 안 `getByRole('checkbox', { name, exact: true })`. 「감귤 3kg」 켜짐을 먼저 기다린 뒤 나머지 넷(`사과 5kg 부사`·`기타 주문`·`연락처`·`배송 주소`·`타임스탬프`)이 `toBeChecked({ checked: false })`. 이어 `fillProducts(page)`(`products.txt`) → 「사과 5kg 부사」·「감귤 3kg」 켜짐, 「기타 주문」·「연락처」·「배송 주소」·「타임스탬프」 꺼짐. 「기타 주문」 `check()` → `process_button` 클릭 → `order_section` 「주문자 3명」과 2차 TC-i2-002 와 같은 행 순서·`/전체 합계[\s\S]*?136,000원/`, `needs_check_section` 「2건」.
- 나: `pageFor(context, page, 1)` 에서 같은 시작(폼 고르기, `form_file`, 빈 상품표), `form_order_columns` 보임 뒤 다섯 칸을 `uncheck()` 하고 「기타 주문」 `check()`. `fillProducts(page)` 뒤 「기타 주문」 켜짐, 「사과 5kg 부사」·「감귤 3kg」 꺼짐.

### batch 4

`support.ts` 에 E3 문구 상수(두 시험이 같이 쓴다): `BANK_ERROR_TEXT = { encrypted, no_header, extension, unreadable, no_table }` 다섯 문장을 `context/TASK-0d.md` 3절 E3 표에서 한 글자도 바꾸지 않고 옮긴다. 키 이름은 `reason` 값과 같다.

**TC-002**(`i3-bank.spec.ts`, `test.slow()`)
- 이름: `TC-group-buy-order-reconciler-i3-002 알아본 은행은 열이 미리 골라지고 바꿀 수 있으며 모르는 꼴은 비어 있다`
- 데이터: E2 표 일곱 줄을 `{ file, preset문구, name, amount }` 로(카카오 `i3/bank-kakaobank.csv`·「카카오뱅크 거래내역으로 알아봤어요」·「내용」·「거래금액」 / 토스 csv·적요·「거래 금액」 / kb·xlsx·「보낸분/받는분」·「맡기신금액」 / 신한·「내용」·「입금(원)」 / 우리·「기재내용」·「맡기신금액」 / 하나·「의뢰인/수취인」·「입금」 / 농협·「거래기록사항」·「입금금액」).
- 첫 단언: 첫 페이지 머리(일반), 이후 페이지마다 `pageFor` 와 머리 3단언. 가: 표본마다 새 페이지에서 표본 주문표 → `bank_file` 보임 → `pickFile` → `bank_preset` 이 그 문구를 품고 `bank_section` 에 「입금자명 열과 입금액 열을 미리 골라 두었어요. 다르면 바꿔 주세요.」, `expect.poll(() => selectedOption(name_column))` 이 name, `amount_column` 이 amount. `reconcile_section` 이 `toHaveCount(0)`. `reconcile_button` 보임 → 클릭 → 네 묶음이 E2 결과(1차 TC-005 의 단언: unmatched 최유나엄마 30,000원·정도윤 25,000원, mismatch 박서준 「주문 62,000원」「입금 40,000원」「22,000원 덜 냄」, unpaid 최유나 30,000원, paid 김민지·이하늘, 다른 이름이 없음, `reconcile_section` 에 「쿠팡」 없음).
- 나: 새 페이지, 카카오뱅크 파일, `name_column` 이 보인 뒤 `chooseColumn(…, '구분')`, `reconcile_button` 클릭. `bank_preset` 문구가 남고 `unpaid_group` 에 김민지·박서준·이하늘·최유나가 있고 `paid_group`·`mismatch_group` 이 `toHaveCount(0)`, `unmatched_group` 에 `itemWith(…, ['입금','111,000원'], ['105,000원'])` 보이고 김민지·최유나엄마·정도윤은 없음.
- 다: 새 페이지에서 `i3/bank-unknown.csv`, 다른 새 페이지에서 `i3/bank-ambiguous.csv`. 각각 `name_column` 이 보인 뒤 `bank_preset` 이 `toHaveCount(0)`, `bank_section` 에 일곱 은행 이름이 없고, 두 선택 칸이 「열을 고르세요」, `controlOf(page, reconcile_button, 'button')` 이 `toBeDisabled()`. 앞의 파일은 「입금자」·「입금 금액」 을 고르고 `reconcile_button` 을 눌러 E2 결과(가와 같은 단언)를 본다.

**TC-003**
- 이름: `TC-group-buy-order-reconciler-i3-003 읽지 못한 거래내역은 이유별 문구를 보이고 암호 칸이 없다`
- 데이터: `{ file, reason }` 셋 — `i3/bank-encrypted.xlsx` encrypted, `i2/bank-noheader.xlsx` no_header, `i3/bank-statement.pdf` extension.
- 첫 단언: 머리(일반), 파일마다 새 페이지(`pageFor`). `bank_file` 보임 → `pickFile` → `bank_error` 가 `toHaveText(BANK_ERROR_TEXT[reason])`, `role` 이 `alert`. `reconcile_section`·`bank_preset` 이 `toHaveCount(0)`, `bank_file` 이 `toBeFocused()`, `bank_paste` 보임. 세 문구가 서로 다름(집합 크기 3). 암호 문구는 「암호 없이 다시 받거나」·「CSV 파일로 받거나」·「붙여 넣어 주세요」 를 품는다. 세 경우 모두 `input[type=password]` 0개, `getByLabel`·`getByPlaceholder`·`[aria-label]` 에 「암호」·「비밀번호」 가 든 칸 0개.

### batch 5

`support.ts` 에 도우미 둘(단언 없음): `googleHosts(records): string[]`(호스트가 `googletagmanager.com`·`google-analytics.com` 으로 끝나는 요청의 URL), `sameOriginScriptPaths(records, origin): string[]`(자원 종류가 script 이고 출처가 `origin` 인 요청의 경로).

**TC-007**(`i3-privacy.spec.ts`, `test.slow()`)
- 이름: `TC-group-buy-order-reconciler-i3-007 새 흐름에서 파일 내용이 네트워크로 나가지 않고 엑셀 코드도 사이트 안에서만 받는다`
- 첫 단언: 머리(이벤트·개인정보). `recordContextRequests(context)` 를 `goto` 앞에서 건다.
- 동작: ① 표본 주문표 → CSV·xlsx 내려받기(`clickAndDownload`) ② `pageFor` 새 페이지, 표본 주문표 + `i3/bank-kakaobank.csv` → `reconcile_button` 보임 → 클릭 → `reconcile_section` 보임 ③ 새 페이지, 표본 주문표 + `i3/bank-encrypted.xlsx` → `bank_error` 보임 ④ 새 페이지, xlsx 내려받기 → `upsell_button` 클릭 → `pricing_title` 보임. 단계마다 `dataLayerEvents(page)` 를 모은다.
- 단언: `leaks(records, TERMS)` 가 빈 배열(`TERMS` 는 대화명·입금자명, 메시지 조각, 금액 문자열, 상품명 `사과 5kg`·`감귤 3kg`·`한라봉`, 은행 열 제목 `거래금액`·`거래 후 잔액`, 파일 이름 `공구주문표_`·`bank-kakaobank`·`bank-encrypted` — context 4절 TC-007 의 목록 그대로). `foreignScriptHosts(records, SITE_ORIGIN)` 가 모두 `www.googletagmanager.com`. `sameOriginScriptPaths` 가 1개 이상이고 모두 `/_next/static/chunks/` 로 시작(J5). 이벤트 이름 모음에 `order_sheet_xlsx_download` 가 들어 있고(비어 있는 통과 방지) `badEventValues(events)` 가 빈 배열.

**TC-012**
- 이름: `TC-group-buy-order-reconciler-i3-012 동의 전이나 거절 뒤에는 새 흐름에서도 GA4 를 부르지 않는다`
- 첫 단언: `consent_banner` 보임(누르지 않는다) → `chat_file`·`product_table`·`process_button` 보임.
- 동작·단언: 표본 주문표 → `download_xlsx_button` 보임 → xlsx 받기 → `bank_file` 보임 → `pickFile(kakaobank csv)` → `reconcile_button` 보임·클릭 → `reconcile_section` 보임. `dataLayerEvents(page)` 가 `[]`. 새 페이지(`context.newPage()` + `goto('/')`)에서 `consent_reject` 보임·클릭, 표본 주문표 → `pickFile(encrypted)` → `bank_error` 보임 → xlsx 받기 → `upsell_button` 클릭 → `pricing_title` 보임. 그 페이지의 `dataLayerEvents` 가 `[]`, `googleHosts(records)` 가 `[]`, `consentValue(page)` 가 `'reject'`.

### batch 6

`i3-analytics.spec.ts` 의 `beforeEach` 는 `routeGtag(context)` 와 `clearEmulator(request)` 둘뿐이다. 이벤트 한 줄은 `evt(이름, 매개변수)`, 「매개변수 값 없음」 은 `evt(이름)`. 이벤트 값은 `expect.poll(() => dataLayerEvents(page, 이름)).toEqual([…])` 로 보고, 「없음」 은 `toEqual([])`.

**TC-008**
- 이름: `TC-group-buy-order-reconciler-i3-008 주문표 내려받기 이벤트가 형식과 함께 난다`
- 첫 단언: 머리(이벤트·개인정보). 동작: 표본 주문표 → `download_button` 보임 → CSV 받기. 단언: `order_sheet_download` 가 `[evt(…, { format: 'csv', people_bucket: '1-10' })]`, `order_sheet_xlsx_download` 는 `[]`. `download_xlsx_button` 보임 → xlsx 받기 → `order_sheet_download` 가 앞의 것 + `{ format: 'xlsx', people_bucket: '1-10' }`, `order_sheet_xlsx_download` 가 `[evt('order_sheet_xlsx_download')]`.

**TC-009**(`test.slow()`)
- 이름: `TC-group-buy-order-reconciler-i3-009 거래내역 읽기·은행 꼴·열 바꾸기·대조 이벤트가 정해진 매개변수로 난다`
- 첫 단언: 첫 페이지 머리(이벤트·개인정보), 다음 페이지는 `pageFor` + 머리 3단언 + 표본 주문표. 파일 고르기 앞에 `bank_file` 보임, 열 고르기 앞에 `name_column` 보임.
- 페이지 1(카카오뱅크 csv): `bank_parsed` `{ bank_format: 'csv', bank_preset: 'kakaobank' }`, `bank_preset_recognized`·`bank_input_attempt` 가 각각 `[evt(이름)]`. `chooseColumn` 으로 `name_column` 을 「구분」→「내용」, `amount_column` 을 「거래 후 잔액」→「거래금액」. `bank_columns_edit` 가 `[evt('bank_columns_edit', { bank_preset: 'kakaobank' })]`. `reconcile_button` 두 번 클릭 → `reconcile_complete` 가 `{ bank_format: 'csv', bank_preset: 'kakaobank', unmatched_bucket: '1-3', unpaid_bucket: '1-3' }` 한 개. `bank_parse_failed` 는 `[]`.
- 페이지 2(`i3/bank-unknown.csv`): `bank_parsed` `{ bank_format: 'csv', bank_preset: 'none' }` 한 개, `bank_input_attempt` 한 개, `bank_preset_recognized`·`bank_columns_edit` 는 `[]`. 「입금자」·「입금 금액」 고르고 클릭 뒤 `reconcile_complete` 가 `{ bank_format: 'csv', bank_preset: 'none', unmatched_bucket: '1-3', unpaid_bucket: '1-3' }`.
- 페이지 3(`i3/bank-kb.xlsx`): `bank_parsed` `{ bank_format: 'xlsx', bank_preset: 'kb' }`, `bank_preset_recognized` 한 개.
- 페이지 4: `fixtureText('i3/bank-tossbank.csv').replaceAll(',', '\t')` 를 `bank_paste` 에 `fill` 하고 `blur()`(읽는 시점을 명세가 정하지 않아 1차와 같이). `bank_preset` 이 「토스뱅크 거래내역으로 알아봤어요」, `bank_parsed` `{ bank_format: 'paste', bank_preset: 'tossbank' }`, `bank_preset_recognized` 한 개.

### batch 7

**TC-010**
- 이름: `TC-group-buy-order-reconciler-i3-010 거래내역 실패 이벤트가 이유와 함께 나고 암호 실패는 판정용 이벤트도 난다`
- 첫 단언: 머리(이벤트·개인정보). 단계 다섯을 데이터 `{ do, reason, bank_format }` 로 돈다: `bank_paste` 보임 → `fill('오늘 저녁 입금 확인 부탁')`+`blur()` (no_table, paste) / `bank_file` 보임 뒤 `pickFile` 로 `i3/bank-encrypted.xlsx`(encrypted, xlsx)·`i2/bank-noheader.xlsx`(no_header, xlsx)·`i3/bank-statement.pdf`(extension, unknown)·`i3/bank-broken.xlsx`(unreadable, xlsx).
- 단언: 단계마다 `bank_error` 가 `toHaveText(BANK_ERROR_TEXT[reason])`. 단계 n 뒤 `bank_parse_failed` 가 지금까지 n개(`{ bank_format, reason }` 차례대로). 암호 파일 직후 `bank_encrypted_fail` 이 `[evt('bank_encrypted_fail')]` 이고 끝까지 한 개. 끝에서 `bank_input_attempt` 5개, `bank_parsed`·`bank_preset_recognized`·`reconcile_complete` 는 `[]`.

**TC-011**(`test.slow()`)
- 이름: `TC-group-buy-order-reconciler-i3-011 구독 안내 진입과 머리줄 진입의 가격 안내·사전 등록 이벤트가 갈린다`
- 첫 단언: 머리(이벤트·개인정보). 상수 `DONE = '등록했어요. 구독이 열리면 이 주소로 알려 드릴게요.'`.
- 가: 표본 주문표 → xlsx 받기 → `upsell_button` 클릭 → `pricing_title` 보임. `upgrade_click` `[evt(…, { trigger: 'sheet_upsell' })]`, `pricing_view` `[evt(…, { trigger: 'sheet_upsell' })]`, `upsell_pricing_view` `[evt(…)]`, `limit_pricing_view` `[]`. `email_input` 에 `tc011a@example.com` → `submit_button` → `done_message`(2차 Key) 「DONE」 보임 → `preregister_submit`·`upsell_preregister_submit` 각 `[evt(이름)]`, `limit_preregister_submit` `[]`, `dataLayerJson(page)` 에 그 이메일이 없다.
- 나: `pageFor` 새 페이지 → `pricing_link` 클릭 → `pricing_title` 보임 → `tc011b@example.com` 을 내고 `done_message` 가 보임. `pricing_view` `[{ trigger: 'nav' }]`, `upsell_pricing_view` `[]`, `preregister_submit` 한 개, `upsell_preregister_submit` `[]`.
- 다: `context.newPage()` 로 `goto('/pricing/')` → `pricing_title` 보임 → `pricing_view` 가 `[{ trigger: 'nav' }]` 정확히 한 개.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 7 | integration | batch 2~7 에서 TC 12개를 모두 쓴다. 메인이 저장소 루트에서 CIC-0015 명령을 돌려(게이트 밖) `playwright-report.json` 의 TC-i3-001~012 가 모두 failed 이고 `error.message` 가 `expect(` 단언인지 읽는다. 구현 task 전에는 3차 Key 요소가 없어 각 시험의 첫 `toBeVisible` 에서 실패한다 | 저장소 루트에서 CIC-0015 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌리면 `apps/web/playwright-report.json` 에 TC-group-buy-order-reconciler-i3-001~012 가 각각 시험 이름 앞머리로 하나 이상 있고, 모두 failed 이며 실패 원인이 `expect(...)` 단언이다(컴파일 오류·webServer 기동 실패·동작 시간 초과가 아니다). 테스트 계획에 `baseline: green` TC 가 없으므로 예외는 없다. |
| V2 | 1 | static | `Grep -c "UX_KEYS.groupBuyOrderReconcilerI30" apps/web/e2e/support.ts` 가 54, `…I20` 이 20 | `grep -c "UX_KEYS.groupBuyOrderReconcilerI30" apps/web/e2e/support.ts` 가 48 이상이고 `grep -c "UX_KEYS.groupBuyOrderReconcilerI20" apps/web/e2e/support.ts` 가 28 이하다(i3 에 같은 요소가 있는 2차 속성 48개를 더 쓰지 않는다. 남는 2차 Key 는 76 - 48 = 28 개다). |
| V3 | 1 | static | `Grep -rn "bank_preset: 'kb'" apps/web/e2e/acceptance` 가 privacy 1줄·i2 2줄 이상. `Grep -rnE "reason: '(no_table\|no_header\|extension)'" apps/web/e2e/acceptance` 가 세 값을 모두 낸다 | `grep -rn "bank_preset: 'kb'" apps/web/e2e/acceptance` 가 한 줄 이상이고 `grep -rnE "reason: '(no_table\|no_header\|extension)'" apps/web/e2e/acceptance` 가 세 값을 모두 낸다. |
| V4 | 7 | static | 모든 batch 끝에 `Grep -n "expect(" apps/web/e2e/support.ts` 0줄. 마지막에 시험 파일마다 `expect(` 줄이 모두 `test(` 안인지(`beforeEach` 등 안과 파일 최상위에 없는지) Grep 줄 번호와 `test(`·`beforeEach(` 시작 줄을 견준다 | 시험 파일의 `beforeAll`·`beforeEach`·`afterEach` 와 `apps/web/e2e/support.ts` 에 단언이 없다(`grep -n "expect(" apps/web/e2e/support.ts` 가 0줄이고 시험 파일의 `expect(` 줄이 모두 `test(` 몸 안이다). |
| V5 | 7 | static | 모든 batch 끝에 `gate_verify.sh`(lint·typecheck·test·build). e2e 도 `tsc` 대상이라 타입 오류가 곧 red | `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다. |

## 5. 리스크·트레이드오프

- 리스크(공용 심볼 fan-in). graphify skip 사유: MCP 연결 실패(CONNECTION_CLOSED). 대신 Grep 으로 호출 파일을 센 결과다. `from '../support'` 를 가져오는 파일은 5개(`ledger`·`i2-ledger`·`pricing`·`privacy-analytics`·`i2-analytics` spec)로 5 이하다. `K` 는 이름을 그대로 두고 값만 바꿔 호환이 깨지지 않으며, `EVENT_PARAMS` 를 읽는 곳은 `privacy-analytics.spec.ts` 와 `support.ts` 안 `badEventValues` 둘이다(후자를 `i2-analytics` 가 쓴다). 새 도우미는 호출하는 곳이 새 spec 뿐이다. 대조군으로 `K` 를 같은 Grep 으로 돌려 5개 spec 모두 잡힘을 확인했다.
- 리스크: 마크업을 읽지 않고 쓴 시험이라 구현 뒤 시험 쪽 결함이 드러날 수 있다(선택 칸 모양, Key 가 감싸는 요소인지 입력인지). 대응: 기존 도우미가 둘 다 받게 짜 둔 `chooseColumn`·`selectedOption`·`controlOf` 만 쓰고, 새 마크업 가정(예: `reconcile_button` 이 `button`)은 `controlOf` 로 감싼다. 구현 PR 에서 시험이 맞지 않으면 그 PR 이 근거와 함께 시험을 고친다(QA 소유 경로라 QA 가 승인).
- 리스크: TC-006 나의 「손으로 고른 열 유지」 단언이 다시 고르기 직후 렌더 상태를 본다. React 가 입력 이벤트를 같은 틱에 반영해 `fill` 이 끝나면 상태가 이미 바뀌어 있다고 보나, 다시 고르기가 지연되는 구현이면 통과가 이르게 날 수 있다. 대응: 우선 `toBeChecked` 로 쓰고, 구현 PR 에서 지연이 보이면 그때 안정 대기를 더한다.
- 리스크: TC-007 의 script 판정(J5)은 엑셀 코드 청크가 사이트 출처인지만 본다. 내용 검사가 아니라 출처·경로 검사다. 대응: 외부 출처 script 가 gtag 뿐이라는 단언이 함께 있어 외부 CDN 에서 엑셀 코드를 받으면 잡힌다.
- 리스크: 1·2차 시험이 이 task 와 TASK-1 사이에서 red 다(task Notes 에도 있음). 대응: 인수 시험은 게이트·필수 체크에 들지 않고(CIC-0015 필수 아님) TASK-1 이 머지되면 green 이 된다.
- 트레이드오프: 한 시험이 페이지를 많이 열어(TC-002 는 열 개) 느리고 중간 실패가 뒤를 가린다. 대신 task 가 한 TC 한 시험을 정해 TC-ID 앞머리와 리포트가 일대일로 맞는다. `test.slow()` 로 시간을 늘린다.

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
| 1 | V2 충족 · static grep (`UX_KEYS.groupBuyOrderReconcilerI30` 54줄 ≥ 48, `…I20` 20줄 ≤ 28)<br>V3 충족 · static grep (`bank_preset: 'kb'` 3줄 = privacy 1·i2 2, `reason: 'no_table'`·`'no_header'`·`'extension'` 모두 존재)<br>`support.ts` 의 `expect(` 0줄<br>V4·V5 는 batch 7 몫이나 이 batch 끝 `gate_verify.sh` 가 lint·typecheck·test·build 5건 green(`GATE_VERIFY_RESULT=green checks=5`) | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 대신 impl 문서 5절의 Grep 계수(`from '../support'` 5개 spec, `K` 는 이름 유지·값만 변경, `EVENT_PARAMS` 는 privacy-analytics·`badEventValues` 둘)가 근거다 | 해당 없음 — 이 task 는 시험이 앱 구현 전에 단언으로 실패해야 하는 거꾸로 된 구조라 batch 1 은 revert-to-red 를 돌리지 않는다. red 확인은 메인이 V1 로 한다 | 테스트: 새 시험 미작성 — batch 1 은 시험 헬퍼 값(`K`·`EVENT_PARAMS`)과 1·2차 기대값 문자열만 바꾸며 새 판정이 없다. 새 TC 는 batch 2~7 이 쓴다. 고친 기존 시험: `apps/web/e2e/acceptance/privacy-analytics.spec.ts`(1차 TC-010 의 `bank_parse_failed` 에 `reason: 'no_table'`, `reconcile_complete` 에 `bank_preset: 'kb'`), `apps/web/e2e/acceptance/i2-analytics.spec.ts`(2차 TC-i2-011 의 `reason` 셋, TC-i2-011·012 의 `bank_preset: 'kb'`) — 테스트 계획 5절 회귀 보존이 정한 바꿈만<br>테스트 이름: 제목 0개 대조, 새 제목 없음(기존 TC 제목은 그대로)<br>케이스 판단: 시나리오 0개 = 케이스 0개, 새 케이스 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V5 충족 · static `gate_verify.sh` lint·typecheck·test·build 5건 green(`GATE_VERIFY_RESULT=green checks=5`)<br>V4 일부 충족 · static grep, `support.ts` 의 `expect(` 0줄(도우미에 단언 없음)<br>V1 은 메인이 따로 돌린다(게이트 밖, 미실행). TC 이름 수집(`playwright test --list`)은 워커가 러너를 직접 부를 수 없어 안 돌렸다 | skip: graphify MCP 연결 실패. `support.ts` 에 export 를 더하기만 했고 기존 심볼의 시그니처·이름은 안 바꿔 caller 가 늘지 않는다(새 도우미는 `i3-sheet.spec.ts` 만 부른다) | 해당 없음 — 시험이 앱 구현 전에 `consent_reject` 보임 단언에서 실패해야 하는 거꾸로 된 구조라 revert-to-red 를 돌리지 않는다(V1 이 메인 몫) | 테스트: `apps/web/e2e/acceptance/i3-sheet.spec.ts` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2(인수 시험, 앱 판정 코드 없음)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(`TC-group-buy-order-reconciler-i3-001 xlsx 에 사람별 시트와 상품별 합계 시트가 숫자 칸으로 들어 있다`, `TC-group-buy-order-reconciler-i3-004 xlsx 를 받은 뒤에만 구독 안내 줄이 보이고 가격 안내를 연다`)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 TC 원문 한 개씩에 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V5 충족 · static `gate_verify.sh` lint·typecheck·test·build 5건 green(`GATE_VERIFY_RESULT=green checks=5`)<br>V1 은 메인이 따로 돌린다(게이트 밖, 미실행). TC 이름 수집(`--list`)은 워커가 러너를 직접 부를 수 없어 안 돌렸다 | skip: 이 batch 는 새 시험 파일 하나만 더하고 export 를 바꾸지 않는다 | 해당 없음 — 시험이 앱 구현 전에 `consent_reject` 보임 단언에서 실패해야 하는 거꾸로 된 구조라 revert-to-red 를 돌리지 않는다(V1 이 메인 몫) | 테스트: `apps/web/e2e/acceptance/i3-input.spec.ts` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2(인수 시험, 앱 판정 코드 없음)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(`TC-group-buy-order-reconciler-i3-005 상품명 안 단위 숫자는 주문을 막지 않고 다른 단위 숫자는 확인 필요로 간다`, `TC-group-buy-order-reconciler-i3-006 상품표를 나중에 넣어도 손대지 않은 주문 열은 다시 골라진다`)<br>케이스 판단: 시나리오 2개 = 케이스 2개, TC 원문 한 개씩에 대응(006 은 원문의 가·나를 한 시험에 이어 쓴다)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V5 충족 · static `gate_verify.sh` lint·typecheck·test·build 5건 green(`GATE_VERIFY_RESULT=green checks=5`)<br>V4 일부 충족 · static grep, `support.ts` 의 `expect(` 0줄. `i3-bank.spec.ts` 의 `expect(` 는 모두 `test(` 몸 안(`start`·`expectReconciled` 는 시험 몸 안 지역 함수)<br>V1 은 메인이 따로 돌린다(게이트 밖, 미실행). TC 이름 수집(`--list`)은 워커가 러너를 직접 부를 수 없어 안 돌렸다 | skip: graphify MCP 연결 실패. `support.ts` 에 export(`BankFailReason`·`BANK_ERROR_TEXT`)를 더하기만 했고 기존 심볼은 안 바꿔 caller 가 늘지 않는다 | 해당 없음 — 시험이 앱 구현 전에 `consent_reject` 보임 단언에서 실패해야 하는 거꾸로 된 구조라 revert-to-red 를 돌리지 않는다(V1 이 메인 몫) | 테스트: `apps/web/e2e/acceptance/i3-bank.spec.ts` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2(인수 시험, 앱 판정 코드 없음)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(`TC-group-buy-order-reconciler-i3-002 알아본 은행은 열이 미리 골라지고 바꿀 수 있으며 모르는 꼴은 비어 있다`, `TC-group-buy-order-reconciler-i3-003 읽지 못한 거래내역은 이유별 문구를 보이고 암호 칸이 없다`)<br>케이스 판단: 시나리오 2개 = 케이스 2개, TC 원문 한 개씩에 대응(002 는 원문의 가·나·다를 한 시험에 이어 쓴다)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V5 충족 · static `gate_verify.sh` lint·typecheck·test·build 5건 green(`GATE_VERIFY_RESULT=green checks=5`)<br>V4 일부 충족 · static grep, `support.ts` 의 `expect(` 0줄(`googleHosts`·`sameOriginScriptPaths` 에 단언 없음). `i3-privacy.spec.ts` 의 `expect(` 는 모두 `test(` 몸 안(`start` 는 시험 몸 안 지역 함수)이고 `beforeEach` 안에는 없다<br>V1 은 메인이 따로 돌린다(게이트 밖, 미실행). TC 이름 수집(`--list`)은 워커가 러너를 직접 부를 수 없어 안 돌렸다. 두 시험 모두 흐름 앞쪽에서 3차 Key 요소(`consent_accept`·`consent_banner`)의 `toBeVisible` 단언을 먼저 둬, 3차 Key 가 없는 지금 앱에서는 단언 실패로 red 가 된다 | skip: graphify MCP 연결 실패. `support.ts` 에 export(`googleHosts`·`sameOriginScriptPaths`)를 더하기만 했고 기존 심볼은 안 바꿔 caller 가 늘지 않는다(새 도우미는 `i3-privacy.spec.ts` 만 부른다) | 해당 없음 — 시험이 앱 구현 전에 3차 Key 요소 보임 단언에서 실패해야 하는 거꾸로 된 구조라 revert-to-red 를 돌리지 않는다(V1 이 메인 몫) | 테스트: `apps/web/e2e/acceptance/i3-privacy.spec.ts` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2(인수 시험, 앱 판정 코드 없음)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(`TC-group-buy-order-reconciler-i3-007 새 흐름에서 파일 내용이 네트워크로 나가지 않고 엑셀 코드도 사이트 안에서만 받는다`, `TC-group-buy-order-reconciler-i3-012 동의 전이나 거절 뒤에는 새 흐름에서도 GA4 를 부르지 않는다`)<br>케이스 판단: 시나리오 2개 = 케이스 2개, TC 원문 한 개씩에 대응(007 은 원문의 ①~④ 단계를 한 시험에 이어 쓴다)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V5 충족 · static `gate_verify.sh` lint·typecheck·test·build 5건 green(`GATE_VERIFY_RESULT=green checks=5`)<br>V4 일부 충족 · static grep, `i3-analytics.spec.ts` 의 `expect(` 는 모두 `test(` 몸 안(`start` 는 시험 몸 안 지역 함수)이고 `beforeEach` 안에는 없다<br>V1 은 메인이 따로 돌린다(게이트 밖, 미실행). TC 이름 수집(`--list`)은 워커가 러너를 직접 부를 수 없어 안 돌렸다. 두 시험 모두 흐름 앞쪽에서 `consent_accept` 의 `toBeVisible` 단언을 먼저 둬 3차 Key 가 없는 지금 앱에서 단언 실패로 red 가 된다 | skip: 이 batch 는 `i3-analytics.spec.ts` 하나만 새로 쓰고 export 를 바꾸지 않는다 | 해당 없음 — 시험이 앱 구현 전에 3차 Key 요소 보임 단언에서 실패해야 하는 거꾸로 된 구조라 revert-to-red 를 돌리지 않는다(V1 이 메인 몫) | 테스트: `apps/web/e2e/acceptance/i3-analytics.spec.ts` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2(인수 시험, 앱 판정 코드 없음)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(`TC-group-buy-order-reconciler-i3-008 주문표 내려받기 이벤트가 형식과 함께 난다`, `TC-group-buy-order-reconciler-i3-009 거래내역 읽기·은행 꼴·열 바꾸기·대조 이벤트가 정해진 매개변수로 난다`)<br>케이스 판단: 시나리오 2개 = 케이스 2개, TC 원문 한 개씩에 대응(009 는 원문의 페이지 1~4 를 한 시험에 이어 쓴다)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 충족 · static grep (`UX_KEYS.groupBuyOrderReconcilerI30` 54줄 ≥ 48, `…I20` 20줄 ≤ 28)<br>V3 충족 · static grep (`bank_preset: 'kb'` privacy 1줄·i2 2줄·i3 1줄, `reason: 'no_table'`·`'no_header'`·`'extension'` 모두 존재)<br>V4 충족 · static grep (`support.ts` 의 `expect(` 0줄, 모든 spec 의 `beforeEach` 본문에 `expect(` 없음, 파일 최상위 `expect(` 0줄이라 모든 단언이 `test(` 몸 안)<br>V5 충족 · static `gate_verify.sh` lint·typecheck·test·build 5건 green(`GATE_VERIFY_RESULT=green checks=5`)<br>V1 은 메인이 따로 돌린다(게이트 밖, 미실행). TC 이름 수집(`--list`)은 워커가 러너를 직접 부를 수 없어 안 돌렸다. 대신 시험 이름 앞머리 `TC-group-buy-order-reconciler-i3-001`~`012` 열두 개가 i3 spec 다섯 파일에 한 개씩 있음을 grep 으로 확인했다. 열두 시험 모두 흐름 앞쪽에서 3차 Key 요소(`consent_accept`·`consent_reject`·`consent_banner`)의 `toBeVisible` 단언을 먼저 둬 3차 Key 가 없는 지금 앱에서 단언 실패로 red 가 된다 | skip: 이 batch 는 `i3-analytics.spec.ts` 에 시험을 더하기만 하고 export 를 바꾸지 않는다 | 해당 없음 — 시험이 앱 구현 전에 3차 Key 요소 보임 단언에서 실패해야 하는 거꾸로 된 구조라 revert-to-red 를 돌리지 않는다(V1 이 메인 몫) | 테스트: `apps/web/e2e/acceptance/i3-analytics.spec.ts` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2(인수 시험, 앱 판정 코드 없음)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(`TC-group-buy-order-reconciler-i3-010 거래내역 실패 이벤트가 이유와 함께 나고 암호 실패는 판정용 이벤트도 난다`, `TC-group-buy-order-reconciler-i3-011 구독 안내 진입과 머리줄 진입의 가격 안내·사전 등록 이벤트가 갈린다`)<br>케이스 판단: 시나리오 2개 = 케이스 2개, TC 원문 한 개씩에 대응(011 은 원문의 가·나·다를 한 시험에 이어 쓴다)<br>주석 문체: 직역·의인화·자리 0건 |
| 메인 V1 | V1 충족 · integration. 다른 드레인 세션의 Firestore 에뮬레이터가 8080 을 쓰고 있어 CIC-0015 명령의 `emulators:exec` 는 「port taken」 으로 서지 못했다. 그래서 떠 있는 에뮬레이터 위에서 `npm --prefix apps/web run test:acceptance` 만 돌렸다(빌드·vitest·playwright 차례는 CIC-0015 와 같다). `playwright-report.json` 에서 40건이 모두 failed 이고 실패 메시지 80줄이 모두 `expect(locator)...` 단언이다(시간 초과·컴파일 오류·webServer 실패 0건, passed·skipped 0건). TC-group-buy-order-reconciler-i3-001~012 가 시험 이름 앞머리로 하나씩 있고 모두 failed 다. 1·2차 28건도 3차 Key 로 찾는 첫 단언에서 실패한다(task Notes 대로 TASK-1 이 Key 를 바꿔 달기 전까지 red) | 해당 없음 | 해당 없음 — V1 자체가 red 확인이다 | 테스트: 새 시험 없음(위 batch 2~7 시험을 돌린 결과) |
| 리뷰 반영 | V5 충족 · `gate_verify.sh` 5건 green(`GATE_VERIFY_RESULT=green checks=5 sha=a183357` 위 작업트리). 사전 리뷰 지적 다섯을 원문·표본으로 확인하고 고쳤다. (1) TC-002 나: 「구분」 열로 바꾸면 입금자명이 모두 「입금」 이라 금액이 한 행으로 묶일 수 있어(`bank-kakaobank.csv` 4~9행) 금액 조건을 빼고 「입금」 칸만 찾는다. (2) TC-001: 앞의 `'` 는 CSV 칸에서만 떼고 xlsx 칸은 그대로 견준다(TC-001 원문). (3) TC-002: 쿠팡 행과 함께 표본 머리 안내 줄(조회기간·계좌번호·거래내역 조회, `context/TASK-0a.md` 2절 3항)이 대조 묶음에 없음을 본다. (4) TC-007: 단계 끝 이벤트(`reconcile_complete`·`bank_encrypted_fail`·`pricing_view`)가 난 뒤에 이벤트를 모아 허용 표 검사에서 빠지지 않게 했다. (5) TC-007: 엑셀 코드 판정을 사이트 script 전부가 아니라 ① 의 xlsx 내려받기 전후로 새로 받은 사이트 script 로 좁혔다(빌드 매니페스트 script 는 청크 폴더 밖이라 구현이 맞아도 red 가 될 수 있었다). 바뀐 곳은 모두 첫 3차 Key 단언 뒤라 지금 red 원인은 그대로다. 지적 가운데 「정확히 한 번」 poll 보강·TC-006 나 지연 구현·`bank_file` 포커스 마크업 가정은 실제 마크업을 본 뒤 정할 일이라 고치지 않았다 | 해당 없음 | 해당 없음 | 테스트: 고친 시험 `apps/web/e2e/acceptance/i3-bank.spec.ts`, `apps/web/e2e/acceptance/i3-sheet.spec.ts`, `apps/web/e2e/acceptance/i3-privacy.spec.ts`(새 시험 없음) |

## N. Notes

- 게이트 명령: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/group-buy-order-reconciler-i3`. 인수 시험(V1)은 게이트 밖이라 메인이 따로 돌린다.
- stack_references: `~/.ai-config/references/infra/firebase-gcp.md`, `~/.ai-config/references/infra/integrations.md`(Firestore 에뮬레이터 안에서 도는 시험이라 읽을 절은 에뮬레이터 주소·프로젝트 ID 뿐이고, 기존 `clearEmulator` 가 이미 쓴다).
- 정본 사본: `context/TASK-0d.md`(E1~E5·TC 원문·이벤트 허용 표). 표본 원문은 `context/TASK-0a.md` 2절. 원문과 이 문서가 다르면 원문이 앞선다.
- `revert-to-red` 는 이 task 에서 거꾸로다: 시험이 앱 구현 전에 단언으로 실패해야 한다. 워커는 batch 끝에 `--list` 로 수집만 보고, 실제 red 확인은 메인이 V1 로 한다.
