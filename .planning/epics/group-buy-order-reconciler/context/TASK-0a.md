# TASK-0a 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 원문을 옮긴 사본이다. 사본마다 원본 경로와 입력 매니페스트의 해시를 적었다.
UX Key 51개의 전체 표는 Source `.planning/epics/group-buy-order-reconciler/brief.md` 4.1·4.2 절 UXKEY 표에 있다(원본 Product `epics/group-buy-order-reconciler/ux/keys.md`, git_blob f3ee50671fcd0dded94ff5dadede164d590ad3c2). UX-01 42개, UX-02 9개다.

## 1. 테스트 계획 머리말과 1절 범위와 전략(표본 파일·기대값 포함)

- 원본: Product `epics/group-buy-order-reconciler/test-plan.md` 머리말·1절
- git_blob: 2f77dac998c804e400e57454bd68c37c32d7d82f

코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `test('TC-group-buy-order-reconciler-001 표본 대화로 사람별 주문표', ...)`.

- lite 경로라 AC 마다 TC 하나를 같은 번호로 둔다(TC-001~008 이 AC-001~008). 그 뒤 TC-009~012 는 지표 이벤트(EVT)가 실제로 나는지와 동의 규칙을 본다. 이벤트 매개변수가 정해진 값뿐이라는 것은 AC-007 의 일부라 이 넷도 AC-007 을 검증한다.
- 모든 TC 는 integration 이다. 정적 내보내기 빌드(`apps/web/out/`)를 띄운 브라우저에서 Playwright 가 사용자처럼 파일을 넣고 누르고, 화면 글자·내려받은 파일 바이트·브라우저 요청 기록·`window.dataLayer` 를 관측한다. 화면 요소는 ADR-0001 6절대로 `data-ux-key` 속성(keys.md 의 Key 에서 `uxkey:` 를 뗀 값)으로 찾는다. 묶음 Key 안의 데이터 행은 묶음으로 범위를 좁힌 뒤 글자로 찾는다(keys.md 1절).
- device_manual TC 는 없다. 네트워크 요청 차단·기록, 내려받은 파일, 이벤트 매개변수는 모두 브라우저 자동화로 관측할 수 있다(design-engineer-14). 운영 배포 뒤에만 볼 수 있는 TC 도 없다. 사전 등록은 Firestore 에뮬레이터로 본다.
- 해석·대조·CSV 순수 함수(`parseKakaoChat`·`buildOrderSheet`·`reconcile`·`orderSheetCsv` 등)의 세부 규칙 시험은 구현 task 가 단위 시험으로 둔다(CIC-0003). 이 계획의 TC 는 AC 결과만 본다.
- `baseline: green` TC 는 없다. 새 앱이라 모든 TC 는 구현 전 red 다.

### 표본 파일

AC-001·AC-005 가 「S3 테스트 계획이 정한 표본」 이라고 한 파일이다. `apps/web/test/fixtures/` 에 아래 내용 그대로 둔다(줄 끝 LF, 인코딩은 따로 적은 것 말고 UTF-8). 이름·금액은 지어낸 예시다.

`products.txt`(표본 상품표):

```text
사과 5kg, 부사, 32000
사과 5kg, 홍로, 30000
감귤 3kg, 15000
한라봉, 2kg, 25000
```

`chat-android.txt`(표본 대화, Android 꼴):

```text
공구방 님과 카카오톡 대화
저장한 날짜 : 2026-11-14 22:10:00

2026년 11월 14일 오후 9:00, 공구방장 : 오늘 공구 주문 받아요
2026년 11월 14일 오후 9:02, 김민지 : 사과 5kg 부사 2개요
2026년 11월 14일 오후 9:05, 박서준 : 홍로 1박스 부탁드려요
2026년 11월 14일 오후 9:07, 김민지 : 감귤 3kg 1개 추가할게요
2026년 11월 14일 오후 9:10, 이하늘 : 한라봉 2kg 3개, 감귤 3kg 두 개
2026년 11월 14일 오후 9:12, 박서준 : 사과 부사 1개
2026년 11월 14일 오후 9:14, 김민지 : 사과 5kg 부사 1개 더요
2026년 11월 14일 오후 9:20, 최유나 : 배 7.5kg 1개요
2026년 11월 14일 오후 9:22, 정도윤 : 한라봉 주세요
2026년 11월 14일 오후 9:25, 박서준 : 홍로 취소해 주세요
2026년 11월 14일 오후 9:30, 이하늘 : 감사합니다~ 입금했어요
2026년 11월 14일 오후 9:31, 최유나님이 들어왔습니다.
2026년 11월 14일 오후 9:35, 최유나 : 주문할게요
감귤 3kg 2개
```

`chat-ios.txt`(표본 대화, iOS 꼴): `chat-android.txt` 와 머리 두 줄과 메시지·순서가 같고 날짜 머리만 `2026. 11. 14. 오후 9:02, 김민지 : 사과 5kg 부사 2개요` 꼴이다. 기대값도 같다.

`not-kakao.txt`(지원하지 않는 txt):

```text
장보기 목록
사과 2개
우유 1개
```

`bank.csv`(표본 거래내역, UTF-8)와 같은 내용을 EUC-KR 로 인코딩한 `bank-euckr.csv`:

```text
거래일시,보낸분,입금액,출금액,잔액
2026-11-14 21:40,김민지,111000,0,1111000
2026-11-14 21:45,박서준,30000,0,1141000
2026-11-14 21:47,박서준,10000,0,1151000
2026-11-14 21:50,이 하늘,105000,0,1256000
2026-11-14 21:52,최유나엄마,30000,0,1286000
2026-11-14 21:55,정도윤,25000,0,1311000
2026-11-14 22:00,쿠팡,0,50000,1261000
```

### 표본 기대값

표본 대화와 표본 상품표의 기대 주문표(주문자 순서는 첫 주문 메시지 순서, 품목 순서는 그 사람이 처음 주문한 순서):

| 주문자 | 상품 | 옵션 | 수량 | 금액 |
|---|---|---|---|---|
| 김민지 | 사과 5kg | 부사 | 3 | 96,000원 |
| 김민지 | 감귤 3kg | (없음) | 1 | 15,000원 |
| 김민지 합계 | | | | 111,000원 |
| 박서준 | 사과 5kg | 홍로 | 1 | 30,000원 |
| 박서준 | 사과 5kg | 부사 | 1 | 32,000원 |
| 박서준 합계 | | | | 62,000원 |
| 이하늘 | 한라봉 | 2kg | 3 | 75,000원 |
| 이하늘 | 감귤 3kg | (없음) | 2 | 30,000원 |
| 이하늘 합계 | | | | 105,000원 |
| 최유나 | 감귤 3kg | (없음) | 2 | 30,000원 |
| 최유나 합계 | | | | 30,000원 |

- 주문자 4명, 확정 주문 행 7개, 확정 주문 메시지 7개(9:02·9:05·9:07·9:10·9:12·9:14·9:35), 전체 합계 308,000원.
- 옵션별 발주 수량(순서는 보지 않는다): 사과 5kg 부사 4, 사과 5kg 홍로 1, 감귤 3kg 5, 한라봉 2kg 3.
- 확인 필요 3건(순서는 메시지 순서): 최유나 「11월 14일 21:20」 「배 7.5kg 1개요」 사유 「상품표에 없는 상품」, 정도윤 「11월 14일 21:22」 「한라봉 주세요」 사유 「수량 없음」, 박서준 「11월 14일 21:25」 「홍로 취소해 주세요」 사유 「변경·취소 문장」.
- 공구방장의 9:00 메시지, 이하늘의 9:30 메시지, 9:31 입장 알림, 최유나 9:35 메시지의 첫 줄 「주문할게요」 는 주문표에도 확인 필요에도 없다.

표본 거래내역의 기대 대조 결과(입금자명 열 「보낸분」, 입금액 열 「입금액」):

| 묶음 | 행 |
|---|---|
| 주인 없는 입금 | 최유나엄마 30,000원, 정도윤 25,000원 |
| 금액 불일치 | 박서준 주문 62,000원, 입금 40,000원, 22,000원 덜 냄 |
| 미입금 | 최유나 30,000원 |
| 입금 완료 | 김민지, 이하늘(입금자명 「이 하늘」 은 공백을 빼면 같다) |

- 쿠팡 행은 입금액이 0 이라 어느 묶음에도 없다.

## 2. 테스트 계획 2절 테스트 케이스(전문)

- 원본: Product `epics/group-buy-order-reconciler/test-plan.md` 2절
- git_blob: 2f77dac998c804e400e57454bd68c37c32d7d82f

### TC-group-buy-order-reconciler-001 표본 대화로 사람별 주문표가 나온다
verifies: AC-group-buy-order-reconciler-001; oracle: integration

- 전제: `/` 를 처음 연다. 동의 배너는 「허용 안 함」 으로 닫는다.
- 동작: 처음 화면에 제목 「카톡 공구 주문 정리와 입금 확인」 이 보이는지 본다. `chat_file` 로 `chat-android.txt` 를 고르고 `product_table` 에 `products.txt` 내용을 넣고 `process_button` 을 누른다. 새로 연 페이지에서 `chat-ios.txt` 로 같은 동작을 한 번 더 한다.
- 관측 결과: 두 번 모두 `order_section` 안에 「사람별 주문표」, 「주문자 4명」 이 보이고, 1절 기대 주문표의 주문자·상품과 옵션·수량·금액 행이 같은 순서로 보인다. 사람별 「합계」 가 그 사람 행 금액의 합(111,000원·62,000원·105,000원·30,000원)이고 「전체 합계」 가 308,000원이다. 「옵션별 발주 수량」 이 1절 네 줄과 같다.

### TC-group-buy-order-reconciler-002 확정할 수 없는 메시지가 원문과 함께 「확인 필요」에 보인다
verifies: AC-group-buy-order-reconciler-002; oracle: integration

- 전제: TC-001 과 같은 입력(`chat-android.txt`, `products.txt`)으로 처리한 화면.
- 동작: `needs_check_section` 을 읽는다.
- 관측 결과: 「확인 필요」 와 「3건」 이 보이고 1절의 세 메시지가 보낸 사람·시각·원문·사유 칩으로 하나씩 보인다. `order_section` 에 정도윤 행과 「배」 가 든 행이 없고, 박서준 행은 취소 문장과 상관없이 홍로 1·부사 1 그대로다(확인 필요 메시지는 주문표 행을 더하지도 빼지도 않는다).

### TC-group-buy-order-reconciler-003 지원하지 않는 txt 는 오류와 지원 형식이 보인다
verifies: AC-group-buy-order-reconciler-003; oracle: integration

- 전제: `/` 를 처음 연다.
- 동작: `chat_file` 로 `not-kakao.txt` 를 고르고 `product_table` 에 `products.txt` 내용을 넣고 `process_button` 을 누른다.
- 관측 결과: `format_error`(`role="alert"`)에 「읽을 수 없는 파일이에요. 카카오톡 모바일 대화 내보내기 txt(Android·iOS, 한국어 설정)만 읽을 수 있어요.」 가 보이고 `order_section`·`download_button` 이 페이지에 없다. 포커스가 `chat_file` 에 있다.

### TC-group-buy-order-reconciler-004 내려받은 CSV 에 사람별 행과 옵션별 합계가 있다
verifies: AC-group-buy-order-reconciler-004; oracle: integration

- 전제: TC-001 의 Android 입력으로 만든 주문표.
- 동작: `download_button` 을 누르고 Playwright download 이벤트로 파일을 받는다.
- 관측 결과: 파일 이름이 `공구주문표_<오늘 YYYYMMDD>.csv` 다. 바이트가 `EF BB BF` 로 시작하고 줄 끝은 CRLF 다. BOM 뒤 내용이 아래 첫 묶음과 정확히 같고, 빈 줄 하나 뒤 둘째 묶음은 머리 줄이 `상품,옵션,발주 수량` 이고 나머지 네 줄이 순서와 상관없이 아래 넷과 같다.

```text
주문자,상품,옵션,수량,금액
김민지,사과 5kg,부사,3,96000
김민지,감귤 3kg,,1,15000
박서준,사과 5kg,홍로,1,30000
박서준,사과 5kg,부사,1,32000
이하늘,한라봉,2kg,3,75000
이하늘,감귤 3kg,,2,30000
최유나,감귤 3kg,,2,30000
```

```text
사과 5kg,부사,4
사과 5kg,홍로,1
감귤 3kg,,5
한라봉,2kg,3
```

### TC-group-buy-order-reconciler-005 표본 거래내역을 넣으면 네 갈래로 나뉜다
verifies: AC-group-buy-order-reconciler-005; oracle: integration

- 전제: TC-001 의 Android 입력으로 만든 주문표.
- 동작: `bank_file` 로 `bank.csv` 를 고른다. `name_column`·`amount_column` 안의 선택 칸이 각각 「보낸분」·「입금액」 이 아니면 그 값으로 고른다. `reconcile_button` 을 누른다. 새로 연 페이지에서 `bank-euckr.csv` 로 같은 동작을 한 번 더 한다.
- 관측 결과: 두 번 모두 `reconcile_section` 의 네 묶음이 1절 기대 대조 결과와 같다. `unmatched_group` 에 최유나엄마·정도윤 행과 각 금액, `mismatch_group` 에 박서준과 「주문 62,000원」·「입금 40,000원」·「22,000원 덜 냄」, `unpaid_group` 에 최유나, `paid_group` 에 김민지·이하늘이 보이고 쿠팡은 어느 묶음에도 없다.

### TC-group-buy-order-reconciler-006 주인 없는 입금을 미입금 주문자에게 이으면 상태가 바뀐다
verifies: AC-group-buy-order-reconciler-006; oracle: integration

- 전제: TC-005 의 `bank.csv` 대조 결과 화면. 두 경우를 각각 새로 연 페이지에서 그 화면까지 간 뒤 한다.
- 동작 가: 최유나엄마 행의 `link_button` 을 누르고 `link_picker` 에서 최유나를 고른 뒤 `link_confirm` 을 누른다.
- 관측 결과 가: `unmatched_group` 에 최유나엄마 행이 없고 정도윤 행만 남는다. 최유나가 `unpaid_group` 에서 빠져 `paid_group` 에 「손으로 이음」 과 함께 보인다. `unpaid_group` 은 0건이라 페이지에 없다.
- 동작 나: 정도윤 행의 `link_button` 을 누르고 `link_picker` 에서 최유나를 고른 뒤 `link_confirm` 을 누른다.
- 관측 결과 나: `unmatched_group` 에 정도윤 행이 없다. 최유나가 `unpaid_group` 에서 빠져 `mismatch_group` 에 「주문 30,000원」·「입금 25,000원」·「5,000원 덜 냄」 과 「손으로 이음」 으로 보인다.

### TC-group-buy-order-reconciler-007 처리 중 파일 내용이 네트워크로 나가지 않는다
verifies: AC-group-buy-order-reconciler-007; oracle: integration

- 전제: 측정 ID 를 넣어 빌드한 앱(4절). gtag 스크립트 요청은 Playwright route 로 빈 스크립트를 돌려준다(밖으로 나가지 않는다). `page.on('request')` 로 모든 요청의 URL 과 본문을 기록한다. 동의 배너에서 `consent_accept` 를 누른다.
- 동작: TC-001(Android 입력) → TC-004(내려받기) → TC-005(`bank.csv` 대조) → TC-006 동작 가를 한 페이지에서 끝까지 한다.
- 관측 결과: 기록된 모든 요청의 URL·본문에 다음 문자열이 하나도 없다: 대화명·입금자명(김민지·박서준·이하늘·최유나·정도윤·최유나엄마·공구방장), 메시지 원문 조각(「사과 5kg 부사 2개요」·「홍로 취소해 주세요」·「배 7.5kg 1개요」), 금액 문자열(`111000`·`111,000`·`308000`·`308,000`·`96000`·`62000`). `window.dataLayer` 의 이벤트 항목(`['event', 이름, 매개변수]`)마다 매개변수 값이 모두 analytics-spec 1절에 적은 고정 값 가운데 하나다.

### TC-group-buy-order-reconciler-008 가격 안내에서 이메일을 내면 등록 완료가 보인다
verifies: AC-group-buy-order-reconciler-008; oracle: integration

- 전제: Firestore 에뮬레이터(`demo-gonggu-jangbu`)와 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 으로 빌드한 앱(4절). `/pricing/` 을 연다. 에뮬레이터 `preregistrations` 는 비어 있다.
- 동작 가: `email_input` 에 `tc008@example.com` 을 넣고 `submit_button` 을 누른다.
- 관측 결과 가: `done_message` 에 「등록했어요. 구독이 열리면 이 주소로 알려 드릴게요.」 가 보인다. 에뮬레이터 REST(`Authorization: Bearer owner`)로 읽은 `preregistrations` 에 `email` 이 `tc008@example.com`, `source` 가 `pricing` 인 문서가 하나 있다.
- 동작 나: 새로 연 `/pricing/` 에서 `email_input` 에 `tc008@` 를 넣고 `submit_button` 을 누른다.
- 관측 결과 나: `email_error` 에 「이메일 형식이 맞지 않아요. name@example.com 처럼 적어 주세요.」 가 보이고 `done_message` 가 없으며, 그 동안 사전 등록 수신처(에뮬레이터 `.../documents/preregistrations`)로 간 요청이 하나도 없다.

### TC-group-buy-order-reconciler-009 대화 처리와 내려받기 이벤트가 정해진 매개변수로 한 번씩 난다
verifies: AC-group-buy-order-reconciler-007; oracle: integration; observes: EVT-group-buy-order-reconciler-02, EVT-group-buy-order-reconciler-01

- 전제: TC-007 과 같은 빌드·gtag 처리. `consent_accept` 를 누른다.
- 동작: TC-001(Android 입력)을 하고 `download_button` 을 누른다. 새로 연 페이지에서 동의 상태 그대로 TC-003(`not-kakao.txt`)을 한다.
- 관측 결과: 첫 페이지 `window.dataLayer` 에 `chat_parsed` 가 정확히 한 번, 매개변수 `{format: 'mobile_txt', orders_bucket: '1-10', needs_check_ratio_bucket: '11-30'}`(확정 주문 행 7, 확인 필요 3 ÷ (7 + 3) = 30%)로 있고, 내려받은 뒤 `order_sheet_download` 가 정확히 한 번 `{format: 'csv', people_bucket: '1-10'}` 로 있다. 둘째 페이지에는 `chat_parsed` 가 `{format: 'unknown', orders_bucket: '0', needs_check_ratio_bucket: '0'}` 로 한 번 있고 `order_sheet_download` 는 없다.

### TC-group-buy-order-reconciler-010 입금 대조와 거래내역 실패 이벤트가 정해진 매개변수로 난다
verifies: AC-group-buy-order-reconciler-007; oracle: integration; observes: EVT-group-buy-order-reconciler-03, EVT-group-buy-order-reconciler-04

- 전제: TC-007 과 같은 빌드·gtag 처리. `consent_accept` 를 누르고 TC-001(Android 입력)으로 주문표를 만든다.
- 동작: `bank_paste` 에 `오늘 저녁 입금 확인 부탁` 한 줄을 붙여 넣는다. 그다음 `bank_file` 로 `bank.csv` 를 골라 `reconcile_button` 을 누르고, 한 번 더 누르고, TC-006 동작 가를 한다.
- 관측 결과: 붙여 넣은 뒤 「거래내역에서 표를 찾지 못했어요. CSV 파일이나 은행 앱에서 복사한 표를 넣어 주세요.」 가 보이고 `bank_parse_failed` 가 `{bank_format: 'pasted_table'}` 로 한 번 난다. 대조 뒤 `reconcile_complete` 가 `{bank_format: 'csv_file', unmatched_bucket: '1-3'}`(주인 없는 입금 2건)로 정확히 한 번 있고, 다시 누르거나 손으로 이은 뒤에도 더 늘지 않는다.

### TC-group-buy-order-reconciler-011 가격 안내 열람과 사전 등록 이벤트가 난다
verifies: AC-group-buy-order-reconciler-007, AC-group-buy-order-reconciler-008; oracle: integration; observes: EVT-group-buy-order-reconciler-05, EVT-group-buy-order-reconciler-06

- 전제: TC-007 과 TC-008 을 함께 갖춘 빌드(측정 ID 와 에뮬레이터 주소)와 gtag 처리, Firestore 에뮬레이터. `/` 에서 `consent_accept` 를 누른 뒤 `pricing_link` 로 `/pricing/` 에 간다.
- 동작: `pricing_title` 이 보이면 `email_input` 에 `tc008@` 를 넣고 `submit_button` 을 누른다. 이어서 칸을 `tc011@example.com` 으로 고쳐 다시 누른다.
- 관측 결과: `pricing_view` 가 `{trigger: 'nav'}` 로 정확히 한 번 있다. 형식 오류 뒤에는 `preregister_submit` 이 없고, `done_message` 가 보인 뒤 `preregister_submit` 이 정확히 한 번 있으며 그 매개변수에 값이 하나도 없다(이메일 문자열이 dataLayer 어디에도 없다).

### TC-group-buy-order-reconciler-012 동의 전이나 거절 뒤에는 GA4 를 부르지 않는다
verifies: AC-group-buy-order-reconciler-007; oracle: integration

- 전제: TC-007 과 같은 빌드. 요청 기록을 켜고 저장소가 빈 브라우저 컨텍스트로 `/` 를 연다.
- 동작: 배너를 누르지 않은 채 TC-001(Android 입력)과 내려받기를 한다. 그다음 `consent_reject` 를 누르고 `bank.csv` 로 대조를 한 뒤 `pricing_link` 로 `/pricing/` 에 간다.
- 관측 결과: 동작 내내 `googletagmanager.com`·`google-analytics.com` 으로 간 요청이 하나도 없고 `window.dataLayer` 에 이벤트 항목이 없다. 거절 뒤 localStorage `gonggu-jangbu.consent` 가 `reject` 이고 `/pricing/` 에서 배너가 다시 뜨지 않는다.

## 3. 테스트 계획 4절 실행 환경

- 원본: Product `epics/group-buy-order-reconciler/test-plan.md` 4절
- git_blob: 2f77dac998c804e400e57454bd68c37c32d7d82f

- 테스트 루트: Playwright 시험은 `apps/web/e2e/`, vitest 인수 시험은 `apps/web/test/acceptance/`, 표본 파일은 `apps/web/test/fixtures/` 다(ADR-0001 7절 CIC-0003·0005 의 제외 경로와 같다). 이 계획의 TC 는 모두 Playwright 라 `apps/web/e2e/*.spec.ts` 에 있고 테스트 이름 앞머리가 TC-ID 다.
- 실행: CIC-0005 명령(`npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`). `test:acceptance` 의 빌드는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 과 함께 `GA4_MEASUREMENT_ID=G-TESTTC0000`(시험용 가짜 값)을 넣는다. 측정 ID 가 비면 `track` 이 아무 일도 하지 않아 TC-007·009~012 의 이벤트를 관측할 수 없다. Playwright `webServer` 가 `apps/web/out/` 을 정적 서버로 띄운다(경로 `/`·`/pricing/`, `trailingSlash: true`).
- gtag 처리: TC 는 `https://www.googletagmanager.com/gtag/js*` 요청을 route 로 가로채 빈 스크립트를 돌려준다. 이벤트는 표준 gtag 큐 `window.dataLayer` 의 `['event', 이름, 매개변수]` 항목으로 관측한다. `track` 은 gtag 함수(`dataLayer.push(arguments)`)로 보내야 한다.
- 브라우저: Playwright Chromium 하나, 뷰포트 390×844. 시간대 `Asia/Seoul`, 로케일 `ko-KR`. 내려받기는 `acceptDownloads: true`.
- 도구 판: Node 는 `apps/web/.nvmrc`, Playwright·vitest 는 `apps/web/package-lock.json` 의 판, Java 는 `.tool-versions` 의 `zulu-21.54.109`(Firestore 에뮬레이터).
- 리포트: CIC-0005 가 vitest JSON 리포트를 artifact `ultra-acceptance-report` 로 올린다. Playwright 결과도 같은 artifact 에 JSON 리포터(`--reporter=json`)로 함께 올려야 골든·TC 판정이 Playwright TC 를 읽는다(N절).

테스트 계획 N절 가정(같은 blob): 옵션이 빈 문자열인 상품표 행(감귤 3kg)은 「옵션만으로 상품 찾기」 에 쓰지 않는다. 옵션별 발주 수량과 CSV 둘째 묶음의 행 순서는 ADR·화면 명세가 정하지 않아 순서를 보지 않는다.

## 4. analytics-spec 1절 매개변수 고정 값(TC-007 단언용)

- 원본: Product `epics/group-buy-order-reconciler/analytics-spec.md` 1절
- git_blob: 3c6e0efa540aa15809dc9775546d381205fbbe06

| 이벤트 | 매개변수와 허용 값 |
|---|---|
| order_sheet_download | `format`=`csv`, `people_bucket`=`1-10`\|`11-30`\|`31+` |
| chat_parsed | `format`=`mobile_txt`\|`unknown`, `orders_bucket`=`0`\|`1-10`\|`11-30`\|`31+`, `needs_check_ratio_bucket`=`0`\|`1-10`\|`11-30`\|`31+` |
| reconcile_complete | `bank_format`=`csv_file`\|`pasted_table`, `unmatched_bucket`=`0`\|`1-3`\|`4-10`\|`11+` |
| bank_parse_failed | `bank_format`=`csv_file`\|`pasted_table` |
| pricing_view | `trigger`=`nav` |
| preregister_submit | 매개변수 없음 |

(표는 1절 각 EVT 항목의 「매개변수:」 줄을 모은 것이다. 값은 원문 그대로다.)

## 5. ADR-0001 6절 공개 API 시그니처(전문)

- 원본: Product `decisions/adr/0001-static-nextjs-ledger-on-firebase.md` 6절
- git_blob: 9c1024c9e09380965aa8d63e27324ae664f3e54a

경로는 Source 저장소 기준이다. 모든 `lib/` 함수는 DOM·네트워크에 닿지 않는 순수 함수다(네트워크는 `lib/analytics/`·`lib/preregister/` 만).
화면 요소는 `ux/keys.md` 의 Key 를 `data-ux-key` 속성에 `uxkey:` 를 뗀 값 그대로 단다. 인수 테스트는 그 속성으로 요소를 찾는다.

```text
apps/web/lib/chat/parse-kakao.ts
  export type ChatFormat = 'mobile_txt' | 'unknown'
  export interface ChatMessage { sender: string; sentAt: string /* 'YYYY-MM-DDTHH:mm' 로컬 */; text: string; line: number /* 1부터 */ }
  export interface ParsedChat { format: ChatFormat; messages: ChatMessage[] }
  export function parseKakaoChat(text: string): ParsedChat

apps/web/lib/products/parse-product-table.ts
  export interface ProductRow { name: string; option: string; unitPrice: number }
  export type ProductTableResult = { ok: true; products: ProductRow[] } | { ok: false; line: number /* 읽지 못한 첫 줄, 1부터 */ }
  export function parseProductTable(text: string): ProductTableResult

apps/web/lib/orders/build-order-sheet.ts
  export type NeedsCheckReason = 'unknown_product' | 'no_quantity' | 'change_or_cancel'
  export interface OrderLine { product: string; option: string; quantity: number; amount: number }
  export interface OrdererSheet { name: string; lines: OrderLine[]; total: number }
  export interface NeedsCheckItem { sender: string; sentAt: string; text: string; reason: NeedsCheckReason }
  export interface OptionTotal { product: string; option: string; quantity: number }
  export interface OrderSheet { orderers: OrdererSheet[]; optionTotals: OptionTotal[]; grandTotal: number; needsCheck: NeedsCheckItem[]; messageCount: number; productCount: number }
  export function buildOrderSheet(chat: ParsedChat, products: ProductRow[]): OrderSheet

apps/web/lib/export/order-csv.ts
  export function orderSheetCsv(sheet: OrderSheet): string            // '﻿' 로 시작, CRLF
  export function orderSheetFileName(today: Date): string             // '공구주문표_YYYYMMDD.csv'
  export function downloadText(content: string, fileName: string, mime: string): void   // Blob + a[download] 클릭

apps/web/lib/bank/parse-bank.ts
  export type BankInputKind = 'csv_file' | 'pasted_table'
  export interface BankTable { columns: string[]; rows: string[][] }
  export type BankParseResult = { ok: true; table: BankTable } | { ok: false }
  export function decodeBankFile(bytes: ArrayBuffer): string          // UTF-8, 대체 문자가 있으면 EUC-KR
  export function parseBankTable(text: string, kind: BankInputKind): BankParseResult
  export interface ColumnGuess { name: number | null; amount: number | null; time: number | null }
  export function guessColumns(columns: string[]): ColumnGuess        // 이름: 보낸분·입금자명·적요, 금액: 입금액·입금·맡기신금액, 시각: 거래일시·거래일자
  export interface Deposit { id: string /* 'd<행 번호>' */; name: string; amount: number; at: string | null }
  export function toDeposits(table: BankTable, nameCol: number, amountCol: number, timeCol: number | null): Deposit[]

apps/web/lib/reconcile/reconcile.ts
  export type ReconcileStatus = 'paid' | 'unpaid' | 'mismatch'
  export interface OrdererResult { name: string; orderTotal: number; paidTotal: number; status: ReconcileStatus; manualDepositIds: string[] }
  export interface ReconcileResult { orderers: OrdererResult[]; unmatched: Deposit[] }
  export type ManualLinks = Readonly<Record<string /* Deposit.id */, string /* 주문자 이름 */>>
  export function normalizeName(name: string): string
  export function reconcile(sheet: OrderSheet, deposits: Deposit[], links: ManualLinks): ReconcileResult

apps/web/lib/analytics/events.ts
  export type CountBucket = '0' | '1-10' | '11-30' | '31+'
  export type PeopleBucket = '1-10' | '11-30' | '31+'
  export type RatioBucket = '0' | '1-10' | '11-30' | '31+'            // 백분율
  export type UnmatchedBucket = '0' | '1-3' | '4-10' | '11+'
  export type AnalyticsEvent =
    | { name: 'chat_parsed'; params: { format: ChatFormat; orders_bucket: CountBucket; needs_check_ratio_bucket: RatioBucket } }
    | { name: 'order_sheet_download'; params: { format: 'csv'; people_bucket: PeopleBucket } }
    | { name: 'reconcile_complete'; params: { bank_format: BankInputKind; unmatched_bucket: UnmatchedBucket } }
    | { name: 'bank_parse_failed'; params: { bank_format: BankInputKind } }
    | { name: 'pricing_view'; params: { trigger: 'nav' } }
    | { name: 'preregister_submit'; params: Record<string, never> }
  export const ALLOWED_PARAM_VALUES: Readonly<Record<string, readonly string[]>>
  export function countBucket(n: number): CountBucket
  export function peopleBucket(n: number): PeopleBucket
  export function ratioBucket(part: number, whole: number): RatioBucket
  export function unmatchedBucket(n: number): UnmatchedBucket
  export function track(event: AnalyticsEvent): void                 // 동의 accept 이고 측정 ID 가 있을 때만 gtag 로 보낸다

apps/web/lib/analytics/consent.ts
  export type Consent = 'accept' | 'reject' | null
  export const CONSENT_STORAGE_KEY = 'gonggu-jangbu.consent'
  export function readConsent(): Consent
  export function writeConsent(value: 'accept' | 'reject'): void     // accept 이면 loadGa4 를 부른다

apps/web/lib/analytics/ga4.ts
  export const GA4_MEASUREMENT_ID: string                             // process.env.GA4_MEASUREMENT_ID ?? ''
  export function loadGa4(measurementId: string): void                // gtag.js 를 한 번만 넣는다

apps/web/lib/preregister/submit.ts
  export type PreregisterResult = 'ok' | 'invalid_email' | 'offline' | 'failed'
  export const PREREGISTER_TIMEOUT_MS = 10000
  export function isValidEmail(value: string): boolean                // /^[^\s@]+@[^\s@]+\.[^\s@]+$/ 이고 254자 이하
  export function preregisterUrl(): string                            // 운영 또는 PREREGISTER_EMULATOR_HOST
  export function submitPreregistration(email: string, deps?: { fetchImpl?: typeof fetch; isOnline?: () => boolean; timeoutMs?: number }): Promise<PreregisterResult>

apps/web/lib/ux-keys.ts
  export const UX_KEYS: { readonly [id: string]: string }             // 속성 이름은 dart_identifier 규칙(groupBuyOrderReconciler01PricingLink), 값은 keys.md 의 Key

apps/web/components/ledger-tool.tsx                                   // 'use client'
  export function LedgerTool(): JSX.Element                          // UX-01 의 모든 Key 요소

apps/web/components/consent-banner.tsx                                // 'use client'
  export function ConsentBanner(): JSX.Element | null                // consent_banner·consent_text·consent_accept·consent_reject

apps/web/components/preregister-form.tsx                              // 'use client'
  export function PreregisterForm(props: { submit?: typeof submitPreregistration }): JSX.Element

apps/web/app/layout.tsx
  export const metadata: Metadata
  export default function RootLayout(props: { children: React.ReactNode }): JSX.Element   // ConsentBanner 를 둔다

apps/web/app/page.tsx
  export const metadata: Metadata
  export default function ToolPage(): JSX.Element                    // LedgerTool, WebApplication JSON-LD

apps/web/app/pricing/page.tsx
  export const metadata: Metadata
  export default function PricingPage(): JSX.Element                 // UX-02, PreregisterForm, pricing_view

apps/web/app/sitemap.ts      export default function sitemap(): MetadataRoute.Sitemap
apps/web/app/robots.ts       export default function robots(): MetadataRoute.Robots
apps/web/app/llms.txt/route.ts
  export const dynamic = 'force-static'
  export function GET(): Response

firestore.rules                                                       // preregistrations 생성만 허용
```

## 6. ADR-0001 2절 가운데 이 task 가 쓰는 줄

- 원본: Product `decisions/adr/0001-static-nextjs-ledger-on-firebase.md` 2절
- git_blob: 9c1024c9e09380965aa8d63e27324ae664f3e54a

- 라우트: `next.config.ts` 에 `output: 'export'`, `trailingSlash: true` 를 둔다. 빌드 결과는 `apps/web/out/index.html`, `apps/web/out/pricing/index.html` 이다. 서버 라우트와 미들웨어는 두지 않는다(정적 내보내기라 둘 수도 없다).
- 네트워크 경계(REQ-005): ESLint `no-restricted-globals`·`no-restricted-properties` 로 `fetch`·`XMLHttpRequest`·`WebSocket`·`EventSource`·`navigator.sendBeacon` 을 `lib/analytics/**`·`lib/preregister/**` 밖에서 막는다(CIC-0001). 분석 이벤트 매개변수는 6절 리터럴 유니언 타입으로만 만들 수 있다(CIC-0002).
- 분석(동의 전에는 GA4 를 부르지 않는다): 측정 ID 는 빌드 때 환경 변수 `GA4_MEASUREMENT_ID`(release.json `analytics.measurement_env`)로 받는다. `next.config.ts` 의 `env` 에 같은 이름으로 옮겨 클라이언트 번들에 넣는다. 값을 코드에 적지 않는다. 값이 비면 `track` 은 아무 일도 하지 않는다. 동의 배너에서 「허용」을 누르기 전에는 gtag 스크립트를 넣지 않고 요청을 하나도 보내지 않는다. 「허용 안 함」 이면 끝까지 넣지 않는다. 동의 선택은 localStorage `gonggu-jangbu.consent` 에 `accept`·`reject` 로 둔다. 배너의 수락 버튼은 `data-sdlc-consent="accept"` 를 단다(S6 스모크 계약, keys.md consent_accept). 이벤트 이름과 매개변수는 `analytics-spec.md` 가 정본이다.
- 사전 등록: `POST https://firestore.googleapis.com/v1/projects/gonggu-jangbu-sean5940/databases/(default)/documents/preregistrations` 에 `{fields: {email: {stringValue}, source: {stringValue: 'pricing'}}}` 를 보낸다. SDK 를 싣지 않고 `fetch` 하나로 한다. 빌드 환경 변수 `PREREGISTER_EMULATOR_HOST`(예 `127.0.0.1:8080`)가 있으면 `http://<host>/v1/projects/demo-gonggu-jangbu/...` 로 보낸다(인수 테스트 전용, 운영 빌드에는 없다). 10초 안에 응답이 없으면 실패다. Firestore 보안 규칙(Source 루트 `firestore.rules`)은 `preregistrations` 에 생성만 허용한다. 키는 `email`·`source` 둘뿐, `email` 은 254자 이하 문자열이고 이메일 꼴 정규식에 맞아야 한다. 읽기·수정·삭제는 모두 막는다.
- 검색 노출(design-infra-07·08): … 제목·설명·Open Graph 는 각 `page.tsx` 의 `metadata` 가, `metadataBase`·canonical 은 빌드 환경 변수 `SDLC_SITE_URL` 이 만든다. `sitemap.xml`·`robots.txt` 는 `app/sitemap.ts`·`app/robots.ts`, `llms.txt` 는 `app/llms.txt/route.ts`(`dynamic = 'force-static'`)가 빌드 때 만든다.

(「…」 는 이 task 가 쓰지 않는 앞부분을 줄였다는 표시다. 전문은 `context/TASK-2.md` 4절에 있다.)

## 7. ADR-0001 7절 CIC-0003·CIC-0005

- 원본·git_blob: 위와 같다(9c1024c9e09380965aa8d63e27324ae664f3e54a)

- CIC-0003 명령: `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json`. `apps/web/package.json` 의 `test` 스크립트는 `vitest run --exclude "test/acceptance/**" --exclude "e2e/**"` 다. 인수 시험은 이 체크에서 돌지 않는다(design-infra-05).
- CIC-0005 명령: `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`. `test:acceptance` 는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 로 빌드한 뒤 `vitest run --dir test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 과 `playwright test` 를 차례로 돈다.
