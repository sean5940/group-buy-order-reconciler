# TASK-0d 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0d 가 따르는 상류 원문을 옮긴 것이다. 원문과 다르면 원문이 앞선다.

## 1. 출처

| 사본 절 | 원본 경로(Product) | git_blob |
|---|---|---|
| 2·3·4·5·6 | epics/group-buy-order-reconciler-i2/test-plan.md 1·2·4·5절·N절 | d31e5593aa742c32ec5351204de8ef69aaa2883e |
| 7 | epics/group-buy-order-reconciler-i2/analytics-spec.md 1·2절 매개변수 줄 | 9879268e17b024045394321f080fdef985df9da1 |
| 8 | decisions/adr/0002-increment-2-inputs-and-reminder.md 7절 CIC-0010 | ff0b493e86e7c990156980b71e13ff549eab22be |

표본 파일 원문(테스트 계획 1절 「표본 파일」)은 `context/TASK-0a.md` 2절에 같은 blob 으로 옮겼고 TASK-0a 가 `apps/web/test/fixtures/i2/` 에 머지한다. 시험은 그 파일을 읽기만 한다.

## 2. 테스트 계획 1절 범위와 전략(원문)

- lite 경로라 AC 마다 TC 하나를 같은 번호로 둔다(TC-001~008 이 AC-001~008). TC-009~015 는 analytics-spec 의 지표 이벤트(EVT-01~17)가 정해진 매개변수로 나는지를, TC-016 은 동의 규칙을 본다. 이벤트 매개변수가 정해진 값뿐이라는 것은 AC-008 의 일부라 이 여덟은 AC-008 과 그 흐름의 AC 를 함께 검증한다.
- 모든 TC 는 integration 이다. 정적 내보내기 빌드(`apps/web/out/`)를 띄운 브라우저에서 Playwright 가 사용자처럼 파일을 넣고 누르고, 화면 글자·내려받은 파일·클립보드·브라우저 요청 기록·`window.dataLayer` 를 관측한다. 화면 요소는 ADR-0002 6절대로 `data-ux-key` 속성(keys.md 의 Key 에서 `uxkey:` 를 뗀 값)으로 찾는다. 이 문서에서 `chat_file` 처럼 적은 이름은 `ux.group_buy_order_reconciler_i2.01.chat_file`(가격 안내 화면 요소는 `.02.`)의 줄임이다. 묶음 Key 안의 데이터 행(이름·금액·열 제목)은 묶음으로 범위를 좁힌 뒤 글자로 찾는다(keys.md 1절).
- device_manual TC 는 없다. 네트워크 요청 기록, 내려받은 파일, 클립보드, 이벤트 매개변수는 모두 브라우저 자동화로 관측할 수 있다(design-engineer-14). 운영 배포 뒤에만 볼 수 있는 TC 도 없다. 사전 등록은 Firestore 에뮬레이터로 본다.
- 순수 함수의 세부 규칙(`decodeText` 의 EUC-KR 되읽기, `parseCsv` 꼴, 다섯 대화 문법의 경계, `findHeaderRow` 의 30줄 상한, 암호 걸린 파일의 `encrypted` 판정, `isSimilarName`·`suggestOrderers` 의 후보 순서와 세 명 상한, `setFooter`, `siteOrigin`)은 구현 task 가 단위 시험으로 둔다(CIC-0008). 이 계획의 TC 는 AC 결과만 본다. 암호 걸린 xlsx 표본은 저장소 도구로 만들 수 없어 TC 에 두지 않았다(N절).
- `baseline: green` TC 는 없다. 모든 TC 가 이 증분의 Key 이름(`ux.group_buy_order_reconciler_i2.*`)으로 요소를 찾고 새 동작을 보므로 구현 전 red 다.

## 3. 테스트 계획 1절 표본 기대값(원문)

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

## 4. 테스트 계획 2절 테스트 케이스(원문)

공통 전제(따로 적지 않으면): 4절의 인수 시험 빌드, 뷰포트 390×844, 저장소가 빈 브라우저 컨텍스트, `/` 를 처음 열고 동의 배너는 `consent_reject` 로 닫는다. 「1차 표본 주문표」 는 `chat_file` 로 `fixtures/chat-android.txt` 를 고르고 `product_table` 에 `fixtures/products.txt` 내용을 넣고 `process_button` 을 눌러 만든 화면이다.
대조는 `bank_file` 로 파일을 고르고 `name_column`·`amount_column` 안 선택 칸이 「보낸분」·「입금액」 이 아니면 그 값으로 고른 뒤 `reconcile_button` 을 누르는 것이다.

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

### TC-group-buy-order-reconciler-i2-006 31명 주문표에 30명 초과 안내가 보이고 구독 버튼이 가격 안내를 연다
verifies: AC-group-buy-order-reconciler-i2-006; oracle: integration

- 전제: 공통 전제.
- 동작: `chat_file` 로 `i2/chat-31.txt`, `product_table` 에 `fixtures/products.txt` 를 넣고 `process_button` 을 누른다. 화면을 관측한 뒤 `upgrade_button` 을 누른다. 새로 연 페이지에서 `i2/chat-30.txt` 로 같은 처리를 한다.
- 관측 결과(31명): `order_section` 에 「주문자 31명」 과 주문자01~주문자31 의 행이 모두 있고 `download_button` 이 보이며, `order_section` 위에 `limit_notice` 가 있고 그 안에 `limit_title` 「주문자가 30명을 넘었어요」, `limit_text` 「30명 넘는 회차 정리는 구독으로 열릴 예정이에요. 지금은 주문표와 입금 대조를 그대로 쓸 수 있어요.」, `upgrade_button` 「구독 안내 보기」 가 보인다. `upgrade_button` 을 누르면 주소 경로가 `/pricing/` 이고 `pricing_title` 「가격 안내」 와 `email_input`, 라벨 「구독 출시 알림 받을 이메일」 이 보인다(release.json `/pricing/` 스모크 문구와 같다).
- 관측 결과(30명): 「주문자 30명」 이 보이고 `limit_notice`·`upgrade_button` 이 페이지에 없다.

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

### TC-group-buy-order-reconciler-i2-011 입금 대조·거래내역 실패·안내 문구 노출 이벤트가 난다
verifies: AC-group-buy-order-reconciler-i2-003, AC-group-buy-order-reconciler-i2-008; oracle: integration; observes: EVT-group-buy-order-reconciler-i2-06, EVT-group-buy-order-reconciler-i2-07, EVT-group-buy-order-reconciler-i2-10

- 전제: TC-009 와 같다. `consent_accept` 를 누르고 1차 표본 주문표를 만든다.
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

## 5. 테스트 계획 4절 실행 환경(원문)

- 테스트 루트: Playwright 시험은 `apps/web/e2e/`, vitest 인수 시험은 `apps/web/test/acceptance/`, 표본 파일은 `apps/web/test/fixtures/i2/`(1차 표본은 `apps/web/test/fixtures/`)다. 이 계획의 TC 는 모두 Playwright 라 `apps/web/e2e/` 아래 `*.spec.ts` 에 있고 테스트 이름 앞머리가 TC-ID 다.
- 실행: ADR-0002 CIC-0010 명령(`npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`). `test:acceptance` 빌드는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 과 `GA4_MEASUREMENT_ID=G-TESTTC0000` 을 넣고 `SDLC_SITE_URL` 은 넣지 않는다. 그래서 꼬리말 주소는 시험 페이지의 `location.origin` 이다(E5). Playwright `webServer` 는 `node scripts/serve-static.mjs out 4173` 이다(ADR-0002 2.5절).
- gtag 처리: `https://www.googletagmanager.com/gtag/js*` 요청을 route 로 가로채 빈 스크립트를 돌려준다. 이벤트는 gtag 큐 `window.dataLayer` 의 `['event', 이름, 매개변수]` 항목으로 관측한다. 「매개변수 값 없음」 은 매개변수 객체가 없거나 키가 없다는 뜻이다.
- 브라우저: Playwright Chromium 하나, 뷰포트 390×844, 시간대 `Asia/Seoul`, 로케일 `ko-KR`, `acceptDownloads: true`. 클립보드를 읽는 TC(005·007·008·013·016)는 `context.grantPermissions(['clipboard-read', 'clipboard-write'], {origin})` 을 준다.
- 엑셀 표본은 SheetJS 0.20.3(앱과 같은 판)으로 만든다(1절). 표본을 다시 만들면 바이트가 바뀔 수 있어 스크립트와 결과 파일을 함께 커밋한다.
- 도구 판: Node 는 `apps/web/.nvmrc`, Playwright·vitest·SheetJS 는 `apps/web/package-lock.json`, Java 는 `.tool-versions` 의 `zulu-21.54.109`(Firestore 에뮬레이터).
- 리포트: CIC-0010 이 vitest `acceptance-report.json` 과 Playwright `playwright-report.json` 을 artifact `ultra-acceptance-report` 로 올린다(실패해도 올린다).

## 6. 테스트 계획 5절 회귀 보존과 N절(원문)

5절:

1차 Playwright 인수 시험 TC-group-buy-order-reconciler-001~012(`apps/web/e2e/`)와 1차 단위 시험은 이번 증분 뒤에도 green 이어야 한다. 1차 동작은 REQ-007 의 두 판정 말고는 바뀌지 않는다(spec N절). 다만 아래 변경은 이 증분 설계가 정한 것이라 그 시험을 같은 PR 에서 함께 고친다. 그 밖의 이유로 1차 시험을 고치거나 지우지 않는다.

- 화면 Key: ADR-0002 6절대로 구현이 1차 Key(`ux.group_buy_order_reconciler.*`)를 이 에픽 Key(`ux.group_buy_order_reconciler_i2.*`)로 바꿔 단다. 1차 시험의 Key 문자열을 같은 요소 이름의 새 Key 로 바꾼다. 요소 이름과 기대 동작은 그대로다.
- TC-group-buy-order-reconciler-003: 오류 문구가 UX-i2-01 「형식 오류」 문구로 바뀐다. 1차 시험의 기대 문구만 바꾼다.
- TC-group-buy-order-reconciler-010: `bank_format` 값이 `pasted_table`→`paste`, `csv_file`→`csv` 로 바뀌고 `reconcile_complete` 에 `unpaid_bucket`(그 표본에서 `'1-3'`)이 더해지며 붙여 넣기 오류 문구가 「거래내역 표 없음」 새 문구로 바뀐다(ADR-0002 2.3절).
- 1차 표본(`fixtures/products.txt`·`chat-android.txt`)의 기대 주문표가 그대로인 것은 N절 가정 A1 에 기댄다.

S4a 메모(원문 아님): 「같은 PR 에서 함께 고친다」 는 시험 경로가 QA 소유라 구현 PR 이 고칠 수 없다. 이 task(진입 웨이브)가 먼저 고치고, 구현 task 가 머지되면 green 이 된다(003 은 TASK-1, 010 은 TASK-2).

N절(가정):

- A1. ADR-0002 2.2절 옵션 불일치 규칙을 글자 그대로 따르면 「사과 5kg 부사 2개요」 의 단위 숫자 `5kg` 이 상품 「사과 5kg」 의 옵션(부사·홍로)에 없어 `option_mismatch` 가 된다. 그러면 1차 AC 동작과 이 계획의 E1·TC-001 기대값, 1차 TC-group-buy-order-reconciler-001·002·004·005 가 모두 깨진다. 이 계획은 「조각의 단위 숫자 가운데 찾은 상품의 상품명 글(같이 맞춘 글)에 들어 있는 것은 옵션 대조와 수량 읽기에서 빼고 상품명의 일부로 본다」 고 가정했다.
- ADR-0002 2.1절 예시의 「2026년 11월 14일 금요일」 은 토요일이다. 표본은 실제 요일(토요일)을 쓴다. PC 날짜 줄 문법이 요일 글자를 검사하지 않기를 권한다.
- 인수 시험 빌드에 `SDLC_SITE_URL` 을 넣지 않는다고 가정했다(4절). 넣으면 E5 의 `<origin>` 을 그 값으로 바꾼다.
- A2. 폼 응답의 자유 주문 열 칸이 비면 주문도 확인 필요도 아니다(1차의 주문 낱말 없는 메시지와 같다).
- A3. 폼 응답 주문표의 주문자 순서는 응답 행 순서, 한 사람 안 품목 순서는 고른 주문 열의 왼쪽부터다.
- A4. 미입금·금액 불일치 묶음 안 순서는 주문표 주문자 순서다(1차와 같다). 안내 문구 사람 줄은 그 두 순서를 잇는다(ADR-0002 2.2절 `reminderTargets`).
- A5. TC-003 의 「거래내역 N건을 읽었어요」 건수는 1차 CSV 요약과 같은 셈법(읽은 행 수)을 따르며 1차 `bank.csv` 로 1차 화면이 낸 수와 같아야 한다. 시험은 엑셀 두 파일의 수가 1차 `bank.csv` 의 수와 같은지로 본다. 숫자 자체를 박지 않는다.
- 암호 걸린 xls·xlsx(`encrypted`)와 읽지 못하는 파일(`unreadable`)의 문구는 표본을 만들 도구가 저장소에 없어 TC 로 두지 않았다. 구현 task 가 `readBankWorkbook` 단위 시험으로 덮는다.
- 유사 이름 후보의 순서(금액 같은 사람 먼저)와 세 명 상한은 AC-004 표본에 후보가 둘 이상인 입금이 없어 TC 로 보지 않는다. `suggestOrderers` 단위 시험으로 덮는다.
- release.json 스모크의 `tc` 두 칸(`TC-group-buy-order-reconciler-i2-001` 은 `/`, `TC-group-buy-order-reconciler-i2-006` 은 `/pricing/`)은 이 계획의 같은 번호 TC 와 맞다.

## 7. analytics-spec 이벤트 이름과 매개변수(원문 「매개변수」 줄)

모든 매개변수 값은 아래 적은 고정 값 가운데 하나다. 대화명·입금자명·폼 응답 칸·메시지 원문·금액·안내 문구 글·이메일·파일 이름은 어떤 매개변수에도 담지 않는다(REQ-008, AC-008).

| EVT | 이벤트 이름 | 매개변수 |
|---|---|---|
| 01 | `order_sheet_download` | `format`=`csv`, `people_bucket`=`1-10`\|`11-30`\|`31+` |
| 02 | `chat_parsed` | `format`=`mobile_txt`\|`pc_txt`\|`pc_csv`\|`en_txt`\|`unknown`, `orders_bucket`=`0`\|`1-10`\|`11-30`\|`31+`, `needs_check_ratio_bucket`=`0`\|`1-10`\|`11-30`\|`31+` |
| 03 | `form_parsed` | `format`=`form_csv`\|`unknown`, `orders_bucket`=`0`\|`1-10`\|`11-30`\|`31+` |
| 04 | `input_processed` | `source`=`chat`\|`form` |
| 05 | `input_unreadable` | `source`=`chat`\|`form` |
| 06 | `reconcile_complete` | `bank_format`=`csv`\|`xls`\|`xlsx`\|`paste`, `unmatched_bucket`=`0`\|`1-3`\|`4-10`\|`11+`, `unpaid_bucket`=`0`\|`1-3`\|`4-10`\|`11+` |
| 07 | `bank_parse_failed` | `bank_format`=`csv`\|`xls`\|`xlsx`\|`paste`\|`unknown` |
| 08 | `name_suggest_shown` | `suggest_bucket`=`1-3`\|`4-10`\|`11+` |
| 09 | `name_suggest_accept` | 없음 |
| 10 | `reminder_shown` | `unpaid_bucket`=`1-3`\|`4-10`\|`11+` |
| 11 | `reminder_copy` | `footer`=`on`\|`off`, `unpaid_bucket`=`1-3`\|`4-10`\|`11+` |
| 12 | `footer_first_visit` | 없음 |
| 13 | `pricing_view` | `trigger`=`nav`\|`limit_30` |
| 14 | `limit_pricing_view` | 없음 |
| 15 | `upgrade_click` | 없음 |
| 16 | `preregister_submit` | 없음 |
| 17 | `limit_preregister_submit` | 없음 |

analytics-spec 2절(원문 요약): 동의 전에는 어떤 이벤트도 보내지 않고 gtag 스크립트도 넣지 않는다. 「허용 안 함」 을 고르면 끝까지 보내지 않는다. 배너는 UX-i2-01 의 `consent_banner` 이고 수락 버튼은 `data-sdlc-consent="accept"` 를 단다. 꼬리말 첫 방문(EVT-12)은 동의 순간에 보낸다.

## 8. ADR-0002 7절 CIC-0010(원문)

- job: .github/workflows/ci.yml#acceptance
- 명령: `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`
- 필수: 아니오(job id 에 acceptance 가 들어 필수 체크에서 빠진다)
- 무엇을 보나: `test:acceptance` 는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080`·`GA4_MEASUREMENT_ID=G-TESTTC0000` 으로 빌드한 뒤 `vitest run --dir test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 과 `playwright test --reporter=list,json`(JSON 은 `playwright-report.json`)을 차례로 돈다. Playwright `webServer` 는 `node scripts/serve-static.mjs out 4173` 이다(2.5절). 실패해도 두 JSON 리포트를 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`, design-infra-10). Firestore 에뮬레이터는 Java 21 이 필요해 저장소 `.tool-versions` 의 `java zulu-21.54.109` 를 쓴다(등록부 3절).
