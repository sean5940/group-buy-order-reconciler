# TASK-1 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1 이 따르는 상류 원문을 옮긴 것이다. 원문과 다르면 원문이 앞선다. 화면 배치·상태·문구·Key 는 Source `brief.md` 4.1(UX-i2-01 원문)·4.3(UXDR-0002)·4.4(DESIGN.md)를 쓴다.

## 1. 출처

| 사본 절 | 원본 경로(Product) | git_blob |
|---|---|---|
| 2·3·4 | epics/group-buy-order-reconciler-i2/test-plan.md 1절 E1·E2, 2절 공통 전제와 TC-001·002·006·009·010, N절 가정 | d31e5593aa742c32ec5351204de8ef69aaa2883e |
| 5 | decisions/adr/0002-increment-2-inputs-and-reminder.md 2.1절(거래내역 제외)·2.2절 옵션 불일치·30명 안내·결과 지키기·2.3절 첫 항목 | ff0b493e86e7c990156980b71e13ff549eab22be |
| 6 | decisions/adr/0002-increment-2-inputs-and-reminder.md 6절 가운데 이 task 의 심볼 | ff0b493e86e7c990156980b71e13ff549eab22be |
| 7 | epics/group-buy-order-reconciler-i2/analytics-spec.md EVT-01~05·15 | 9879268e17b024045394321f080fdef985df9da1 |

표본 파일은 TASK-0a 가 `apps/web/test/fixtures/i2/` 에 머지했다(원문은 `context/TASK-0a.md` 2절).

## 2. 표본 기대값 E1·E2(원문)

**E1. 다섯 대화 형식 공통**(표본 상품표 `fixtures/products.txt`). 사람별 주문표·옵션별 발주 수량·확인 필요 3건은 1차 테스트 계획 1절 「표본 기대값」 의 주문표·확인 필요와 똑같다(주문자 4명, 확정 주문 행 7개, 전체 합계 308,000원, 확인 필요는 최유나 「배 7.5kg 1개요」 상품표에 없는 상품, 정도윤 「한라봉 주세요」 수량 없음, 박서준 「홍로 취소해 주세요」 변경·취소 문장, 시각은 각각 11월 14일 21:20·21:22·21:25). 단위 숫자 규칙(REQ-007)이 들어와도 값이 바뀌지 않는다(N절 가정 A1).
화면 요약의 형식 이름은 다섯 파일에서 차례로 「모바일 txt」「PC txt」「PC csv」「영어 모바일 txt」「영어 PC txt」 이고 요약은 「<형식 이름> 대화, 메시지 12개」 로 시작한다(입장 알림은 메시지가 아니다).

**E2. 폼 응답**(상품표 `fixtures/products.txt`, 이름 열 「이름」, 주문 열 「사과 5kg 부사」「감귤 3kg」「기타 주문」).

| 주문자 | 상품 | 옵션 | 수량 | 금액 |
|---|---|---|---|---|
| 김민지 | 사과 5kg | 부사 | 2 | 64,000원 |
| 김민지 | 감귤 3kg | (없음) | 1 | 15,000원 |
| 김민지 합계 | | | | 79,000원 |
| 박서준 | 한라봉 | 2kg | 1 | 25,000원 |
| 박서준 합계 | | | | 25,000원 |
| 이하늘 | 사과 5kg | 부사 | 1 | 32,000원 |
| 이하늘 합계 | | | | 32,000원 |

- 주문자 3명, 전체 합계 136,000원. 주문자 순서는 응답 행 순서, 한 사람 안 품목 순서는 왼쪽 열부터다(N절 가정 A3).
- 확인 필요 2건: 이하늘 · 열 「감귤 3kg」 · 원문 「2개」 · 수량 없음, 최유나 · 열 「기타 주문」 · 원문 「배 1개」 · 상품표에 없는 상품.
- 이름 칸이 빈 넷째 응답(010-5555-6666)은 주문표에도 확인 필요에도 없다. 빈 자유 주문 칸은 주문도 확인 필요도 아니다(N절 가정 A2).
- 화면 어디에도 없어야 하는 값(고르지 않은 열): `010-1234-5678`·`010-2222-3333`·`010-3333-4444`·`010-5555-6666`·`010-7777-8888`, `망원로`·`호수로`·`센텀로`·`동성로`·`용봉로`, `오후 9:00:00`. 열 제목(「연락처」「배송 주소」「타임스탬프」)은 열 고르기에 보여도 된다.

## 3. TC 원문(이 task 의 tested-by)

공통 전제(따로 적지 않으면): 4절의 인수 시험 빌드, 뷰포트 390×844, 저장소가 빈 브라우저 컨텍스트, `/` 를 처음 열고 동의 배너는 `consent_reject` 로 닫는다. 「1차 표본 주문표」 는 `chat_file` 로 `fixtures/chat-android.txt` 를 고르고 `product_table` 에 `fixtures/products.txt` 내용을 넣고 `process_button` 을 눌러 만든 화면이다.

### TC-group-buy-order-reconciler-i2-001 다섯 대화 형식에서 같은 주문표가 나오고 다른 txt 는 오류다
verifies: AC-group-buy-order-reconciler-i2-001; oracle: integration

- 전제: 공통 전제. 처음 화면에 페이지 제목 「카톡 공구 주문 정리와 입금 확인」 이 보인다(release.json 스모크와 같은 문구).
- 동작: `source_chat` 이 선택된 채 `chat_file` 로 1절 다섯 대화 파일 가운데 하나를 고르고 `product_table` 에 `fixtures/products.txt` 를 넣고 `process_button` 을 누른다. 다섯 파일마다 새로 연 페이지에서 한 번씩 한다. 마지막으로 새 페이지에서 `fixtures/not-kakao.txt` 로 같은 동작을 한다.
- 관측 결과: 다섯 번 모두 요약이 E1 의 그 파일 형식 이름으로 「<형식 이름> 대화, 메시지 12개」 로 시작하고, `order_section` 의 주문자·상품과 옵션·수량·금액 행, 사람별 합계, 전체 합계 308,000원, 옵션별 발주 수량이 E1(1차 기대 주문표)과 같으며, `needs_check_section` 에 「3건」 과 E1 의 세 메시지가 보낸 사람·시각·원문·사유로 보인다. `not-kakao.txt` 에서는 `order_section`·`download_button` 이 없고 `format_error`(`role="alert"`)에 「읽을 수 없는 파일이에요. 카카오톡 대화 내보내기 가운데 모바일 txt(한국어·영어), PC txt(한국어·영어), PC csv 만 읽을 수 있어요.」 가 보이며 포커스가 `chat_file` 에 있다.

### TC-group-buy-order-reconciler-i2-002 폼 응답 CSV 로 사람별 주문표가 나오고 고르지 않은 열 값은 보이지 않는다
verifies: AC-group-buy-order-reconciler-i2-002; oracle: integration

- 전제: 공통 전제.
- 동작: `source_form` 을 고른다. `product_table` 에 `fixtures/products.txt` 를 넣은 뒤 `form_file` 로 `i2/form-responses.csv` 를 고른다. 열 고르기가 보이면 그 상태를 관측하고, `form_order_columns` 안에서 라벨 「기타 주문」 체크 칸을 켠 뒤 `process_button` 을 누른다.
- 관측 결과(열 고르기): 「응답 5개, 열 7개」 가 보인다. `form_name_column` 안 선택 칸 값이 「이름」 이고, `form_order_columns` 안에서 「사과 5kg 부사」·「감귤 3kg」 만 켜져 있으며 「이름」 체크 칸은 없다. 이때 `document.body.innerText` 에 E2 의 「화면 어디에도 없어야 하는 값」 이 하나도 없다.
- 관측 결과(처리 뒤): 요약이 「폼 응답,」 으로 시작한다. `order_section` 에 「주문자 3명」 과 E2 표의 행·사람별 합계·전체 합계 136,000원이 같은 순서로 보인다. `needs_check_section` 에 「2건」 과 E2 의 두 항목이 이름·열 제목·원문·사유로 보인다. `document.body.innerText` 에 E2 의 「화면 어디에도 없어야 하는 값」 이 하나도 없다.

### TC-group-buy-order-reconciler-i2-006 31명 주문표에 30명 초과 안내가 보이고 구독 버튼이 가격 안내를 연다
verifies: AC-group-buy-order-reconciler-i2-006; oracle: integration

- 전제: 공통 전제.
- 동작: `chat_file` 로 `i2/chat-31.txt`, `product_table` 에 `fixtures/products.txt` 를 넣고 `process_button` 을 누른다. 화면을 관측한 뒤 `upgrade_button` 을 누른다. 새로 연 페이지에서 `i2/chat-30.txt` 로 같은 처리를 한다.
- 관측 결과(31명): `order_section` 에 「주문자 31명」 과 주문자01~주문자31 의 행이 모두 있고 `download_button` 이 보이며, `order_section` 위에 `limit_notice` 가 있고 그 안에 `limit_title` 「주문자가 30명을 넘었어요」, `limit_text` 「30명 넘는 회차 정리는 구독으로 열릴 예정이에요. 지금은 주문표와 입금 대조를 그대로 쓸 수 있어요.」, `upgrade_button` 「구독 안내 보기」 가 보인다. `upgrade_button` 을 누르면 주소 경로가 `/pricing/` 이고 `pricing_title` 「가격 안내」 와 `email_input`, 라벨 「구독 출시 알림 받을 이메일」 이 보인다(release.json `/pricing/` 스모크 문구와 같다).
- 관측 결과(30명): 「주문자 30명」 이 보이고 `limit_notice`·`upgrade_button` 이 페이지에 없다.

### TC-group-buy-order-reconciler-i2-009 대화 처리와 내려받기 이벤트가 정해진 매개변수로 난다
verifies: AC-group-buy-order-reconciler-i2-001, AC-group-buy-order-reconciler-i2-008; oracle: integration; observes: EVT-group-buy-order-reconciler-i2-01, EVT-group-buy-order-reconciler-i2-02, EVT-group-buy-order-reconciler-i2-04, EVT-group-buy-order-reconciler-i2-05

- 전제: TC-008 과 같은 빌드·gtag 처리. 각 페이지에서 `consent_accept` 를 누른다(같은 컨텍스트라 둘째 페이지부터는 동의 기록이 남아 배너가 없다).
- 동작: 페이지 1: `i2/chat-pc-ko.csv` 로 TC-001 처리를 하고 `download_button` 을 누른다. 페이지 2: `i2/chat-pc-en.txt` 로 처리한다. 페이지 3: `fixtures/not-kakao.txt` 로 처리한다.
- 관측 결과: 페이지 1 `window.dataLayer` 에 `chat_parsed` 가 정확히 한 번 `{format: 'pc_csv', orders_bucket: '1-10', needs_check_ratio_bucket: '11-30'}`(확정 주문 행 7, 확인 필요 3 ÷ (7 + 3) = 30%), `input_processed` 가 정확히 한 번 `{source: 'chat'}`, 내려받은 뒤 `order_sheet_download` 가 정확히 한 번 `{format: 'csv', people_bucket: '1-10'}` 로 있고 `input_unreadable` 은 없다. 페이지 2 에는 `chat_parsed` 가 `{format: 'en_txt', orders_bucket: '1-10', needs_check_ratio_bucket: '11-30'}` 로 한 번 있다. 페이지 3 에는 `chat_parsed` 가 `{format: 'unknown', orders_bucket: '0', needs_check_ratio_bucket: '0'}`, `input_processed` 가 `{source: 'chat'}`, `input_unreadable` 이 `{source: 'chat'}` 로 각각 정확히 한 번 있고 `order_sheet_download` 는 없다.

### TC-group-buy-order-reconciler-i2-010 폼 응답 처리 이벤트가 정해진 매개변수로 난다
verifies: AC-group-buy-order-reconciler-i2-002, AC-group-buy-order-reconciler-i2-008; oracle: integration; observes: EVT-group-buy-order-reconciler-i2-03, EVT-group-buy-order-reconciler-i2-04, EVT-group-buy-order-reconciler-i2-05

- 전제: TC-009 와 같다.
- 동작: 페이지 1: TC-002 동작 전부. 페이지 2: `source_form` 을 고르고 `product_table` 에 `fixtures/products.txt` 를 넣은 뒤 `form_file` 로 `i2/form-noheader.csv` 를 고른다.
- 관측 결과: 페이지 1 에 `form_parsed` 가 정확히 한 번 `{format: 'form_csv', orders_bucket: '1-10'}`(확정 주문 행 4), `input_processed` 가 정확히 한 번 `{source: 'form'}` 로 있고 `input_unreadable`·`chat_parsed` 는 없다. 페이지 2 에는 파일을 고른 직후 「폼 응답 CSV 에서 열 제목 줄을 찾지 못했어요. 첫 줄이 질문 제목인 CSV 를 넣어 주세요.」 가 보이고 `form_parsed` 가 `{format: 'unknown', orders_bucket: '0'}`, `input_processed` 가 `{source: 'form'}`, `input_unreadable` 이 `{source: 'form'}` 로 각각 정확히 한 번 있다.

인수 시험 빌드(테스트 계획 4절): `test:acceptance` 는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080`·`GA4_MEASUREMENT_ID=G-TESTTC0000` 으로 빌드하고 `SDLC_SITE_URL` 은 넣지 않는다. gtag 스크립트는 route 로 빈 스크립트를 받고 이벤트는 `window.dataLayer` 의 `['event', 이름, 매개변수]` 로 관측한다.

## 4. 테스트 계획 N절 가정(원문 가운데 이 task 몫)

- A1. ADR-0002 2.2절 옵션 불일치 규칙을 글자 그대로 따르면 「사과 5kg 부사 2개요」 의 단위 숫자 `5kg` 이 상품 「사과 5kg」 의 옵션(부사·홍로)에 없어 `option_mismatch` 가 된다. 그러면 1차 AC 동작과 이 계획의 E1·TC-001 기대값, 1차 TC-group-buy-order-reconciler-001·002·004·005 가 모두 깨진다. 이 계획은 「조각의 단위 숫자 가운데 찾은 상품의 상품명 글(같이 맞춘 글)에 들어 있는 것은 옵션 대조와 수량 읽기에서 빼고 상품명의 일부로 본다」 고 가정했다.
- ADR-0002 2.1절 예시의 「2026년 11월 14일 금요일」 은 토요일이다. 표본은 실제 요일(토요일)을 쓴다. PC 날짜 줄 문법이 요일 글자를 검사하지 않기를 권한다.
- A2. 폼 응답의 자유 주문 열 칸이 비면 주문도 확인 필요도 아니다(1차의 주문 낱말 없는 메시지와 같다).
- A3. 폼 응답 주문표의 주문자 순서는 응답 행 순서, 한 사람 안 품목 순서는 고른 주문 열의 왼쪽부터다.

## 5. ADR-0002 2.1·2.2·2.3절(원문 가운데 이 task 몫)

2.1 입력 읽기:

- 글자 풀기: 대화 파일·폼 응답 CSV·거래내역 CSV 는 모두 `decodeText`(6절) 하나로 바이트를 글자로 바꾼다. 앞의 BOM 을 떼고 UTF-8 로 읽어 대체 문자(U+FFFD)가 있으면 `TextDecoder('euc-kr')` 로 다시 읽는다. 1차 `decodeBankFile` 은 이 함수를 부르는 꼴로 남긴다.
- CSV 꼴 풀기는 `parseCsv`(RFC 4180, 쉼표, 따옴표 안 줄바꿈 유지, 완전히 빈 줄 버림) 하나를 대화 csv·폼 응답·거래내역이 함께 쓴다.
- 대화 형식 알아보기(`parseKakaoChat`, REQ-001): 파일 확장자를 보지 않고 글 내용만으로 다섯 문법을 모두 적용해 메시지를 가장 많이 읽은 문법을 그 파일의 형식으로 삼는다. 메시지 수가 같으면 아래 순서가 앞선 것이다. 다섯 모두 0개면 `unknown` 이다(AC-001 오류). 판정 규칙(조각 나누기·변경 취소·상품 찾기·수량)은 ADR-0001 2절 그대로이고 형식마다 다른 것은 메시지 줄 문법뿐이다.
  1. `mobile_txt`(모바일 한국어): ADR-0001 의 Android·iOS 줄 꼴 그대로.
  2. `pc_txt`(PC 한국어, Windows·Mac): 날짜 줄 `--------------- 2026년 11월 14일 금요일 ---------------` 이 그 뒤 메시지의 날짜를 정한다. 메시지 줄은 `[보낸사람] [오후 9:14] 본문` 이다. 머리 줄(방 이름, `저장한 날짜 : …`)은 건너뛴다.
  3. `pc_csv`(PC csv): `parseCsv` 결과의 첫 줄이 열 제목이고 날짜 열(`Date`·`날짜`), 보낸사람 열(`User`·`사용자`·`이름`), 본문 열(`Message`·`메시지`)을 대소문자 무시로 찾는다. 날짜 칸은 `YYYY-MM-DD HH:mm:ss` 다. 영어 설정 csv 도 같은 열 꼴이라 이 형식이다(spec REQ-001).
  4. `en_mobile_txt`(모바일 영어): 메시지 줄은 `<날짜>, <H:MM> <AM|PM>, 보낸사람 : 본문` 꼴이고 `<날짜>` 는 `November 14, 2026`·`Nov 14, 2026`·`2026. 11. 14.`·`11/14/26` 가운데 하나다(날짜와 시각 사이 쉼표는 있어도 없어도 된다). 날짜 머리 줄(`Friday, November 14, 2026`, 대시로 감싼 꼴)은 건너뛴다.
  5. `en_pc_txt`(PC 영어): 날짜 줄 `--------------- Friday, November 14, 2026 ---------------`, 메시지 줄 `[보낸사람] [9:14 PM] 본문`.
  - 어느 형식이든 날짜 꼴로 시작하지 않는 줄은 앞 메시지 본문에 줄바꿈으로 잇고, 날짜 꼴인데 보낸사람 구분(` : ` 나 `] [`)이 없는 알림 줄은 버린다. 날짜 줄이 아직 없어 날짜를 모르는 PC 메시지의 `sentAt` 날짜 부분은 `0000-00-00` 이다.
  - 화면 요약의 형식 이름(「모바일 txt」「PC txt」「PC csv」「영어 모바일 txt」「영어 PC txt」)은 `CHAT_FORMAT_LABEL`, 분석 매개변수 값은 `chatFormatParam` 이 정한다. 영어 두 형식은 매개변수에서 `en_txt` 하나로 모인다(UX-i2-01 Notes 의 대응 질문을 여기서 닫는다).
- 폼 응답 CSV(REQ-002):
  - `parseFormCsv` 는 `parseCsv` 결과의 첫 줄을 열 제목 줄로 삼는다. 비지 않은 칸이 둘 이상이어야 하고 아니면 `{ok: false}` 다(UX 「폼 형식 오류」). 응답 행이 0개인 파일은 오류가 아니라 「폼 주문 0건」 이다.
  - 열은 이름이 아니라 0부터 센 번호로 고른다(같은 제목의 열이 둘이어도 갈린다).
  - `guessNameColumn` 은 제목에 「이름」「닉네임」「대화명」 이 든 첫 열이다. `guessOrderColumns` 는 `quantityColumnProduct` 가 상품표 행을 돌려주는 열만 고른다(상품표가 비면 빈 배열).
  - `quantityColumnProduct`: 열 제목과 상품표 행의 「상품명 + 옵션」 을 NFC 로 맞추고 공백을 모두 뺀 뒤 같으면 그 행이다. 옵션이 빈 행은 상품명만 견준다. 수량 열 칸은 비었거나 `0` 이면 주문 없음, 1 이상의 정수면 그 수량, 그 밖의 글이면 `no_quantity` 확인 필요다.
  - 그 밖의 고른 주문 열은 칸 글을 그 행 주문자의 메시지 한 개로 보고 1차 판정 규칙(2.3절 수정 포함)으로 읽는다. 확인 필요 항목은 `sender` 가 이름 칸 값, `column` 이 열 제목, `text` 가 칸 원문, `sentAt` 은 빈 문자열이다.
  - 이름 칸이 빈 응답 행은 건너뛴다.
  - `buildOrderSheetFromForm` 은 고른 이름 열과 주문 열의 칸만 읽는다. 고르지 않은 열의 값은 `OrderSheet` 에 들어가지 않으므로 화면 어디에도 그려질 수 없다(AC-002). 열 고르기 화면은 `FormTable.columns` 만 그린다.

2.2 가운데:

- 옵션 불일치(REQ-007, `buildOrderSheet`·`buildOrderSheetFromForm` 공통):
  - 단위 붙은 숫자는 `\d+(?:\.\d+)?\s*(kg|㎏|g|mg|ml|㎖|l|ℓ|리터|키로|킬로|개입|입|구)`(라틴 단위는 대소문자 무시, 뒤에 글자가 바로 이어지면 단위로 보지 않는다)이다.
  - 견줄 때는 공백을 빼고 소문자로 바꾸며 `㎏`·`키로`·`킬로` 를 `kg`, `ℓ`·`리터` 를 `l`, `㎖` 를 `ml` 로 맞춘다.
  - 조각에서 상품을 찾은 뒤 조각에 단위 숫자가 있고 그 값이 상품표에서 그 상품명의 어느 행 옵션(같이 맞춘 글)에도 들어 있지 않으면 행이 하나뿐이어도 확정하지 않고 `option_mismatch` 확인 필요로 보낸다. 옵션이 빈 행만 있는 상품도 같다.
  - 수량을 읽기 전에 단위 숫자를 모두 지워 수량으로 읽지 않는다.
- 30명 안내(REQ-006): `overFreeLimit(sheet)` 은 주문자가 `FREE_LIMIT_PEOPLE`(30)보다 많을 때 참이다. 막는 코드는 없다. 「구독 안내 보기」 는 `next/link` 로 `LIMIT_PRICING_HREF` = `/pricing/?from=limit_30` 에 간다. 가격 안내는 `pricingTrigger(location.search)` 로 `limit_30`·`nav` 를 가르고 화면은 같다.
- 결과 지키기: 정리 도구의 입력·결과·잇기·안내 문구 상태는 모듈 범위 메모리 저장소(`lib/session/ledger-store.ts`, `useSyncExternalStore`)에 둔다. 가격 안내로 갔다가 `next/link`·브라우저 뒤로 가기로 돌아와도 같은 탭이면 그대로다(UX-i2-01 5절). localStorage·IndexedDB·URL 에는 쓰지 않고 새로고침하면 사라진다(1차와 같다).

2.3 첫 항목:

- 측정 ID 는 1차와 같이 빌드 때 환경 변수 `GA4_MEASUREMENT_ID`(release.json `analytics.measurement_env`)로 받고 코드에 값을 적지 않는다. 동의 배너에서 「허용」 을 누르기 전에는 gtag 스크립트를 넣지 않고 어떤 이벤트도 보내지 않는다. 「허용 안 함」 이면 끝까지 보내지 않는다(ADR-0001 2절 그대로).

## 6. ADR-0002 6절 가운데 이 task 의 심볼(원문)

```text
apps/web/lib/text/decode.ts                                            // 새 파일
  export function decodeText(bytes: ArrayBuffer): string              // BOM 제거, UTF-8 → U+FFFD 가 있으면 EUC-KR

apps/web/lib/csv/parse-csv.ts                                          // 새 파일
  export function parseCsv(text: string): string[][]                  // RFC 4180, 따옴표 안 줄바꿈 유지, 빈 줄 버림

apps/web/lib/chat/parse-kakao.ts                                       // 바뀜
  export type ChatFormat = 'mobile_txt' | 'pc_txt' | 'pc_csv' | 'en_mobile_txt' | 'en_pc_txt' | 'unknown'
  export interface ChatMessage { sender: string; sentAt: string /* 'YYYY-MM-DDTHH:mm', 날짜를 모르면 '0000-00-00T…' */; text: string; line: number }
  export interface ParsedChat { format: ChatFormat; messages: ChatMessage[] }
  export function parseKakaoChat(text: string): ParsedChat           // 다섯 문법 중 메시지가 가장 많은 것
  export const CHAT_FORMAT_LABEL: Readonly<Record<Exclude<ChatFormat, 'unknown'>, string>>   // '모바일 txt' | 'PC txt' | 'PC csv' | '영어 모바일 txt' | '영어 PC txt'
  export type ChatFormatParam = 'mobile_txt' | 'pc_txt' | 'pc_csv' | 'en_txt' | 'unknown'
  export function chatFormatParam(format: ChatFormat): ChatFormatParam

apps/web/lib/form/parse-form.ts                                        // 새 파일
  export interface FormTable { columns: string[]; rows: string[][] }
  export type FormParseResult = { ok: true; table: FormTable } | { ok: false }
  export function parseFormCsv(text: string): FormParseResult
  export function guessNameColumn(columns: readonly string[]): number | null          // 이름·닉네임·대화명
  export function quantityColumnProduct(title: string, products: readonly ProductRow[]): ProductRow | null
  export function guessOrderColumns(columns: readonly string[], products: readonly ProductRow[], nameColumn: number | null): number[]

apps/web/lib/orders/build-order-sheet.ts                               // 바뀜
  export type NeedsCheckReason = 'unknown_product' | 'no_quantity' | 'change_or_cancel' | 'option_mismatch'
  export interface NeedsCheckItem { sender: string; sentAt: string; text: string; reason: NeedsCheckReason; column?: string /* 폼 응답 열 제목 */ }
  export interface FormSelection { nameColumn: number; orderColumns: readonly number[] }
  export function buildOrderSheet(chat: ParsedChat, products: ProductRow[]): OrderSheet          // 시그니처 같음, 2.2절 옵션 불일치 규칙
  export function buildOrderSheetFromForm(table: FormTable, selection: FormSelection, products: ProductRow[]): OrderSheet   // messageCount = 응답 행 수
  export function unitTokens(fragment: string): string[]                                         // 맞춘 단위 숫자, 예 ['3kg']

apps/web/lib/limits.ts                                                 // 새 파일
  export const FREE_LIMIT_PEOPLE = 30
  export const LIMIT_PRICING_HREF = '/pricing/?from=limit_30'
  export function overFreeLimit(sheet: OrderSheet): boolean           // orderers.length > 30

apps/web/lib/session/ledger-store.ts                                   // 새 파일. 모듈 범위 메모리만
  export interface LedgerState { /* 입력·주문표·거래내역·잇기·안내 문구·꼬리말·한도 진입 표지 */ }
  export function useLedgerStore(): [LedgerState, (update: (prev: LedgerState) => LedgerState) => void]
  export function resetLedgerStore(): void
```

`lib/analytics/events.ts` 의 이벤트 타입·버킷 함수는 TASK-0a 가 6절 그대로 완성했다. 이 task 는 `track` 에 넘기기만 한다.

## 7. analytics-spec 이벤트(원문 가운데 이 task 몫)

### EVT-group-buy-order-reconciler-i2-01 주최자가 주문표 CSV 를 내려받았다
매개변수: `format`=`csv`, `people_bucket`=`1-10`|`11-30`|`31+`(주문표 주문자 수). 대화·폼 어느 입력에서 만든 주문표든 같다.
세는 시점: 「주문표 CSV 내려받기」(`ux.group_buy_order_reconciler_i2.01.download_button`)를 눌러 브라우저가 파일을 내려준 직후 누를 때마다 한 번.

### EVT-group-buy-order-reconciler-i2-02 주최자가 대화 파일 처리를 끝냈다
매개변수: `format`=`mobile_txt`|`pc_txt`|`pc_csv`|`en_txt`|`unknown`(영어 모바일 txt 와 영어 PC txt 는 `en_txt`), `orders_bucket`=`0`|`1-10`|`11-30`|`31+`(확정 주문 행 수), `needs_check_ratio_bucket`=`0`|`1-10`|`11-30`|`31+`(확인 필요 메시지 수 ÷ (확정 주문 메시지 수 + 확인 필요 메시지 수)의 백분율. 1차와 같다).
세는 시점: 「카톡 대화」 로 「주문표 만들기」(`ux.group_buy_order_reconciler_i2.01.process_button`)를 눌러 처리가 끝났을 때 결과(주문표·주문 0건·형식 오류)와 상관없이 한 번. 상품표 오류로 대화를 읽기 전에 멈추면 보내지 않는다.

### EVT-group-buy-order-reconciler-i2-03 주최자가 폼 응답 CSV 처리를 끝냈다
매개변수: `format`=`form_csv`|`unknown`(열 제목 줄을 찾지 못하면 `unknown`), `orders_bucket`=`0`|`1-10`|`11-30`|`31+`.
세는 시점: 「폼 응답 CSV」 로 파일을 넣고 「주문표 만들기」 를 눌러 처리가 끝났을 때 한 번. 열 제목 줄을 찾지 못한 파일은 파일을 넣는 순간(폼 형식 오류를 보일 때) 한 번 보낸다.

### EVT-group-buy-order-reconciler-i2-04 주최자가 주문 입력 처리를 끝냈다(판정용)
매개변수: `source`=`chat`|`form`.
세는 시점: `chat_parsed` 나 `form_parsed` 를 보낼 때마다 같은 순간에 한 번.

### EVT-group-buy-order-reconciler-i2-05 주최자가 넣은 주문 입력을 읽지 못했다(판정용)
매개변수: `source`=`chat`|`form`.
세는 시점: `chat_parsed`·`form_parsed` 의 `format` 이 `unknown` 일 때 같은 순간에 한 번.

### EVT-group-buy-order-reconciler-i2-15 주최자가 30명 한도 안내의 구독 버튼을 눌렀다
매개변수: 없음.
세는 시점: 「구독 안내 보기」(`ux.group_buy_order_reconciler_i2.01.upgrade_button`)를 누를 때마다 가격 안내로 가기 전에 한 번.

모든 매개변수 값은 위 고정 값 가운데 하나다. 대화명·입금자명·폼 응답 칸·메시지 원문·금액·안내 문구 글·이메일·파일 이름은 어떤 매개변수에도 담지 않는다(REQ-008, AC-008).
