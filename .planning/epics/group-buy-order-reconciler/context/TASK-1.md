# TASK-1 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1 이 따르는 원문을 옮긴 사본이다. 사본마다 원본 경로와 입력 매니페스트의 해시를 적었다.
표본 파일 원문은 TASK-0a 가 머지한 `apps/web/test/fixtures/` 와 `context/TASK-0a.md` 1절에 있다. ADR-0001 6절 시그니처 전문은 `context/TASK-0a.md` 5절에 있다(같은 blob).
UX-01 의 상태별 명세·보이는 문구·Key 표는 Source `.planning/epics/group-buy-order-reconciler/brief.md` 4.1 절과 DESIGN.md 사본(4.4 절)이 정본 사본이다. brief 4.1 의 문구 표는 80줄에서 잘렸고 빠진 두 줄은 아래 5절에 있다.

## 1. 테스트 계획 1절 표본 기대값

- 원본: Product `epics/group-buy-order-reconciler/test-plan.md` 1절 「표본 기대값」
- git_blob: 2f77dac998c804e400e57454bd68c37c32d7d82f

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

테스트 계획 N절(같은 blob):

- 1절 표본 기대값은 ADR-0001 2절 해석 규칙(조각 나누기, 변경·취소 낱말, 옵션만으로 상품 찾기, 한글 수, 같은 상품·옵션 합치기)과 대조 규칙(공백 뺀 이름, 입금액 합, 0 이하 행 제외)을 적용해 셈한 값이다. 규칙이 바뀌면 이 표를 함께 고친다.
- 가정: 옵션이 빈 문자열인 상품표 행(감귤 3kg)은 「옵션만으로 상품 찾기」 에 쓰지 않는다. 빈 문자열은 모든 조각에 들어 있다고 볼 수 있어 ADR-0001 문장만으로는 갈리지 않는다. 이 가정이 없으면 최유나 9:20 「배 7.5kg 1개요」 가 감귤 주문이 된다. 엔지니어가 ADR 해석 규칙에 같은 문장을 더하기를 권한다.
- 옵션별 발주 수량과 CSV 둘째 묶음의 행 순서는 ADR·화면 명세가 정하지 않아 순서를 보지 않는다.

## 2. 이 task 의 TC 원문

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

### TC-group-buy-order-reconciler-012 동의 전이나 거절 뒤에는 GA4 를 부르지 않는다
verifies: AC-group-buy-order-reconciler-007; oracle: integration

- 전제: TC-007 과 같은 빌드. 요청 기록을 켜고 저장소가 빈 브라우저 컨텍스트로 `/` 를 연다.
- 동작: 배너를 누르지 않은 채 TC-001(Android 입력)과 내려받기를 한다. 그다음 `consent_reject` 를 누르고 `bank.csv` 로 대조를 한 뒤 `pricing_link` 로 `/pricing/` 에 간다.
- 관측 결과: 동작 내내 `googletagmanager.com`·`google-analytics.com` 으로 간 요청이 하나도 없고 `window.dataLayer` 에 이벤트 항목이 없다. 거절 뒤 localStorage `gonggu-jangbu.consent` 가 `reject` 이고 `/pricing/` 에서 배너가 다시 뜨지 않는다.

## 3. ADR-0001 2절 가운데 이 task 가 쓰는 줄

- 원본: Product `decisions/adr/0001-static-nextjs-ledger-on-firebase.md` 2절
- git_blob: 9c1024c9e09380965aa8d63e27324ae664f3e54a

- 처리 흐름(정리 도구): 파일은 `File.text()` 로 읽는다. 거래내역 CSV 는 먼저 UTF-8 로 읽고 대체 문자(U+FFFD)가 나오면 `TextDecoder('euc-kr')` 로 다시 읽는다(국내 은행 CSV 다수가 EUC-KR). 처리는 메인 스레드에서 한 번에 하고 300ms 를 넘으면 loading 상태를 보인다(UX-01 loading 절). 결과는 React 상태에만 있고 localStorage·IndexedDB·URL 에 쓰지 않는다. localStorage 에는 동의 선택 한 칸만 쓴다.
- 대화 해석 규칙(6절 `parseKakaoChat`·`buildOrderSheet`):
  - 지원 형식은 카카오톡 모바일 내보내기 txt 한국어 설정 둘이다. Android 꼴 줄 `2026년 11월 14일 오후 9:14, 보낸사람 : 본문`, iOS 꼴 줄 `2026. 11. 14. 오후 9:14, 보낸사람 : 본문`(오전·오후 없는 24시 꼴도 받는다). 날짜 머리 줄(`2026년 11월 14일 금요일`, `--------------- … ---------------`)과 머리 두 줄(방 이름, 저장한 날짜)은 건너뛴다. 날짜 꼴로 시작하지 않는 줄은 앞 메시지 본문에 줄바꿈으로 잇는다. 날짜 꼴인데 ` : ` 가 없는 줄(입장·퇴장 같은 알림)은 버린다. 메시지가 하나도 읽히지 않으면 `format: 'unknown'` 이다(AC-003).
  - 메시지 본문을 NFC 로 맞추고 쉼표·슬래시·줄바꿈으로 조각을 나눠 조각마다 판정한다.
  - 조각에 변경·취소 낱말(`취소`, `빼주세요`, `빼 주세요`, `변경`, `바꿔`, `수정`)이 있으면 그 메시지 전체를 `change_or_cancel` 확인 필요로 보내고 주문으로 더하지 않는다.
  - 상품 찾기: 공백을 뺀 조각에 상품표 상품명(공백 뺌)이 들어 있으면 그 상품이다. 같은 상품명의 행이 여럿이면 옵션(공백 뺌)이 조각에 있는 행을 고른다. 상품명이 없어도 옵션이 상품표 전체에서 하나뿐이고 조각에 있으면 그 행이다. 상품명은 맞는데 옵션을 정할 수 없거나, 상품표 행이 없는데 조각에 수량+단위(`개`·`봉`·`박스`·`팩`·`세트`·`병`·`통`·`묶음`)가 있으면 `unknown_product` 확인 필요다. 상품도 수량+단위도 없는 조각은 잡담으로 보고 버린다.
  - 수량: 맞춘 상품명·옵션 글자를 지운 나머지에서 첫 아라비아 숫자를 수량으로 읽는다. 숫자가 없으면 단위 앞의 한글 수(`한`·`하나` 1, `두`·`둘` 2, `세`·`셋` 3, `네`·`넷` 4, `다섯` 5)를 읽는다. 둘 다 없으면 `no_quantity` 확인 필요다.
  - 같은 사람의 같은 상품·옵션은 한 행으로 합치고 수량을 더한다. 금액은 수량 × 상품표 단가다. 주문자 순서는 그 사람의 첫 주문 메시지 순서다.
  - 상품표 한 줄은 쉼표·탭·공백으로 나눈 `상품명, 옵션, 단가` 다. 공백으로 나눌 때는 마지막 칸이 단가(쉼표·`원` 을 뺀 정수), 그 앞 칸이 옵션, 나머지가 상품명이다. 칸이 둘이면 옵션은 빈 문자열이다. 단가를 읽지 못한 첫 줄 번호로 오류를 낸다(UX-01 error 절 상품표 오류).
- 대조 규칙(6절 `reconcile`): spec REQ-004 판정 규칙 그대로다. 이름 비교는 모든 공백(일반 공백·NBSP 포함)을 뺀 문자열의 완전 일치다. 같은 이름으로 정규화되는 주문자가 둘이면 첫 주문자에게 붙인다. 입금액이 0 이하이거나 숫자로 읽히지 않는 행(출금 행 등)은 입금으로 세지 않는다. 손으로 이은 입금은 이름 비교보다 앞서 그 주문자에게 더한다.
- CSV(6절 `orderSheetCsv`): UTF-8 BOM(`﻿`)으로 시작하고 줄 끝은 CRLF 다. 첫 묶음은 머리 `주문자,상품,옵션,수량,금액` 과 화면 품목 행과 같은 순서의 행, 빈 줄 하나, 둘째 묶음은 머리 `상품,옵션,발주 수량` 과 옵션별 합계 행이다. 금액·수량은 쉼표 없는 정수다. 칸은 RFC 4180 대로 인용하고 `=`·`+`·`-`·`@` 로 시작하는 글자 칸은 앞에 `'` 를 붙인다(엑셀 수식 주입 방지).
- 네트워크 경계(REQ-005): ESLint `no-restricted-globals`·`no-restricted-properties` 로 `fetch`·`XMLHttpRequest`·`WebSocket`·`EventSource`·`navigator.sendBeacon` 을 `lib/analytics/**`·`lib/preregister/**` 밖에서 막는다(CIC-0001). 분석 이벤트 매개변수는 6절 리터럴 유니언 타입으로만 만들 수 있다(CIC-0002).
- 분석(동의 전에는 GA4 를 부르지 않는다): 측정 ID 는 빌드 때 환경 변수 `GA4_MEASUREMENT_ID`(release.json `analytics.measurement_env`)로 받는다. `next.config.ts` 의 `env` 에 같은 이름으로 옮겨 클라이언트 번들에 넣는다. 값을 코드에 적지 않는다. 값이 비면 `track` 은 아무 일도 하지 않는다. 동의 배너에서 「허용」을 누르기 전에는 gtag 스크립트를 넣지 않고 요청을 하나도 보내지 않는다. 「허용 안 함」 이면 끝까지 넣지 않는다. 동의 선택은 localStorage `gonggu-jangbu.consent` 에 `accept`·`reject` 로 둔다. 배너의 수락 버튼은 `data-sdlc-consent="accept"` 를 단다(S6 스모크 계약, keys.md consent_accept). 이벤트 이름과 매개변수는 `analytics-spec.md` 가 정본이다.

ADR-0001 3절 Risks 의 한 줄(같은 blob): GA4 향상된 측정이 내려받기 링크 클릭을 `file_download` 로 보낸다 — 파일 이름(`공구주문표_YYYYMMDD.csv`)만 실리고 개인 정보는 실리지 않는다 — AC-007 TC 의 요청 기록.

## 4. analytics-spec 1·2절

- 원본: Product `epics/group-buy-order-reconciler/analytics-spec.md` 1·2절
- git_blob: 3c6e0efa540aa15809dc9775546d381205fbbe06

모든 매개변수 값은 아래 적은 고정 값 가운데 하나다. 대화명·입금자명·메시지 원문·금액·이메일·파일 이름은 어떤 매개변수에도 담지 않는다(REQ-005, AC-007).

### EVT-group-buy-order-reconciler-01 주최자가 주문표 CSV 를 내려받았다
instruments: MET-group-buy-order-reconciler-01, MET-group-buy-order-reconciler-02, MET-group-buy-order-reconciler-03; event-name: order_sheet_download; trigger-path: /; trigger: flow; conversion: true; collects: ga4_cookie

매개변수: `format`=`csv`, `people_bucket`=`1-10`|`11-30`|`31+`(주문표 주문자 수).
세는 시점: 「주문표 CSV 내려받기」(`ux.group_buy_order_reconciler.01.download_button`)를 눌러 브라우저가 파일을 내려준 직후 한 번. North Star(MET-01)를 재는 전환 이벤트다. MET-02 의 분자, MET-03 의 분모다.

### EVT-group-buy-order-reconciler-02 주최자가 대화 파일 처리를 끝냈다
instruments: MET-group-buy-order-reconciler-02; event-name: chat_parsed; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `format`=`mobile_txt`|`unknown`, `orders_bucket`=`0`|`1-10`|`11-30`|`31+`(확정 주문 행 수), `needs_check_ratio_bucket`=`0`|`1-10`|`11-30`|`31+`(확인 필요 메시지 수 ÷ (확정 주문 메시지 수 + 확인 필요 메시지 수)의 백분율).
세는 시점: 「주문표 만들기」(`ux.group_buy_order_reconciler.01.process_button`)를 눌러 처리가 끝났을 때 결과(주문표·주문 0건·형식 오류)와 상관없이 한 번. 상품표 오류로 대화를 읽기 전에 멈추면 보내지 않는다. MET-02 의 분모다.

### EVT-group-buy-order-reconciler-03 주최자가 입금 대조를 끝냈다
instruments: MET-group-buy-order-reconciler-03; event-name: reconcile_complete; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `bank_format`=`csv_file`|`pasted_table`(거래내역을 넣은 방법), `unmatched_bucket`=`0`|`1-3`|`4-10`|`11+`(주인 없는 입금 수).
세는 시점: 「입금 맞춰 보기」(`ux.group_buy_order_reconciler.01.reconcile_button`)를 눌러 대조 결과가 처음 보였을 때 한 번. 같은 주문표에서 다시 누르거나 손으로 이어 다시 판정해도 더 보내지 않는다. MET-03 의 분자다.

### EVT-group-buy-order-reconciler-04 거래내역을 읽지 못했다
instruments: MET-group-buy-order-reconciler-03; event-name: bank_parse_failed; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `bank_format`=`csv_file`|`pasted_table`.
세는 시점: 거래내역 파일이나 붙여 넣은 글에서 표를 찾지 못해 거래내역 오류 문구를 보일 때마다 한 번. MET-03 이 낮을 때 원인(지원하지 않는 형식)을 가르는 보조 이벤트다.

2절. 동의 전에는 보내지 않는다(쿠키 동의 배너):

GA4 를 쓰면 쿠키 동의 배너가 늘 들어간다. 동의 전에는 어떤 이벤트도 보내지 않고 gtag 스크립트도 넣지 않는다. 「허용 안 함」 을 고르면 끝까지 보내지 않는다.
배너는 UX-01 의 `consent_banner` 이고 수락 버튼은 `data-sdlc-consent="accept"` 를 단다(S6 스모크가 이 속성으로 수락한다).
동의 전에 나야 하는 지표는 없다. 동의하지 않은 사용자는 모든 지표의 분모·분자에서 함께 빠진다.

## 5. UX-01 보이는 문구 표의 마지막 두 줄(brief 4.1 에서 잘린 부분)

- 원본: Product `epics/group-buy-order-reconciler/ux/screens/UX-group-buy-order-reconciler-01.md` 3절
- git_blob: 666a384ea9cccf85f3d6040f515eb5c712c76b7e

| 자리 | 문구 |
|---|---|
| 이은 표시 | 손으로 이음 |
| 잇기 되돌리기 | 잇기 취소 |

UX-01 5절 닫힘 경로(같은 blob):

- 「가격 안내」 → UX-group-buy-order-reconciler-02(push). 돌아오면 이 탭 메모리에 있던 결과가 그대로 있다.
- 「파일 다시 넣기」 → 같은 화면 ① 단계.
- 워드마크 「공구장부」 → `/` 처음 상태(넣은 것이 있으면 「파일 다시 넣기」 와 같은 확인을 거친다).
- 탭을 닫거나 새로고침하면 넣은 내용과 결과가 사라진다. 결과가 있을 때 떠나려 하면 브라우저 기본 떠나기 확인을 띄운다.
