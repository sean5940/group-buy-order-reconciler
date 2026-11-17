<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: group-buy-order-reconciler-i2
task-id: TASK-0d
input-docs:
  - .planning/epics/group-buy-order-reconciler-i2/brief.md
  - .planning/epics/group-buy-order-reconciler-i2/tasks/TASK-0d.md
related:
  - .planning/epics/group-buy-order-reconciler-i2/context/TASK-0d.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 2차 인수 시험(TC-001~016)과 시험 실행 환경, 1차 인수 시험 맞춤

## 판정 요약

- 만드는 것: 시험 서버를 Node 서버(`scripts/serve-static.mjs`)로 바꾸고, 1차 인수 시험을 2차 Key·바뀐 값에 맞추고, 2차 TC 16개를 `apps/web/e2e/acceptance/i2-ledger.spec.ts`(001~007)와 `i2-analytics.spec.ts`(008~016)로 쓴다. 지금 앱은 TASK-0a 스텁이라 16개 모두 `expect` 단언 실패로 끝나야 한다.
- 지금 판정할 것:
  - 1차 TC-007 의 허용 값 표를 analytics-spec 7절 17개 이벤트 표로 바꾼다. task 2절 「1차 인수 시험 맞춤」 은 TC-003·010 과 Key 만 적었고 「그 밖의 이유로 고치거나 지우지 않는다」 고 했다. 그래도 바꿔야 하는 이유는 둘이다. (가) V2 가 `csv_file`·`pasted_table` 글자 0줄을 요구하는데 TC-007 표에 그 글자가 있다. (나) 표를 `csv`·`paste` 두 값만 바꾸면 TASK-1 이 머지된 뒤 `input_processed` 의 `source=chat` 이 폴백 집합에 없어 TC-007 이 red 가 된다. 테스트 계획 5절 「bank_format 값 변경」 의 연장으로 보고 값 표만 바꾼다(검사 로직·금지어는 그대로).
  - batch 를 메인 권고 3개가 아니라 6개로 나눴다. 2차 TC 16개 몸이 700줄 안팎이라 한 batch 200줄 상한(SKILL 「Commit 로드맵」)을 지키려면 시험 파일 하나를 TC 3~4개씩 나눠 커밋해야 한다. 내용은 메인 권고(환경·1차 맞춤 / ledger TC / analytics TC)와 같고 TC 쪽을 둘씩 쪼갰다.
- 남은 위험:
  - 1차 TC-003·010 은 이 task 가 끝나도 red 다(각각 TASK-1·TASK-2 가 끝나야 green, task 4절 메모).
  - 선택 칸(라디오·체크 칸·선택 목록)이 어떤 요소에 Key 를 다는지는 구현 task 가 정한다. 도우미가 안쪽 요소와 Key 요소 둘 다 다루게 해 두었지만 구현이 둘 다 비켜 가면 green 단계에서 도우미를 고쳐야 한다.
  - TASK-0a 스텁이 렌더 중 예외를 던지면 단언이 아니라 페이지 오류로 red 가 된다. 그러면 V1 이 깨지므로 TASK-0a 결함으로 보고한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

### 가정과 관습적 선택

- E1 「모바일 txt」 표본은 1차 `fixtures/chat-android.txt`, 「PC txt」 는 `i2/chat-pc-ko.txt`, 「PC csv」 는 `i2/chat-pc-ko.csv`, 영어 둘은 `i2/chat-mobile-en.txt`·`i2/chat-pc-en.txt` 로 짝지었다. 사본에 「다섯 파일에서 차례로」 라고만 있어 파일 이름과 TC-009 의 `pc_csv`·`en_txt` 지정으로 추정했다.
- 새 요소의 종류(라디오·체크 칸·선택 목록·버튼)를 모르니 1차 `pickFile` 과 같은 방식으로 도우미가 둘 다 받는다. `controlOf(page, key, role)` 는 Key 요소 안에 그 role 요소가 있으면 안쪽을, 없으면 Key 요소를 돌려준다.
- 요청 기록은 TC-008 문구의 `page.on('request')` 대신 컨텍스트 단위(`context.on('request')`)로 건다. 같은 컨텍스트의 새 페이지 다섯 흐름을 한 기록으로 덮으려는 것이고 관측하는 요청은 같다.
- TC-014 의 별도 컨텍스트는 `browser.newContext()` 에 설정의 뷰포트·시간대·로케일·`baseURL`·`acceptDownloads` 를 직접 적어 만든다(`browser.newContext()` 는 프로젝트 `use` 를 받지 않는다).
- 긴 흐름(TC-008·011·013·015·016)은 `test.slow()` 로 시간 상한을 3배로 둔다. red 단계에서는 첫 단언(5초)에서 끝나 영향이 없다.
- 1차 `ledger.spec.ts` 의 `ORDER_ROWS`·`OPTION_TOTALS` 는 import 하지 않고 `i2-ledger.spec.ts` 에 복사한다(1차 파일을 고치는 이유를 늘리지 않는다).
- 「없어야 하는」 단언(이벤트 없음, 배너 없음)은 같은 흐름의 뒤쪽 단계가 보인 다음에 한다.

## 1. 가정·전제

목적: TASK-0a 스텁 위에서 컴파일되고 단언으로 실패하는 2차 인수 시험 16개를 쓰고, 시험 서버와 1차 시험을 이 에픽에 맞춘다. 앱 코드는 읽지도 고치지도 않는다(오라클이 구현을 따라 틀리지 않게). 모든 TC 는 Playwright integration 이다.

- A1. 오라클은 `context/TASK-0d.md` 의 TC 원문과 E1~E6 이다. 문구·숫자는 그 원문에서 글자 그대로 옮긴다.
- A2. 실패 원인 규칙(V1): 스텁에 처음 닿는 자리마다 test 몸에서 `await expect(locator).toBeVisible()`(또는 `toHaveCount`·`toContainText`)를 먼저 둔다. 도우미(`pickFile`·`chooseColumn`·`check()`·`click()`)는 요소가 없으면 30초 시간 초과로 끝나므로 호출 전에 그 도우미가 처음 건드리는 새 요소를 단언으로 확인한다.
- A3. `beforeEach`·`support.ts` 에는 단언이 없다. 공통 흐름을 함수로 뽑으면서 `expect` 를 넣으면 V4 가 깨지므로 흐름은 test 몸에 풀어 쓰고 단언 없는 작은 도우미(`support.ts`)만 공유한다.
- A4. 표본은 `fixturePath('i2/…')` 로 읽기만 한다(`fixturePath` 가 `test/fixtures/` 기준이라 하위 경로가 그대로 된다).
- A5. 이 task 가 쓰는 시험 이름은 `TC-group-buy-order-reconciler-i2-0NN <TC 제목>` 이다. 1차 이름(`TC-group-buy-order-reconciler-0NN`)과 `-i2-` 로 갈려서 `-g` 정규식으로 따로 돌릴 수 있다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/playwright.config.ts` | 수정 | `webServer.command` 를 `npm run build:acceptance && node scripts/serve-static.mjs out 4173` 로, 주석의 python 이야기를 Node 서버로 고친다(V3) | read |
| `apps/web/e2e/serve-static.py` | 삭제 | Node 서버로 대체됐다. `git rm` | read |
| `apps/web/e2e/support.ts` | 수정 | `K` 를 `groupBuyOrderReconcilerI201…`/`I202…` 로 바꾸고 새 Key 20개 추가, 2차 도우미와 이벤트 허용 표 추가. 1차 함수는 그대로 | read |
| `apps/web/e2e/acceptance/ledger.spec.ts` | 수정 | TC-003 기대 문구만 UX-i2-01 「형식 오류」 로 | read |
| `apps/web/e2e/acceptance/privacy-analytics.spec.ts` | 수정 | TC-007 허용 값 표를 7절 표로, TC-010 값 3곳과 붙여 넣기 오류 문구 | read |
| `apps/web/e2e/acceptance/i2-ledger.spec.ts` | 신규 | TC-i2-001~007 (`e2e/acceptance/` 실재 확인) | read |
| `apps/web/e2e/acceptance/i2-analytics.spec.ts` | 신규 | TC-i2-008~016 | read |

읽기만 하는 파일: `apps/web/lib/ux-keys.ts`(Key 76개와 1차 Key 51개가 모두 남아 있다. 1차 Key 는 TASK-2 가 지운다), `apps/web/scripts/serve-static.mjs`(`node scripts/serve-static.mjs <디렉터리> <포트>`, 루트 `/` 와 `/pricing/` 에 `index.html` 을 낸다), `apps/web/test/fixtures/**`(1차 6개·`i2/` 16개), `apps/web/e2e/acceptance/pricing.spec.ts`(`K` 속성 이름이 그대로라 고칠 곳이 없다).

**손대지 말 것**: 앱 코드·`package.json`·ESLint 설정·표본 파일·`scripts/`(TASK-0a 소유), CI workflow(TASK-0c), `firebase.json`·`.tool-versions`·`.gitignore`·`ultra.config.json`. 1차 시험은 위 표의 이유 말고는 고치지 않는다(1차 TC-001·002·004~009·011·012 본문 유지).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 시험 서버를 Node 로, 1차 시험을 2차 Key·값에 맞춤 | `apps/web/playwright.config.ts`, `apps/web/e2e/serve-static.py`(삭제), `apps/web/e2e/support.ts`, `apps/web/e2e/acceptance/ledger.spec.ts`, `apps/web/e2e/acceptance/privacy-analytics.spec.ts` | V2·V3 grep, lint·typecheck, 1차 시험 실행 |
| 2 | 2차 시험 TC-001~003(대화 다섯 형식·폼 응답·엑셀 거래내역) | `apps/web/e2e/support.ts`, `apps/web/e2e/acceptance/i2-ledger.spec.ts`(신규) | lint·typecheck, 해당 TC 만 실행 |
| 3 | 2차 시험 TC-004~007(유사 이름 제안·안내 문구·30명 안내·옵션 불일치와 0원) | `apps/web/e2e/support.ts`, `apps/web/e2e/acceptance/i2-ledger.spec.ts` | 같음 |
| 4 | 2차 시험 TC-008(네트워크 비유출·엑셀 코드 출처·이벤트 값) | `apps/web/e2e/support.ts`, `apps/web/e2e/acceptance/i2-analytics.spec.ts`(신규) | 같음 |
| 5 | 2차 시험 TC-009~012(처리·폼·대조·제안 이벤트) | `apps/web/e2e/acceptance/i2-analytics.spec.ts` | 같음 |
| 6 | 2차 시험 TC-013~016(복사·첫 방문·한도 진입 이벤트·동의 규칙) | `apps/web/e2e/support.ts`, `apps/web/e2e/acceptance/i2-analytics.spec.ts` | 같음 + CIC-0010 전체 명령, 게이트 래퍼 |

batch 마다 lint·typecheck 는 종료 코드 0 이어야 한다(시험 파일 타입 오류가 곧 typecheck red). 앱 판정을 새로 쓰지 않아 결함 종류 다섯에 닿는 코드가 없고 단위 시험 파일은 만들지 않는다. 시험 코드 자체가 산출물이다.

### Batch 1 상세

- `playwright.config.ts`: `command` 를 `npm run build:acceptance && node scripts/serve-static.mjs out 4173`. 주석은 「서버는 `scripts/serve-static.mjs`(Node)」 로 고치고 빌드를 서버 앞에 두는 이유(검증 하네스가 playwright 만 부른다)는 남긴다. `python3` 글자를 남기지 않는다.
- `support.ts`: `K` 의 기존 31개를 같은 요소 이름의 `groupBuyOrderReconcilerI201…`(정리 도구)·`I202…`(가격 안내 `pricingTitle`·`emailInput`·`submitButton`·`emailError`·`doneMessage`)로 바꾼다. 새 Key 20개: `sourceChat`·`sourceForm`·`formFile`·`formNameColumn`·`formOrderColumns`·`bankError`·`limitNotice`·`limitTitle`·`limitText`·`upgradeButton`·`amountCheckGroup`·`amountCheckTitle`·`suggestList`·`suggestAccept`·`reminderSection`·`reminderTitle`·`reminderText`·`reminderFooter`·`reminderCopy`·`reminderCopied`. 모두 `lib/ux-keys.ts` 에 있는 속성이다.
- `support.ts` 에 `EVENT_PARAMS`(데이터만, 단언 없음)를 둔다. 형태는 `Record<이벤트 이름, Record<매개변수 이름, 허용 값[]>>` 이고 내용은 사본 7절 표 열일곱 줄이다(`order_sheet_download` 의 `format`=`['csv']`, `people_bucket`=`['1-10','11-30','31+']` 식. 버킷 `'0'` 은 7절이 적은 이벤트에만 넣고 값 없음 이벤트(09·12·14~17)는 `{}`). 1차 TC-007 과 TC-008 이 같이 쓴다.
- `ledger.spec.ts` TC-003: 기대 문구를 「읽을 수 없는 파일이에요. 카카오톡 대화 내보내기 가운데 모바일 txt(한국어·영어), PC txt(한국어·영어), PC csv 만 읽을 수 있어요.」 로.
- `privacy-analytics.spec.ts`: TC-007 의 `ALLOWED_VALUES` 를 `EVENT_PARAMS` 에서 만든다(이벤트별로 `Object.values(params).flat()`, `ALL_ALLOWED` 는 그 합집합). 검사 로직과 `FORBIDDEN` 은 그대로. TC-010: `pasted_table`→`paste`, `csv_file`→`csv`, `reconcile_complete` 기대에 `unpaid_bucket: '1-3'`(박서준 22,000원 덜 냄·최유나 미입금 2명), 붙여 넣기 오류 문구를 「거래내역에서 표를 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.」 로.
- `git rm apps/web/e2e/serve-static.py`.
- 이 batch 뒤 1차 시험은 TASK-0a 스텁에서 003·010 만 red 일 것으로 본다. 그 밖에서 red 가 나면 Key 이름 오타를 먼저 보고, 스텁 결함이면 TASK-0a 몫으로 보고한다.

### Batch 2 상세 (`i2-ledger.spec.ts` 신규, 도우미 추가)

`beforeEach`: `routeGtag(context)`, `grantClipboard(context)`, `page.goto('/')`. 단언 없음. 동의 배너는 첫 페이지에서만 test 몸이 `consent_reject` 로 닫는다(같은 컨텍스트의 새 페이지는 선택이 남아 배너가 없다).

`support.ts` 에 추가(모두 단언 없음):

- `SITE_ORIGIN`(`http://127.0.0.1:4173`, 설정의 `baseURL` 과 같다), `grantClipboard(context)`(`clipboard-read`·`clipboard-write`, 출처 `SITE_ORIGIN`).
- `pageFor(context, first, index)`: 0 이면 `first`, 아니면 `context.newPage()` 뒤 `goto('/')`.
- `controlOf(page, key, role)`, `chooseSource(page, 'chat'|'form')`(`controlOf(..., 'radio')` 를 `check()`), `fillProducts(page, name = 'products.txt')`.
- `formatSummary(page, 형식 이름): Locator` = `page.getByText(new RegExp('(?<!영어 )' + 이스케이프(이름) + ' 대화, 메시지 12개'))`. 「모바일 txt」 가 「영어 모바일 txt」 요약에 부분 일치해 잘못 통과하는 것을 뒤돌아보기로 막는다.
- `itemWith(scope, include[], exclude[]): Locator`: `scope.locator('*')` 에 `hasText` 를 차례로 걸고 제외어는 `hasNotText` 로 거른 뒤 `.first()`. 1차 TC-002 의 항목 찾기와 같은 방식이다.
- `selectedOption(group): Promise<string>`(`select` 면 선택된 `option` 글, 아니면 `combobox` 글), `bankReadCount(section): Promise<number | null>`(`/거래내역 (\d+)건을 읽었어요/`), `chooseBankColumns(page)`(1차 `chooseColumn` 으로 「보낸분」·「입금액」), `bodyText(page)`(`document.body.innerText`), `presentTerms(text, terms): string[]`.
- `FORM_FORBIDDEN`(E2 「화면 어디에도 없어야 하는 값」 열한 개: 전화번호 다섯, 주소 조각 다섯, `오후 9:00:00`).

거래내역 대조 4줄 틀(1차 `reconcileWith` 는 열 고르기를 30초 기다려서 쓰지 않는다): `pickFile(bankFile)` → 단언 `name_column` 보임 → `chooseBankColumns` → `reconcile_button` 클릭. 

- TC-001 다섯 대화 형식: 형식 쌍 다섯(`chat-android.txt`/모바일 txt, `i2/chat-pc-ko.txt`/PC txt, `i2/chat-pc-ko.csv`/PC csv, `i2/chat-mobile-en.txt`/영어 모바일 txt, `i2/chat-pc-en.txt`/영어 PC txt)을 `pageFor` 로 한 페이지씩. 첫 페이지: 제목 「카톡 공구 주문 정리와 입금 확인」 보임, `consent_reject` 클릭. 매 페이지: `source_chat` 이 선택됨(`toBeChecked`), `chat_file` 보임 → `submitChat` → `formatSummary` 보임 → `order_section` 이 `ORDER_ROWS`·`OPTION_TOTALS`·`주문자 4명`·`전체 합계 308,000원`(1차 TC-001 과 같은 단언을 복사) → `needs_check_section` 에 「3건」, 세 메시지는 `itemWith(needsCheck, [보낸 사람, 시각, 원문, 사유], [다른 두 원문])` 보임과 `inOrder` 순서. 마지막 새 페이지에서 `not-kakao.txt`: `format_error` 에 새 문구와 `role="alert"`, `order_section`·`download_button` 0개, `chat_file` 포커스.
- TC-002 폼 응답: `source_form` 보임 → `controlOf` 로 선택 → `product_table` 보임 → `fillProducts` → `form_file` 보임 → `pickFile(i2/form-responses.csv)`. 열 고르기 단언: 글 「응답 5개, 열 7개」 보임, `form_name_column` 보임과 `selectedOption` 이 「이름」, `form_order_columns` 보임, 「사과 5kg 부사」·「감귤 3kg」 체크 켜짐, 「연락처」·「배송 주소」·「타임스탬프」·「기타 주문」 꺼짐, 「이름」 체크 칸 0개(`getByRole('checkbox', { name, exact: true })` 를 묶음 안에서). 그때 `presentTerms(await bodyText(page), FORM_FORBIDDEN)` 가 빈 배열. 「기타 주문」 체크 칸 보임 확인 뒤 `check()` → `process_button` 클릭. 처리 뒤: 요약 `/폼 응답, 응답 \d+개/` 보임, `order_section` 에 `주문자 3명`·E2 행 `inOrder`(김민지 사과 5kg 부사 2 64,000원 / 감귤 3kg 1 15,000원 / 합계 79,000원 / 박서준 한라봉 2kg 1 25,000원 / 합계 25,000원 / 이하늘 사과 5kg 부사 1 32,000원 / 합계 32,000원)·`전체 합계 136,000원`, `needs_check_section` 에 「2건」과 두 항목(이하늘·열 「감귤 3kg」·원문 「2개」·수량 없음, 최유나·열 「기타 주문」·원문 「배 1개」·상품표에 없는 상품), 다시 `presentTerms` 빈 배열.
- TC-003 엑셀 거래내역: 1차 표본 주문표를 새 페이지마다 만든다(`submitChat(chat-android.txt)`, `bank_file` 보임 확인). ① `bank.csv` 를 고르고 `bank_section` 에 읽은 건수 글이 보이면 `bankReadCount` 로 N 을 적어 둔다(`expect.poll`). ② 새 페이지에서 `i2/bank-header.xlsx` 와 ③ `i2/bank-header.xls` 로 대조하고 `bank_section` 이 「거래내역 N건을 읽었어요」 이며, E3 단언(1차 TC-005 와 같다: 주인 없는 입금 최유나엄마 30,000원·정도윤 25,000원, 금액 불일치 박서준 주문 62,000원·입금 40,000원·22,000원 덜 냄, 미입금 최유나 30,000원, 입금 완료 김민지·이하늘, 「쿠팡」 없음)과 `amount_check_group` 0개. ④ 새 페이지에서 `i2/bank-noheader.xlsx` 를 고르면 `bank_error` 에 「거래내역에서 열 제목 줄을 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.」, `role="alert"`, `bank_file` 포커스, 그 뒤 `reconcile_section` 0개.

### Batch 3 상세 (`i2-ledger.spec.ts` 이어서)

`support.ts` 에 추가: `unmatchedRow(page, depositor, others[]): Locator`(`unmatched_group` 안에서 입금자명이 들었고 다른 입금자명이 없으면서 `link_button` 을 품은 가장 안쪽 요소. 1차 `linkButtonOf` 와 같은 방식), `readClipboard(page)`(`navigator.clipboard.readText()`), `reminderLines(origin, footer): string`(E5 일곱 줄을 `\n` 으로 이은 글, `footer` 가 거짓이면 앞 여섯 줄), `pageOrigin(page)`(`location.origin`).

- TC-004 유사 이름 제안: 1차 표본 주문표 + `i2/bank-suggest.csv`. 동작 가: `unmatched_group` 의 `link_button` 이 5개, 행 순서 `inOrder(['김민지(301호)','서준','최유나엄마','이하눌','쿠팡환불'])`. 앞 네 행 각각 `suggest_list` 하나, 안에 `suggest_accept` 1개, 후보 글: 김민지 「미입금 111,000원」「금액 같음」 / 박서준 「미입금 62,000원」「금액 같음」 / 최유나 「미입금 30,000원」「금액 같음」 / 이하늘 「미입금 105,000원」(「금액 같음」 없음). 쿠팡환불 행은 `suggest_list` 0개. `unpaid_group` 에 김민지·박서준·이하늘·최유나, `mismatch_group`·`paid_group` 0개. 동작 나: 이하눌 행의 `suggest_accept` 클릭 → `unmatched_group` 에 「이하눌」 없음, `mismatch_group` 에 이하늘·주문 105,000원·입금 50,000원·55,000원 덜 냄·손으로 이음, `unpaid_group` 에서 이하늘이 빠지고 김민지·박서준·최유나는 그대로. 동작 다: 서준 행 `suggest_accept` → 「서준」 행 없음, `paid_group` 에 박서준과 「손으로 이음」, `unpaid_group` 은 김민지·최유나, `mismatch_group` 의 이하늘은 그대로.
- TC-005 안내 문구: 1차 표본 주문표 + `i2/bank-reminder.csv`. `reminder_title` 「미입금 안내 문구」 보임, `reminder_footer` 켜짐(`controlOf(..., 'checkbox')` 의 `toBeChecked`), `reminder_text` 값이 `reminderLines(origin, true)` 와 같음(`toHaveValue`; 이하늘 줄 없음은 이 값 비교가 덮는다). `reminder_copy` 클릭 → `reminder_copied` 「복사했어요. 단톡방에 붙여 넣으세요.」, `readClipboard` 가 그 순간 `reminder_text` 값(`inputValue`)과 같고 마지막 줄이 `공구장부로 정리했어요 <origin>/?utm_source=reminder_footer`. 체크 해제 → `reminder_text` 값이 `reminderLines(origin, false)`, 다시 복사 → 클립보드가 그 값과 같고 `utm_source=reminder_footer` 가 없음.
- TC-006 30명 안내: `chat-31.txt` 처리 → `order_section` 에 「주문자 31명」과 `주문자01`~`주문자31` 31개(반복문으로 하나씩), `download_button` 보임, `limit_notice` 보임과 `boundingBox().y` 가 `order_section` 보다 위(둘 다 null 이 아님을 먼저 확인), `limit_title`·`limit_text`·`upgrade_button` 이 원문 그대로. `upgrade_button` 클릭 → `expect.poll` 로 `new URL(page.url()).pathname` 이 `/pricing/`, `pricing_title` 「가격 안내」 보임, `email_input` 보임, 라벨 「구독 출시 알림 받을 이메일」 보임(`getByLabel`). 새 페이지에서 `chat-30.txt`: 「주문자 30명」 이 보인 다음 `limit_notice`·`upgrade_button` 0개.
- TC-007 옵션 불일치·0원: `i2/chat-007.txt` + `i2/products-007.txt`(`fillProducts`) 처리 → `order_section` 에 `주문자 2명`, `inOrder(['김민지','한라봉','2kg','2','50,000원','합계','50,000원','이하늘','시식 귤','1','0원','합계','0원'])`, `전체 합계 50,000원`, 「박서준」·「3kg」 없음. `needs_check_section` 에 「1건」, `itemWith`(박서준·`11월 15일 20:02`·`한라봉 3kg 1개요`·`상품표와 다른 옵션`) 보임. `i2/bank-007.csv` 로 대조 → `amount_check_group` 안에 `amount_check_title` 「금액 확인 필요」·「1명」·설명 문장·이하늘·「0원」, `paid_group`·`unpaid_group` 0개, `mismatch_group` 에 김민지·「30,000원 덜 냄」 이 있고 「이하늘」 없음, `unmatchedRow(page, '이하늘', [])` 에 「5,000원」 이 있고 그 행의 `suggest_list` 0개. `reminder_text` 값의 `님 N원` 줄이 `['김민지 님 30,000원']` 하나뿐이고 「이하늘」 이 없음.

### Batch 4 상세 (`i2-analytics.spec.ts` 신규, TC-008)

`beforeEach`: `routeGtag(context)`, `grantClipboard(context)`, `clearEmulator(request)`. 단언 없음(TC-014 가 자기 컨텍스트를 쓰므로 `goto` 는 test 몸이 한다).

`support.ts` 에 추가: `RequestRecord = { url, decodedUrl, resourceType, body }` 와 `recordContextRequests(context): RequestRecord[]`(`context.on('request')`, 본문은 `postDataBuffer()?.toString('utf8') ?? ''`, `decodedUrl` 은 `decodeURIComponent` 를 실패하면 원문), `leaks(records, terms): string[]`(URL 원문·디코딩 값·본문 어디든 들었으면 `term -> url`), `foreignScriptHosts(records, origin): string[]`(`resourceType === 'script'` 이고 출처가 `origin` 과 다른 요청의 호스트), `badEventValues(events): string[]`(`EVENT_PARAMS` 에 없는 이벤트 이름, 허용 표에 없는 매개변수 이름과 값을 `이름.키=값` 으로).

- TC-008: `test.slow()`. `recordContextRequests(context)` 를 `goto` 전에 건다. 첫 페이지 `/` 에서 `consent_accept` 보임 → 클릭. 흐름 ①~⑤ 는 단계마다 새 페이지(`pageFor`)이고 각 단계의 첫 새 요소 앞에서 보임 단언을 둔다. ① `i2/chat-pc-ko.csv` 처리, `order_section` 에 `주문자 4명` 확인 뒤 내려받기. ② TC-002 동작 전부(결과는 `주문자 3명` 만 확인)와 내려받기. ③ 1차 표본 주문표에 `i2/bank-header.xlsx` 대조, `reconcile_section` 보임. ④ 1차 표본 주문표에 `i2/bank-suggest.csv` 대조, 이하눌 행 `suggest_accept` 와 서준 행 `suggest_accept`. ⑤ `i2/bank-reminder.csv` 대조, `reminder_copy` → 체크 해제 → `reminder_copy`. 각 페이지의 `dataLayerEvents(p)` 는 닫기 전에 모아 둔다. 끝에서 `leaks(records, TERMS)` 가 빈 배열(TERMS = 사본 TC-008 의 대화명·입금자명 10개, `FORM_FORBIDDEN`, 원문 조각 4개, 금액 문자열 8개, 안내 문구 글 3개), `foreignScriptHosts(records, SITE_ORIGIN)` 가 `[]` 이거나 모두 `www.googletagmanager.com`(`filter` 로 다른 호스트를 모아 빈 배열 단언), 모은 이벤트의 `badEventValues` 가 빈 배열. 이벤트가 하나도 없으면 이 마지막 단언이 trivial 하게 통과하므로 `chat_parsed` 가 모은 이벤트에 들었는지도 단언한다.

### Batch 5 상세 (TC-009~012)

각 TC 는 `/` 에서 `consent_accept` 보임 → 클릭(첫 페이지만). 이벤트는 `expect.poll(() => dataLayerEvents(page, 이름)).toEqual([...])` 로 기다린 뒤 마지막에 개수를 다시 단언한다(1차 TC-009 와 같은 방식, 중복 발생을 잡는다).

- TC-009: 페이지 1 `i2/chat-pc-ko.csv` 처리 → `chat_parsed` `[{format:'pc_csv', orders_bucket:'1-10', needs_check_ratio_bucket:'11-30'}]`, `input_processed` `[{source:'chat'}]`, `input_unreadable` 없음 → 내려받기 → `order_sheet_download` `[{format:'csv', people_bucket:'1-10'}]`. 페이지 2 `i2/chat-pc-en.txt` → `chat_parsed` `en_txt`·`1-10`·`11-30` 한 번. 페이지 3 `not-kakao.txt` → `format_error` 보임 뒤 `chat_parsed` `{unknown,'0','0'}`, `input_processed` `{chat}`, `input_unreadable` `{chat}` 각 한 번, `order_sheet_download` 없음.
- TC-010: 페이지 1 TC-002 동작 전부 → `form_parsed` `[{format:'form_csv', orders_bucket:'1-10'}]`, `input_processed` `[{source:'form'}]`, `input_unreadable`·`chat_parsed` 없음. 페이지 2 `source_form` 선택, `product_table`, `form_file` 로 `i2/form-noheader.csv` → 글 「폼 응답 CSV 에서 열 제목 줄을 찾지 못했어요. 첫 줄이 질문 제목인 CSV 를 넣어 주세요.」 보임 → `form_parsed` `{unknown,'0'}`, `input_processed` `{form}`, `input_unreadable` `{form}` 각 한 번.
- TC-011: 1차 표본 주문표. `bank_paste` 보임 → `fill('오늘 저녁 입금 확인 부탁')` → `blur()` → `bank_error` 새 문구 → `bank_parse_failed` `[{bank_format:'paste'}]`. `bank_file` 로 `i2/bank-noheader.xlsx` → `[paste, xlsx]`. `fixtures/not-kakao.txt` → `bank_error` 「CSV, xls, xlsx 파일만 넣을 수 있어요.」 → `[paste, xlsx, unknown]`. `i2/bank-header.xls` 대조 → `reconcile_complete` `[{bank_format:'xls', unmatched_bucket:'1-3', unpaid_bucket:'1-3'}]`, `reminder_shown` `[{unpaid_bucket:'1-3'}]`. `reconcile_button` 을 다시 누르고 최유나엄마 행(`unmatchedRow(page,'최유나엄마',['정도윤'])`)의 `link_button` → `link_picker` 보임 → `linkTo(page,'최유나')`(`link_confirm` 포함) → `paid_group` 에 「손으로 이음」 뒤 두 이벤트 수가 1 로 그대로이고 `bank_parse_failed` 는 3개.
- TC-012: 1차 표본 주문표 + `i2/bank-suggest.csv`. `name_suggest_shown` `[{suggest_bucket:'4-10'}]`, `reconcile_complete` `[{bank_format:'csv', unmatched_bucket:'4-10', unpaid_bucket:'4-10'}]`. 이하눌 행 `suggest_accept` → `name_suggest_accept` `[{}]`, 서준 행 → 두 개(`[{},{}]`). 마지막에 `name_suggest_shown` 이 한 번 그대로.

### Batch 6 상세 (TC-013~016)

`support.ts` 에 추가: `freshContext(browser)`(`browser.newContext(...)` 에 `baseURL: SITE_ORIGIN`, 뷰포트 390×844, `timezoneId: 'Asia/Seoul'`, `locale: 'ko-KR'`, `acceptDownloads: true` 를 적는다. 설정의 값과 같다), `consentValue(page)`(`localStorage.getItem('gonggu-jangbu.consent')`).

- TC-013: `test.slow()`. 페이지 1 은 TC-005 와 같은 화면까지(동의 수락, 1차 표본 주문표 + `bank-reminder.csv`). 복사 한 번 뒤 `reminder_copy` `[{footer:'on', unpaid_bucket:'1-3'}]`, 체크 해제 후 복사 뒤 `[…on, {footer:'off', unpaid_bucket:'1-3'}]`. 페이지 2 는 `page.addInitScript(() => { Clipboard.prototype.writeText = () => Promise.reject(new Error('denied')); })` 를 `goto` 전에 건 새 페이지에서 같은 화면까지 → `reminder_copy` 클릭 → `reminder_copied` 「복사하지 못했어요. 칸의 글을 길게 눌러 직접 복사해 주세요.」 보임 → `reminder_text` 의 `[selectionStart, selectionEnd]` 가 `[0, value.length]` → 그 뒤 `reminder_copy` 이벤트 `[]`.
- TC-014: `freshContext` 셋(`routeGtag` 를 각각). 가: `/?utm_source=reminder_footer` → `consent_accept` 클릭 → `footer_first_visit` `[{}]`. 나: `/` → 수락 → 배너가 사라진 뒤 `footer_first_visit` `[]`. 다: `addInitScript` 로 `localStorage['gonggu-jangbu.consent']='accept'` → `/?utm_source=reminder_footer` → `chat_file` 보임 뒤 `consent_banner` 0개, `footer_first_visit` `[]`. 컨텍스트는 끝에서 `close()`.
- TC-015: `test.slow()`. 가: 동의 수락, `i2/chat-31.txt` 처리, 내려받기, `upgrade_button` 클릭, `pricing_title` 보임 → 주소에 `from=limit_30`(`toHaveURL`), `email_input` 에 `tc015a@example.com`, `submit_button`, `done_message` 「등록했어요. 구독이 열리면 이 주소로 알려 드릴게요.」. 기대: `order_sheet_download` `[{format:'csv', people_bucket:'31+'}]`, `upgrade_click` `[{}]`, `pricing_view` `[{trigger:'limit_30'}]`, `limit_pricing_view` `[{}]`, `preregister_submit` `[{}]`, `limit_preregister_submit` `[{}]`, `dataLayerJson` 에 `tc015a@example.com` 없음. 나: 새 페이지 `/` → `pricing_link` → `pricing_title` → `tc015b@example.com` 제출 → `pricing_view` `[{trigger:'nav'}]`, `limit_pricing_view` `[]`, `done_message` 뒤 `preregister_submit` `[{}]`, `limit_preregister_submit` `[]`.
- TC-016: `test.slow()`. `recordContextRequests(context)`. 배너를 누르지 않고 TC-002 동작 전부(결과는 `주문자 3명` 만 확인)와 내려받기 → 그 페이지의 `dataLayerEvents` 가 `[]`. 새 페이지: `consent_reject` 보임 → 클릭 → 1차 표본 주문표 + `i2/bank-suggest.csv` → 첫 `suggest_accept`(`suggest_accept` `.first()` 보임 확인 뒤) 클릭 → `reminder_copy` 보임 확인 뒤 클릭 → `reminder_copied` 보임. 기록 중 호스트가 `googletagmanager.com`·`google-analytics.com` 으로 끝나는 요청이 `[]`, 두 페이지의 `dataLayerEvents` 가 `[]`, `consentValue` 가 `reject`.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | 새 `webServer` 명령으로 서버가 떠서 1차 시험이 돈다. `playwright test -g "TC-group-buy-order-reconciler-0"` 에서 003·010 외에는 green(스텁에서 그 밖의 red 는 보고) | 저장소 루트에서 CIC-0010 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌리면 `apps/web/playwright-report.json` 에 TC-group-buy-order-reconciler-i2-001~016 이 각각 시험 이름 앞머리로 하나 이상 있고, 모두 failed 이며 실패 원인이 `expect(...)` 단언이다(컴파일 오류·webServer 기동 실패·동작 시간 초과가 아니다). |
| V1 | 6 | integration | batch 2~5 는 `playwright test -g "TC-group-buy-order-reconciler-i2-00[1-3]"` 식으로 자기 TC 만 돌려 원인을 본다. batch 6 에서 CIC-0010 전체 명령을 한 번 돌리고 `playwright-report.json` 의 `tests[]` 에서 제목이 `TC-group-buy-order-reconciler-i2-001`~`016` 인 16개가 모두 `failed` 이고 각 `error.message`(ANSI 제거) 첫 줄이 `Error: expect(` 로 시작하는지 읽는 인라인 스크립트(`python3 -I -c`, 저장소 파일을 만들지 않는다)로 센다 | 저장소 루트에서 CIC-0010 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌리면 `apps/web/playwright-report.json` 에 TC-group-buy-order-reconciler-i2-001~016 이 각각 시험 이름 앞머리로 하나 이상 있고, 모두 failed 이며 실패 원인이 `expect(...)` 단언이다(컴파일 오류·webServer 기동 실패·동작 시간 초과가 아니다). |
| V2 | 1 | static | `grep -rn "groupBuyOrderReconciler0[12]" apps/web/e2e` 와 `grep -rnE "pasted_table\|csv_file" apps/web/e2e` 가 모두 0줄. batch 2~6 마다 같은 grep 을 다시 돌린다 | `grep -rn "groupBuyOrderReconciler0[12]" apps/web/e2e` 가 0줄이고(1차 Key 속성을 더 쓰지 않는다) `grep -rnE "pasted_table\|csv_file" apps/web/e2e` 가 0줄이다. |
| V3 | 1 | static | `grep -n "node scripts/serve-static.mjs out 4173" apps/web/playwright.config.ts` 가 한 줄, `grep -rn "python3" apps/web/playwright.config.ts apps/web/e2e` 가 0줄(`serve-static.py` 삭제 포함) | `grep -n "node scripts/serve-static.mjs out 4173" apps/web/playwright.config.ts` 가 한 줄이고 `grep -rn "python3" apps/web/playwright.config.ts apps/web/e2e` 가 0줄이다. |
| V4 | 1 | static | `grep -n "expect(" apps/web/e2e/support.ts` 0줄. 훅 안 단언은 `awk '/test\.(beforeAll\|beforeEach\|afterEach\|afterAll)\(/{h=1} h&&/expect\(/{print FILENAME":"FNR} /^\}\);/{h=0}' apps/web/e2e/acceptance/*.spec.ts` 가 0줄(훅은 최상위에서 `});` 한 줄로 닫는다). batch 2~6 마다 재실행하고 새 spec 에 최상위 함수를 두지 않는다(`grep -n "^function\|^async function" apps/web/e2e/acceptance/i2-*.spec.ts` 0줄) | 시험 파일의 `beforeAll`·`beforeEach`·`afterEach` 와 `apps/web/e2e/support.ts` 에 단언이 없다(`grep -n "expect(" apps/web/e2e/support.ts` 가 0줄이고 시험 파일의 `expect(` 줄이 모두 `test(` 몸 안이다). |
| V5 | 1 | static | `npm --prefix apps/web run lint`, `npm --prefix apps/web run typecheck` 종료 코드 0. batch 2~6 마다 같은 두 명령, batch 6 에서는 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/group-buy-order-reconciler-i2`(lint·typecheck·단위시험·빌드)도 돌린다 | `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다. |

## 5. 리스크·트레이드오프

- 리스크: 스텁 상태 가정. 새 요소가 스텁에서 안 보이면 첫 `toBeVisible` 에서 실패하는 것이 정상이다. 어떤 TC 도 끝까지 통과하면 안 되므로(red-first) 각 TC 는 2차에서 새로 생긴 동작(새 문구·새 묶음·새 이벤트)을 단언하는 줄을 반드시 포함한다.
  - 대응: batch 마다 자기 TC 를 돌려 실패 메시지 첫 줄을 확인한다. `Test timeout`·`locator.click: Timeout`·`Target page closed` 가 있으면 그 단계 앞에 보임 단언을 더한다.
- 리스크: Key 가 달리는 요소 종류를 모른다(라디오·체크 칸·선택 목록이 입력 요소인지 래퍼인지). 대응: `controlOf`·`pickFile`·`chooseColumn` 이 안쪽 요소와 Key 요소 둘을 다룬다. 둘 다 비켜 가면 구현 PR 에서 도우미만 고친다(앱 코드는 안 바뀐다).
- 리스크: TC-008 의 금액·이름 부분 문자열(`111000` 등)이 해시 이름의 정적 파일 URL 과 우연히 겹칠 수 있다. 확률은 매우 낮고 겹치면 시험을 느슨하게 하지 않고 그 URL 을 보고한다.
- 리스크: 부재 단언(이벤트 없음, 배너 없음)이 너무 일찍 통과한다. 대응: 같은 흐름에서 뒤따르는 보임 단언 또는 이벤트 단언 뒤에 둔다(TC-014·015·013 상세).
- 공용 심볼 fan-in: `support.ts` 의 export(`K`·`ux`·`submitChat`·`reconcileWith` 등)를 import 하는 파일은 `ledger.spec.ts`·`privacy-analytics.spec.ts`·`pricing.spec.ts` 세 곳이다(Grep `from '../support'` 3건, 대조군으로 세 파일 모두에서 `K` 를 import 하는 것을 확인). 3 곳이라 5 이하이고 기존 export 는 이름·서명을 바꾸지 않고 추가만 한다(`K` 값만 새 속성으로). graphify skip 사유: graphify MCP 연결 실패(`CONNECTION_CLOSED`)로 질의 불가라 Grep 으로 대신했다.
- 트레이드오프: 공통 흐름을 함수로 뽑지 않고 test 몸에 반복해 쓴다. 코드가 길어지지만 V4(단언은 test 몸 안)와 「스텁에 처음 닿는 자리마다 보임 단언」을 함께 지키는 길이 이것뿐이다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있다는 것 자체가 그 batch 의 자가검증이 안 돌았다는 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · static grep 2건 0줄(`groupBuyOrderReconciler0[12]`, `pasted_table\|csv_file`)<br>V3 충족 · static grep(`node scripts/serve-static.mjs out 4173` 한 줄, `python3` 0줄)<br>V4 충족 · static(`support.ts` 의 `expect(` 0건, 이번 batch 에 훅 추가 없음)<br>V5 충족 · 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5`(lint·typecheck·단위시험·빌드)<br>V1 미실행 — 1차 시험 실행과 CIC-0010 전체 명령은 메인이 따로 돌린다(brief 지시) | skip: 기존 export 이름·서명 변경 없음(`K` 값만 새 Key 로, 추가만 함). 영향은 Grep 으로 확인한 3개 파일(`ledger.spec.ts`·`privacy-analytics.spec.ts`·`pricing.spec.ts`)이고 graphify MCP 는 CONNECTION_CLOSED | 미실행 — 이 batch 는 시험 코드와 설정만 바꿔 판정 코드가 없다. 1차 TC-003·010 의 red 가 구현 task 머지 전 상태라 되돌려 볼 대상도 없다 | 테스트: 미작성 — 새 판정 없이 1차 인수 시험의 기대값(Key·문구·이벤트 값)과 시험 서버 명령만 2차 명세에 맞췄다. 결함 종류 다섯을 새로 쓰거나 고치지 않았다<br>테스트 이름: 제목 0개 추가, 기존 제목 그대로<br>케이스 판단: 시나리오 0개 = 케이스 0개 추가<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족(batch 2 범위) · integration `apps/web/e2e/acceptance/i2-ledger.spec.ts` TC-i2-001~003, 스텁에서 모두 `Error: expect(` 로 실패(001 `source_chat` 보임, 002 `source_form` 보임, 003 xlsx 로 대조한 `bank_section` 의 「거래내역 7건을 읽었어요」 글)<br>V2 충족 · static grep 0줄<br>V4 충족 · static(`support.ts` 의 `expect(` 0건, 훅 안 단언 0건, 새 spec 최상위 함수 0건)<br>V5 충족 · 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5` | skip: `support.ts` 기존 export 이름·서명 변경 없이 도우미 추가만 함. graphify MCP 는 CONNECTION_CLOSED | revert-to-red: 미실행 — 시험 코드뿐이고 되돌릴 판정 코드가 없다. red-first(스텁에서 단언 실패)가 이 batch 의 판별이다 | 테스트: `apps/web/e2e/acceptance/i2-ledger.spec.ts` ← V1 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족(batch 3 범위) · integration `apps/web/e2e/acceptance/i2-ledger.spec.ts` TC-i2-004~007, 스텁에서 모두 `Error: expect(` 로 실패(004 행별 `suggest_list` 개수, 005 `reminder_title` 글, 006 `limit_notice` 보임, 007 `order_section` 의 「주문자 2명」)<br>V2 충족 · static grep 0줄<br>V4 충족 · static(`support.ts` 의 `expect(` 0건, 훅 안 단언 0건, 새 spec 최상위 함수 0건)<br>V5 충족 · 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5`<br>1차 시험은 12개 중 10개 green, 003·010 만 red(task 가 예고한 구현 task 몫) | skip: `support.ts` 기존 export 이름·서명 변경 없이 도우미 추가만 함. graphify MCP 는 CONNECTION_CLOSED | revert-to-red: 미실행 — 시험 코드뿐이고 되돌릴 판정 코드가 없다. red-first(스텁에서 단언 실패)가 이 batch 의 판별이다 | 테스트: `apps/web/e2e/acceptance/i2-ledger.spec.ts` ← V1 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족(batch 4 범위) · integration `apps/web/e2e/acceptance/i2-analytics.spec.ts` TC-i2-008, 스텁에서 `Error: expect(` 로 실패(첫 새 요소 `source_chat` 보임 단언, 68줄)<br>V2 충족 · static grep 0줄(Grep)<br>V4 충족 · static(`support.ts` 의 `expect(` 0건, `beforeEach` 안 `expect(` 0건, 새 spec 최상위 함수 0건)<br>V5 충족 · 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5` | skip: `support.ts` 기존 export 이름·서명 변경 없이 도우미만 추가함(`evt`·`clickDownload`·`recordContextRequests`·`leaks`·`foreignScriptHosts`·`badEventValues`). graphify MCP 는 CONNECTION_CLOSED | revert-to-red: 미실행 — 시험 코드뿐이고 되돌릴 판정 코드가 없다. red-first(스텁에서 단언 실패)가 이 batch 의 판별이다 | 테스트: `apps/web/e2e/acceptance/i2-analytics.spec.ts` ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족(batch 5 범위) · integration 같은 파일 TC-i2-009~012, 스텁에서 모두 `Error: expect(` 로 실패(009 `source_chat` 보임, 010 `source_form` 보임, 011 `bank_error` 새 문구, 012 `name_suggest_shown` 이벤트 값)<br>V2 충족 · static grep 0줄<br>V4 충족 · static(위와 같음)<br>V5 충족 · 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5` | skip: `support.ts` 도우미 추가 없음, 기존 export 이름·서명 변경 없음 | revert-to-red: 미실행 — 시험 코드뿐이고 되돌릴 판정 코드가 없다. red-first(스텁에서 단언 실패)가 이 batch 의 판별이다 | 테스트: `apps/web/e2e/acceptance/i2-analytics.spec.ts` ← V1 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족 · integration CIC-0010 전체 명령(`npx firebase-tools emulators:exec ... test:acceptance`) 1회. `playwright-report.json` 에서 TC-i2-001~016 16개가 모두 `failed` 이고 `error.message` 가 모두 `Error: expect(` 로 시작(ANSI 제거 전 `Error: \u001b[2mexpect(`). TC 별 원인: 001 `source_chat` 보임 / 002 `source_form` 보임 / 003 xlsx 대조 뒤 「거래내역 N건을 읽었어요」 글 / 004 행별 `suggest_list` 개수 / 005 `reminder_title` 글 / 006 `limit_notice` 보임 / 007 `order_section` 「주문자 2명」 / 008 `source_chat` 보임 / 009 `source_chat` 보임 / 010 `source_form` 보임 / 011 `bank_error` 새 문구 / 012 `name_suggest_shown` 이벤트 값 / 013 `reminder_copy` 보임 / 014 `footer_first_visit` 이벤트 값 / 015 `upgrade_button` 보임 / 016 `source_form` 보임. 1차 12개는 10개 green, 003·010 만 red(task 가 예고한 구현 task 몫). 시간 초과·TypeError·페이지 오류 원인은 0건<br>V2 충족 · static grep 0줄(`groupBuyOrderReconciler0[12]`, `pasted_table\|csv_file`, `python3`)<br>V4 충족 · static(`support.ts` 의 `expect(` 0건, `beforeEach` 안 `expect(` 0건, 새 spec 최상위 함수 0건, `test.skip`·`fixme`·`fail` 0건). awk 명령은 이 워커의 Bash 권한이 막아 Grep 과 직접 읽기로 대신함<br>V5 충족 · 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=3fb1f98` | skip: `support.ts` 도우미 추가(`freshContext`·`consentValue`)만 있고 기존 export 이름·서명 변경 없음. graphify MCP 는 CONNECTION_CLOSED | revert-to-red: 미실행 — 시험 코드뿐이고 되돌릴 판정 코드가 없다. red-first(스텁에서 단언 실패)가 이 batch 의 판별이다 | 테스트: `apps/web/e2e/acceptance/i2-analytics.spec.ts` ← V1 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |

## 7. 리뷰 결과

독립 리뷰(code-reviewer, base `origin/epic/group-buy-order-reconciler-i2`)는 차단 0건, 권고 3건, 참고 4건을 냈다. 권고 3건은 이 PR 에서 고쳤다.

| 등급 | 자리 | 지적 | 처리 |
|---|---|---|---|
| 권고 | `i2-ledger.spec.ts` TC-004 쿠팡환불 행 | 행을 못 찾아도 `suggest_list` 개수 0 이라 빈 단언이 된다 | 행에 「7,000원」 이 있는지 먼저 단언하게 고침 |
| 권고 | `i2-analytics.spec.ts` TC-013 복사 거부 | 문구가 보인 직후 선택 범위를 한 번만 읽어 순서 경쟁 위험 | `expect.poll` 로 선택이 끝날 때까지 기다리게 고침 |
| 권고 | `i2-analytics.spec.ts` TC-008 단계 ⑤ | 둘째 `reminder_copy` 가 모이기 전에 이벤트를 읽음 | `reminder_copy` 두 건을 poll 로 기다린 뒤 읽게 고침 |
| 참고 | TC-010 페이지 1·TC-014 가·TC-015 | 「정확히 한 번」 을 poll 의 `toEqual` 한 번으로 봄 | 다음 PR 몫으로 둠 |
| 참고 | `support.ts` `SITE_ORIGIN`·`freshContext` | config 값과 같은 값을 따로 적음 | 지금은 같음, 그대로 둠 |
| 참고 | TC-014 | 단언 실패 시 컨텍스트를 닫지 않음 | 다른 TC 영향 없음, 그대로 둠 |
| 참고 | 1차 TC-007 허용 값 표 교체 | 판정 요약의 판단이 맞다고 확인 | 변경 없음 |

## N. Notes

- 정본 사본: `context/TASK-0d.md`. TC 원문과 원문이 다르면 원문이 앞선다.
- 테스트 계획 N절 가정 A1(상품명 안의 단위 숫자는 옵션 대조에서 뺀다)이 E1 기대값의 전제다. TASK-1 이 이 가정대로 구현한다.
- 1차 TC-003·010 은 이 에픽 TC 가 아니라 task `authors` 에 없다. 고친 글은 TASK-1(003)·TASK-2(010)의 V 가 회귀로 확인한다.
- qmd 색인이 0문서라 영향 파일은 Grep·Read 로 찾았다(출처 `read`).
