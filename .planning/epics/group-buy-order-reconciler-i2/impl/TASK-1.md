---
doc-type: impl
epic-key: group-buy-order-reconciler-i2
task-id: TASK-1
created: 2026-11-17
status: in_progress
input-docs:
  - .planning/epics/group-buy-order-reconciler-i2/tasks/TASK-1.md
  - .planning/epics/group-buy-order-reconciler-i2/context/TASK-1.md
  - .planning/epics/group-buy-order-reconciler-i2/brief.md
---

# TASK-1 구현 문서: 주문 입력 넓히기(대화 다섯 형식·폼 응답 CSV)·옵션 불일치·30명 초과 안내

## 0. 판정 요약

### 지금 판정할 것

- 테스트 계획 가정 A1(상품명 글 안의 단위 숫자는 옵션 대조에서 뺀다)대로 구현했다. ADR-0002 2.2 원문에는 이 문장이 아직 없다. 빼면 1차 표본 「사과 5kg 부사 2개요」 가 `option_mismatch` 가 되어 E1 이 깨진다.
- 저장소 위치: ADR-0002 6절대로 `lib/session/ledger-store.ts` 가 모듈 메모리 저장소를 갖는다. 상태 모양과 순수 동작은 1차처럼 `components/ledger/ledger-state.ts` 에 두고 저장소는 그 파일의 `initialLedgerState` 를 import 한다(`LedgerState` 는 타입 재수출). 상태 모양을 lib 로 옮기면 TASK-2 범위인 대조·안내 문구 함수까지 함께 옮겨야 해서 이 task 에서는 저장소만 옮겼다. `components/ledger/ledger-store.ts` 는 지우고 import 하던 화면 파일이 새 경로를 본다.

### 미결 사안

| 사안 | 영향 | 제안 |
|---|---|---|
| 없음 | - | - |

### 가정과 관습적 선택

- 단위 숫자 뒤 「글자가 바로 이어지면 단위로 보지 않는다」 의 글자는 유니코드 글자(`\p{L}`)로 읽었다. 판정은 공백을 빼기 전 원문 조각에서 한다(빼고 나면 「5kg부사」 처럼 모든 단위 뒤에 글자가 붙는다).
- PC 형식(한국어·영어)의 알림 줄은 `[` 로 시작하지 않으므로 규칙 그대로 앞 메시지 본문에 잇는다. 표본에는 PC 알림 줄이 없다.
- 폼 응답의 수량 열 칸은 앞뒤 공백을 뺀 뒤 `^\d+$` 이면 수(0 이면 주문 없음), 빈 칸이면 주문 없음, 나머지는 `no_quantity` 다.
- 폼 응답 파일은 고르는 순간 읽어 열 고르기를 보인다. 열 제목 줄이 없으면 그때 `form_parsed`(unknown)·`input_processed`·`input_unreadable` 을 보낸다(analytics-spec EVT-03 세는 시점).
- 처음 열 미리 고르기는 파일을 고를 때의 상품표로 한다. 파일을 고른 뒤 상품표를 바꿔도 사람이 고른 열은 그대로 둔다.
- 대화 파일은 `arrayBuffer()` 로 받아 `decodeText` 로 푼다(EUC-KR PC 내보내기 대비). 붙여 넣은 글은 그대로 쓴다.

## 1. 목적

정리 도구 ① 단계를 대화 다섯 형식·폼 응답 CSV 로 넓히고, 단위 숫자가 상품표 옵션과 다른 메시지를 확인 필요로 보내고, 주문자 30명 초과 안내를 보이고, 입력 쪽 분석 이벤트를 보낸다.

## 2. 영향 파일

- 순수 함수(batch 1): `lib/text/decode.ts`, `lib/csv/parse-csv.ts`, `lib/chat/parse-kakao.ts`, `lib/form/parse-form.ts`, `lib/orders/build-order-sheet.ts`, `lib/limits.ts` 와 각 `*.test.ts`
- 상태·화면(batch 2): `lib/session/ledger-store.ts`, `components/ledger/ledger-state.ts`(+시험), `components/ledger/intake-section.tsx`, `summary-bar.tsx`, `needs-check-section.tsx`, `limit-notice.tsx`, `components/ledger-tool.tsx`, 저장소 import 경로만 바뀌는 `bank-section.tsx`·`link-picker.tsx`·`reconcile-section.tsx`, 지우는 `components/ledger/ledger-store.ts`
- 고치지 않는 것: `lib/analytics/events.ts`, `apps/web/e2e/**`, `test/fixtures/**`, 거래내역 읽기(`lib/bank/**`)

## 3. batch 로드맵

| batch | 내용 | 검증 |
|---|---|---|
| 1 | `decodeText`·`parseCsv`·다섯 대화 문법·폼 응답 함수·옵션 불일치·`unitTokens`·`buildOrderSheetFromForm`·`overFreeLimit` 와 단위 시험 | 래퍼 `--only` 로 새·고친 시험 파일 |
| 2 | 저장소 이동, 받은 곳·폼 상태와 처리·이벤트, ① 단계 화면, 요약, 확인 필요 열 제목, 30명 안내 | 래퍼 전체, ui_lint, 인수 시험 |

### batch 1 규칙(ADR-0002 2.1·2.2, context/TASK-1.md 5절)

- `decodeText`: `TextDecoder('utf-8')` 로 읽어 U+FFFD 가 있으면 `TextDecoder('euc-kr')` 로 다시 읽는다. 앞 BOM(U+FEFF)은 뗀다.
- `parseCsv`: RFC 4180. 쉼표 구분, 큰따옴표 칸 안 쉼표·줄바꿈·`""` 유지, `\r\n`·`\n` 둘 다 줄 끝, 칸이 하나뿐이고 빈 줄은 버린다.
- `parseKakaoChat`: 다섯 문법을 모두 돌려 메시지가 가장 많은 것을 고른다(같으면 mobile_txt → pc_txt → pc_csv → en_mobile_txt → en_pc_txt 순). 모두 0 이면 `unknown`. 날짜 모르는 PC 메시지는 `0000-00-00T…`. 메시지 본문 끝 공백은 뗀다.
  - pc_txt 날짜 줄: 대시로 감싼 `YYYY년 M월 D일 (요일)` — 요일 글자는 보지 않는다. 메시지 줄: `[보낸사람] [오전|오후 H:MM] 본문`.
  - pc_csv: 첫 줄 열 제목에서 Date·날짜 / User·사용자·이름 / Message·메시지 를 대소문자 무시로 찾는다. 날짜 칸 `YYYY-MM-DD HH:mm(:ss)`.
  - en_mobile_txt: `<날짜>[,] H:MM AM|PM, 보낸사람 : 본문`, 날짜는 `November 14, 2026`·`Nov 14, 2026`·`2026. 11. 14.`·`11/14/26`. ` : ` 가 없는 날짜 줄은 알림이라 버린다. `Saturday, November 14, 2026` 머리 줄(대시 감쌈 포함)은 건너뛴다.
  - en_pc_txt: 날짜 줄 대시로 감싼 `Weekday, Month D, YYYY`, 메시지 줄 `[보낸사람] [H:MM AM|PM] 본문`.
- `unitTokens(fragment)`: `\d+(?:\.\d+)?\s*(kg|㎏|g|mg|ml|㎖|l|ℓ|리터|키로|킬로|개입|입|구)` 를 대소문자 무시로 찾고 뒤에 글자가 바로 붙으면 뺀다. 공백을 빼고 소문자로 바꾸며 ㎏·키로·킬로→kg, ℓ·리터→l, ㎖→ml 로 맞춘 값을 돌려준다.
- 옵션 불일치: 조각에서 상품을 찾은 뒤 그 조각의 단위 숫자 가운데 상품명(같이 맞춘 글)에 든 것을 빼고(A1), 남은 것이 하나라도 그 상품명의 어느 행 옵션(같이 맞춘 글)에도 들어 있지 않으면 `option_mismatch`. 수량은 단위 숫자를 지운 조각에서 읽는다.
- 폼: `parseFormCsv`·`guessNameColumn`·`quantityColumnProduct`·`guessOrderColumns`·`buildOrderSheetFromForm` 은 context/TASK-1.md 5절 원문 그대로. 자유 주문 칸은 대화 메시지와 같은 판정(변경·취소, 조각 나누기, 옵션 불일치)을 쓴다. 확인 필요 항목은 `sender`=이름 칸, `column`=열 제목, `text`=칸 원문, `sentAt`=''. 주문자 순서는 응답 행 순서, 한 사람 안 품목은 고른 열의 왼쪽부터(열 번호 오름차순). `messageCount` 는 응답 행 수.

### batch 2 규칙(brief 4.1 UX-i2-01 「보이는 문구」 와 Key 표가 정본)

- 받은 곳 라디오 fieldset(`order_source`, legend `order_source_title`)과 라벨 감싼 라디오 두 칸(`source_chat` 처음 선택, `source_form`). 바꾸면 다른 쪽 입력을 지운다.
- 대화 쪽: `chat_file`(`.txt,.csv`), 도움말·오류·도움 세 줄·자리표시 문구 교체, 파일 종류 오류 「txt 나 csv 파일만 넣을 수 있어요.」.
- 폼 쪽: 「폼 응답 파일」 라벨, `form_file`(`.csv`), 넣기 전 꽉 찬 너비 + 도움말, 넣은 뒤 파일 이름과 「응답 N개, 열 N개」, 폼 형식 오류(`role="alert"`). 이름 열 `<select>`(`form_name_column` 감싼 묶음, 라벨 `form_name_column_label`), 주문 열 체크 칸 fieldset(`form_order_columns`, legend `form_order_columns_title`, 이름 열 제외, 라벨=열 제목), 설명과 자물쇠 안내. 칸 값은 그리지 않는다. 열 고르기에 `--accent` 를 쓰지 않는다.
- 처리 버튼은 받은 곳 입력과 상품표가 있어야 눌린다(폼은 이름 열과 주문 열 하나 이상). 읽는 중 라벨·상태는 받은 곳에 따라 바뀐다. 주문 0건 문구도 받은 곳마다 다르다.
- 요약: 「<형식 이름> 대화, 메시지 N개, 상품 N종」 / 「폼 응답, 응답 N개, 상품 N종」.
- 확인 필요: `column` 이 있으면 시각 자리에 열 제목을 쓴다.
- 30명 안내: 결과 단계에서 `overFreeLimit` 이면 주문표 위에 사람 아이콘·제목·설명·`next/link` 「구독 안내 보기」(`LIMIT_PRICING_HREF`, 누르면 `upgrade_click`). 닫기 없음.
- 이벤트: 대화 처리 끝 `chat_parsed` + `input_processed`(+unknown 이면 `input_unreadable`), 폼 처리 끝 `form_parsed`(form_csv, 확정 주문 행 수 버킷) + `input_processed`, 폼 제목 줄 없음은 파일 고를 때 세 이벤트. 상품표 오류로 멈추면 보내지 않는다.

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | 인수 시험 명령(CIC-0010). 무인 권한에서 못 돌리면 PR 확인 표에 미확인으로 둔다 |
| V2 | 게이트 래퍼(단위 시험 포함) green, 새 단위 시험이 표본 기대값 단언 |
| V3 | 게이트 래퍼의 lint·typecheck |
| V4 | 저장소 루트에서 두 grep 0줄과 `test/boundary/source-scan.test.ts` |
| V5 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 코드 0 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · unit 시험 6개 파일(decode·parse-csv·parse-kakao·parse-form·build-order-sheet·limits)을 게이트 래퍼 `--only` 와 전체로 돌려 green. V3 충족 · 래퍼 lint·typecheck green. V4 충족 · 이 batch 폴더와 `lib/limits.ts` 에서 금지 낱말 grep 0줄. V1·V5 는 batch 2 몫(미실행) | skip: graphify MCP 연결 실패(CONNECTION_CLOSED), 공개 시그니처 변경 없음(스텁 몸만 채움) | A1 제외(단위 숫자의 상품명 제외 필터 삭제) 18건 red · 형식 동점 `>` 를 `>=` 로 2건 red · 옵션 불일치 판정 삭제와 30명 `>` 를 `>=` 로 합쳐 6건 red, 모두 되돌려 green | 테스트: apps/web/lib/text/decode.test.ts, csv/parse-csv.test.ts, form/parse-form.test.ts, limits.test.ts(새 파일)와 chat/parse-kakao.test.ts, orders/build-order-sheet.test.ts(케이스 추가) ← V2 — 새 케이스 58개(it.each 를 펼친 수, 소스의 `it` 은 46개) / 경계값 3·단위 변환 16·판정 순서 4·null 빈값 9·화면 동작 0, 나머지 26개는 V2 가 표본 기대값을 직접 요구한 형식·주문표 대조(다섯 종류 밖)<br>테스트 이름: 제목 대조, 걸린 것 없음 (`자리` 한 건은 `빈 칸도 버리지 않고` 로 고침)<br>케이스 판단: 시나리오 = 케이스, 쓰는 중 결과가 둘 이상 든 parse-form 시험 2개(이름 열·상품표 행 판정)와 폼 주문표 시험 1개를 결과 기준으로 나누거나 줄였다. 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · integration 인수 시험(에뮬레이터 감싼 `test:acceptance`)에서 이 task 몫 TC-i2-001·002·006·009·010 과 1차 TC-001~009·011·012 통과. TASK-2 몫(1차 010, i2-003~005·007·008·011~016)은 red 이고 각 실패 줄이 거래내역 엑셀·제안·안내 문구·금액 확인 필요·가격 안내 `pricing_view` 쪽이다(i2-007 은 확인 필요 단언을 지나 금액 확인 필요에서, i2-015 는 `upgrade_click` 을 지나 `pricing_view` 에서 멈춤). V2 충족 · unit `components/ledger/ledger-state.test.ts` 를 래퍼 `--only` 와 전체로 돌려 green. V3 충족 · 래퍼 lint·typecheck·build green(첫 회 lint 오류 1건은 ref 를 일반 prop 으로 넘기던 꼴과 JSX 를 변수에 담아 두 갈래에서 쓰던 꼴을 1차와 같은 꼴로 바꾼 뒤 green). V4 충족 · `components/ledger/**`·`lib/session/**`·`lib/form/**` 저장소 낱말 grep 0줄, `components/**` 네트워크 낱말 grep 0줄(양성 대조로 glob 동작 확인), `test/boundary/source-scan.test.ts` 전체 게이트에서 green. V5 충족 · `ui_lint.py apps/web` 종료 0. 화면 확인 · web_shot `/` 375·1280·375 다크 모두 넘침 0·scrollY 0·콘솔 오류 0(폼 열 고르기·30명 안내 상태는 캡처 도구가 조작을 못 해 인수 시험 TC-i2-002·006 으로만 확인) | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 대신 Grep 으로 바뀐 공개 심볼(`ChatFile`·`ProcessOutcome`·`chatSourceName`→`inputSourceName`·`LimitNotice` props·저장소 경로)의 호출처를 셌고 모두 이 batch 파일 7개(ledger-tool·intake·summary·bank·link-picker·reconcile·ledger-state 시험) 안이다 | 받은 곳 바꿀 때 지우기(`cleared` 를 빈 객체로)와 대화 형식 unknown 의 `input_unreadable`(`inputEvents('chat', false)`)을 함께 망가뜨려 3건 red(받은 곳 2건·unknown 이벤트 1건), 되돌려 green | 테스트: apps/web/components/ledger/ledger-state.test.ts ← V2 — 새 케이스 16개와 고친 케이스 2개(it.each 를 펼친 수, 파일 전체 41개) / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 12, 나머지 3개(PC csv·not-kakao·폼 처리 이벤트 배열)는 brief 가 직접 요구한 분석 이벤트 단언이다(test-conventions 「쓰지 않는 것」 의 분석 이벤트 항목과 어긋나지만 TC-i2-009·010 의 매개변수를 unit 에서 먼저 확인한다)<br>테스트 이름: 제목 18개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 18개 = 케이스 18개. 형식 이름 요약 4개(it.each)는 같은 종류를 같은 방향으로 쌓았지만 형식마다 다른 이름 표를 확인해 하나를 지우면 그 형식의 이름 변이를 다른 케이스가 못 잡아 남겼다. 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 수정 | V2·V3 충족 · 게이트 래퍼 전체 green(ci·lint·typecheck·unit·build). 리뷰 지적 세 가지를 고쳤다. (1) 옵션 대조가 `15kg` 안의 `5kg` 처럼 숫자 일부만 겹쳐도 같은 옵션으로 보던 것을 앞뒤 경계를 보는 `containsToken` 으로 막았다. (2) `2키로 세 개요` 처럼 단위 뒤에 한글 수량이 오면 공백을 뺀 뒤 단위로 못 알아보던 것을 원문에서 단위 숫자를 먼저 지우게 고쳤다. (3) 날짜 줄 없이 읽은 PC 메시지 시각(`0000-00-00T…`)이 「0월 0일」 로 보이던 것을 시각만 보이게 했고 워드마크로 비울 때 포커스 요청 번호를 이어 세게 했다 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED), 공개 시그니처 변경 없음 | 옵션 대조를 옛 `includes` 로 돌려 `build-order-sheet.test.ts` 1건 red(15kg 안의 5kg), 되돌려 green | 테스트: apps/web/lib/orders/build-order-sheet.test.ts(케이스 2개 추가), apps/web/components/ledger/format.test.ts(케이스 1개 추가), apps/web/components/ledger/ledger-state.test.ts(케이스 1개 추가) ← V2 |
| 리뷰 수정 2 | V2·V3 충족 · 게이트 래퍼 전체 green. 두 번째 리뷰 지적 두 가지를 고쳤다. (1) 수량을 읽을 때 조각에서만 단위 숫자를 지우고 상품명·옵션은 그대로 빼서 `사과 10kg 25과 1박스` 의 `25` 를 수량으로 읽던 것(앞 리뷰 수정이 만든 회귀)을 상품명·옵션도 단위 숫자를 지운 글로 빼게 고쳤다. (2) 상품명 없이 옵션만으로 상품을 찾을 때 `배 12kg` 의 `12kg` 안에서 옵션 `2kg` 를 찾던 것을 숫자 경계를 보는 비교로 막았다. 남긴 지적: 폼 파일을 상품표보다 먼저 고르면 주문 열 미리 고르기가 비는 것(0절 가정대로 둠), 폼 쪽 끌어놓기 확장자 검사(brief 에 폼 파일 종류 오류 문구가 없음), `lib/session` 이 `components/ledger/ledger-state` 를 import 하는 것(0절, TASK-2 에서 옮김), 제목이 빈 열의 표기 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED), 공개 시그니처 변경 없음 | 수량 읽기를 옛 `compact(row.name)` 로 돌려 2건 red, 옵션 찾기를 옛 `includes` 로 돌려 1건 red, 각각 되돌려 green | 테스트: apps/web/lib/orders/build-order-sheet.test.ts(케이스 3개 추가) ← V2 |
