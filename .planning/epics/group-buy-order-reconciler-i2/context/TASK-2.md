# TASK-2 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-2 가 따르는 상류 원문을 옮긴 것이다. 원문과 다르면 원문이 앞선다. 화면 배치·상태는 Source `brief.md` 4.1(UX-i2-01)·4.2(UX-i2-02)·4.3(UXDR-0002)·4.4(DESIGN.md)를 쓰고, brief 사본에서 잘린 문구 표 뒤쪽은 이 파일 5절에 있다.

## 1. 출처

| 사본 절 | 원본 경로(Product) | git_blob |
|---|---|---|
| 2·3·4 | epics/group-buy-order-reconciler-i2/test-plan.md 1절 E3~E6, 2절 TC-003·004·005·007·008·011~016, 4절, N절 가정 | d31e5593aa742c32ec5351204de8ef69aaa2883e |
| 5 | epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-01.md 3절 「보이는 문구」 표 뒤쪽 | fe585d2f792068f087ff80e6c59883701f953913 |
| 6 | decisions/adr/0002-increment-2-inputs-and-reminder.md 2.1절 거래내역·2.2·2.3·2.4절 | ff0b493e86e7c990156980b71e13ff549eab22be |
| 7 | decisions/adr/0002-increment-2-inputs-and-reminder.md 6절 가운데 이 task 의 심볼 | ff0b493e86e7c990156980b71e13ff549eab22be |
| 8 | epics/group-buy-order-reconciler-i2/analytics-spec.md EVT-06~17·2절 | 9879268e17b024045394321f080fdef985df9da1 |
| 9 | epics/group-buy-order-reconciler-i2/release.json | 34105627990e9fffd29d56cf7ef144d7bfeac3c4 |

표본 파일은 TASK-0a 가 `apps/web/test/fixtures/i2/` 에 머지했다(원문은 `context/TASK-0a.md` 2절).

## 2. 표본 기대값 E3~E6(원문)

**E3. 거래내역 대조**: `bank-header.xlsx`·`bank-header.xls` 를 1차 표본 대화로 만든 주문표에 대조한 결과는 1차 테스트 계획 1절 「표본 거래내역의 기대 대조 결과」 와 같다. 주인 없는 입금 최유나엄마 30,000원·정도윤 25,000원, 금액 불일치 박서준(주문 62,000원, 입금 40,000원, 22,000원 덜 냄), 미입금 최유나 30,000원, 입금 완료 김민지·이하늘. 쿠팡 행과 1~4행은 어느 묶음에도 없다. 금액 확인 필요 묶음은 없다.

**E4. 유사 이름 제안**(1차 표본 대화 주문표에 `bank-suggest.csv`). 제안 전 상태는 주문자 넷 모두 미입금이고 주인 없는 입금이 다섯이다.

| 주인 없는 입금 | 제안 후보(정확히 이것만) | 후보 글 |
|---|---|---|
| 김민지(301호) 111,000원 | 김민지 | 미입금 111,000원, 금액 같음 |
| 서준 62,000원 | 박서준 | 미입금 62,000원, 금액 같음 |
| 최유나엄마 30,000원 | 최유나 | 미입금 30,000원, 금액 같음 |
| 이하눌 50,000원 | 이하늘 | 미입금 105,000원(「금액 같음」 없음) |
| 쿠팡환불 7,000원 | 없음(제안 상자 없음) | |

- 이하눌 제안을 받아들이면 이하늘은 금액 불일치(주문 105,000원, 입금 50,000원, 55,000원 덜 냄)다. 서준 제안을 받아들이면 박서준은 입금 완료다.

**E5. 안내 문구**(1차 표본 대화 주문표에 `bank-reminder.csv`). 대조 결과는 미입금 김민지 111,000원·최유나 30,000원, 금액 불일치 박서준(22,000원 덜 냄)·이하늘(주문 105,000원, 입금 110,000원, 5,000원 더 냄)이고 주인 없는 입금은 없다. 꼬리말이 켜진 안내 문구 칸의 처음 글은 아래 일곱 줄을 `\n` 으로 이은 것이다. `<origin>` 은 시험 페이지의 `location.origin` 이다(인수 시험 빌드는 `SDLC_SITE_URL` 을 넣지 않는다, 4절).

```text
공구 입금 안내드려요.
아래 분들은 아직 입금이 확인되지 않았어요.
김민지 님 111,000원
최유나 님 30,000원
박서준 님 22,000원
입금하신 분은 말씀해 주세요.
공구장부로 정리했어요 <origin>/?utm_source=reminder_footer
```

- 사람 줄 순서는 미입금 묶음(주문표 순서) 다음 금액 불일치 묶음이다(N절 가정 A4). 이하늘(더 냄)은 들어가지 않는다.

**E6. 옵션 불일치와 0원**(`products-007.txt`, `chat-007.txt`, `bank-007.csv`).

- 주문표: 김민지 한라봉 2kg 2 50,000원, 이하늘 시식 귤 1 0원. 주문자 2명, 전체 합계 50,000원. 박서준 행은 없다.
- 확인 필요 1건: 박서준 「11월 15일 20:02」 「한라봉 3kg 1개요」 사유 「상품표와 다른 옵션」.
- 대조: 금액 불일치 김민지(주문 50,000원, 입금 20,000원, 30,000원 덜 냄), 금액 확인 필요 이하늘 「0원」(「1명」), 주인 없는 입금 이하늘 5,000원(이하늘과 짝짓지 않는다). 입금 완료·미입금 묶음은 없다. 이하늘 5,000원 행에 제안 상자가 없다.
- 안내 문구 사람 줄은 「김민지 님 30,000원」 하나뿐이다.

E2(TC-008·016 이 쓰는 폼 흐름의 「화면 어디에도 없어야 하는 값」): `010-1234-5678`·`010-2222-3333`·`010-3333-4444`·`010-5555-6666`·`010-7777-8888`, `망원로`·`호수로`·`센텀로`·`동성로`·`용봉로`, `오후 9:00:00`.

## 3. TC 원문(이 task 의 tested-by)

공통 전제(따로 적지 않으면): 4절의 인수 시험 빌드, 뷰포트 390×844, 저장소가 빈 브라우저 컨텍스트, `/` 를 처음 열고 동의 배너는 `consent_reject` 로 닫는다. 「1차 표본 주문표」 는 `chat_file` 로 `fixtures/chat-android.txt` 를 고르고 `product_table` 에 `fixtures/products.txt` 내용을 넣고 `process_button` 을 눌러 만든 화면이다.
대조는 `bank_file` 로 파일을 고르고 `name_column`·`amount_column` 안 선택 칸이 「보낸분」·「입금액」 이 아니면 그 값으로 고른 뒤 `reconcile_button` 을 누르는 것이다.

### TC-group-buy-order-reconciler-i2-003 xls·xlsx 거래내역이 CSV 와 같은 대조 결과를 내고 열 제목이 없으면 오류다
verifies: AC-group-buy-order-reconciler-i2-003; oracle: integration

- 전제: 1차 표본 주문표.
- 동작: 먼저 새 페이지의 1차 표본 주문표에서 `bank_file` 로 `fixtures/bank.csv` 를 고르고 요약의 N 을 적어 둔다. 새 페이지에서 `i2/bank-header.xlsx` 로 대조한다. 새로 연 페이지에서 `i2/bank-header.xls` 로 같은 동작을 한다. 다시 새 페이지의 1차 표본 주문표에서 `bank_file` 로 `i2/bank-noheader.xlsx` 를 고른다.
- 관측 결과: 두 엑셀 파일 모두 「거래내역 N건을 읽었어요」 의 N 이 같은 페이지 흐름에서 1차 `fixtures/bank.csv` 를 넣었을 때의 N 과 같다(1~4행과 열 제목 줄은 세지 않는다, N절 가정 A5). `reconcile_section` 의 `unmatched_group`·`mismatch_group`·`unpaid_group`·`paid_group` 이 E3 과 같으며 `amount_check_group` 이 없다. `bank-noheader.xlsx` 에서는 `reconcile_section` 이 없고 `bank_error`(`role="alert"`)에 「거래내역에서 열 제목 줄을 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.」 가 보이며 포커스가 `bank_file` 에 있다.

### TC-group-buy-order-reconciler-i2-004 유사 이름은 제안만 하고 누르면 이어진다
verifies: AC-group-buy-order-reconciler-i2-004; oracle: integration

- 전제: 1차 표본 주문표에 `i2/bank-suggest.csv` 로 대조한 화면.
- 동작 가: 아무것도 누르지 않고 `reconcile_section` 을 읽는다.
- 관측 결과 가: `unmatched_group` 에 다섯 행이 있고, E4 표대로 앞 네 행에만 `suggest_list` 가 하나씩 있으며 각 상자의 후보 이름(`suggest_accept` 개수 1)과 후보 글이 표와 같다. 쿠팡환불 행에는 `suggest_list` 가 없다. 모든 행에 `link_button` 이 있다. `unpaid_group` 에 김민지·박서준·이하늘·최유나 넷이 있고 `mismatch_group`·`paid_group` 이 없다(제안을 보인 것만으로 상태가 바뀌지 않는다).
- 동작 나: 이하눌 행의 `suggest_accept`(이하늘)를 누른다.
- 관측 결과 나: `unmatched_group` 에 이하눌 행이 없다. 이하늘이 `unpaid_group` 에서 빠져 `mismatch_group` 에 「주문 105,000원」·「입금 50,000원」·「55,000원 덜 냄」 과 「손으로 이음」 으로 보인다. 다른 주문자의 상태는 동작 나 전과 같다.
- 동작 다: 서준 행의 `suggest_accept`(박서준)를 누른다.
- 관측 결과 다: `unmatched_group` 에 서준 행이 없고 박서준이 `paid_group` 에 「손으로 이음」 과 함께 보인다. 김민지·최유나는 `unpaid_group` 에 그대로 있다.

### TC-group-buy-order-reconciler-i2-005 안내 문구에 남은 금액이 있는 주문자만 들어가고 지금 글이 복사된다
verifies: AC-group-buy-order-reconciler-i2-005; oracle: integration

- 전제: 브라우저 컨텍스트에 사이트 출처의 `clipboard-read`·`clipboard-write` 권한을 준다. 1차 표본 주문표에 `i2/bank-reminder.csv` 로 대조한 화면.
- 동작: `reminder_section` 을 읽는다. `reminder_footer` 가 켜진 채 `reminder_copy` 를 누르고 `navigator.clipboard.readText()` 로 클립보드를 읽는다. 이어서 `reminder_footer` 를 끄고 다시 `reminder_copy` 를 누르고 클립보드를 읽는다.
- 관측 결과: `reminder_title` 에 「미입금 안내 문구」 가 보이고 `reminder_footer` 가 켜져 있으며 `reminder_text` 의 값이 E5 의 일곱 줄과 정확히 같다(이하늘 줄이 없다). 첫 복사 뒤 `reminder_copied` 에 「복사했어요. 단톡방에 붙여 넣으세요.」 가 보이고 클립보드 글이 그 순간 `reminder_text` 값과 같으며 마지막 줄이 `공구장부로 정리했어요 <origin>/?utm_source=reminder_footer` 다. 꼬리말을 끈 뒤 `reminder_text` 값은 E5 의 앞 여섯 줄이고, 둘째 클립보드 글이 그 값과 같으며 `utm_source=reminder_footer` 가 들어 있지 않다.

### TC-group-buy-order-reconciler-i2-007 옵션이 다른 주문은 확인 필요로, 0원 주문자는 금액 확인 필요로 간다
verifies: AC-group-buy-order-reconciler-i2-007; oracle: integration

- 전제: 브라우저 컨텍스트에 클립보드 권한을 준다(TC-005 와 같다). 공통 전제.
- 동작: `chat_file` 로 `i2/chat-007.txt`, `product_table` 에 `i2/products-007.txt` 를 넣고 `process_button` 을 누른다. 이어서 `i2/bank-007.csv` 로 대조한다.
- 관측 결과(처리 뒤): `order_section` 이 E6 주문표와 같고(김민지 한라봉 2kg 2·50,000원, 이하늘 시식 귤 1·0원) 박서준 행과 「3kg」 이 든 행이 없다. `needs_check_section` 에 「1건」 과 박서준 「한라봉 3kg 1개요」 사유 「상품표와 다른 옵션」 이 보인다.
- 관측 결과(대조 뒤): `amount_check_group` 에 `amount_check_title` 「금액 확인 필요」, 「1명」, 「주문 합계가 0원이라 입금 대조와 안내 문구에서 뺐어요. 상품표의 단가를 확인해 주세요.」, 이하늘 「0원」 이 보인다. `paid_group`·`unpaid_group` 이 없고 이하늘은 `amount_check_group` 밖 어느 상태 묶음에도 없다. `mismatch_group` 에 김민지 「30,000원 덜 냄」, `unmatched_group` 에 이하늘 5,000원 행이 있고 그 행에 `suggest_list` 가 없다. `reminder_text` 값의 사람 줄은 「김민지 님 30,000원」 하나이고 「이하늘」 이 들어 있지 않다.

### TC-group-buy-order-reconciler-i2-008 새 흐름에서 파일 내용이 네트워크로 나가지 않고 엑셀 코드도 사이트 안에서만 받는다
verifies: AC-group-buy-order-reconciler-i2-008; oracle: integration

- 전제: 4절 빌드와 gtag 처리. 클립보드 권한을 준다. `page.on('request')` 로 모든 요청의 URL·자원 종류·본문(`postDataBuffer` 를 UTF-8 로 푼 값)을 기록한다. `/` 에서 `consent_accept` 를 누른다.
- 동작: 한 브라우저 컨텍스트에서 차례로 하고 각 단계는 새 페이지에서 시작한다. ① TC-001 의 `i2/chat-pc-ko.csv` 처리와 `download_button` ② TC-002 전부와 `download_button` ③ 1차 표본 주문표에 TC-003 의 `i2/bank-header.xlsx` 대조 ④ TC-004 동작 가~다 ⑤ TC-005 전부.
- 관측 결과: 기록된 모든 요청의 URL(원문과 퍼센트 디코딩한 값)과 본문에 다음 문자열이 하나도 없다. 대화명·입금자명(김민지·박서준·이하늘·최유나·정도윤·공구방장·최유나엄마·서준·이하눌·쿠팡환불), 폼 값(E2 의 「화면 어디에도 없어야 하는 값」 전부), 메시지·칸 원문 조각(「사과 5kg 부사 2개요」·「홍로 취소해 주세요」·「한라봉 2kg 1개」·「배 1개」), 금액 문자열(`111000`·`111,000`·`308000`·`308,000`·`136000`·`136,000`·`62000`·`62,000`), 안내 문구 글(「공구 입금 안내드려요」·「입금하신 분은 말씀해 주세요」·`utm_source=reminder_footer`). 자원 종류가 script 인 요청 가운데 출처가 페이지 출처와 다른 것은 모두 호스트가 `www.googletagmanager.com` 이다. `window.dataLayer` 의 이벤트 항목(`['event', 이름, 매개변수]`)마다 이름이 analytics-spec 1절의 열일곱 이름 가운데 하나이고 매개변수 값이 모두 그 이벤트의 「매개변수」 칸에 적은 고정 값 가운데 하나다.

### TC-group-buy-order-reconciler-i2-011 입금 대조·거래내역 실패·안내 문구 노출 이벤트가 난다
verifies: AC-group-buy-order-reconciler-i2-003, AC-group-buy-order-reconciler-i2-008; oracle: integration; observes: EVT-group-buy-order-reconciler-i2-06, EVT-group-buy-order-reconciler-i2-07, EVT-group-buy-order-reconciler-i2-10

- 전제: TC-009 와 같다(TC-008 과 같은 빌드·gtag 처리, 각 페이지에서 `consent_accept`). `consent_accept` 를 누르고 1차 표본 주문표를 만든다.
- 동작: `bank_paste` 에 `오늘 저녁 입금 확인 부탁` 한 줄을 붙여 넣는다. `bank_file` 로 `i2/bank-noheader.xlsx` 를 고른다. `bank_file` 로 `fixtures/not-kakao.txt` 를 고른다(Playwright 는 `accept` 를 거치지 않는다). 그다음 `i2/bank-header.xls` 로 대조하고 `reconcile_button` 을 한 번 더 누른 뒤, 최유나엄마 행의 `link_button` 을 누르고 `link_picker` 에서 최유나를 고르고 `link_confirm` 을 누른다.
- 관측 결과: 붙여 넣은 뒤 `bank_error` 에 「거래내역에서 표를 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.」 와 `bank_parse_failed` `{bank_format: 'paste'}`, 열 제목 없는 xlsx 뒤 `bank_parse_failed` `{bank_format: 'xlsx'}`, txt 뒤 `bank_error` 「CSV, xls, xlsx 파일만 넣을 수 있어요.」 와 `bank_parse_failed` `{bank_format: 'unknown'}` 이 각각 한 번 난다. 대조 뒤 `reconcile_complete` 가 `{bank_format: 'xls', unmatched_bucket: '1-3', unpaid_bucket: '1-3'}`(주인 없는 입금 2, 남은 금액이 있는 주문자 박서준·최유나 2)로, `reminder_shown` 이 `{unpaid_bucket: '1-3'}` 로 각각 정확히 한 번 있고, 다시 누르거나 손으로 이은 뒤에도 두 이벤트 수가 늘지 않는다.

### TC-group-buy-order-reconciler-i2-012 유사 이름 제안 노출과 받아들임 이벤트가 난다
verifies: AC-group-buy-order-reconciler-i2-004, AC-group-buy-order-reconciler-i2-008; oracle: integration; observes: EVT-group-buy-order-reconciler-i2-08, EVT-group-buy-order-reconciler-i2-09

- 전제: TC-009 와 같다. `consent_accept` 를 누르고 1차 표본 주문표에 `i2/bank-suggest.csv` 로 대조한다.
- 동작: TC-004 동작 나와 다를 한다.
- 관측 결과: 대조 직후 `name_suggest_shown` 이 `{suggest_bucket: '4-10'}`(제안 상자가 보인 입금 4, 서로 다른 후보 주문자도 4 라 무엇을 세든 `suggestBucket(4)`)로 정확히 한 번, `reconcile_complete` 가 `{bank_format: 'csv', unmatched_bucket: '4-10', unpaid_bucket: '4-10'}` 로 정확히 한 번 있다. 동작 나 뒤 `name_suggest_accept` 가 한 번(매개변수 값 없음), 동작 다 뒤 모두 두 번이고, 다시 판정한 뒤에도 `name_suggest_shown` 은 한 번 그대로다.

### TC-group-buy-order-reconciler-i2-013 안내 문구 복사 이벤트가 꼬리말 상태와 함께 나고 복사 실패에는 나지 않는다
verifies: AC-group-buy-order-reconciler-i2-005, AC-group-buy-order-reconciler-i2-008; oracle: integration; observes: EVT-group-buy-order-reconciler-i2-11

- 전제: TC-009 와 같고 클립보드 권한을 준다. 페이지 1 은 TC-005 와 같은 화면까지 간다. 페이지 2 는 `page.addInitScript` 로 `Clipboard.prototype.writeText` 가 늘 거부(`Promise.reject`)하게 바꾼 뒤 같은 화면까지 간다.
- 동작: 페이지 1: TC-005 동작. 페이지 2: `reminder_copy` 를 누른다.
- 관측 결과: 페이지 1 에 `reminder_copy` 가 첫 복사 뒤 `{footer: 'on', unpaid_bucket: '1-3'}`, 꼬리말을 끈 복사 뒤 `{footer: 'off', unpaid_bucket: '1-3'}` 로 차례로 한 번씩 있다. 페이지 2 에서는 `reminder_copied` 에 「복사하지 못했어요. 칸의 글을 길게 눌러 직접 복사해 주세요.」 가 보이고 `reminder_text` 의 글 전체가 선택돼 있으며(`selectionStart` 0, `selectionEnd` 가 글 길이) `reminder_copy` 이벤트가 없다.

### TC-group-buy-order-reconciler-i2-014 꼬리말 링크로 처음 온 사용자가 동의하면 첫 방문 이벤트가 한 번 난다
verifies: AC-group-buy-order-reconciler-i2-005, AC-group-buy-order-reconciler-i2-008; oracle: integration; observes: EVT-group-buy-order-reconciler-i2-12

- 전제: TC-008 과 같은 빌드·gtag 처리. 컨텍스트 셋을 따로 만든다.
- 동작: 컨텍스트 가(저장소 빔): `/?utm_source=reminder_footer` 를 열고 `consent_accept` 를 누른다. 컨텍스트 나(저장소 빔): `/` 를 열고 `consent_accept` 를 누른다. 컨텍스트 다: `addInitScript` 로 localStorage `gonggu-jangbu.consent` 를 `accept` 로 둔 뒤 `/?utm_source=reminder_footer` 를 연다.
- 관측 결과: 가 에서 `footer_first_visit` 가 정확히 한 번(매개변수 값 없음) 있다. 나 와 다 에는 `footer_first_visit` 가 없다. 다 에서는 동의 배너가 뜨지 않는다.

### TC-group-buy-order-reconciler-i2-015 30명 한도 진입과 머리줄 진입의 가격 안내·사전 등록 이벤트가 갈린다
verifies: AC-group-buy-order-reconciler-i2-006, AC-group-buy-order-reconciler-i2-008; oracle: integration; observes: EVT-group-buy-order-reconciler-i2-01, EVT-group-buy-order-reconciler-i2-13, EVT-group-buy-order-reconciler-i2-14, EVT-group-buy-order-reconciler-i2-15, EVT-group-buy-order-reconciler-i2-16, EVT-group-buy-order-reconciler-i2-17

- 전제: 4절 빌드(측정 ID 와 에뮬레이터 주소)와 gtag 처리, Firestore 에뮬레이터(`demo-gonggu-jangbu`). `/` 에서 `consent_accept` 를 누른다. 정리 도구와 가격 안내 사이 이동은 `next/link` 클라이언트 이동이라 같은 문서의 `window.dataLayer` 를 계속 본다.
- 동작 가: TC-006 의 31명 처리를 하고 `download_button` 을 누른 뒤 `upgrade_button` 을 누른다. `pricing_title` 이 보이면 `email_input` 에 `tc015a@example.com` 을 넣고 `submit_button` 을 누른다.
- 관측 결과 가: `order_sheet_download` 가 `{format: 'csv', people_bucket: '31+'}` 로 한 번, `upgrade_click` 이 한 번(매개변수 값 없음) 있다. 가격 안내가 열린 뒤 주소에 `from=limit_30` 이 있고 `pricing_view` 가 `{trigger: 'limit_30'}` 로, `limit_pricing_view` 가 매개변수 값 없이 각각 정확히 한 번 있다. `done_message` 「등록했어요. 구독이 열리면 이 주소로 알려 드릴게요.」 가 보인 뒤 `preregister_submit` 과 `limit_preregister_submit` 이 각각 정확히 한 번(매개변수 값 없음) 있고, `tc015a@example.com` 이 dataLayer 어디에도 없다.
- 동작 나: 새 페이지에서 `/` 를 열고 `pricing_link` 로 가격 안내에 간다. `email_input` 에 `tc015b@example.com` 을 넣고 `submit_button` 을 누른다.
- 관측 결과 나: `pricing_view` 가 `{trigger: 'nav'}` 로 한 번 있고 `limit_pricing_view` 는 없다. `done_message` 가 보인 뒤 `preregister_submit` 이 한 번 있고 `limit_preregister_submit` 은 없다.

### TC-group-buy-order-reconciler-i2-016 동의 전이나 거절 뒤에는 새 흐름에서도 GA4 를 부르지 않는다
verifies: AC-group-buy-order-reconciler-i2-008; oracle: integration

- 전제: TC-008 과 같은 빌드와 요청 기록. 클립보드 권한을 준다. 저장소가 빈 컨텍스트로 `/` 를 연다.
- 동작: 배너를 누르지 않은 채 TC-002 동작 전부와 `download_button` 을 한다. 새 페이지(배너가 다시 뜬다)에서 `consent_reject` 를 누르고 1차 표본 주문표에 `i2/bank-suggest.csv` 로 대조한 뒤 첫 `suggest_accept` 를 누르고 `reminder_copy` 를 누른다.
- 관측 결과: 동작 내내 호스트가 `googletagmanager.com`·`google-analytics.com` 으로 끝나는 요청이 하나도 없고 `window.dataLayer` 에 이벤트 항목이 없다. 거절 뒤 localStorage `gonggu-jangbu.consent` 가 `reject` 다.

## 4. 테스트 계획 4절 실행 환경과 N절 가정(원문 가운데 이 task 몫)

- 실행: ADR-0002 CIC-0010 명령(`npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`). `test:acceptance` 빌드는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 과 `GA4_MEASUREMENT_ID=G-TESTTC0000` 을 넣고 `SDLC_SITE_URL` 은 넣지 않는다. 그래서 꼬리말 주소는 시험 페이지의 `location.origin` 이다(E5). Playwright `webServer` 는 `node scripts/serve-static.mjs out 4173` 이다(ADR-0002 2.5절).
- gtag 처리: `https://www.googletagmanager.com/gtag/js*` 요청을 route 로 가로채 빈 스크립트를 돌려준다. 이벤트는 gtag 큐 `window.dataLayer` 의 `['event', 이름, 매개변수]` 항목으로 관측한다. 「매개변수 값 없음」 은 매개변수 객체가 없거나 키가 없다는 뜻이다.
- 브라우저: Playwright Chromium 하나, 뷰포트 390×844, 시간대 `Asia/Seoul`, 로케일 `ko-KR`, `acceptDownloads: true`. 클립보드를 읽는 TC(005·007·008·013·016)는 `context.grantPermissions(['clipboard-read', 'clipboard-write'], {origin})` 을 준다.
- A4. 미입금·금액 불일치 묶음 안 순서는 주문표 주문자 순서다(1차와 같다). 안내 문구 사람 줄은 그 두 순서를 잇는다(ADR-0002 2.2절 `reminderTargets`).
- A5. TC-003 의 「거래내역 N건을 읽었어요」 건수는 1차 CSV 요약과 같은 셈법(읽은 행 수)을 따르며 1차 `bank.csv` 로 1차 화면이 낸 수와 같아야 한다.
- 암호 걸린 xls·xlsx(`encrypted`)와 읽지 못하는 파일(`unreadable`)의 문구는 표본을 만들 도구가 저장소에 없어 TC 로 두지 않았다. 구현 task 가 `readBankWorkbook` 단위 시험(CFB 서명과 `EncryptionInfo` 를 담은 바이트, 깨진 바이트)으로 덮기를 권한다.
- 유사 이름 후보의 순서(금액 같은 사람 먼저)와 세 명 상한은 AC-004 표본에 후보가 둘 이상인 입금이 없어 TC 로 보지 않는다. `suggestOrderers` 단위 시험으로 덮는다.
- 1차 TC-group-buy-order-reconciler-010(5절): `bank_format` 값이 `pasted_table`→`paste`, `csv_file`→`csv` 로 바뀌고 `reconcile_complete` 에 `unpaid_bucket`(그 표본에서 `'1-3'`)이 더해지며 붙여 넣기 오류 문구가 「거래내역 표 없음」 새 문구로 바뀐다. TASK-0d 가 시험을 고쳐 두었다.

## 5. UX-i2-01 「보이는 문구」 표 뒤쪽(원문, brief 사본에서 잘린 부분)

| 자리 | 문구 |
|---|---|
| 거래내역 열 제목 오류 | 거래내역에서 열 제목 줄을 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요. |
| 거래내역 암호 오류 | 암호가 걸린 파일은 열 수 없어요. 은행 앱에서 암호 없이 다시 받거나 CSV, xls, xlsx 파일이나 복사한 표를 넣어 주세요. |
| 거래내역 표 없음 | 거래내역에서 표를 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요. |
| 거래내역 확장자 오류 | CSV, xls, xlsx 파일만 넣을 수 있어요. |
| 거래내역 요약 | 거래내역 N건을 읽었어요 |
| 입금자명 열 라벨 | 입금자명 열 |
| 입금액 열 라벨 | 입금액 열 |
| 대조 버튼 | 입금 맞춰 보기 |
| 대조 결과 제목 | 대조 결과 |
| 대조 결과 설명 | 이름과 금액이 같은 입금을 짝지었어요. 안내를 보내기 전에 통장에서 한 번 더 확인해 주세요. |
| 상태 1 | 주인 없는 입금 |
| 상태 2 | 금액 불일치 |
| 상태 3 | 미입금 |
| 상태 4 | 입금 완료 |
| 상태 5 | 금액 확인 필요 |
| 사람 수 | N명 |
| 입금 시각 | M월 D일 HH:MM 입금 |
| 제안 문장 | 이름이 비슷한 주문자예요. 맞으면 눌러서 이어 주세요. |
| 제안 금액 | 미입금 N원 |
| 제안 금액 불일치 | 불일치 N원 |
| 제안 금액 같음 | , 금액 같음 |
| 제안 잇기 버튼 | 이 주문자에게 잇기 |
| 불일치 주문 | 주문 N원 |
| 불일치 입금 | 입금 N원 |
| 불일치 차액 1 | N원 덜 냄 |
| 불일치 차액 2 | N원 더 냄 |
| 금액 확인 필요 설명 | 주문 합계가 0원이라 입금 대조와 안내 문구에서 뺐어요. 상품표의 단가를 확인해 주세요. |
| 잇기 버튼 | 주문자에게 잇기 |
| 잇기 고르기 문장 | 누구의 입금인지 고르세요 |
| 잇기 후보 미입금 | 미입금 N원 |
| 잇기 후보 불일치 | 불일치 N원 |
| 잇기 닫기 | 닫기 |
| 잇기 확정 | 선택한 주문자에게 잇기 |
| 이은 표시 | 손으로 이음 |
| 잇기 되돌리기 | 잇기 취소 |
| 안내 문구 제목 | 미입금 안내 문구 |
| 안내 문구 설명 | 남은 금액이 있는 주문자를 채웠어요. 칸에서 고친 뒤 복사해 단톡방에 붙여 넣으세요. |
| 안내 문구 칸 라벨 | 안내 문구 |
| 안내 문구 1줄 | 공구 입금 안내드려요. |
| 안내 문구 2줄 | 아래 분들은 아직 입금이 확인되지 않았어요. |
| 안내 문구 사람 줄 | <대화명> 님 N원 |
| 안내 문구 끝줄 | 입금하신 분은 말씀해 주세요. |
| 꼬리말 줄 | 공구장부로 정리했어요 <사이트 주소>/?utm_source=reminder_footer |
| 꼬리말 체크 | 꼬리말 붙이기 |
| 꼬리말 도움말 | 문구 끝에 공구장부 링크 한 줄이 붙어요. 끄면 그 줄이 빠져요. |
| 복사 버튼 | 안내 문구 복사하기 |
| 복사 완료 | 복사했어요. 단톡방에 붙여 넣으세요. |
| 복사 실패 | 복사하지 못했어요. 칸의 글을 길게 눌러 직접 복사해 주세요. |
| 다시 채움 알림 | 대조가 바뀌어 안내 문구를 다시 채웠어요. |
| 자주 묻는 질문 제목 | 자주 묻는 질문 |
| 질문 1 | 어떤 대화 파일을 넣을 수 있나요? |
| 답 1 | 카카오톡 대화 내보내기 가운데 모바일 txt(한국어·영어), PC txt(한국어·영어), PC csv 를 읽어요. 구글폼 같은 폼 응답 CSV 도 넣을 수 있어요. |
| 질문 2 | 은행 거래내역은 어떤 파일로 넣나요? |
| 답 2 | 은행 앱에서 받은 CSV, xls, xlsx 파일이나 거래내역 화면에서 복사한 표를 넣으면 돼요. 암호가 걸린 파일은 열 수 없어요. |
| 질문 3 | 넣은 파일은 어디로 가나요? |
| 답 3 | 어디로도 보내지 않아요. 파일은 이 브라우저 안에서만 읽고, 창을 닫으면 사라져요. |
| 질문 4 | 미입금 안내 문구는 어떻게 보내나요? |
| 답 4 | 입금 대조가 끝나면 남은 금액이 있는 사람과 금액이 채워진 문구가 나와요. 고친 뒤 복사해서 단톡방에 직접 붙여 넣으면 돼요. |

## 6. ADR-0002 2.1(거래내역)·2.2·2.3·2.4절(원문)

2.1 은행 xls·xlsx(REQ-003):

- `readBankWorkbook` 이 SheetJS `read(bytes, {type: 'array', cellDates: false})` 로 첫 시트만 읽고 `sheet_to_json(ws, {header: 1, raw: false, defval: ''})` 로 칸을 보이는 글자 그대로 받는다. 위쪽 30줄 안에서 `HEADER_KEYWORDS`(입금·입금액·맡기신금액·보낸분·입금자명·적요·거래일시) 가운데 하나를 공백 뺀 글에 담은 칸이 둘 이상인 첫 줄이 열 제목 줄이다. 그 위 줄은 버리고 아래의 비지 않은 줄을 모두 행으로 둔다.
- 그 뒤는 1차 CSV 와 같다(`guessColumns` → 열 고르기 → `toDeposits` → `reconcile`). `toDeposits` 가 금액 칸의 쉼표·`원` 을 떼고 0 이하나 숫자가 아닌 행(출금·합계 줄)을 버리는 것도 1차 그대로다.
- 실패 이유: 열 제목 줄이 없으면 `no_header`, 암호가 걸렸으면 `encrypted`(파일이 CFB 서명 `D0 CF 11 E0` 으로 시작하고 `EncryptionInfo` 스트림을 담았거나 SheetJS 오류 문장이 `/password|encrypt/i` 에 맞을 때), 그 밖에 읽지 못하면 `unreadable` 이다. 화면 문구는 `no_header` → 「거래내역 열 제목 오류」, `encrypted` → 「거래내역 암호 오류」, `unreadable` → 「거래내역 표 없음」 이다(UX-i2-01 bankerror).
- 확장자가 csv·xls·xlsx 가 아니면 읽지 않고 「거래내역 확장자 오류」 다. 분석 매개변수 `bank_format` 은 `bankFormatOf` 가 정한다(파일 이름 확장자, 붙여 넣기는 `paste`, 그 밖은 `unknown`).
- 엑셀 읽기 모듈(`lib/bank/read-workbook.ts`)은 `import()` 로 불러 Next 가 같은 출처의 별도 청크(`/_next/static/chunks/…`)로 낸다. 정리 도구가 화면에 붙은 뒤 `requestIdleCallback`(없으면 `setTimeout` 1초)에서 미리 불러 둔다. 그래서 첫 화면 무게는 늘지 않고, 페이지를 연 뒤 연결이 끊겨도(UX-i2-01 offline `na`) 엑셀을 읽을 수 있다. 외부 주소에서 스크립트를 받지 않는다(REQ-008, AC-008).
- SheetJS 는 npm 레지스트리의 `xlsx` 대신 배포처 tarball `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` 를 `apps/web/package.json` 의존성으로 적고 `package-lock.json` 의 integrity 로 고정한다. 이 주소는 설치 때(`npm ci`)만 쓰고 브라우저는 부르지 않는다.
- 글자 풀기(2.1 첫 항목): 대화 파일·폼 응답 CSV·거래내역 CSV 는 모두 `decodeText`(6절) 하나로 바이트를 글자로 바꾼다. 1차 `decodeBankFile` 은 이 함수를 부르는 꼴로 남긴다.

2.2 대조·제안·안내 문구:

- 0원 주문자(REQ-007): `ReconcileStatus` 에 `amount_check` 를 더한다. 주문 합계가 0 인 주문자는 이 상태이고 이름이 같은 입금이 있어도 짝짓지 않는다(그 입금은 주인 없는 입금으로 남는다). 손으로 잇기·유사 이름 후보·안내 문구에서 빠진다. 주문표(`OrderSheet`)에는 그대로 남는다.
- 남은 금액은 `remainingAmount(o) = o.orderTotal - o.paidTotal` 함수로만 계산한다. `OrdererResult` 에 필수 칸을 더하지 않는다(1차 인수 시험이 대조 결과를 통째로 견줘도 깨지지 않게, design-engineer-03).
- 유사 이름 제안(REQ-004, `suggestOrderers`):
  - 견줄 이름 `similarityKey`: NFC 로 맞추고, 괄호(`()`·`[]`·`{}`·`（）`)와 그 안의 글을 지우고, 글자(`\p{L}`)가 아닌 문자(공백·숫자·기호·이모지)를 모두 지운다.
  - 두 키가 비지 않았고, 같거나, 한쪽이 다른 쪽을 담고 짧은 쪽이 두 글자 이상이거나, 길이가 같고 한 자리만 다르면 비슷하다(`isSimilarName`).
  - 후보는 상태가 `unpaid`·`mismatch` 인 주문자다(`paid`·`amount_check` 제외). 주인 없는 입금마다 비슷한 후보를 남은 금액이 입금액과 같은 사람 먼저, 그다음 주문표 순서로 세우고 세 명(`MAX_SUGGESTIONS`)까지 둔다. 후보가 없는 입금은 결과에 키가 없다.
  - 제안은 `ReconcileResult` 를 읽기만 한다. 「이 주문자에게 잇기」 는 1차 손으로 잇기와 같이 `ManualLinks` 에 `{입금 id: 주문자 이름}` 을 더하고 `reconcile` 을 다시 부른다. 제안을 보이는 것만으로는 어떤 상태도 바뀌지 않는다(AC-004).
- 안내 문구(REQ-005):
  - `reminderTargets` 는 남은 금액이 0 보다 큰 주문자(미입금, 덜 낸 금액 불일치)를 미입금 묶음 순서 다음 금액 불일치 묶음 순서로 돌려준다. 더 낸 불일치·입금 완료·금액 확인 필요는 빠진다.
  - `buildReminderText` 는 UX-i2-01 reminder 절의 줄을 `\n` 으로 잇는다. 사람 줄은 `<이름> 님 <formatWon(남은 금액)>` 이고 금액은 `Intl.NumberFormat('ko-KR')` 로 쓴다(`51,000원`).
  - 꼬리말 줄은 `footerLine(siteOrigin())` = `공구장부로 정리했어요 <origin>/?utm_source=reminder_footer` 다. `siteOrigin` 은 빌드 환경 변수 `SDLC_SITE_URL`(S6 가 운영 주소로 넘긴다, `next.config.ts` 의 `env` 로 번들에 옮김)에서 끝 `/` 를 뗀 값이고 비었으면(CI·로컬 빌드) `window.location.origin` 이다.
  - 꼬리말 켜기·끄기는 `setFooter` 가 칸 글의 마지막 줄만 붙이거나 뗀다(마지막 줄이 꼬리말과 같을 때만 뗀다).
  - 복사는 `copyText` 가 `navigator.clipboard.writeText` 로 한다. 클립보드는 네트워크가 아니다. 실패하면 `false` 를 돌려주고 화면이 실패 문구와 전체 선택을 한다.
  - 문구 칸 글은 React 상태에만 있고 분석 매개변수에 싣지 않는다. `reminder_copy` 의 `footer` 값은 복사 순간 칸 글의 마지막 줄이 꼬리말 줄인지(`hasFooter`)로 정한다.
- 30명 안내(REQ-006, 가격 안내 쪽): 가격 안내는 `pricingTrigger(location.search)` 로 `limit_30`·`nav` 를 가르고 화면은 같다.
- 결과 지키기: 정리 도구의 입력·결과·잇기·안내 문구 상태는 모듈 범위 메모리 저장소(`lib/session/ledger-store.ts`, `useSyncExternalStore`)에 둔다. 가격 안내로 갔다가 `next/link`·브라우저 뒤로 가기로 돌아와도 같은 탭이면 그대로다. localStorage·IndexedDB·URL 에는 쓰지 않고 새로고침하면 사라진다(1차와 같다).

2.3 분석과 동의:

- 측정 ID 는 1차와 같이 빌드 때 환경 변수 `GA4_MEASUREMENT_ID`(release.json `analytics.measurement_env`)로 받고 코드에 값을 적지 않는다. 동의 배너에서 「허용」 을 누르기 전에는 gtag 스크립트를 넣지 않고 어떤 이벤트도 보내지 않는다. 「허용 안 함」 이면 끝까지 보내지 않는다(ADR-0001 2절 그대로).
- 이벤트 이름·매개변수·세는 시점의 정본은 `epics/group-buy-order-reconciler-i2/analytics-spec.md` 이고 타입은 6절 `AnalyticsEvent` 리터럴 유니언이다. 매개변수에는 구간·형식 이름·결과 종류만 담는다(REQ-008).
- 1차 `reconcile_complete`·`bank_parse_failed` 의 `bank_format` 값(`csv_file`·`pasted_table`)을 hypothesis 의 `csv`·`xls`·`xlsx`·`paste`·`unknown` 으로 바꾼다. `reconcile_complete` 에 필수 매개변수 `unpaid_bucket` 이 늘어난다. 이 두 이벤트의 객체를 통째로 견주는 1차 인수 시험(TC-group-buy-order-reconciler-010)은 이 값을 바꾸는 task 가 같은 PR 에서 함께 고친다. 판정은 이 증분 배포일 뒤 데이터만 쓰고 1차 criteria 는 이 매개변수를 쓰지 않아 영향이 없다.
- 판정 기준이 이벤트 이름 하나로 세야 하는 지표(MET-02 분자·분모, MET-05 분모, MET-06, MET-07 분자·분모)는 hypothesis 이벤트와 함께 보내는 판정용 이벤트를 둔다(analytics-spec 1절). 판정용 이벤트도 같은 동의 규칙을 따른다.
- 꼬리말 유입(MET-06): 첫 화면이 `utm_source=reminder_footer` 로 열렸고 그 브라우저에 동의 기록이 없던(처음 온) 사용자가 「허용」 을 누르면 `footer_first_visit` 를 한 번 보낸다(`footerFirstVisitPending`). 랜딩 주소의 UTM 은 gtag 가 동의 뒤 첫 page_view 에 그대로 실어 GA4 첫 사용자 소스가 된다.

S4a 메모(원문 아님): 1차 TC-010 의 고친 글은 시험 경로가 QA 소유라 TASK-0d 가 먼저 고쳐 두었다. 이 task 는 시험을 고치지 않고 값을 바꿔 green 으로 만든다.

2.4 검색 노출:

- 두 화면은 1차와 같이 정적 내보내기라 본문이 `out/index.html`·`out/pricing/index.html` 에 그대로 들어 있다(design-infra-07).
- 자주 묻는 질문: 질문·답은 `lib/seo/faq.ts` 의 `FAQ_ITEMS` 한 곳에 둔다. `components/faq-section.tsx`(서버 컴포넌트, `<details>`)가 정리 도구 아래에 보이는 묶음으로 그리고, `app/page.tsx` 가 같은 배열로 `FAQPage` JSON-LD 를 기존 `WebApplication` JSON-LD 옆에 낸다. 보이지 않는 질문은 JSON-LD 에 넣지 않는다(1차 ADR N절의 FAQ 질문과 1차 발견 TASK-1 PR #10 을 여기서 닫는다).
- 제목·설명: `app/page.tsx` `metadata` 의 `title.absolute` 와 `description` 에 spec 5절 검색어(「공구 미입금 안내 문구」「카톡 PC 대화 주문 정리」「거래내역 엑셀 입금 확인」)를 1차 검색어와 함께 넣는다.
- `sitemap.xml`·`robots.txt`·`llms.txt`·Open Graph 를 만드는 자리는 1차 그대로다(`app/sitemap.ts`·`app/robots.ts`·`app/llms.txt/route.ts`·각 `page.tsx` `metadata`, `SDLC_SITE_URL` 기준, design-infra-08). `llms.txt` 본문의 지원 형식 설명만 2차 입력으로 고친다.

## 7. ADR-0002 6절 가운데 이 task 의 심볼(원문)

```text
apps/web/lib/bank/parse-bank.ts                                        // 그대로(decodeBankFile 은 decodeText 를 부른다)

apps/web/lib/bank/bank-format.ts                                       // 새 파일
  export type BankFormat = 'csv' | 'xls' | 'xlsx' | 'paste' | 'unknown'
  export const BANK_FILE_ACCEPT = '.csv,.xls,.xlsx'
  export function bankFormatOf(fileName: string | null): BankFormat   // null 은 붙여 넣기

apps/web/lib/bank/read-workbook.ts                                     // 새 파일. import() 로만 부른다(별도 청크)
  export type WorkbookFailReason = 'no_header' | 'encrypted' | 'unreadable'
  export type WorkbookResult = { ok: true; table: BankTable } | { ok: false; reason: WorkbookFailReason }
  export const HEADER_KEYWORDS: readonly string[]                     // 입금·입금액·맡기신금액·보낸분·입금자명·적요·거래일시
  export function findHeaderRow(rows: readonly (readonly string[])[]): number | null   // 위 30줄 안, 0부터
  export function readBankWorkbook(bytes: ArrayBuffer): WorkbookResult

apps/web/lib/bank/load-workbook-reader.ts                              // 새 파일
  export function loadWorkbookReader(): Promise<typeof import('./read-workbook')>   // 한 번만 import(), 결과 약속을 캐시
  export function prefetchWorkbookReader(): void                      // requestIdleCallback(없으면 setTimeout 1000)에서 loadWorkbookReader

apps/web/lib/reconcile/reconcile.ts                                    // 바뀜
  export type ReconcileStatus = 'paid' | 'unpaid' | 'mismatch' | 'amount_check'
  export function reconcile(sheet: OrderSheet, deposits: Deposit[], links: ManualLinks): ReconcileResult   // 시그니처 같음, 합계 0원은 amount_check
  export function remainingAmount(orderer: OrdererResult): number    // orderTotal - paidTotal
  export function reminderTargets(result: ReconcileResult): OrdererResult[]   // 남은 금액 > 0, amount_check 제외, 미입금 순서 다음 불일치 순서

apps/web/lib/reconcile/suggest.ts                                      // 새 파일
  export const MAX_SUGGESTIONS = 3
  export interface NameSuggestion { name: string; remaining: number; sameAmount: boolean }
  export function similarityKey(name: string): string
  export function isSimilarName(a: string, b: string): boolean
  export function suggestOrderers(result: ReconcileResult): Readonly<Record<string /* Deposit.id */, readonly NameSuggestion[]>>

apps/web/lib/reminder/reminder-text.ts                                 // 새 파일
  export const REMINDER_UTM_SOURCE = 'reminder_footer'
  export function formatWon(amount: number): string                   // '51,000원'
  export function footerLine(siteOrigin: string): string              // '공구장부로 정리했어요 <origin>/?utm_source=reminder_footer'
  export function buildReminderText(result: ReconcileResult, footer: string | null): string   // 줄은 '\n', 대상 없으면 ''
  export function hasFooter(text: string, footer: string): boolean
  export function setFooter(text: string, footer: string, on: boolean): string

apps/web/lib/reminder/copy.ts                                          // 새 파일(클립보드만, 네트워크 아님)
  export function copyText(text: string, deps?: { clipboard?: Pick<Clipboard, 'writeText'> }): Promise<boolean>

apps/web/lib/site.ts                                                   // 새 파일
  export const SITE_URL: string                                       // process.env.SDLC_SITE_URL ?? ''
  export function siteOrigin(): string                                // SITE_URL 끝 '/' 제거, 비면 window.location.origin

apps/web/lib/seo/faq.ts                                                // 새 파일
  export interface FaqItem { question: string; answer: string }
  export const FAQ_ITEMS: readonly FaqItem[]                          // UX-i2-01 3절 질문 1~4·답 1~4
  export function faqJsonLd(items: readonly FaqItem[]): Record<string, unknown>   // FAQPage

apps/web/lib/analytics/referral.ts                                     // 새 파일
  export function footerFirstVisitPending(search: string, consentAtLoad: Consent): boolean   // utm_source=reminder_footer 이고 동의 기록이 없었다

apps/web/components/faq-section.tsx                                    // 새 파일, 서버 컴포넌트
  export function FaqSection(props: { items: readonly FaqItem[] }): JSX.Element   // <details> 묶음

apps/web/components/pricing-view-tracker.tsx                           // 새 파일, 'use client'
  export function PricingViewTracker(): null                         // pricing_view(trigger), limit_30 이면 limit_pricing_view

apps/web/components/preregister-form.tsx                               // 'use client', 바뀜
  export function PreregisterForm(props: { submit?: typeof submitPreregistration; entry?: PricingTrigger }): JSX.Element   // 성공 시 preregister_submit, entry 가 limit_30 이면 limit_preregister_submit 도

apps/web/components/consent-banner.tsx                                 // 'use client', 바뀜
  export function ConsentBanner(): JSX.Element | null                // 허용 시 footerFirstVisitPending 이면 footer_first_visit

apps/web/app/page.tsx                                                  // 바뀜
  export const metadata: Metadata                                    // title.absolute·description 에 2차 검색어
  export default function ToolPage(): JSX.Element                    // LedgerTool, FaqSection, WebApplication·FAQPage JSON-LD

apps/web/app/pricing/page.tsx                                          // 바뀜
  export default function PricingPage(): JSX.Element                 // UX-i2-02, PricingViewTracker, PreregisterForm
```

S4a 메모(원문 아님): 1차의 `components/ledger/faq-section.tsx`(`FAQ_ITEMS`·`faqJsonLd`·`FaqSection()`), `components/ledger/format.ts`(`formatWon`), `lib/site-url.ts`(`SITE_URL`·`siteUrl`, sitemap·robots 가 쓴다)가 이미 있다. FAQ 는 ADR 경로로 옮기고 옛 파일을 지운다. `lib/site-url.ts` 는 sitemap·robots·llms 가 1차 그대로 쓰므로 남긴다.

## 8. analytics-spec 이벤트(원문 가운데 이 task 몫)

### EVT-group-buy-order-reconciler-i2-06 주최자가 입금 대조를 끝냈다
매개변수: `bank_format`=`csv`|`xls`|`xlsx`|`paste`(거래내역을 넣은 꼴), `unmatched_bucket`=`0`|`1-3`|`4-10`|`11+`(주인 없는 입금 수), `unpaid_bucket`=`0`|`1-3`|`4-10`|`11+`(남은 금액이 0원보다 큰 주문자 수, 금액 확인 필요 제외).
세는 시점: 「입금 맞춰 보기」(`ux.group_buy_order_reconciler_i2.01.reconcile_button`)를 눌러 대조 결과가 그 주문표에서 처음 보였을 때 한 번. 같은 주문표에서 다시 누르거나 손으로·제안으로 이어 다시 판정해도 더 보내지 않는다.

### EVT-group-buy-order-reconciler-i2-07 거래내역을 읽지 못했다
매개변수: `bank_format`=`csv`|`xls`|`xlsx`|`paste`|`unknown`(확장자가 csv·xls·xlsx 가 아니면 `unknown`).
세는 시점: 거래내역 오류 문구(`ux.group_buy_order_reconciler_i2.01.bank_error`, 열 제목 없음·암호·표 없음·확장자)를 보일 때마다 한 번.

### EVT-group-buy-order-reconciler-i2-08 주최자가 유사 이름 제안을 봤다
매개변수: `suggest_bucket`=`1-3`|`4-10`|`11+`(제안 상자가 보인 주인 없는 입금 수).
세는 시점: 대조 결과에 제안 상자(`ux.group_buy_order_reconciler_i2.01.suggest_list`)가 하나 이상 처음 보였을 때 그 주문표에서 한 번.

### EVT-group-buy-order-reconciler-i2-09 주최자가 유사 이름 제안을 받아들였다
매개변수: 없음.
세는 시점: 「이 주문자에게 잇기」(`ux.group_buy_order_reconciler_i2.01.suggest_accept`)를 눌러 잇기가 끝날 때마다 한 번.

### EVT-group-buy-order-reconciler-i2-10 주최자가 미입금 안내 문구 묶음을 봤다(판정용)
매개변수: `unpaid_bucket`=`1-3`|`4-10`|`11+`.
세는 시점: `reconcile_complete` 를 보내는 순간 그 `unpaid_bucket` 이 `0` 이 아니면 함께 한 번(안내 문구 묶음 `ux.group_buy_order_reconciler_i2.01.reminder_section` 이 처음 생기는 때다).

### EVT-group-buy-order-reconciler-i2-11 주최자가 미입금 안내 문구를 복사했다
매개변수: `footer`=`on`|`off`(복사 순간 칸 글의 마지막 줄이 꼬리말 줄이면 `on`), `unpaid_bucket`=`1-3`|`4-10`|`11+`.
세는 시점: 「안내 문구 복사하기」(`ux.group_buy_order_reconciler_i2.01.reminder_copy`)를 눌러 클립보드에 넣기가 성공할 때마다 한 번. 실패하면 보내지 않는다. 칸의 글은 담지 않는다.

### EVT-group-buy-order-reconciler-i2-12 안내 문구 꼬리말 링크로 처음 온 사용자가 분석에 동의했다(판정용)
매개변수: 없음.
세는 시점: 첫 화면이 `utm_source=reminder_footer` 가 붙은 주소로 열렸고 그 브라우저에 동의 기록이 없던 사용자가 동의 배너의 「허용」(`ux.group_buy_order_reconciler_i2.01.consent_accept`)을 누른 직후 한 번. 동의 기록이 이미 있던 브라우저(돌아온 사용자)에서는 보내지 않는다.

### EVT-group-buy-order-reconciler-i2-13 주최자가 가격 안내를 봤다
매개변수: `trigger`=`nav`|`limit_30`(주소에 `from=limit_30` 이 있으면 `limit_30`, 머리줄 링크·검색·바로 열기는 `nav`).
세는 시점: 가격 안내 제목(`ux.group_buy_order_reconciler_i2.02.pricing_title`)이 화면에 보였을 때 페이지 열람마다 한 번.

### EVT-group-buy-order-reconciler-i2-14 주최자가 30명 한도 안내로 가격 안내를 봤다(판정용)
매개변수: 없음.
세는 시점: `pricing_view` 를 `trigger`=`limit_30` 으로 보낼 때 같은 순간에 한 번.

### EVT-group-buy-order-reconciler-i2-16 주최자가 구독 출시 알림을 사전 등록했다
매개변수: 없음. 이메일은 이벤트에 담지 않고 Firestore `preregistrations` 에만 쓴다(ADR-0001).
세는 시점: 「출시 알림 받기」(`ux.group_buy_order_reconciler_i2.02.submit_button`)를 눌러 수신처가 성공을 돌려주고 등록 완료 문구가 보였을 때 한 번. 형식 오류·연결 없음·수신처 실패에는 보내지 않는다.

### EVT-group-buy-order-reconciler-i2-17 30명 한도 진입의 주최자가 사전 등록했다(판정용)
매개변수: 없음.
세는 시점: 가격 안내가 `trigger`=`limit_30` 으로 열린 같은 페이지에서 `preregister_submit` 을 보낼 때 같은 순간에 한 번.

analytics-spec 2절: 동의 전에는 어떤 이벤트도 보내지 않고 gtag 스크립트도 넣지 않는다. 「허용 안 함」 을 고르면 끝까지 보내지 않는다. 배너는 UX-i2-01 의 `consent_banner` 이고 수락 버튼은 `data-sdlc-consent="accept"` 를 단다(S6 스모크가 이 속성으로 수락한다). 꼬리말 첫 방문(EVT-12)은 동의 순간에 보낸다.

## 9. release.json(원문)

```json
{
  "template": "release/v1",
  "epic": "group-buy-order-reconciler-i2",
  "adr": "ADR-9001",
  "target": "firebase-hosting",
  "project": "gonggu-jangbu-sean5940",
  "service_name": "공구장부",
  "site": "gonggu-jangbu",
  "build": {"command": "npm --prefix apps/web ci && npm --prefix apps/web run build", "output_dir": "apps/web/out", "cwd": "."},
  "smoke": [
    {"path": "/", "tc": "TC-group-buy-order-reconciler-i2-001", "expect_text": "카톡 공구 주문 정리와 입금 확인"},
    {"path": "/pricing/", "tc": "TC-group-buy-order-reconciler-i2-006", "expect_text": "구독 출시 알림 받을 이메일"}
  ],
  "domain": {"wanted": [], "purchase": false},
  "analytics": {"provider": "ga4", "measurement_env": "GA4_MEASUREMENT_ID"},
  "db_migrations": []
}
```

`service_name` 「공구장부」 는 첫 화면 title 에 들어 있어야 한다(`seo_static` `title_missing_service_name`).
