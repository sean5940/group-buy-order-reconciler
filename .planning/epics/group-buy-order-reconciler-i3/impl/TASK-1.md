<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: group-buy-order-reconciler-i3
task-id: TASK-1
input-docs:
  - .planning/epics/group-buy-order-reconciler-i3/brief.md
  - .planning/epics/group-buy-order-reconciler-i3/tasks/TASK-1.md
related:
  - .planning/epics/group-buy-order-reconciler-i3/context/TASK-1.md
supersedes: null
superseded-by: null
---

# Impl: TASK-1 3차 Key 바꿔 달기·은행 꼴 알아보기와 열 미리 고르기·거래내역 실패 이유·상품명 안 단위 숫자·폼 주문 열 다시 고르기

## 판정 요약

- 만드는 것: 은행 꼴 판정(`matchBankPreset`)·열 제목 줄 찾기·CSV/붙여 넣기 읽기·실패 이유 다섯·`optionUnitTokens`·`repickOrderColumns` 순수 함수와 단위 시험, 그 결과를 `ledger-state` 상태와 이벤트(`bank_parsed` 외 5종, `reconcile_complete.bank_preset`)에 잇기, 화면(은행 이름 상자·오류 문구 다섯·아이콘·상품표 글이 바뀔 때 주문 열 다시 고르기), 2차 Key 48개를 3차 Key 로 바꿔 달고 레지스트리에서 지우기.
- 지금 판정할 것 (task·brief·ADR 이 정하지 않았거나 2차 동작과 다른 곳. 무인 모드라 아래대로 가정하고 진행):
  - J1. 인수 시험 위치. 지시문은 `apps/web/test/acceptance/**` 라 했으나 실제 TC-002·003·005·006·009·010 시험은 `apps/web/e2e/acceptance/i3-{bank,input,analytics}.spec.ts` 에 있다(Glob 확인). 선택자·문구는 그 파일을 따른다(4절 아래 「인수 시험 대조」).
  - J2. `BankRead` 를 `{state, event}` 에서 `{state, events: AnalyticsEvent[]}` 로 바꾼다. 읽기 한 번에 이벤트가 둘~셋 나서다(`bank_parsed`+`bank_input_attempt`+`bank_preset_recognized`). 2차 시험의 `event` 단언을 `events` 로 고친다. 순서는 성공 `[bank_parsed, bank_input_attempt, bank_preset_recognized?]`, 실패 `[bank_parse_failed, bank_input_attempt, bank_encrypted_fail?]`(task 2절 나열 순서, 인수 시험은 순서를 보지 않는다).
  - J3. 열 바꾸기 판정은 「알아본 꼴의 열 번호와 다른 열로 처음 고름」이다. Playwright `selectOption` 은 같은 값이어도 change 를 내므로(2차 시험 `chooseColumn` 이 「보낸분」·「입금액」 을 다시 고른다) 같은 열을 고른 것은 바꿈이 아니다. 안 그러면 1·2차 시험의 이벤트 단언이 깨진다.
  - J4. ADR 2.2 의 「없으면 칸이 둘 이상인 첫 줄」 때문에 열 제목 줄 한 줄만 붙여 넣은 글(`보낸분,입금액`)이 2차의 「표 없음」 대신 0건 표가 된다. ADR 2.3의 5(비지 않은 칸 둘 이상인 줄이 없으면 `no_table`)를 따른다. 2차 `parseBankTable` 은 그대로 둬서 그 시험은 green 이다.
  - J5. 2차 오류 문구 넷 중 암호 문구는 brief 가 새 문구로 바꿨다(task 2절 「2차 오류 문구 넷 회귀」 와 부딪힘). 나머지 셋(`no_header`·`no_table`·`extension`)은 글자까지 같다. brief·`BANK_FAIL_MESSAGE` 를 따른다.
  - J6. `findHeaderRow`·`HEADER_KEYWORDS` 구현을 `read-workbook.ts` 에서 `parse-bank.ts` 로 옮기고 `read-workbook.ts` 가 다시 내보낸다(ADR 6절 경로 유지). CSV 경로(메인 번들)가 `xlsx` 를 정적으로 끌어오지 않게 하려는 것이다.
  - J7. ADR 6절 목록 밖 export 하나를 더한다: `readErrorReason(error)`(`read-workbook.ts`). SheetJS 가 던진 문장을 `encrypted`/`unreadable` 로 가르는 판정(2.3의 4)을 표본 없이 시험하려고 뽑는다.
- 남은 위험: V1(인수 시험, 에뮬레이터 필요)은 게이트 밖이라 batch 12 뒤 가능하면 한 번 돌린다. 못 돌리면 6절에 사유를 적고 PR 확인 표에 미확인으로 둔다. 은행 꼴 표 값은 추론이라 실제 파일과 다를 수 있다(설계상 `none`). `lucide-react` 의 `Landmark` 존재는 node_modules 가 없어 미확인이다(batch 9 typecheck 로 보고 없으면 `Building2`). `order-section.tsx` 는 TASK-2 도 고치므로 이 task 는 Key 세 줄만 바꿔 충돌을 줄인다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1. 탐색은 Glob·Grep·Read 로 했다(qmd 는 이 worktree 에서 문서 0건, graphify MCP 는 연결 실패).
- A2. `bankInput`(ADR 6절)과 2차 `bank.read`({format, table})를 둘 다 둔다. `bankInput` 은 은행 꼴·시각 열·열 바꿈 판정의 정본이고 `bank.read` 는 화면 표·대조가 계속 쓴다. 한 곳(`readInput`)에서 같이 채워 어긋나지 않게 한다. 하나로 합치면 화면·시험 20여 곳이 흔들려 하지 않는다.
- A3. `bankColumnsEdited`·`bankInput` 은 `NO_RECONCILE` 에 넣는다(새 주문표·「파일 다시 넣기」 때 지움, TASK-0a A6 이 이 task 에 맡김). `formOrderColumnsTouched` 는 넣지 않는다(폼 파일을 새로 고를 때·받은 곳을 바꿀 때만 지운다). `xlsxDownloadedThisRound` 는 TASK-2 몫이다.
- A4. 상품표 글 갱신은 `intake-section.tsx` 의 `onChange` 가 `updateLedgerState((s) => ({ ...s, productText: text }))` 로 직접 한다(`ledger-state` 에 함수가 없다). 새 `changeProductText(state, text)` 로 바꾸고 화면은 그것만 부른다.
- A5. 이름 열을 바꿀 때(`chooseNameColumn`)는 주문 열을 다시 고르지 않고 2차처럼 새 이름 열만 빼낸다. 「체크 칸을 바꿨음」 표시(`touched`)도 건드리지 않는다. 주최자가 체크 칸을 바꾼 것이 아니기 때문이다.
- A6. 화면은 위젯 시험이 없는 구조라(`components/**` 시험은 `format.test.ts` 하나) 판정은 모두 `lib/**` 순수 함수로 뽑아 `unit` 으로 받는다. 화면 동작 V(TC-002·003·006)는 `integration`(Playwright)이 받는다.
- A7. 은행 이름 상자 위치는 brief 4.1 reconciled 그대로다: 「거래내역 N건을 읽었어요」 아래, 두 선택 칸 위. 컨테이너 대안 검토는 해당 없음(새 화면·라우트 없이 기존 `bank_section` 안 요소 추가).

## 2. 영향 파일

기존 경로는 모두 Glob·Read 로 실재를 확인했다. 신규 둘(`presets.test.ts`·`bank-input.test.ts`)은 부모 폴더가 실재한다. 출처가 모두 `read` 인 이유는 trace·seed·qmd 가 쓰이지 않아서다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/bank/presets.ts` | 수정 | `normalizeHeader`·`matchBankPreset`·`bankPresetParam` 몸(표 `BANK_PRESETS` 는 그대로) | read |
| `apps/web/lib/bank/presets.test.ts` | 신규 | 은행 꼴 판정 단위 시험 | read |
| `apps/web/lib/bank/parse-bank.ts` | 수정 | `findHeaderRow`·`HEADER_KEYWORDS` 이동, `parseBankText` 몸(J6). `parseBankTable`·`guessColumns` 그대로 | read |
| `apps/web/lib/bank/parse-bank.test.ts` | 수정 | `parseBankText` 시험 | read |
| `apps/web/lib/bank/bank-format.ts` | 수정 | `isEncryptedContainer` 몸 | read |
| `apps/web/lib/bank/bank-format.test.ts` | 수정 | `isEncryptedContainer` 시험 | read |
| `apps/web/lib/bank/read-workbook.ts` | 수정 | 판정 순서 2.3의 2~6, `readErrorReason`, `findHeaderRow` 다시 내보내기 | read |
| `apps/web/lib/bank/read-workbook.test.ts` | 수정 | 실패 이유·`findHeaderRow` 새 케이스 | read |
| `apps/web/lib/bank/bank-input.ts` | 수정 | `bankInputFromText`·`bankInputFromWorkbook`·`initialColumns` 몸 | read |
| `apps/web/lib/bank/bank-input.test.ts` | 신규 | 표본 일곱·모르는 꼴·실패 꼴 시험 | read |
| `apps/web/lib/orders/build-order-sheet.ts` | 수정 | `optionUnitTokens` 몸, `hasOptionMismatch` 가 그것을 쓴다(결과 불변) | read |
| `apps/web/lib/orders/build-order-sheet.test.ts` | 수정 | `optionUnitTokens` 시험, E4 | read |
| `apps/web/lib/form/parse-form.ts` | 수정 | `repickOrderColumns` 몸 | read |
| `apps/web/lib/form/parse-form.test.ts` | 수정 | `repickOrderColumns` 시험 | read |
| `apps/web/lib/session/ledger-state.ts` | 수정 | 거래내역 읽기·이벤트·열 바꿈, `BankError` 이유 다섯, `changeProductText`, `touched` | read |
| `apps/web/lib/session/ledger-state.test.ts` | 수정 | 2차 `event` 단언을 `events` 로, 새 케이스 | read |
| `apps/web/components/ledger/bank-section.tsx` | 수정 | 오류 문구·아이콘, 은행 이름 상자, 열 바꿈 연결, Key 10개 | read |
| `apps/web/components/ledger/intake-section.tsx` | 수정 | 상품표 글 갱신 연결, Key 10개 | read |
| `apps/web/components/ledger/reconcile-section.tsx` | 수정 | Key 10개 | read |
| `apps/web/components/ledger/order-section.tsx` | 수정 | Key 3개 | read |
| `apps/web/components/ledger/needs-check-section.tsx` | 수정 | Key 2개 | read |
| `apps/web/components/ledger-tool.tsx` | 수정 | Key 1개(`pricing_link`) | read |
| `apps/web/components/consent-banner.tsx` | 수정 | Key 4개 | read |
| `apps/web/components/preregister-form.tsx` | 수정 | Key 4개(UX-i3-02) | read |
| `apps/web/app/pricing/page.tsx` | 수정 | Key 4개(UX-i3-02) | read |
| `apps/web/lib/ux-keys.ts` | 수정 | 2차 Key 48개 삭제, 머리 주석 | read |
| `apps/web/lib/ux-keys.test.ts` | 수정 | 2차 28개·전체 82개 단언 | read |

바꿔 달 48개(파일별, `UX_KEYS.groupBuyOrderReconcilerI2` 접두를 `I3` 로. 속성 이름 뒤 부분은 그대로고 01 은 `I201`→`I301`, 02 는 `I202`→`I302`):

- `bank-section.tsx`(10): BankError·NameColumn·NameColumnLabel·AmountColumn·AmountColumnLabel·ReconcileButton·BankSection·BankTitle·BankFile·BankPaste
- `intake-section.tsx`(10): SourceChat·SourceForm·OrderSource·ChatFile·ChatPaste·FormFile·FormOrderColumns·FormOrderColumnsTitle·ProductTable·ProcessButton
- `reconcile-section.tsx`(10): UnmatchedGroup·UnmatchedTitle·MismatchGroup·MismatchTitle·UnpaidGroup·UnpaidTitle·PaidGroup·PaidTitle·ReconcileSection·ReconcileTitle
- `order-section.tsx`(3): OrderSection·OrderTitle·DownloadButton / `needs-check-section.tsx`(2): NeedsCheckSection·NeedsCheckTitle / `ledger-tool.tsx`(1): PricingLink / `consent-banner.tsx`(4): ConsentBanner·ConsentText·ConsentAccept·ConsentReject
- `preregister-form.tsx`(4, I302): EmailInput·EmailError·OfflineMessage·SubmitButton / `app/pricing/page.tsx`(4, I302): ToolLink·PricingTitle·FreeTitle·PaidTitle
- 합 48(01 이 40, 02 가 8, brief 4.1·4.2 표와 대조 완료). 남는 2차 28개는 화면이 그대로 쓴다: EmptyGuide·PrivacyNote·OrderSourceTitle·FormNameColumn(+Label)·LoadingStatus·FormatError·ResetButton·Limit×3·UpgradeButton·Suggest×3·LinkButton·LinkPicker(+Title)·LinkConfirm·AmountCheck×2·Reminder×6(01 27개)와 I202 DoneMessage. 새 요소 `bank_preset` 은 `groupBuyOrderReconcilerI301BankPreset`(레지스트리에 이미 있음)을 batch 9 에서 단다.

**손대지 말 것**: `lib/session/ledger-store.ts`(바꿀 것 없음 — 상수 이름은 TASK-0a 가 끝냄), `lib/analytics/events.ts`(TASK-0a), `e2e/**`·`test/fixtures/**`(QA·TASK-0a), `parseBankTable`·`guessColumns`·`decodeBankFile`, `reconcile-section.tsx`·`order-section.tsx` 의 Key 외 줄(TASK-2 가 order-section 에 xlsx 단추를 더한다), 1차 CSV 직렬화, 네트워크 경계 lint, `limit-notice.tsx`·`link-picker.tsx`·`reminder-section.tsx`·`summary-bar.tsx`(2차 Key 유지).

## 3. Commit 로드맵

게이트 명령: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/group-buy-order-reconciler-i3`(batch 시험만은 `--only <시험 파일>`). 순서는 1→2→3→4 가 이어지고(앞 batch 의 함수를 뒤가 부른다), 5·6 은 독립, 7 은 4 뒤, 8 은 6 뒤, 9 는 7 뒤, 10 은 8 뒤, 11 은 독립, 12 는 9·10·11 뒤다. 한 batch 는 파일 5개·200줄 안이고 모든 batch 가 typecheck·lint 를 통과한다.

결함 종류 다섯 가운데 새로 쓰는 판정(경계값·판정 순서·null 빈값·화면 동작)은 batch 1~8 이고 각 batch 포함 파일에 시험 파일을 넣었다. 화면 batch(9~12)는 판정을 새로 쓰지 않는다(바꿔 다는 Key·표시뿐이고 판정은 앞 batch 시험이 받는다). batch 12 의 `ux-keys.test.ts` 는 레지스트리 단언이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 은행 꼴 판정 | `lib/bank/presets.ts`, `presets.test.ts` | `--only lib/bank/presets.test.ts` |
| 2 | 열 제목 줄 찾기와 CSV·붙여 넣기 읽기 | `lib/bank/parse-bank.ts`, `parse-bank.test.ts`, `read-workbook.ts`(이동·다시 내보내기만), `read-workbook.test.ts`(`findHeaderRow` 케이스) | `--only` 두 시험, 기존 `findHeaderRow` 시험 green, `typecheck` |
| 3 | 엑셀 읽기 실패 이유 | `lib/bank/bank-format.ts`, `bank-format.test.ts`, `read-workbook.ts`, `read-workbook.test.ts` | `--only` 두 시험 |
| 4 | 거래내역 입력 묶기 | `lib/bank/bank-input.ts`, `bank-input.test.ts` | `--only lib/bank/bank-input.test.ts` |
| 5 | 상품명 안 단위 숫자 꺼내기 | `lib/orders/build-order-sheet.ts`, `build-order-sheet.test.ts` | `--only` 시험(2차 표본 주문표 케이스 불변) |
| 6 | 폼 주문 열 다시 고르기 함수 | `lib/form/parse-form.ts`, `parse-form.test.ts` | `--only lib/form/parse-form.test.ts` |
| 7 | 거래내역 상태·이벤트·열 바꿈 | `lib/session/ledger-state.ts`, `ledger-state.test.ts`, `components/ledger/bank-section.tsx`(타입 맞춤 최소만) | `--only lib/session/ledger-state.test.ts`, `typecheck` |
| 8 | 폼 touched 와 상품표 글 갱신 | `lib/session/ledger-state.ts`, `ledger-state.test.ts` | `--only lib/session/ledger-state.test.ts` |
| 9 | 거래내역 화면 | `components/ledger/bank-section.tsx` | `typecheck`, `lint`, `build`, V4 grep |
| 10 | 폼 화면 | `components/ledger/intake-section.tsx` | `typecheck`, `lint`, `build` |
| 11 | 나머지 화면 Key | `reconcile-section.tsx`, `order-section.tsx`, `needs-check-section.tsx`, `ledger-tool.tsx`, `consent-banner.tsx` | `typecheck`, `lint`, `build` |
| 12 | 가격 안내 Key·레지스트리 정리 | `components/preregister-form.tsx`, `app/pricing/page.tsx`, `lib/ux-keys.ts`, `lib/ux-keys.test.ts` | `--only lib/ux-keys.test.ts`, V5, 전체 게이트, V1(가능하면) |

### batch 1

- `normalizeHeader(cell) = cell.normalize('NFC').replace(/\s+/g, '')`.
- `matchBankPreset(columns)`: `cells = columns.map(normalizeHeader)`. 은행마다 `nameHeaders`·`amountHeaders`(각각 `normalizeHeader` 를 거친다)에 든 첫 열 번호(가장 왼쪽)를 구한다. 둘 다 있는 은행만 모은다. 정확히 한 은행이면 `{preset, nameColumn, amountColumn}`, 아니면 `null`. 빈 칸은 후보와 같지 않다. 부분 일치(`includes`)를 쓰지 않는다(`입금(원)` 과 `입금` 이 갈린다).
- `bankPresetParam(match) = match?.preset.id ?? 'none'`.
- 시험 이름(`describe('matchBankPreset')`): 「열 제목 일곱 꼴이 각자 그 은행으로 알아봐지고 두 열 번호가 맞다」(`it.each`, 열 제목은 `context/TASK-1.md` E2 표·make-fixtures 표의 열 순서 그대로: kakaobank `거래일시,구분,거래금액,거래 후 잔액,내용` → 내용·거래금액, tossbank `거래 일시,적요,거래 유형,거래 금액,거래 후 잔액` → 적요·거래 금액 …), 「1차 표본 열 제목 `보낸분`·`입금액` 은 kb 이고 1·3번 열」, 「거래금액과 적요와 내용이 함께 있으면(kakaobank·tossbank 둘 다 맞음) null」, 「입금자명 후보만 있고 금액 후보가 없으면 null」, 「같은 후보가 여러 열이면 가장 왼쪽 열」, 「`입금(원)` 과 `입금` 은 서로 다른 열 제목이다」, 「공백·NFD 가 달라도 같은 열 제목이다」. `describe('normalizeHeader')`·`('bankPresetParam')` 각 한 케이스.

### batch 2

- `parse-bank.ts` 로 이동: `HEADER_KEYWORDS`(2차 그대로), `HEADER_SEARCH_ROWS = 30`, `findHeaderRow(rows)` = 위 30줄에서 `matchBankPreset(row) !== null` 이거나 공백을 뺀 칸에 키워드를 담은 칸이 둘 이상인 첫 줄 번호(없으면 `null`). `read-workbook.ts` 는 `export { findHeaderRow, HEADER_KEYWORDS } from '@/lib/bank/parse-bank'` 로 다시 내보내고 지역 정의를 지운다. `parse-bank.ts` 는 `read-workbook` 을 import 하지 않는다(xlsx 를 메인 번들로 끌지 않음).
- `parseBankText(text)`: BOM 을 떼고 구분자 `['\t', ',']` 를 차례로 시도한다. 구분자마다 `splitCells` 로 줄을 나누고 머리 번호 = `findHeaderRow(rows) ?? rows.findIndex(비지 않은 칸 둘 이상)`. 0 이상이면 `{ok: true, table: {columns: rows[머리], rows: 머리 아래 중 isWide}}`. 두 구분자 모두 못 찾으면 `{ok:false, reason:'no_table'}`. 탭을 먼저 보는 것은 2차와 같다.
- 시험(`describe('parseBankText')`): 「표본 CSV 네 개(`bank.csv`·`i2/bank-007.csv`·`bank-suggest.csv`·`bank-reminder.csv`)는 2차 `parseBankTable` 과 같은 표를 낸다」(1·2차 대조 불변), 「`i3/bank-kakaobank.csv` 는 안내 두 줄을 건너뛰고 셋째 줄을 열 제목으로 읽는다」, 「탭으로 나눈 표(`bank-tossbank.csv` 쉼표→탭)를 읽는다」, 「열 제목 낱말이 없는 표는 칸이 둘 이상인 첫 줄이 열 제목이다」, 「칸이 하나뿐인 글과 빈 글은 `no_table`」, 「열 제목 줄 한 줄뿐인 글은 0행 표다」(J4), 「BOM 으로 시작해도 읽는다」. `read-workbook.test.ts`: 「`findHeaderRow` 가 `i3/bank-kakaobank.csv`(`parseCsv` 로 나눈 줄)에서 번호 2 를 고른다」, 「은행 꼴에만 맞고 키워드가 한 칸뿐인 줄(`내용`,`거래금액`)도 열 제목 줄이다」, 기존 세 케이스 유지.

### batch 3

- `bank-format.ts`: `isEncryptedContainer(bytes)` = 첫 8바이트가 `D0 CF 11 E0 A1 B1 1A E1` 이고 바이트열 안에 `EncryptionInfo` 또는 `EncryptedPackage` 의 UTF-16LE 글자가 있다. 2차 `read-workbook.ts` 의 `CFB_SIGNATURE`(4바이트)·`ENCRYPTION_INFO_UTF16LE`·`containsBytes`·`isEncrypted` 를 지우고 여기로 옮긴다.
- `read-workbook.ts` `readBankWorkbook(bytes)` 순서(ADR 2.3의 2~6): ① `byteLength === 0` → `unreadable` ② `isEncryptedContainer` → `encrypted` ③ `read` 를 try. 던지면 `readErrorReason(error)`(`/password|encrypt/i` 에 맞으면 `encrypted`, 아니면 `unreadable`), 시트가 없어도 `unreadable` ④ 행을 문자열로 바꾼 뒤 비지 않은 칸이 둘 이상인 줄이 없으면 `no_table` ⑤ `findHeaderRow` 가 `null` 이면 `no_header` ⑥ 성공(머리 아래 빈 줄 뺀 행).
- 시험(`bank-format.test.ts`): 「서명과 `EncryptionInfo` 면 암호 상자」, 「서명과 `EncryptedPackage` 만 있어도 암호 상자」, 「서명 없이 스트림 이름만 있으면 아니다」, 「서명만 있고 스트림 이름이 없으면 아니다」, 「앞 4바이트만 서명과 같으면 아니다(2차 규칙과 갈리는 경계)」, 「빈 바이트는 아니다」, 「표본 `i3/bank-encrypted.xlsx` 는 맞고 `i2/bank-header.xlsx` 는 아니다」. `read-workbook.test.ts`: 「0바이트는 `unreadable`」, 「`i3/bank-encrypted.xlsx` 는 `encrypted`」, 「`i3/bank-broken.xlsx` 는 `unreadable`」, 「칸이 둘 이상인 줄이 없는 xlsx(시험에서 `aoa_to_sheet([['안내']])` 로 만든 바이트)는 `no_table`」, 「`i2/bank-noheader.xlsx` 는 `no_header`」, 「`readErrorReason` 은 `Password required`·`encrypted file` 문장을 `encrypted`, 그 밖은 `unreadable`」, 기존 케이스 유지.

### batch 4

- `bankInputFromText(text, format)`: `parseBankText` 가 실패하면 `{ok:false, format, reason:'no_table'}`. 성공이면 `{ok:true, input:{format, table, preset: matchBankPreset(table.columns), timeColumn: guessColumns(table.columns).time}}`(이름·금액 짐작은 쓰지 않는다).
- `bankInputFromWorkbook(result, format)`: `result.ok` 가 거짓이면 `{ok:false, format, reason: result.reason}`(`WorkbookFailReason` 은 `BankFailReason` 의 부분집합), 참이면 위와 같이 `BankInput`.
- `initialColumns(input)`: `input.preset` 이 있으면 `{name: preset.nameColumn, amount: preset.amountColumn}`, 없으면 `{name:null, amount:null}`.
- 시험(`bank-input.test.ts`): 「표본 일곱(csv 둘은 `bankInputFromText`, xlsx 다섯은 `readBankWorkbook` 바이트)이 E2 의 은행 꼴과 미리 고른 두 열 제목을 낸다」(`columns[nameColumn]`·`columns[amountColumn]` 글로 단언), 「`bank-unknown.csv`·`bank-ambiguous.csv` 는 `preset` 이 `null` 이고 `initialColumns` 가 둘 다 `null`」, 「1차 `bank.csv` 는 kb 이고 시각 열은 `거래일시`」, 「붙여 넣기 `오늘 저녁 입금 확인 부탁` 은 `{ok:false, format:'paste', reason:'no_table'}`」, 「엑셀 실패 이유 넷이 그대로 실려 나온다」.

### batch 5

- `optionUnitTokens(fragment, productName) = unitTokens(fragment).filter((token) => !containsToken(normalizeUnits(productName), token))`. `hasOptionMismatch` 는 `unitTokens(rawPiece).filter(...)` 자리를 `optionUnitTokens(rawPiece, row.name)` 으로 바꾼다. 대화(`buildOrderSheet`)와 폼(`buildOrderSheetFromForm`)이 둘 다 `createSheetBuilder` 안 `readPiece` → `hasOptionMismatch` 를 타므로 한 함수를 쓴다. 수량 읽기(`readQuantity`)는 그대로.
- 시험(`describe('optionUnitTokens')`): V2 두 값(`'사과 5kg 부사 2개요'`·`'사과 5kg'` → `[]`, `'사과 3kg 부사 1개요'`·`'사과 5kg'` → `['3kg']`), 「표기만 다른 `5 키로` 도 상품명의 `5kg` 이다」, 「`15kg` 상품명 안에 `5kg` 는 들어 있지 않다(숫자 경계)」, 「상품명에 단위 숫자가 없으면 조각 것을 모두 돌려준다」. `buildOrderSheet` E4: 「`i3/chat-005.txt`+`i3/products-005.txt` 는 주문자 1명·합계 64,000원·확인 필요 1건(`option_mismatch`, 박서준)」, 「폼 경로도 같은 규칙이다(상품명에 `5kg` 가 든 상품의 칸 `사과 5kg 부사 2개요`)」.

### batch 6

- `repickOrderColumns(columns, products, nameColumn, current) = current.touched ? [...current.orderColumns] : guessOrderColumns(columns, products, nameColumn)`. 불필요한 `void` 줄을 지운다.
- 시험(`describe('repickOrderColumns')`): 「`touched: false` 면 새 상품표로 다시 고른다(감귤만 → 사과·감귤)」, 「`touched: true` 면 지금 열을 그대로(복사본으로) 돌려준다」, 「상품표가 비면 `touched: false` 에서 빈 배열」, 「이름 열은 다시 고를 때도 뺀다」.

### batch 7

`ledger-state.ts`(거래내역 쪽):

- `BankError.kind` 를 `BankFailReason`(다섯)으로 넓힌다. `WORKBOOK_ERROR` 표와 `guessColumns`·`parseBankTable` import 를 지운다(`unreadable` 이 더는 `no_table` 로 가지 않는다).
- `BankRead = {state, events: AnalyticsEvent[]}`(J2). 새 `readInput(state, format, input, fields)`: `initialColumns(input)` 로 `nameCol`·`amountCol`, `input.timeColumn` 으로 `timeCol` 을 채우고 `bank.read = {format, table}`, `bankInput = input`, `bankColumnsEdited = false`. 이벤트 `[bank_parsed{bank_format: format, bank_preset: bankPresetParam(input.preset)}, bank_input_attempt, (preset 이 있으면) bank_preset_recognized]`.
- `failBank(state, reason, format, fields)`: `[bankParseFailedEvent(format, reason), bank_input_attempt, (reason==='encrypted' 면) bank_encrypted_fail]`. 파일 오류만 `bankFocusRequest + 1` 은 2차 그대로. `withNewBank` 는 `bankInput: null`, `bankColumnsEdited: false` 도 초기화한다.
- `readBank(state, text, format, fileName='')`: `bankInputFromText` 결과로 `readInput`/`failBank`. `readWorkbook`: `bankInputFromWorkbook`. `rejectBankFile`: `failBank(state, 'extension', 'unknown', {fileName})`. 0바이트 CSV 는 `no_table`, 0바이트 xls·xlsx 는 `unreadable`(batch 3 의 ①).
- `chooseBankColumn(state, column: 'nameCol'|'amountCol', index): {state, events}`: 열을 바꾼다. `bankInput.preset` 이 있고 `bankColumnsEdited` 가 거짓이며 `index` 가 그 꼴의 그 열 번호(`preset.nameColumn`/`amountColumn`)와 다르면 `bankColumnsEdited = true` 와 `[bank_columns_edit{bank_preset: preset.preset.id}]`. 그 밖은 이벤트 없음(J3). 되돌려도 다른 칸을 바꿔도 한 거래내역에서 한 번이다.
- `runReconcile`: `reconcileCompleteEvent(read.format, bankPresetParam(state.bankInput?.preset ?? null), ...)`. 열을 바꿔도 읽을 때 꼴 그대로다.
- `bank-section.tsx`(타입 맞춤만, 마크업은 batch 9): `applyRead` 가 `events.forEach(track)`, 오류 문구를 `BANK_FAIL_MESSAGE[kind]` 로(지역 `BANK_ERRORS` 삭제), `chooseColumn` 이 `chooseBankColumn(getLedgerState(), ...)` 결과를 반영하고 `events.forEach(track)`.
- 시험(`ledger-state.test.ts`): 기존 `event` 단언(줄 310~322·373~404 부근)을 `events` 로 고치고 `unreadable` 줄을 `reason: 'unreadable'`(오류 `kind` 도 `unreadable`)로 바꾼다. 새 케이스: 「kb 표본을 읽으면 이벤트가 `[bank_parsed(csv,kb), bank_input_attempt, bank_preset_recognized]` 이고 `bankInput.preset` 이 kb·`nameCol`·`amountCol` 이 보낸분·입금액」, 「모르는 꼴(`i3/bank-unknown.csv`)은 `[bank_parsed(csv,none), bank_input_attempt]` 이고 두 열이 `null` 이라 `canReconcile` 이 거짓」, 「실패 다섯(붙여 넣기 `no_table`·`encrypted`·`no_header`·확장자·`unreadable`)이 각자 `reason` 과 `bank_input_attempt` 를 내고 `bank_encrypted_fail` 은 암호만」, 「알아본 꼴에서 이름 열을 다른 열로 바꾸면 `bank_columns_edit` 한 번이고 되돌리고 금액 열을 바꿔도 더 없다」, 「같은 열을 다시 고르면 이벤트 없음」, 「모르는 꼴에서 바꾸면 이벤트 없음」, 「`reconcile_complete` 의 `bank_preset` 은 열을 바꿔도 읽을 때 꼴(kakaobank)이고 모르는 꼴은 none」, 「새 거래내역을 읽으면 `bankColumnsEdited` 가 거짓으로 돌아온다」, 「바꾼 열로 대조한다」, 「`pressReset`·새 주문표는 `bankInput` 을 지운다」.

### batch 8

- `toggleOrderColumn` 이 `formOrderColumnsTouched: true`. `pickFormFile` 은 성공·실패 두 갈래 모두 `formOrderColumnsTouched: false`. `chooseSource` 가 폼 입력을 지울 때(채팅으로 돌아갈 때) `formOrderColumnsTouched: false`.
- `changeProductText(state, text)`: `{...state, productText: text}`. `source === 'form'` 이고 `form.table !== null` 이면 `parseProductTable(text)` 를 읽어(`ok` 가 아니면 빈 상품 목록) `repickOrderColumns(table.columns, products, form.nameColumn, {orderColumns: form.orderColumns, touched: formOrderColumnsTouched})` 로 `form.orderColumns` 를 바꾼다. 알림은 없다.
- 시험: 「상품표 없이 폼 응답을 고르면 주문 열이 비어 있고 상품표를 `products-citrus` 로 바꾸면 감귤 3kg 만, `products.txt` 로 바꾸면 사과 5kg 부사·감귤 3kg(`[4, 5]`)」, 「체크 칸을 바꾼 뒤에는 상품표를 바꿔도 지금 열 그대로」, 「폼 파일을 새로 고르면 바꿈 표시가 지워져 다시 고른다」, 「상품표를 지워 읽지 못하면 빈 열로」, 「폼 응답이 없거나 채팅이면 글만 바뀐다」, 「이름 열을 바꿔도 바꿈 표시는 그대로」.

### batch 9

`bank-section.tsx`(brief 4.1 reconciled·error):

- Key 10개를 3차로. 새 요소: `ReadTable` 의 「거래내역 N건을 읽었어요」 줄 아래, 두 선택 칸 위에 `bankInput.preset` 이 있을 때만 `rounded-lg bg-muted p-3` 상자. 첫 줄 `<p data-ux-key={…I301BankPreset} className="flex items-center gap-2 font-bold"><Landmark aria-hidden className="size-5 shrink-0" />{preset.preset.label} 거래내역으로 알아봤어요</p>`, 둘째 줄(Key 없음) `입금자명 열과 입금액 열을 미리 골라 두었어요. 다르면 바꿔 주세요.`(`text-sm text-muted-foreground`). `ReadTable` 은 `presetLabel: string | null` 을 받는다. 은행 이름 상자는 열을 바꿔도 남는다(`bankInput` 은 바뀌지 않음).
- `BankErrorText` 에 `kind` 를 받아 아이콘을 가른다: `encrypted` 는 `Lock`, 나머지 넷은 `TriangleExclamationPoint`(둘 다 `aria-hidden`). `bank_file` 단추에 `aria-invalid={fileError !== null || undefined}`(brief error 상태, 2px 오류색 테두리는 2차에 이미 있음).
- 암호를 넣는 칸은 만들지 않는다(V4). 문구에 「비밀번호」·「암호를 입력」 을 쓰지 않는다(`BANK_FAIL_MESSAGE` 문구에는 없다).

### batch 10

`intake-section.tsx`: Key 10개를 3차로. 상품표 `onChange` 를 `updateLedgerState((s) => changeProductText(s, text))` 로 바꾸고 import 에 `changeProductText` 를 더한다(알림 문구·마크업 변화 없음).

### batch 11

Key 바꿔 달기만(마크업·문구 불변): `reconcile-section.tsx` 10개(묶음 `meta.groupKey`·`titleKey` 표 안 8개 + Section·Title 2개), `order-section.tsx` 3개, `needs-check-section.tsx` 2개, `ledger-tool.tsx` 1개, `consent-banner.tsx` 4개(`data-sdlc-consent` 속성은 그대로).

### batch 12

- `preregister-form.tsx`·`app/pricing/page.tsx` 에서 UX-i3-02 Key 8개(`I302`)로 바꾼다(`DoneMessage` 는 3차에 없어 `I202` 그대로).
- `ux-keys.ts`: 2차 48개 줄 삭제(남은 2차 28개), 머리 주석을 「2차 Key 28개와 3차 Key 54개. 화면은 3차 레지스트리에 있는 요소는 3차 Key 를, 없는 요소는 2차 Key 를 단다」로 고친다.
- `ux-keys.test.ts`: `I2_KEYS_FROM_BRIEF`(76개)를 남은 28개 목록 `I2_KEYS_KEPT` 로 줄이고 단언을 「2차 28개(01 이 27, 02 가 1)」·「전체 82개」로 고친다. 새 단언: 「남은 2차 Key 의 요소 이름(마지막 `.` 뒤)은 3차 Key 어디에도 없다」(같은 요소가 두 레지스트리에 남지 않음).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 12 | integration | 저장소 루트에서 CIC-0015 명령(에뮬레이터 필요). 시험: `e2e/acceptance/i3-bank.spec.ts`(TC-002·003)·`i3-input.spec.ts`(TC-005·006)·`i3-analytics.spec.ts`(TC-009·010)와 1·2차 시험. 못 돌리면 6절에 사유, PR 확인 표 미확인 | V1: 저장소 루트에서 CIC-0015 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-group-buy-order-reconciler-i3-002·003·005·006·009·010 이 모두 passed 이고(integration 층), 1차 TC-group-buy-order-reconciler-001~012 와 2차 TC-group-buy-order-reconciler-i2-001~016 도 모두 passed 다(Key 바꿔 달기·`bank_preset`·`reason`·허용 표 회귀). |
| V2 | 1~8 | unit | batch 1 `presets.test.ts`(일곱 꼴·null 둘·1차 kb), batch 2 `findHeaderRow`(셋째 줄 번호 2), batch 3 `readBankWorkbook`(`encrypted`·`no_header`·`unreadable`), batch 5 `optionUnitTokens` 두 값, batch 6 `repickOrderColumns` 둘, batch 4·7·8 시험. 명령 `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 종료 코드 0 | V2: 단위 시험이 기대값을 낸다(명령 `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 종료 코드 0). `matchBankPreset` 이 `test/fixtures/i3/` 은행 꼴 표본 일곱의 열 제목 줄에서 `context/TASK-1.md` E2 표의 꼴과 두 열 번호를 내고, `bank-unknown.csv`·`bank-ambiguous.csv` 열 제목에서 `null` 이며 1차 `test/fixtures/bank.csv` 열 제목(「보낸분」·「입금액」)에서 `kb` 다. `readBankWorkbook` 이 `i3/bank-encrypted.xlsx` 는 `encrypted`, `i2/bank-noheader.xlsx` 는 `no_header`, `i3/bank-broken.xlsx` 는 `unreadable` 이다. `findHeaderRow` 가 `bank-kakaobank.csv` 의 셋째 줄(번호 2)을 고른다. `optionUnitTokens('사과 5kg 부사 2개요', '사과 5kg')` 가 빈 배열이고 `optionUnitTokens('사과 3kg 부사 1개요', '사과 5kg')` 가 `['3kg']` 다. `repickOrderColumns` 가 `touched: false` 면 상품표로 다시 고르고 `true` 면 지금 열을 그대로 돌려준다. |
| V3 | 12 | static | 각 batch 끝과 batch 12 뒤 `gate_verify.sh` 의 lint·typecheck(종료 코드 0) | V3: `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다. |
| V4 | 9 | static | Grep 도구로 `type=["']password["']\|암호를 입력\|비밀번호` 를 `apps/web/components`·`apps/web/app` 에서, `\b(fetch\|XMLHttpRequest\|WebSocket\|EventSource\|sendBeacon)\b` 를 `lib/bank`·`lib/form`·`lib/orders`·`lib/session` 에서 센다(0). 네트워크 낱말은 `test/boundary/source-scan.test.ts` 도 센다. 주석에도 쓰지 않는다 | V4: `grep -rnE "type=[\"']password[\"']\|암호를 입력\|비밀번호" apps/web/components apps/web/app` 가 0줄이고 `grep -rnE "\b(fetch\|XMLHttpRequest\|WebSocket\|EventSource\|sendBeacon)\b" apps/web/lib/bank apps/web/lib/form apps/web/lib/orders apps/web/lib/session` 가 0줄이다. |
| V5 | 12 | static | Grep 도구로 `groupBuyOrderReconcilerI20(1(요소1\|요소2…)\|2(…))\b` 꼴(요소는 2절 「바꿔 달 48개」 의 속성 이름 뒤 부분 48개를 `\|` 로 이은 것)을 `apps/web/app`·`apps/web/components` 에서 센다(0). `\b` 는 남는 `OrderSourceTitle`·`FormNameColumn` 에 걸리지 않게 한다. `ux-keys.test.ts` 의 「남은 2차 Key 요소 이름이 3차에 없다」 단언이 같은 뜻을 `unit` 으로 지킨다 | V5: `grep -rnoE "ux\.group_buy_order_reconciler_i2\.[0-9]{2}\.[a-z_]+" apps/web/app apps/web/components \| grep -cE "\.(pricing_link\|consent_banner\|consent_text\|consent_accept\|consent_reject\|order_source\|source_chat\|source_form\|chat_file\|chat_paste\|form_file\|form_order_columns\|form_order_columns_title\|product_table\|process_button\|order_section\|order_title\|download_button\|needs_check_section\|needs_check_title\|bank_section\|bank_title\|bank_file\|bank_paste\|bank_error\|name_column\|name_column_label\|amount_column\|amount_column_label\|reconcile_button\|reconcile_section\|reconcile_title\|unmatched_group\|unmatched_title\|mismatch_group\|mismatch_title\|unpaid_group\|unpaid_title\|paid_group\|paid_title\|tool_link\|pricing_title\|free_title\|paid_title\|email_input\|submit_button\|email_error\|offline_message)$"` 가 0 이다(i3 에 같은 요소가 있는 2차 Key 가 화면 코드에 남지 않는다). 화면 코드가 Key 를 `UX_KEYS` 속성으로 다는 꼴이면 같은 대조를 `grep -rnoE "groupBuyOrderReconcilerI20[12][A-Za-z]+" apps/web/app apps/web/components` 결과로 한다. |

V5 의 문자열 꼴 grep 은 화면이 `UX_KEYS` 속성으로 Key 를 달아 처음부터 0건이라 의미가 없다. 그래서 task V5 마지막 문장대로 속성 이름 꼴로 센다.

### 인수 시험 대조(시험 원문의 선택자·문구, 구현이 맞춘다)

- `i3-bank.spec.ts`: `bank_preset` 은 「<은행 이름> 거래내역으로 알아봤어요」 를 품고 `bank_section` 은 「입금자명 열과 입금액 열을 미리 골라 두었어요. 다르면 바꿔 주세요.」 를 품는다. 두 선택 칸의 선택 값은 E2 열 제목 글 그대로(토스 「거래 금액」 공백 포함)다. 모르는 꼴은 「열을 고르세요」·`bank_preset` 없음·은행 이름 일곱 없음·`reconcile_button` 비활성이다. 누르기 전에는 `reconcile_section` 이 없다. 열을 「구분」 으로 바꿔도 `bank_preset` 이 남는다. `bank_error` 는 `toHaveText` 정확 일치·`role="alert"`, 포커스는 `bank_file`, `bank_paste` 는 보이고 암호 입력 칸이 없다.
- `i3-input.spec.ts`: `form_order_columns` 안 `getByRole('checkbox', {name, exact:true})` 로 켜짐을 본다(상품표 없이는 모두 꺼짐 → `products-citrus` 는 「감귤 3kg」만 → `products.txt` 는 「사과 5kg 부사」·「감귤 3kg」). 손으로 고른 뒤에는 상품표를 넣어도 그대로다.
- `i3-analytics.spec.ts`: 이벤트는 `window.dataLayer` 의 `['event', 이름, 매개변수]`. 열을 두 번 바꿔도 `bank_columns_edit` 한 번, `reconcile_complete` 는 두 번 눌러도 한 번, 붙여 넣기는 입력 뒤 `blur` 로 읽고(2차 `onBlur` 그대로), 다섯 실패 동안 `bank_encrypted_fail` 한 번·`bank_input_attempt` 다섯 번이다.
- 위 요구는 brief 4.1 reconciled·error 와 모두 같고 다른 곳은 없다.

## 5. 리스크·트레이드오프

- 리스크(공용 심볼 fan-in). graphify skip 사유: MCP 연결 실패(CONNECTION_CLOSED). 대신 Grep 으로 호출 파일을 셌다(대조군으로 호출한다고 아는 `toggleOrderColumn` 을 같은 질의로 돌려 `intake-section.tsx`·`ledger-state.test.ts` 가 잡힘을 확인했다).
  - `readBank`·`readWorkbook`·`rejectBankFile`·`BankRead`·`BankError`: 호출은 `bank-section.tsx` 와 `ledger-state.test.ts` 뿐이라 반환 모양 변경을 batch 7 에서 함께 고친다(caller 5 이하).
  - `findHeaderRow`·`HEADER_KEYWORDS`: 다시 내보내 기존 import 가 산다. `toggleOrderColumn`·`pickFormFile`·`chooseSource`: 호출은 `intake-section.tsx` 와 시험, 반환형 불변.
  - 2차 Key 48개 삭제: `e2e/support.ts` 는 이미 남는 28개만 쓴다(Grep 확인). 삭제를 batch 12 에 두어 중간 batch 가 컴파일된다.
- 리스크: CSV·붙여 넣기에 열 제목 줄 찾기를 새로 걸어 데이터 줄을 열 제목으로 잡을 수 있다(ADR Risks). 대응: 1·2차 표본 네 개가 `parseBankTable` 과 같은 표를 낸다는 batch 2 시험과 V1 의 1·2차 회귀.
- 리스크: 일곱 꼴이 부분 겹침(kakaobank·tossbank 의 `거래금액`, kb·woori 의 `맡기신금액`)이라 열 제목이 섞인 파일은 `null`. 대응: 설계상 `none` 이고 `bank-ambiguous.csv` 시험이 지킨다. 표 값은 이 task 에서 바꾸지 않는다.
- 리스크: `isEncryptedContainer` 는 CFB 디렉토리를 파싱하지 않고 스트림 이름의 바이트열을 찾는다. 대응: 서명 8바이트와 UTF-16LE 이름을 함께 요구한다. 정상 xls(`Workbook` 스트림)는 이름이 없어 통과하며 `i2/bank-header.xls` 읽기 시험이 지킨다.
- 트레이드오프: `bankInput` 과 `bank.read` 이중 보관(A2)은 한 함수에서만 채워 어긋남을 막고 화면·시험 변경을 줄인다.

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
| 1 | V2(일곱 꼴·null 둘·1차 kb) 충족 · unit apps/web/lib/bank/presets.test.ts (`--only` green). V3 충족 · static 전체 게이트 lint·typecheck green | skip: 시그니처·이름 변경 없음(스텁 몸만 채움). graphify MCP 연결 실패(CONNECTION_CLOSED)로 호출 못 함 | 스텁(`normalizeHeader` 는 입력 그대로, `matchBankPreset` 은 null) 상태에서 13개 실패(red) 확인 뒤 구현으로 green | 테스트: apps/web/lib/bank/presets.test.ts ← V2 — 케이스 15개(it.each 일곱 포함) / 경계값 12·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개(일곱 꼴은 it.each 한 시나리오 반복), 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2(`findHeaderRow` 셋째 줄 번호 2, 은행 꼴만 맞는 줄) 충족 · unit apps/web/lib/bank/parse-bank.test.ts·read-workbook.test.ts (`--only` green, 기존 `findHeaderRow` 세 케이스 유지). V3 충족 · static 전체 게이트 typecheck green | skip: `findHeaderRow`·`HEADER_KEYWORDS` 는 read-workbook.ts 에서 다시 내보내 기존 import 유지(시그니처 불변, 호출 파일 read-workbook.ts·시험뿐, Grep 으로 셈). graphify MCP 연결 실패 | `parseBankText` 스텁(항상 no_table)·`findHeaderRow` 은행 꼴 미반영 상태에서 시험 10개 실패(red) 확인 뒤 구현으로 green | 테스트: apps/web/lib/bank/parse-bank.test.ts·read-workbook.test.ts ← V2 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 5·null 빈값 4·화면 동작 0<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개(1·2차 표본 네 개는 it.each 한 시나리오), 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2(`encrypted`·`no_header`·`unreadable`) 충족 · unit apps/web/lib/bank/bank-format.test.ts·read-workbook.test.ts (`--only` green, 실제 표본 `i3/bank-encrypted.xlsx` 가 암호 상자로 잡힘). V3 충족 · static 전체 게이트 green | skip: `isEncryptedContainer` 는 스텁 몸만 채움, `readErrorReason` 은 신규 export(J7), 기존 `isEncrypted` 는 read-workbook.ts 안 비공개 함수라 export 변경 없음. graphify MCP 연결 실패 | `isEncryptedContainer` 스텁(항상 false)·`readErrorReason` 없음·판정 순서 ④(`no_table`) 없음 상태에서 시험 6개 실패(red) 확인 뒤 구현으로 green | 테스트: apps/web/lib/bank/bank-format.test.ts·read-workbook.test.ts ← V2 — 케이스 11개 / 경계값 3·단위 변환 0·판정 순서 5·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개(스트림 이름 둘·표본 셋은 it.each 한 시나리오), 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2(batch 4 시험) 충족 · unit apps/web/lib/bank/bank-input.test.ts (`--only` green). V3 충족 · static 전체 게이트 green | skip: `bankInputFromText`·`bankInputFromWorkbook`·`initialColumns` 시그니처 불변(스텁 몸만 채움), 호출은 아직 ledger-state.ts(batch 7)뿐. graphify MCP 연결 실패 | 스텁(항상 no_table·열 null) 상태에서 시험 13개 실패(red) 확인 뒤 구현으로 green | 테스트: apps/web/lib/bank/bank-input.test.ts ← V2 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 5·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개(일곱 표본·실패 넷은 it.each 한 시나리오), 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2(`optionUnitTokens` 두 값 `[]`·`['3kg']`) 충족 · unit apps/web/lib/orders/build-order-sheet.test.ts (`--only` green, 2차 표본 주문표 케이스 불변). V3 충족 · static 전체 게이트 lint·typecheck·build green | skip: `optionUnitTokens` 는 스텁 몸만 채움(시그니처 불변), `hasOptionMismatch` 는 파일 안 비공개 함수. graphify MCP 연결 실패(CONNECTION_CLOSED) | 스텁(항상 `[]`) 상태에서 시험 3개 실패(red) 확인 뒤 구현으로 green | 테스트: apps/web/lib/orders/build-order-sheet.test.ts ← V2 — 케이스 7개 / 경계값 3·단위 변환 1·판정 순서 2·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2(`repickOrderColumns` `touched` 참·거짓) 충족 · unit apps/web/lib/form/parse-form.test.ts (`--only` green). V3 충족 · static 전체 게이트 green | skip: `repickOrderColumns` 는 스텁 몸만 채움(시그니처 불변), 호출은 batch 8 의 `changeProductText` 뿐. graphify MCP 연결 실패 | 스텁(지금 열을 그대로 돌려줌) 상태에서 시험 3개 실패(red) 확인 뒤 구현으로 green | 테스트: apps/web/lib/form/parse-form.test.ts ← V2 — 케이스 4개 / 경계값 1·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2(batch 7 시험) 충족 · unit apps/web/lib/session/ledger-state.test.ts (`--only` green). V3 충족 · static 전체 게이트 lint·typecheck·build green(`bank-section.tsx` 타입 맞춤 포함) | graphify skip: MCP 연결 실패(CONNECTION_CLOSED). 대신 Grep: `readBank`·`readWorkbook`·`rejectBankFile` 의 반환 `event` 를 `events` 로 바꿨고 비시험 호출은 `bank-section.tsx` 한 곳(caller 1, 함께 수정). `BankError.kind` 넓힘의 사용처도 그 한 곳 | 구현 전(시험만 바꾼 상태) 시험 23개 실패(red) 확인 뒤 구현으로 green | 테스트: apps/web/lib/session/ledger-state.test.ts ← V2 — 새 케이스 12개(실패 다섯은 `it.each` 한 시나리오) / 경계값 3·단위 변환 0·판정 순서 3·null 빈값 5·화면 동작 1. 기존 `event` 단언 시험 5개는 `events` 로 고치고, `reconcile_complete` 의 `bank_preset` 기대값 둘을 `none` 에서 `kb` 로 고쳤다(bank.csv·`보낸분,입금액` 붙여 넣기가 이제 국민은행 꼴)<br>테스트 이름: 제목 17개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V2(batch 8 시험) 충족 · unit apps/web/lib/session/ledger-state.test.ts (`--only` green). V3 충족 · static `--only` 없는 전체 게이트 `GATE_VERIFY_RESULT=green` | graphify skip: MCP 연결 실패. 대신 Grep: `toggleOrderColumn`·`pickFormFile`·`chooseSource` 의 비시험 호출은 `intake-section.tsx` 한 곳이고 반환형 불변. `changeProductText` 는 신규 export(화면 연결은 batch 10) | 구현 전 시험 6개 실패(red) 확인. `toggleOrderColumn` 의 `formOrderColumnsTouched` 를 거짓으로 바꾼 변이에서 시험 1개 실패 확인 뒤 되돌림 | 테스트: apps/web/lib/session/ledger-state.test.ts ← V2 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 4·null 빈값 5·화면 동작 0<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개 — 처음에 쓴 「상품표 글을 바꾸면 `productText` 도 새 글」 1개는 필드 대입 확인이라 삭제(다른 케이스가 `productText` 를 단언)<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | 바꾼 파일: apps/web/components/ledger/bank-section.tsx(Key 10개 I201→I301, 은행 이름 상자 `BankPresetNotice`, `BankErrorText` 가 `kind` 를 받아 `encrypted` 만 `Lock`·나머지 `TriangleExclamationPoint`, `bank_file` 에 `aria-invalid`). V4 충족 · static Grep 도구: `type=["']password["']\|암호를 입력\|비밀번호` 를 apps/web/components·apps/web/app 에서 0건, `\b(fetch\|XMLHttpRequest\|WebSocket\|EventSource\|sendBeacon)\b` 를 apps/web/lib 전체에서 찾아 걸린 곳은 lib/preregister 뿐(lib/bank·form·orders·session 0건). V3 충족 · static 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=c78e3ea`(lint·typecheck·test·build). `Landmark` 는 lucide-react 1.73.0 에 있어 `Building2` 대체 없음. ui_lint 출력 없음(종료 0). V1(TC-002·003 화면)은 batch 12 몫이라 여기서 미실행 | skip: 화면 파일 안 비공개 함수만 바꿈(`BankErrorText`·`ReadTable` props 는 export 아님). `BankSection` export 시그니처 불변 | 안 돌림: 새 판정 없음. 상자 표시 조건(`bankInput.preset`)과 오류 이유는 batch 4·7 unit 이 판정을 받는다 | 테스트: 미작성 — 조건부 렌더 둘(은행 이름 상자 표시, 자물쇠/경고 아이콘)은 분기가 둘이라 추출 문턱(분기 셋 이상) 밑이고 components 에 widget 시험 틀이 없다(A6). 상자를 보일지 정하는 `preset` 판정은 batch 1·4·7 unit, 화면 결과는 integration e2e/acceptance/i3-bank.spec.ts(TC-002·003, V1)가 받는다<br>테스트 이름: 해당 없음(새 시험 없음)<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | 바꾼 파일: apps/web/components/ledger/intake-section.tsx(Key 10개 I201→I301, 상품표 `onChange` 를 `changeProductText(s, text)` 로 바꾸고 import 추가. 문구·마크업 변화 없음). 남은 2차 Key 다섯(LoadingStatus·OrderSourceTitle·FormatError·FormNameColumn·FormNameColumnLabel)은 모두 유지 목록. V3 충족 · static 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=c78e3ea tree=401fbbb`(lint·typecheck·test·build). V1(TC-005·006 화면)은 batch 12 몫이라 여기서 미실행 | skip: 화면 파일은 import 한 줄과 호출 한 곳만 바꿈(export 변경 없음). `changeProductText` 는 batch 8 에서 만든 신규 export 이고 비시험 호출은 이 파일 한 곳 | 안 돌림: 화면에 새 판정 없음. 다시 고르기 판정은 batch 6·8 unit 이 revert-to-red 를 확인했다 | 테스트: 미작성 — 화면은 상태 함수 한 줄을 부르도록 바꿨을 뿐이고 판정(`touched` 에 따라 다시 고를지)은 batch 6 `repickOrderColumns`·batch 8 `changeProductText` unit 이 받는다. 화면 결과는 integration e2e/acceptance/i3-input.spec.ts(TC-006, V1)<br>테스트 이름: 해당 없음(새 시험 없음)<br>케이스 판단: 해당 없음<br>주석 문체: 이 batch 는 주석을 더하지 않음, 0건 |
| 11 | 바꾼 파일: apps/web/components/ledger/reconcile-section.tsx(10개: 묶음 표 8개·Section·Title, AmountCheck×2·Suggest×3·LinkButton 은 2차 유지), order-section.tsx(3개, Key 외 줄 손대지 않음), needs-check-section.tsx(2개), apps/web/components/ledger-tool.tsx(PricingLink 1개, EmptyGuide·PrivacyNote 유지), consent-banner.tsx(4개, `data-sdlc-consent` 그대로). 마크업·문구 불변. V3 충족 · static 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=c78e3ea tree=d310826`(lint·typecheck·test·build). V1 은 batch 12 몫이라 여기서 미실행 | skip: Key 상수 참조만 바꿈(export 변경 없음) | 안 돌림: Key 값만 바꿔 판정이 없다 | 테스트: 미작성 — Key 바꿔 달기뿐이라 결함 종류 다섯에 해당하는 판정이 없다. 붙인 Key 는 인수 시험(V1)이 선택자로 확인하고, 2차 Key 가 남지 않았는지는 batch 12 V5 가 확인한다<br>테스트 이름: 해당 없음(새 시험 없음)<br>케이스 판단: 해당 없음<br>주석 문체: 이 batch 는 주석을 더하지 않음, 0건 |
| 12 | 바꾼 파일: apps/web/components/preregister-form.tsx(I302 4개, DoneMessage 는 I202 유지), apps/web/app/pricing/page.tsx(I302 4개), apps/web/lib/ux-keys.ts(2차 48개 삭제, 머리 주석), apps/web/lib/ux-keys.test.ts. V5 충족 · static Grep 도구 `groupBuyOrderReconcilerI20[12][A-Za-z]+` 를 apps/web/components 에서 28건(모두 유지 목록 28개: EmptyGuide·PrivacyNote·OrderSourceTitle·FormNameColumn(+Label)·LoadingStatus·FormatError·ResetButton·Limit×3·UpgradeButton·Suggest×3·LinkButton·LinkPicker(+Title)·LinkConfirm·AmountCheck×2·Reminder×6·I202 DoneMessage), apps/web/app 에서 0건. 문자열 꼴 `ux\.group_buy_order_reconciler_i2\.` 은 두 폴더 모두 0건. unit 쪽은 apps/web/lib/ux-keys.test.ts 「남은 2차 Key 의 요소 이름은 3차 Key 어디에도 없다」 가 받는다. V4 충족 · static Grep 도구 재확인: 암호 칸 낱말 components·app 0건, 네트워크 낱말 lib/bank·form·orders·session 0건. V3 충족 · static `--only` 없는 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=c78e3ea tree=3fc7e5445111b7282f2a6208f7f10bdc4d273dbc tests=unset`. V1 미충족 · 미실행 — 에뮬레이터를 띄우는 CIC-0015 명령(`npx firebase-tools emulators:exec ... test:acceptance`)은 이 워커가 부를 수 없다(위임 지시가 playwright·npm 직접 호출을 막음). 오케스트레이터가 돌려야 한다 | graphify skip: MCP 연결 실패(CONNECTION_CLOSED). 공용 상수 `UX_KEYS` 의 멤버 48개를 지웠으므로 Grep 도구로 대신 셈: 지운 48개 속성 이름을 apps/web 전체(e2e 포함)에서 찾아 남은 참조 0건. 대조군으로 남긴 `groupBuyOrderReconcilerI201ResetButton` 은 같은 질의에서 summary-bar.tsx 가 잡힘. typecheck 도 green | 레지스트리를 줄이기 전에 시험만 고친 상태에서 `--only apps/web/lib/ux-keys.test.ts` 가 3개 실패(2차 개수 76≠28, 요소 이름 겹침 단언, 전체 130≠82) 확인 뒤 48개를 지워 green | 테스트: apps/web/lib/ux-keys.test.ts ← V5 — 케이스 3개(고친 둘·새 하나) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 — 레지스트리 목록 단언이라 결함 종류 다섯에 들지 않는다(계획 3절 「batch 12 의 ux-keys.test.ts 는 레지스트리 단언」)<br>테스트 이름: 제목 3개 대조(`UX_KEYS 레지스트리` › 「2차 Key 는 3차에 없는 요소의 28개만 남는다(UX-i2-01 27개, UX-i2-02 1개)」·「남은 2차 Key 의 요소 이름은 3차 Key 어디에도 없다」·「1차 Key 가 하나도 남지 않고 전체가 82개다」), 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개. 목록 대조(28개 그대로)와 요소 이름 겹침 없음은 결과가 다르다 — 남길 Key 를 잘못 고르면 앞만, 3차와 같은 요소를 남기면 뒤도 깨진다<br>주석 문체: 직역·의인화·자리 0건 |

### 마무리 확인 (메인 세션, 2026-11-18)

- V1: 저장소 루트에서 CIC-0015 명령을 돌렸다. 40건 가운데 34건 passed. 3차 TC-002·003·005·006·009·010 과 1차 TC-001~012, 2차 TC-i2-001~016 이 모두 passed 다. 실패 6건은 3차 TC-001·004·007·008·011·012 로 모두 `download_xlsx_button`·FAQ·구독 안내 요소를 찾지 못한 것이다. 이 요소는 TASK-2 가 만든다.
- 화면: `web_shot.py` 로 `/` 를 375·1280·375 다크로 찍었다. 넘침 없음·첫 로드 스크롤 0·콘솔 오류 0(`WEB_SHOT_RESULT=ok shots=3`). `ui_lint.py apps/web` 출력 없음. 은행 이름 상자·오류 문구 상태는 경로로 바로 열 수 없어 찍지 않았고 V1 의 TC-002·003 이 그 상태를 확인한다.
- 리뷰 제안 반영: `bank-section.tsx` 의 빈 바이트 주석을 새 실패 이유(CSV 표 없음, 엑셀 읽기 실패)에 맞췄다.
- 마지막 게이트: `GATE_VERIFY_RESULT=green checks=5 sha=1700214`, `REPORTED_TESTS=green diff=9 missing=0`.

## N. Notes

- 이벤트 헬퍼는 `reconcileCompleteEvent(bankFormat, bankPreset, unmatchedCount, unpaidCount)`·`bankParseFailedEvent(bankFormat, reason)` 둘뿐이다. 나머지 넷(`bank_parsed`·`bank_preset_recognized`·`bank_columns_edit`·`bank_input_attempt`·`bank_encrypted_fail`)은 `AnalyticsEvent` 객체 리터럴로 만든다(`lib/analytics/events.ts` 는 고치지 않는다).
- `verify_gate_mapping.py` 는 이 세션 권한으로 실행하지 못했다(Bash 거부). 4절 표는 손으로 V1~V5 전부 배정·게이트 값 다섯 이내·V 문구 원문 옮김을 확인했다. 오케스트레이터가 한 번 돌려 달라.
- batch 7 이후 `ledger-state.ts` 가 `bank.read` 와 `bankInput` 을 함께 쓴다(A2). TASK-2 가 `xlsxDownloadedThisRound` 를 채울 때 `NO_RECONCILE` 에 넣을지는 그쪽이 정한다.
