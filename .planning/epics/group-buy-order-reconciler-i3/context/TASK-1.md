# TASK-1 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1 이 따르는 상류 원문을 옮긴 것이다. 원문과 다르면 원문이 앞선다. 화면 배치·상태·문구·Key 는 Source `brief.md` 4.1(UX-i3-01 원문)·4.2(UX-i3-02 Key)·4.3(UXDR-0003)·4.4(DESIGN.md)를 쓴다. 표본 파일 원문은 `context/TASK-0a.md` 2절이다.

## 1. 출처

| 사본 절 | 원본 경로(Product) | git_blob |
|---|---|---|
| 2·3 | epics/group-buy-order-reconciler-i3/test-plan.md 1절 E2~E5, 2절 공통 전제와 TC-002·003·005·006·009·010, 5절 은행 꼴 항목, N절 A1~A4 | 749107449ec1513d4778a40fd2dc5e943e25f9a9 |
| 4·5 | decisions/adr/0003-xlsx-and-bank-presets.md 2.2~2.5절, 2.7절, 6절 가운데 이 task 의 심볼 | feb2033981a64cd860888482bf5d0e5680b6e315 |
| 6 | epics/group-buy-order-reconciler-i3/ux/keys.md 1절 | 54c80f5185f24412e59eb6ac90da24f22e7e9922 |
| 7 | epics/group-buy-order-reconciler-i3/analytics-spec.md EVT-03~09 | c985bb8b03879ddb35809f69b7006f676dae169f |

## 2. 표본 기대값 E2~E5(원문)

**E2. 은행 꼴 대조**(1차 표본 주문표). 일곱 은행 표본 어느 것이든 미리 골라진 열로 바로 대조하면 1차 테스트 계획 1절 「표본 거래내역의 기대 대조 결과」 와 같다: 주인 없는 입금 최유나엄마 30,000원·정도윤 25,000원, 금액 불일치 박서준(주문 62,000원, 입금 40,000원, 22,000원 덜 냄), 미입금 최유나 30,000원, 입금 완료 김민지·이하늘. 쿠팡 행·안내 줄은 어느 묶음에도 없다. `bank-unknown.csv` 를 「입금자」·「입금 금액」 으로 손으로 골라 대조해도 같다.

| 표본 | `bank_preset` 문구 | 미리 고른 입금자명 열 | 미리 고른 입금액 열 | `bank_preset` 매개변수 |
|---|---|---|---|---|
| bank-kakaobank.csv | 카카오뱅크 거래내역으로 알아봤어요 | 내용 | 거래금액 | kakaobank |
| bank-tossbank.csv | 토스뱅크 거래내역으로 알아봤어요 | 적요 | 거래 금액 | tossbank |
| bank-kb.xlsx | 국민은행 거래내역으로 알아봤어요 | 보낸분/받는분 | 맡기신금액 | kb |
| bank-shinhan.xlsx | 신한은행 거래내역으로 알아봤어요 | 내용 | 입금(원) | shinhan |
| bank-woori.xlsx | 우리은행 거래내역으로 알아봤어요 | 기재내용 | 맡기신금액 | woori |
| bank-hana.xlsx | 하나은행 거래내역으로 알아봤어요 | 의뢰인/수취인 | 입금 | hana |
| bank-nh.xlsx | 농협은행 거래내역으로 알아봤어요 | 거래기록사항 | 입금금액 | nh |
| bank-unknown.csv | (상자 없음) | 열을 고르세요 | 열을 고르세요 | none |
| bank-ambiguous.csv | (상자 없음) | 열을 고르세요 | 열을 고르세요 | none |

선택 칸의 보이는 값은 파일의 열 제목 글 그대로다(토스뱅크 「거래 금액」 처럼 공백이 있으면 공백째).

**E3. 거래내역 실패 문구**(UX-i3-01 3절).

| 표본 | 이유 | `bank_error` 문구 | `bank_format` |
|---|---|---|---|
| bank-encrypted.xlsx | encrypted | 암호가 걸린 파일이라 열 수 없어요. 은행 앱에서 암호 없이 다시 받거나, CSV 파일로 받거나, 거래내역 표를 복사해 아래 칸에 붙여 넣어 주세요. | xlsx |
| i2/bank-noheader.xlsx | no_header | 거래내역에서 열 제목 줄을 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요. | xlsx |
| bank-statement.pdf | extension | CSV, xls, xlsx 파일만 넣을 수 있어요. | unknown |
| bank-broken.xlsx | unreadable | 파일을 읽지 못했어요. 파일이 깨졌을 수 있어요. 은행 앱에서 다시 받거나 거래내역 표를 복사해 아래 칸에 붙여 넣어 주세요. | xlsx |
| 붙여 넣기 `오늘 저녁 입금 확인 부탁` | no_table | 거래내역에서 표를 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요. | paste |

**E4. 단위 숫자**(`products-005.txt`, `chat-005.txt`). 주문표: 김민지 · 사과 5kg · 부사 · 2 · 64,000원, 주문자 1명, 전체 합계 64,000원. 확인 필요 1건: 박서준 「11월 18일 20:02」 「사과 3kg 부사 1개요」 사유 「상품표와 다른 옵션」.

**E5. 폼 응답**: 2차 테스트 계획 1절 E2(주문자 3명, 전체 합계 136,000원, 확인 필요 2건). 2차 TC-002 와 같이 이름 열 「이름」, 주문 열 「사과 5kg 부사」「감귤 3kg」「기타 주문」 일 때의 값이다.

## 3. TC 원문(이 task 의 tested-by)

공통 전제(따로 적지 않으면): 4절의 인수 시험 빌드, 뷰포트 390×844, 저장소가 빈 브라우저 컨텍스트, `/` 를 처음 열고 동의 배너는 `consent_reject` 로 닫는다. 「1차 표본 주문표」 는 `chat_file` 로 `fixtures/chat-android.txt` 를 고르고 `product_table` 에 `fixtures/products.txt` 내용을 넣고 `process_button` 을 눌러 만든 화면이다.
「내려받기」 는 단추를 누르고 Playwright download 이벤트로 파일을 받는 것이다. 「거래내역을 넣는다」 는 `bank_file` 에 파일을 고르는 것이다(Playwright 는 `accept` 를 거치지 않는다).
실행 환경(테스트 계획 4절): CIC-0015 명령, 빌드는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080`·`GA4_MEASUREMENT_ID=G-TESTTC0000`, gtag 스크립트는 route 로 빈 스크립트, 이벤트는 `window.dataLayer` 의 `['event', 이름, 매개변수]`, Chromium 390×844·`Asia/Seoul`·`ko-KR`.

### TC-group-buy-order-reconciler-i3-002 알아본 은행은 열이 미리 골라지고 바꿀 수 있으며 모르는 꼴은 비어 있다
verifies: AC-group-buy-order-reconciler-i3-002; oracle: integration

- 전제: 공통 전제. 표본마다 새로 연 페이지의 1차 표본 주문표에서 시작한다.
- 동작 가: E2 표의 은행 꼴 표본 일곱마다 거래내역을 넣고 화면을 읽은 뒤 `reconcile_button` 을 누른다.
- 관측 결과 가: 일곱 번 모두 `bank_preset` 에 E2 표의 문구가 보이고 「입금자명 열과 입금액 열을 미리 골라 두었어요. 다르면 바꿔 주세요.」 가 함께 보인다. `name_column`·`amount_column` 안 선택 칸의 선택 값이 E2 표의 두 열 제목이다. 누르기 전에는 `reconcile_section` 이 없다(은행 꼴을 알아봐도 대조를 저절로 돌리지 않는다). 누른 뒤 `unmatched_group`·`mismatch_group`·`unpaid_group`·`paid_group` 이 E2 대조 결과와 같다.
- 동작 나: 새 페이지에서 `i3/bank-kakaobank.csv` 를 넣고 `name_column` 안 선택 칸을 「구분」 으로 바꾼 뒤 `reconcile_button` 을 누른다.
- 관측 결과 나: 바꾼 뒤에도 `bank_preset` 「카카오뱅크 거래내역으로 알아봤어요」 가 남아 있다. 대조 결과에서 `unpaid_group` 에 김민지·박서준·이하늘·최유나 넷이 있고 `paid_group`·`mismatch_group` 이 없으며 `unmatched_group` 에 입금자명 「입금」 인 행이 있고 김민지·최유나엄마·정도윤 이름은 `unmatched_group` 에 없다(바꾼 「구분」 열로 대조했다).
- 동작 다: 새 페이지에서 `i3/bank-unknown.csv` 를 넣는다. 화면을 읽은 뒤 `name_column`·`amount_column` 을 「입금자」·「입금 금액」 으로 고르고 `reconcile_button` 을 누른다. 다시 새 페이지에서 `i3/bank-ambiguous.csv` 를 넣는다.
- 관측 결과 다: 두 파일 모두 `bank_preset` 이 페이지에 없고 「카카오뱅크」~「농협은행」 일곱 이름 가운데 어느 것도 `bank_section` 에 없다. 두 선택 칸이 「열을 고르세요」 이고 이때 `reconcile_button` 이 비활성이다. `bank-unknown.csv` 를 손으로 고른 뒤 대조 결과가 E2 와 같다.

### TC-group-buy-order-reconciler-i3-003 읽지 못한 거래내역은 이유별 문구를 보이고 암호 칸이 없다
verifies: AC-group-buy-order-reconciler-i3-003; oracle: integration

- 전제: 공통 전제. 표본마다 새로 연 페이지의 1차 표본 주문표에서 시작한다.
- 동작: `i3/bank-encrypted.xlsx`, `i2/bank-noheader.xlsx`, `i3/bank-statement.pdf` 를 차례로 각각 거래내역으로 넣는다.
- 관측 결과:
  - 세 번 모두 `reconcile_section` 과 `bank_preset` 이 없고 `bank_error`(`role="alert"`)에 E3 표의 그 파일 문구가 정확히 보이며 세 문구가 서로 다르다. 포커스가 `bank_file` 에 있고 `bank_paste` 가 그대로 보인다.
  - 암호 걸린 파일의 문구에 「암호 없이 다시 받거나」, 「CSV 파일로 받거나」, 「붙여 넣어 주세요」 가 들어 있다.
  - 세 경우 모두 페이지에 `input[type=password]` 가 없고, 라벨·자리표시·`aria-label` 에 「암호」 나 「비밀번호」 가 든 입력 칸이 없다.

### TC-group-buy-order-reconciler-i3-005 상품명 안 단위 숫자는 주문을 막지 않고 다른 단위 숫자는 확인 필요로 간다
verifies: AC-group-buy-order-reconciler-i3-005; oracle: integration

- 전제: 공통 전제.
- 동작: `chat_file` 로 `i3/chat-005.txt`, `product_table` 에 `i3/products-005.txt` 내용을 넣고 `process_button` 을 누른다.
- 관측 결과: `order_section` 에 「주문자 1명」 과 E4 의 행(김민지 · 사과 5kg · 부사 · 2 · 64,000원)과 전체 합계 64,000원이 보이고 수량이 5 인 행이 없다. 박서준 행과 「3kg」 이 든 행이 `order_section` 에 없다. `needs_check_section` 에 「1건」 과 박서준 · 「11월 18일 20:02」 · 「사과 3kg 부사 1개요」 · 「상품표와 다른 옵션」 이 보이고 김민지 메시지는 없다.

### TC-group-buy-order-reconciler-i3-006 상품표를 나중에 넣어도 손대지 않은 주문 열은 다시 골라진다
verifies: AC-group-buy-order-reconciler-i3-006; oracle: integration

- 전제: 공통 전제.
- 동작 가: `source_form` 을 고르고 `product_table` 이 빈 채로 `form_file` 로 `i2/form-responses.csv` 를 고른다. `product_table` 에 `i3/products-citrus.txt` 내용을 넣는다. 이어서 `product_table` 글을 `fixtures/products.txt` 내용으로 바꾼다. 화면을 읽은 뒤 `form_order_columns` 안 라벨 「기타 주문」 체크 칸을 켜고 `process_button` 을 누른다.
- 관측 결과 가: `products-citrus.txt` 를 넣은 뒤 `form_order_columns` 안에서 「감귤 3kg」 만 켜져 있다. `products.txt` 로 바꾼 뒤 「사과 5kg 부사」·「감귤 3kg」 만 켜져 있고 「기타 주문」·「연락처」·「배송 주소」·「타임스탬프」 는 꺼져 있다. 처리 뒤 `order_section` 이 E5 와 같다(2차 표본 기대 주문표: 주문자 3명, 행과 사람별 합계, 전체 합계 136,000원). `needs_check_section` 에 「2건」 이 보인다.
- 동작 나: 새 페이지에서 `source_form` 을 고르고 `product_table` 이 빈 채로 `form_file` 로 `i2/form-responses.csv` 를 고른다. `form_order_columns` 안 「기타 주문」 체크 칸 하나만 켠다(이미 켜진 칸이 있으면 끈다). 그다음 `product_table` 에 `fixtures/products.txt` 내용을 넣는다.
- 관측 결과 나: 상품표를 넣은 뒤에도 `form_order_columns` 안에서 「기타 주문」 만 켜져 있고 「사과 5kg 부사」·「감귤 3kg」 은 꺼져 있다(손으로 고른 그대로다).

### TC-group-buy-order-reconciler-i3-009 거래내역 읽기·은행 꼴·열 바꾸기·대조 이벤트가 정해진 매개변수로 난다
verifies: AC-group-buy-order-reconciler-i3-002, AC-group-buy-order-reconciler-i3-007; oracle: integration; observes: EVT-group-buy-order-reconciler-i3-03, EVT-group-buy-order-reconciler-i3-04, EVT-group-buy-order-reconciler-i3-05, EVT-group-buy-order-reconciler-i3-06, EVT-group-buy-order-reconciler-i3-08

- 전제: TC-008 과 같다(TC-007 과 같은 빌드·gtag 처리, 저장소가 빈 컨텍스트로 `/` 를 열고 `consent_accept` 를 누른다. 같은 컨텍스트라 둘째 페이지부터는 동의 기록이 남아 배너가 없다). 페이지마다 1차 표본 주문표에서 시작한다.
- 동작:
  - 페이지 1: `i3/bank-kakaobank.csv` 를 넣는다. `name_column` 선택 칸을 「구분」 으로 바꾸고, 다시 「내용」 으로 되돌리고, `amount_column` 선택 칸을 「거래 후 잔액」 으로 바꾼 뒤 「거래금액」 으로 되돌린다. `reconcile_button` 을 누르고 한 번 더 누른다.
  - 페이지 2: `i3/bank-unknown.csv` 를 넣고 두 열을 「입금자」·「입금 금액」 으로 고른 뒤 `reconcile_button` 을 누른다.
  - 페이지 3: `i3/bank-kb.xlsx` 를 넣는다.
  - 페이지 4: `i3/bank-tossbank.csv` 내용에서 쉼표를 탭으로 바꾼 글을 `bank_paste` 에 붙여 넣는다.
- 관측 결과:
  - 페이지 1: 넣은 뒤 `bank_parsed` 가 `{bank_format: 'csv', bank_preset: 'kakaobank'}`, `bank_preset_recognized`·`bank_input_attempt` 가 매개변수 값 없이 각각 정확히 한 번 있다. 열을 두 번 바꾼 뒤 `bank_columns_edit` 가 `{bank_preset: 'kakaobank'}` 로 정확히 한 번이다. 대조 뒤 `reconcile_complete` 가 `{bank_format: 'csv', bank_preset: 'kakaobank', unmatched_bucket: '1-3', unpaid_bucket: '1-3'}`(주인 없는 입금 2, 남은 금액이 있는 주문자 박서준·최유나 2)로 정확히 한 번이고 다시 눌러도 늘지 않는다. `bank_parse_failed` 는 없다.
  - 페이지 2: `bank_parsed` 가 `{bank_format: 'csv', bank_preset: 'none'}` 로 한 번, `bank_input_attempt` 가 한 번 있고 `bank_preset_recognized`·`bank_columns_edit` 는 없다. 대조 뒤 `reconcile_complete` 가 `{bank_format: 'csv', bank_preset: 'none', unmatched_bucket: '1-3', unpaid_bucket: '1-3'}` 로 한 번 있다.
  - 페이지 3: `bank_parsed` 가 `{bank_format: 'xlsx', bank_preset: 'kb'}` 로, `bank_preset_recognized` 가 각각 한 번 있다.
  - 페이지 4: `bank_parsed` 가 `{bank_format: 'paste', bank_preset: 'tossbank'}` 로, `bank_preset_recognized` 가 각각 한 번 있고 `bank_preset` 에 「토스뱅크 거래내역으로 알아봤어요」 가 보인다.

### TC-group-buy-order-reconciler-i3-010 거래내역 실패 이벤트가 이유와 함께 나고 암호 실패는 판정용 이벤트도 난다
verifies: AC-group-buy-order-reconciler-i3-003, AC-group-buy-order-reconciler-i3-007; oracle: integration; observes: EVT-group-buy-order-reconciler-i3-06, EVT-group-buy-order-reconciler-i3-07, EVT-group-buy-order-reconciler-i3-09

- 전제: TC-008 과 같다. 1차 표본 주문표.
- 동작: 한 페이지에서 차례로 `bank_paste` 에 `오늘 저녁 입금 확인 부탁` 을 붙여 넣고, `i3/bank-encrypted.xlsx`, `i2/bank-noheader.xlsx`, `i3/bank-statement.pdf`, `i3/bank-broken.xlsx` 를 거래내역으로 넣는다. 넣을 때마다 `bank_error` 를 읽는다.
- 관측 결과: 넣을 때마다 `bank_error` 가 E3 표의 그 문구다. `bank_parse_failed` 가 차례로 `{bank_format: 'paste', reason: 'no_table'}`, `{bank_format: 'xlsx', reason: 'encrypted'}`, `{bank_format: 'xlsx', reason: 'no_header'}`, `{bank_format: 'unknown', reason: 'extension'}`, `{bank_format: 'xlsx', reason: 'unreadable'}` 로 한 번씩, 모두 다섯 번 있다. `bank_input_attempt` 가 다섯 번, `bank_encrypted_fail` 이 정확히 한 번(매개변수 값 없음, 암호 파일을 넣은 직후) 있고 `bank_parsed`·`bank_preset_recognized`·`reconcile_complete` 는 없다.

테스트 계획 N절 가정(원문): A1. AC-006 의 「2차 표본 기대 주문표」 는 2차 TC-002 가 만든 E2(이름 열 「이름」, 주문 열 「사과 5kg 부사」「감귤 3kg」「기타 주문」)다. 「기타 주문」 은 상품명과 같은 열 제목이 아니라 다시 고르기로 켜지지 않으므로, TC-006 동작 가는 다시 골라진 상태를 먼저 관측한 뒤 2차 TC-002 와 같이 「기타 주문」 을 손으로 켜고 처리한다. A2. 상품표 없이 폼 응답을 고르면 주문 열이 하나도 켜지지 않는다(ADR-0003 2.5절 「빈 상품 목록으로 다시 고른다」). A3. 은행 꼴 표본의 열 제목은 ADR-0003 2.2절 표의 첫 후보를 그대로 썼다. A4. 열 바꾸기 이벤트(`bank_columns_edit`)는 「처음 바꿨을 때 그 거래내역에서 한 번」 이라 되돌리고 다른 칸을 바꿔도 한 번이다(analytics-spec EVT-05).

회귀 보존(테스트 계획 5절 원문 발췌): 1·2차 거래내역 표본(`bank.csv`·`bank-euckr.csv`·`i2/bank-header.xlsx`·`i2/bank-header.xls`·`i2/bank-suggest.csv`·`i2/bank-reminder.csv`·`i2/bank-007.csv`)의 열 제목 「보낸분」·「입금액」 은 국민은행 꼴 후보와 같아 이제 `kb` 로 알아본다. 그래서 「보낸분」·「입금액」 이 계속 미리 골라지고 시험의 열 고르기 단계는 그대로 돈다. `reconcile_complete` 객체를 견주는 1차 TC-010, 2차 TC-011·012 의 기대값에 `bank_preset: 'kb'` 를 더한다. `bank_parse_failed` 객체를 견주는 1차 TC-010(붙여 넣기 → `reason: 'no_table'`), 2차 TC-011(붙여 넣기 `no_table`, 열 제목 없는 xlsx `no_header`, txt `extension`)의 기대값에 `reason` 을 더한다. (이 바꿈은 TASK-0d 가 진입 웨이브에서 시험에 먼저 반영했다.)

## 4. ADR-0003 2.2~2.5절(원문)

### 2.2 은행 꼴 알아보기와 열 미리 고르기(REQ-002)

- 은행 꼴 표 `BANK_PRESETS`(`lib/bank/presets.ts`). 열 제목은 `normalizeHeader`(NFC, 모든 공백 제거)로 맞춘 뒤 정확히 같은지 본다. 담는지(부분 일치)로 보지 않는다. 그래서 `입금(원)` 과 `입금` 이 갈린다. (표는 `context/TASK-0a.md` 3절, TASK-0a 가 `BANK_PRESETS` 에 옮겼다.)
- 판정 `matchBankPreset(columns)`: 은행마다 입금자명 후보와 같은 열 하나와 입금액 후보와 같은 열 하나가 모두 있으면 그 은행이 맞는다. 후보와 같은 열이 여럿이면 가장 왼쪽 열이다. 맞는 은행이 정확히 하나면 그 꼴과 두 열 번호를, 없거나 둘 이상이면 `null` 을 돌려준다(spec REQ-002 판정 규칙). 위 표는 서로 겹치는 쌍이 있어도(kakaobank·tossbank 의 `거래금액`, kb·woori 의 `맡기신금액`) 입금자명 후보가 달라 한 파일에 둘이 함께 맞으려면 두 은행의 입금자명 열이 모두 있어야 한다.
- 후보 값은 공개 글(업체 블로그) 하나와 추론에 기댄다. 실제 은행 파일과 다르면 `bank_preset`=none 으로 세고 주최자가 열을 고른다(A-group-buy-order-reconciler-i3-06). MET-03 과 조기 중단(30일째 인식 15% 미만)이 이 표를 잰다. 고치는 일은 표의 문자열만 바꾸는 일이다.
- 열 제목 줄 찾기 `findHeaderRow(rows)`: 위쪽 30줄 안에서 `matchBankPreset` 이 그 줄에 맞거나, 2차 `HEADER_KEYWORDS`(입금·입금액·맡기신금액·보낸분·입금자명·적요·거래일시) 가운데 하나를 공백 뺀 글에 담은 칸이 둘 이상인 첫 줄이다.
  - xls·xlsx 는 2차와 같이 이 함수로만 찾고 없으면 `no_header` 다.
  - CSV·붙여 넣기도 이제 이 함수로 먼저 찾는다(은행 앱 CSV 앞의 안내 줄을 건너뛰려고). 없으면 1차처럼 칸이 둘 이상인 첫 줄을 열 제목 줄로 쓴다. 1차 CSV 의 열 제목 줄은 그대로 첫 줄이라 1·2차 대조 결과가 바뀌지 않는다.
- 미리 고르기: 거래내역을 읽으면 `matchBankPreset(table.columns)` 가 맞을 때만 입금자명·입금액 선택 칸을 그 두 열로 채우고 은행 이름 상자(bank_preset)를 보인다. 맞지 않으면 두 칸은 「열을 고르세요」 로 비고 상자가 없다.
- 2차의 열 제목 후보 미리 고르기(`guessColumns` 의 이름·금액)는 쓰지 않는다. spec AC-002 가 모르는 꼴에서 두 열이 비어야 한다고 정했고, 후보 단어로 채우면 MET-03 의 「미리 고른 열을 바꾼 비율」 이 은행 꼴 표가 아닌 것까지 섞어 잰다. 거래 시각 열(`guessColumns(...).time`)은 화면에 고르는 칸이 없으므로 그대로 쓴다.
- 이 바꿈으로 1·2차 인수 시험 가운데 거래내역을 넣고 열을 고르지 않은 채 바로 「입금 맞춰 보기」 를 누르던 시험은 그 표본이 은행 꼴과 맞지 않으면 두 열을 먼저 고르게 고쳐야 한다. 어느 시험을 고칠지는 테스트 계획 5절이 정하고 이 동작을 바꾸는 task 가 같은 PR 에서 고친다(design-engineer-03).
- 열을 바꿨을 때: 은행 꼴을 알아본 표에서 주최자가 입금자명이나 입금액 선택 칸을 미리 고른 열과 다른 열로 처음 바꾸면 `bank_columns_edit`(`bank_preset`)를 그 표에서 한 번 보낸다. 은행 이름 상자는 남는다. 대조는 바꾼 열로 한다.
- 대조는 주최자가 「입금 맞춰 보기」 를 누를 때만 돈다(UXDR-0003, spec N절).

### 2.3 거래내역 실패 이유(REQ-003)

- 이유는 `BankFailReason` = `encrypted` | `no_header` | `no_table` | `extension` | `unreadable` 이고 아래 순서로 처음 맞는 하나다(`classify…` 는 6절).
  1. 파일인데 확장자(마지막 `.` 뒤, 대소문자 무시)가 csv·xls·xlsx 가 아니면 `extension`. 바이트를 읽지 않는다.
  2. xls·xlsx 바이트가 0이면 `unreadable`.
  3. xls·xlsx 바이트가 CFB 서명 `D0 CF 11 E0 A1 B1 1A E1` 로 시작하고 CFB 디렉토리에 `EncryptionInfo` 나 `EncryptedPackage` 스트림이 있으면 `encrypted`(암호 건 xlsx 는 이 꼴의 CFB 상자다). `isEncryptedContainer(bytes)` 가 SheetJS 를 부르기 전에 이 바이트만 본다.
  4. SheetJS `read` 가 던지면, 오류 문장이 `/password|encrypt/i` 에 맞으면 `encrypted`(암호 건 옛 xls 의 FILEPASS), 아니면 `unreadable`.
  5. 읽은 첫 시트(또는 CSV·붙여 넣기 글)에 비지 않은 칸이 둘 이상인 줄이 하나도 없으면 `no_table`.
  6. xls·xlsx 에서 `findHeaderRow` 가 `null` 이면 `no_header`. CSV·붙여 넣기는 2.2절의 첫 줄 대체가 있어 이 이유가 나지 않는다.
- 화면 문구는 `BANK_FAIL_MESSAGE[reason]`(UX-i3-01 3절 다섯 문구)다. 2차와 다른 점은 SheetJS 가 읽지 못한 파일이 「거래내역 표 없음」 대신 새 문구 「거래내역 읽기 실패」 로 간다는 것뿐이다. 붙여 넣은 글에 표가 없으면 2차처럼 「표 없음」 이다.
- 암호를 받는 칸은 두지 않는다. 암호 걸린 파일은 열지 않고 이유만 가린다(spec 6절, D4).
- 분석: 실패마다 `bank_parse_failed`(`bank_format`, `reason`)와 판정용 `bank_input_attempt` 를 보낸다. `reason`=encrypted 이면 판정용 `bank_encrypted_fail` 도 보낸다. 확장자 실패의 `bank_format` 은 `unknown` 이다.

### 2.4 상품명 안 단위 숫자(REQ-005)

- ADR-0002 2.2절 옵션 불일치 규칙에 이 문장을 더한다(2차 테스트 계획 가정 A1, 2차 발견 TASK-1 PR #15 를 닫는다): 조각에서 상품을 찾은 뒤 `unitTokens(조각)` 가운데 `unitTokens(그 상품명)` 에 든 값(둘 다 같은 맞춤 규칙)은 옵션 대조에서 뺀다. 남은 단위 숫자가 없으면 2차 규칙의 「단위 숫자 없음」 과 같고, 남은 단위 숫자가 그 상품명의 어느 행 옵션에도 없으면 `option_mismatch` 다.
- 수량을 읽기 전에 단위 숫자를 모두 지우는 것(상품명 안 것 포함)은 2차 그대로다. 그래서 「사과 5kg 부사 2개요」 는 「사과 5kg 부사」 2개이고 「사과 3kg 부사 1개요」 는 `option_mismatch` 다(AC-005).
- 대화(`buildOrderSheet`)와 폼(`buildOrderSheetFromForm`) 경로가 같은 함수 `optionUnitTokens(fragment, productName)` 를 쓴다.

### 2.5 폼 주문 열 다시 고르기(REQ-006)

- 정리 도구 상태에 `formOrderColumnsTouched: boolean` 을 둔다.
  - 폼 응답 파일을 새로 고르면 `false` 로 두고 `guessOrderColumns` 로 고른다.
  - 주최자가 주문 열 체크 칸을 하나라도 바꾸면 `true` 다.
  - 상품표 칸 글이 바뀌어 `parseProductTable` 결과가 바뀔 때마다 `repickOrderColumns` 가 `touched` 가 `false` 면 새 상품표로 `guessOrderColumns` 를 다시 부르고 `true` 면 지금 고른 열을 그대로 돌려준다. 상품표가 읽히지 않으면(빈 칸·오류) 빈 상품 목록으로 다시 고른다.
- 알림 문구는 없다(UX-i3-01 form).

### 2.7 분석과 동의(원문 발췌)

- 필수 매개변수가 늘어나는 이벤트는 둘이다: `reconcile_complete` 에 `bank_preset`, `bank_parse_failed` 에 `reason`.
- 매개변수 값은 고정 값뿐이다. 은행 꼴 이름은 id(`kakaobank` 등)이고 열 제목·파일 이름·금액은 담지 않는다(REQ-007).

## 5. ADR-0003 6절 가운데 이 task 의 심볼(원문)

```text
apps/web/lib/bank/presets.ts
  export type BankPresetId = 'kakaobank' | 'tossbank' | 'kb' | 'shinhan' | 'woori' | 'hana' | 'nh'
  export type BankPresetParam = BankPresetId | 'none'
  export interface BankPreset { id: BankPresetId; label: string; nameHeaders: readonly string[]; amountHeaders: readonly string[] }
  export const BANK_PRESETS: readonly BankPreset[]                    // 2.2절 표, 이 순서
  export interface BankPresetMatch { preset: BankPreset; nameColumn: number; amountColumn: number }
  export function normalizeHeader(cell: string): string               // NFC, 모든 공백 제거
  export function matchBankPreset(columns: readonly string[]): BankPresetMatch | null   // 정확히 한 은행만 맞으면
  export function bankPresetParam(match: BankPresetMatch | null): BankPresetParam

apps/web/lib/bank/bank-format.ts                                       // 바뀜
  export type BankFormat = 'csv' | 'xls' | 'xlsx' | 'paste' | 'unknown'
  export const BANK_FILE_ACCEPT = '.csv,.xls,.xlsx'
  export function bankFormatOf(fileName: string | null): BankFormat
  export type BankFailReason = 'encrypted' | 'no_header' | 'no_table' | 'extension' | 'unreadable'
  export const BANK_FAIL_MESSAGE: Readonly<Record<BankFailReason, string>>   // UX-i3-01 3절 다섯 문구
  export function isEncryptedContainer(bytes: ArrayBuffer): boolean   // CFB 서명 + EncryptionInfo·EncryptedPackage 스트림

apps/web/lib/bank/parse-bank.ts                                        // 바뀜
  export type BankTextResult = { ok: true; table: BankTable } | { ok: false; reason: 'no_table' }
  export function parseBankText(text: string): BankTextResult         // CSV·붙여 넣기 공통. findHeaderRow, 없으면 칸 둘 이상인 첫 줄
  export function guessColumns(columns: string[]): ColumnGuess        // 그대로. 화면은 time 만 쓴다

apps/web/lib/bank/read-workbook.ts                                     // 바뀜. import() 로만 부른다
  export type WorkbookFailReason = 'encrypted' | 'no_header' | 'no_table' | 'unreadable'
  export type WorkbookResult = { ok: true; table: BankTable } | { ok: false; reason: WorkbookFailReason }
  export const HEADER_KEYWORDS: readonly string[]                     // 2차 그대로
  export function findHeaderRow(rows: readonly (readonly string[])[]): number | null   // 위 30줄, matchBankPreset 이나 키워드 칸 둘 이상
  export function readBankWorkbook(bytes: ArrayBuffer): WorkbookResult   // 2.3절 2~6 순서

apps/web/lib/bank/bank-input.ts                                        // 새 파일
  export interface BankInput { format: BankFormat; table: BankTable; preset: BankPresetMatch | null; timeColumn: number | null }
  export type BankInputResult = { ok: true; input: BankInput } | { ok: false; format: BankFormat; reason: BankFailReason }
  export function bankInputFromText(text: string, format: 'csv' | 'paste'): BankInputResult
  export function bankInputFromWorkbook(result: WorkbookResult, format: 'xls' | 'xlsx'): BankInputResult
  export function initialColumns(input: BankInput): { name: number | null; amount: number | null }   // 꼴이 없으면 둘 다 null

apps/web/lib/orders/build-order-sheet.ts                               // 바뀜
  export function unitTokens(fragment: string): string[]              // 2차 그대로
  export function optionUnitTokens(fragment: string, productName: string): string[]   // 상품명 안 단위 숫자를 뺀 것(2.4절)
  export function buildOrderSheet(chat: ParsedChat, products: ProductRow[]): OrderSheet          // 시그니처 같음
  export function buildOrderSheetFromForm(table: FormTable, selection: FormSelection, products: ProductRow[]): OrderSheet   // 시그니처 같음

apps/web/lib/form/parse-form.ts                                        // 바뀜
  export function repickOrderColumns(columns: readonly string[], products: readonly ProductRow[], nameColumn: number | null, current: { orderColumns: readonly number[]; touched: boolean }): number[]

apps/web/lib/session/ledger-state.ts                                   // 새 자리(components/ledger/ledger-state.ts 에서 옮김)
  export interface LedgerState { /* 2차 칸 + bankInput: BankInput | null, bankColumnsEdited: boolean, formOrderColumnsTouched: boolean, xlsxDownloadedThisRound: boolean */ }
  export const INITIAL_LEDGER_STATE: LedgerState

apps/web/components/ledger-tool.tsx                                    // 'use client', 바뀜
  export function LedgerTool(): JSX.Element                          // UX-i3-01 Key 요소, 마운트 뒤 prefetchSheetModules
```

분석 이벤트 타입(`bank_parsed`·`bank_preset_recognized`·`bank_columns_edit`·`bank_input_attempt`·`bank_parse_failed`·`bank_encrypted_fail`·`reconcile_complete`)은 TASK-0a 가 `lib/analytics/events.ts` 에 6절대로 완성했다. 이 task 는 그 파일을 고치지 않고 부르기만 한다.

## 6. UX Key 규칙(keys.md 1절 원문 발췌)

- 웹에서는 요소의 `data-ux-key` 속성에 `uxkey:` 를 뗀 값을 단다.
- 묶음 Key(`_section`·`_group`·`_column`·`_columns`·`_notice`·`order_source`·`consent_banner`)는 그 안의 Key 요소를 찾는 범위다. 묶음 안 데이터 행(이름·금액·열 제목)에는 Key 를 달지 않는다. 시험은 묶음 Key 로 범위를 좁힌 뒤 글자로 찾는다.
- 이 레지스트리는 이번 증분의 새 요소와 이번 AC 가 관측하는 기존 요소만 올린다(UXDR-0003). 구현은 이 표에 있는 요소의 `data-ux-key` 를 이 에픽 Key 로 바꿔 달고, 표에 없는 2차 요소(유사 이름 제안·손으로 잇기·금액 확인 필요·미입금 안내 문구·30명 초과 안내·형식 오류·읽는 중 문구·폼 이름 열·처음 안내·개인정보 안내·받은 곳 라벨·가격 안내 등록 완료)는 2차 레지스트리의 Key 를 그대로 둔다.

Key 목록은 `brief.md` 4.1(UX-i3-01 46개)·4.2(UX-i3-02 8개) 표다. 이 task 가 바꿔 다는 기존 요소는 그 가운데 `download_xlsx_button`·`upsell_notice`·`upsell_title`·`upsell_text`·`upsell_button`·`bank_preset` 을 뺀 48개이고, 새 요소 `bank_preset` 은 이 task 가 만들며 나머지 다섯은 TASK-2 가 만든다.

## 7. analytics-spec EVT-03~09(원문)

### EVT-group-buy-order-reconciler-i3-03 거래내역을 읽었다
instruments: MET-group-buy-order-reconciler-i3-03, MET-group-buy-order-reconciler-i3-05; event-name: bank_parsed; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `bank_format`=`csv`|`xls`|`xlsx`|`paste`, `bank_preset`=위 여덟 값.
세는 시점: 거래내역 파일(`ux.group_buy_order_reconciler_i3.01.bank_file`)이나 붙여 넣은 표(`ux.group_buy_order_reconciler_i3.01.bank_paste`)를 읽어 열 고르기가 보일 때 한 거래내역마다 한 번. 은행 꼴을 알아봤어도 대조 전이다. MET-03 인식 비율의 분모이고 조기 중단의 표본 조건이다.

### EVT-group-buy-order-reconciler-i3-04 거래내역의 은행 꼴을 알아봤다(판정용)
instruments: MET-group-buy-order-reconciler-i3-03; event-name: bank_preset_recognized; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: 없음.
세는 시점: `bank_parsed` 를 `bank_preset` 이 `none` 이 아닌 값으로 보낼 때 같은 순간에 한 번(은행 이름 상자 `ux.group_buy_order_reconciler_i3.01.bank_preset` 가 처음 보이는 때). MET-03 인식 비율의 분자, 바꾼 비율의 분모다.

### EVT-group-buy-order-reconciler-i3-05 주최자가 미리 골라 둔 열을 바꿨다
instruments: MET-group-buy-order-reconciler-i3-03; event-name: bank_columns_edit; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `bank_preset`=`kakaobank`|`tossbank`|`kb`|`shinhan`|`woori`|`hana`|`nh`.
세는 시점: 은행 꼴을 알아본 거래내역에서 주최자가 입금자명 열(`ux.group_buy_order_reconciler_i3.01.name_column`)이나 입금액 열(`ux.group_buy_order_reconciler_i3.01.amount_column`) 선택 칸을 미리 고른 열과 다른 열로 처음 바꿨을 때 그 거래내역에서 한 번. 알아본 꼴이 없는 거래내역에서는 보내지 않는다. MET-03 바꾼 비율의 분자다.

### EVT-group-buy-order-reconciler-i3-06 주최자가 거래내역을 넣어 봤다(판정용)
instruments: MET-group-buy-order-reconciler-i3-05; event-name: bank_input_attempt; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: 없음.
세는 시점: `bank_parsed` 나 `bank_parse_failed` 를 보낼 때 같은 순간에 한 번. MET-05 의 분모(hypothesis 의 「`bank_parsed` 나 `bank_parse_failed` 를 낸 고유 사용자」)다.

### EVT-group-buy-order-reconciler-i3-07 거래내역을 읽지 못했다
instruments: MET-group-buy-order-reconciler-i3-05; event-name: bank_parse_failed; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `bank_format`=`csv`|`xls`|`xlsx`|`paste`|`unknown`(확장자가 csv·xls·xlsx 가 아니면 `unknown`), `reason`=`encrypted`|`no_header`|`no_table`|`extension`|`unreadable`(ADR-0003 2.3절, 화면 문구 다섯과 하나씩 맞는다).
세는 시점: 거래내역 오류 문구(`ux.group_buy_order_reconciler_i3.01.bank_error`)를 보일 때마다 한 번. `reason` 의 다른 값은 실패 형식을 가르는 보조로 본다. 2차보다 `reason` 이 늘었다.

### EVT-group-buy-order-reconciler-i3-08 주최자가 입금 대조를 끝냈다
instruments: MET-group-buy-order-reconciler-i3-04; event-name: reconcile_complete; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `bank_format`=`csv`|`xls`|`xlsx`|`paste`, `bank_preset`=위 여덟 값(읽은 거래내역에서 알아본 꼴, 주최자가 열을 바꿔도 그대로), `unmatched_bucket`=`0`|`1-3`|`4-10`|`11+`, `unpaid_bucket`=`0`|`1-3`|`4-10`|`11+`.
세는 시점: 「입금 맞춰 보기」(`ux.group_buy_order_reconciler_i3.01.reconcile_button`)를 눌러 대조 결과가 그 주문표에서 처음 보였을 때 한 번(2차와 같다). MET-04 의 분자다. 2차보다 `bank_preset` 이 늘었다.

### EVT-group-buy-order-reconciler-i3-09 암호 걸린 거래내역 때문에 읽지 못했다(판정용)
instruments: MET-group-buy-order-reconciler-i3-05; event-name: bank_encrypted_fail; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: 없음.
세는 시점: `bank_parse_failed` 를 `reason`=`encrypted` 로 보낼 때 같은 순간에 한 번. MET-05 의 분자다.

`bank_preset` 여덟 값: `kakaobank`|`tossbank`|`kb`|`shinhan`|`woori`|`hana`|`nh`|`none`. 동의 전에는 어떤 이벤트도 보내지 않는다(analytics-spec 2절).
