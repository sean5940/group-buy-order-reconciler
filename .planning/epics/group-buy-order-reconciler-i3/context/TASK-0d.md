# TASK-0d 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0d 가 따르는 상류 원문을 옮긴 것이다. 원문과 다르면 원문이 앞선다. 표본 파일 원문은 `context/TASK-0a.md` 2절, UX Key 와 화면 문구는 Source `brief.md` 4.1·4.2 다.

## 1. 출처

| 사본 절 | 원본 경로(Product) | git_blob |
|---|---|---|
| 2·3·4·5·7 | epics/group-buy-order-reconciler-i3/test-plan.md 1절(전략·기대값)·2절·4절·5절·N절 | 749107449ec1513d4778a40fd2dc5e943e25f9a9 |
| 6 | epics/group-buy-order-reconciler-i3/analytics-spec.md 1·2절 | c985bb8b03879ddb35809f69b7006f676dae169f |
| 8 | decisions/adr/0003-xlsx-and-bank-presets.md 7절 CIC-0015 | feb2033981a64cd860888482bf5d0e5680b6e315 |

## 2. 범위와 전략(테스트 계획 1절 원문)

- lite 경로라 AC 마다 TC 하나를 같은 번호로 둔다(TC-001~007 이 AC-001~007). TC-008~011 은 analytics-spec 의 지표 이벤트(EVT-01~14)가 정해진 매개변수로 나는지를, TC-012 는 동의 규칙을 새 흐름에서 본다. 이벤트 매개변수가 정해진 값뿐이라는 것은 AC-007 의 일부라 이 다섯은 AC-007 과 그 흐름의 AC 를 함께 검증한다.
- 모든 TC 는 integration 이다. 정적 내보내기 빌드(`apps/web/out/`)를 띄운 브라우저에서 Playwright 가 사용자처럼 파일을 넣고 누르고, 화면 글자·내려받은 파일(CSV 바이트, xlsx 를 SheetJS 로 다시 읽은 시트와 칸 형식)·브라우저 요청 기록·`window.dataLayer` 를 관측한다.
- 화면 요소는 `data-ux-key` 속성으로 찾는다. 이 문서에서 `bank_preset` 처럼 적은 이름은 `ux.group_buy_order_reconciler_i3.01.bank_preset`(가격 안내 화면 요소는 `.02.`)의 줄임이다. i3 레지스트리에 없는 2차 요소는 「2차 `done_message`」 처럼 적고 `ux.group_buy_order_reconciler_i2.<NN>.<요소>` 를 뜻한다(keys.md 1절). 묶음 Key 안의 데이터 행(이름·금액·열 제목)은 묶음으로 범위를 좁힌 뒤 글자로 찾는다.
- device_manual TC 는 없다. 내려받은 파일·네트워크 요청·이벤트 매개변수·화면 문구는 모두 브라우저 자동화로 관측할 수 있다(design-engineer-14). 운영 배포 뒤에만 볼 수 있는 TC 도 없다(`phase: post_deploy` 없음). 사전 등록은 Firestore 에뮬레이터로 본다.
- 순수 함수의 세부 규칙(`matchBankPreset` 의 정확 일치·가장 왼쪽 열, `findHeaderRow` 의 30줄 상한, `isEncryptedContainer` 의 CFB 판정, `readBankWorkbook` 이유 순서, `optionUnitTokens`, `repickOrderColumns`, `buildOrderWorkbook` 의 표시 서식 `#,##0`·`0`, `pricingTrigger`)은 구현 task 가 단위 시험으로 둔다(CIC-0013). 이 계획의 TC 는 AC 결과만 본다.
- `baseline: green` TC 는 없다. 모든 TC 가 이 증분의 Key 이름(`ux.group_buy_order_reconciler_i3.*`)으로 요소를 찾으므로 구현이 Key 를 바꿔 달기 전에는 red 다. TC-005·006 의 동작 일부는 2차 구현에 이미 들어 있을 수 있지만(2차 발견 TASK-1 PR #15) Key 와 다시 고르기 규칙이 새것이라 green 으로 받지 않는다.

## 3. 표본 기대값(테스트 계획 1절 원문)

**E1. xlsx 주문표**(1차 표본 주문표). 「사람별 주문표」 시트는 머리 `주문자,상품,옵션,수량,금액` 과 1차 테스트 계획 TC-004 의 첫 묶음 일곱 행, 「상품별 합계」 시트는 머리 `상품,옵션,발주 수량` 과 둘째 묶음 네 행이다(ADR-0003 2.1절). 단가 열은 ADR-0003 N절 상류 확인 요청의 답을 따른다(N절). 옵션이 없는 칸(감귤 3kg)은 비었거나 빈 글자다.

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

## 4. 테스트 케이스(테스트 계획 2절 원문)

공통 전제(따로 적지 않으면): 4절의 인수 시험 빌드, 뷰포트 390×844, 저장소가 빈 브라우저 컨텍스트, `/` 를 처음 열고 동의 배너는 `consent_reject` 로 닫는다. 「1차 표본 주문표」 는 `chat_file` 로 `fixtures/chat-android.txt` 를 고르고 `product_table` 에 `fixtures/products.txt` 내용을 넣고 `process_button` 을 눌러 만든 화면이다.
「내려받기」 는 단추를 누르고 Playwright download 이벤트로 파일을 받는 것이다. 「거래내역을 넣는다」 는 `bank_file` 에 파일을 고르는 것이다(Playwright 는 `accept` 를 거치지 않는다).

### TC-group-buy-order-reconciler-i3-001 xlsx 에 사람별 시트와 상품별 합계 시트가 숫자 칸으로 들어 있다
verifies: AC-group-buy-order-reconciler-i3-001; oracle: integration

- 전제: 공통 전제. 처음 화면을 아래로 스크롤하면 자주 묻는 질문 묶음에 「공구 주문서를 엑셀로 정리할 수 있나요?」 가 보인다(release.json `/` 스모크와 같은 문구). 1차 표본 주문표.
- 동작: `download_button` 으로 CSV 를 내려받는다. 같은 페이지에서 `download_xlsx_button` 으로 xlsx 를 내려받는다. xlsx 바이트를 SheetJS 0.20.3 `read(buf, {type: 'buffer'})` 로 읽는다.
- 관측 결과:
  - 두 단추가 `order_section` 안에 함께 보이고 각각 「주문표 엑셀(xlsx) 내려받기」·「주문표 CSV 내려받기」 다. xlsx 를 내려받은 뒤에도 `download_button` 이 보인다.
  - xlsx 파일 이름이 `공구주문표_<오늘 YYYYMMDD>.xlsx` 다.
  - 통합 문서의 시트 이름이 차례로 「사람별 주문표」「상품별 합계」 둘뿐이다.
  - 「사람별 주문표」 시트의 각 행(머리 포함)이 같은 페이지에서 받은 CSV 첫 묶음의 행과 차례로 같고, 「상품별 합계」 시트의 각 행이 CSV 둘째 묶음의 행과 차례로 같다. 비교는 칸마다 xlsx 값의 글자(숫자는 `String(v)`)와 CSV 칸에서 앞의 `'` 를 뗀 글을 견준다. 두 시트 모두 E1 과 같다.
  - 머리 줄 칸은 글자 칸(`t === 's'`)이다. 사람별 시트의 「수량」·「금액」 열과 합계 시트의 「발주 수량」 열의 데이터 칸은 모두 숫자 칸(`t === 'n'`)이고 주문자·상품·옵션 칸은 숫자 칸이 아니다. 단가 열이 있으면 그 데이터 칸도 숫자 칸이다(N절 단가 질문).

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

### TC-group-buy-order-reconciler-i3-004 xlsx 를 받은 뒤에만 구독 안내 줄이 보이고 가격 안내를 연다
verifies: AC-group-buy-order-reconciler-i3-004; oracle: integration

- 전제: 공통 전제와 Firestore 에뮬레이터(4절). 1차 표본 주문표.
- 동작: `download_button` 으로 CSV 를 내려받고 화면을 읽는다. 이어서 `download_xlsx_button` 으로 xlsx 를 내려받고 화면을 읽는다. 그다음 `upsell_button` 을 누른다.
- 관측 결과:
  - CSV 만 받은 뒤 `upsell_notice` 가 페이지에 없다.
  - xlsx 를 받은 뒤 `order_section` 안, `download_button` 아래에 `upsell_notice` 가 있고 `upsell_title` 「여러 회차를 이어 관리하려면」, `upsell_text` 「회차마다 주문표를 새로 만들지 않고 누적 잔액과 상품표를 이어 쓰는 구독이 열릴 예정이에요. 지금 쓰는 기능은 그대로 무료예요.」, `upsell_button` 「구독 안내 보기」 가 보인다. 같은 때 `order_section` 의 주문 행(1차 기대 주문표 일곱 행)과 `bank_file`·`bank_paste` 가 보이고 `bank_paste` 에 글을 넣을 수 있다. 모달·대화 상자(`role="dialog"`)가 없다.
  - `upsell_button` 을 누르면 주소 경로가 `/pricing/` 이고 검색 문자열에 `from=sheet_upsell` 이 있으며 `pricing_title` 「가격 안내」, `email_input` 과 그 라벨 「구독 출시 알림 받을 이메일」 이 보인다(release.json `/pricing/` 스모크 문구와 같다).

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

### TC-group-buy-order-reconciler-i3-007 새 흐름에서 파일 내용이 네트워크로 나가지 않고 엑셀 코드도 사이트 안에서만 받는다
verifies: AC-group-buy-order-reconciler-i3-007; oracle: integration

- 전제: 4절 빌드와 gtag 처리. `page.on('request')` 로 모든 요청의 URL·자원 종류·본문(`postDataBuffer` 를 UTF-8 로 푼 값)을 기록한다. 저장소가 빈 컨텍스트로 `/` 를 열고 `consent_accept` 를 누른다.
- 동작: 한 브라우저 컨텍스트에서 차례로 하고 각 단계는 새 페이지에서 시작한다. ① 1차 표본 주문표에서 TC-001 동작(CSV 와 xlsx 내려받기) ② 1차 표본 주문표에 `i3/bank-kakaobank.csv` 를 넣고 대조 ③ 1차 표본 주문표에 `i3/bank-encrypted.xlsx` 를 넣음 ④ TC-004 동작(가격 안내가 보일 때까지).
- 관측 결과:
  - 기록된 모든 요청의 URL(원문과 퍼센트 디코딩한 값)과 본문에 다음 문자열이 하나도 없다. 대화명·입금자명(김민지·박서준·이하늘·이 하늘·최유나·정도윤·공구방장·최유나엄마), 메시지 원문 조각(「사과 5kg 부사 2개요」·「홍로 취소해 주세요」·「배 7.5kg 1개요」), 금액 문자열(`111000`·`111,000`·`308000`·`308,000`·`62000`·`62,000`·`96000`·`105000`), 상품명(「사과 5kg」·「감귤 3kg」·「한라봉」), 은행 열 제목(「거래금액」·「거래 후 잔액」), 파일 이름(`공구주문표_`·`bank-kakaobank`·`bank-encrypted`).
  - 자원 종류가 script 인 요청 가운데 출처가 페이지 출처와 다른 것은 모두 호스트가 `www.googletagmanager.com` 이다. ① 의 xlsx 내려받기 전후로 엑셀 코드를 담은 script 요청은 페이지 출처의 `/_next/static/chunks/` 아래다.
  - `window.dataLayer` 의 이벤트 항목(`['event', 이름, 매개변수]`)마다 이름이 analytics-spec 1절의 열네 이름이나 그 머리말이 적은 2차 이벤트 이름 가운데 하나이고, 매개변수 값이 모두 그 이벤트에 정해진 고정 값(이 증분 이벤트는 analytics-spec 1절 「매개변수」 칸, 2차 이벤트는 2차 analytics-spec) 가운데 하나다.

### TC-group-buy-order-reconciler-i3-008 주문표 내려받기 이벤트가 형식과 함께 난다
verifies: AC-group-buy-order-reconciler-i3-001, AC-group-buy-order-reconciler-i3-007; oracle: integration; observes: EVT-group-buy-order-reconciler-i3-01, EVT-group-buy-order-reconciler-i3-02

- 전제: TC-007 과 같은 빌드·gtag 처리. 저장소가 빈 컨텍스트로 `/` 를 열고 `consent_accept` 를 누른다. 1차 표본 주문표.
- 동작: `download_button` 으로 CSV 를 내려받는다. `window.dataLayer` 를 읽는다. 이어서 `download_xlsx_button` 으로 xlsx 를 내려받고 다시 읽는다.
- 관측 결과: CSV 뒤 `order_sheet_download` 가 정확히 한 번 `{format: 'csv', people_bucket: '1-10'}` 로 있고 `order_sheet_xlsx_download` 는 없다. xlsx 뒤 `order_sheet_download` 가 모두 두 번이고 둘째가 `{format: 'xlsx', people_bucket: '1-10'}` 이며, `order_sheet_xlsx_download` 가 정확히 한 번(매개변수 값 없음) 있다.

### TC-group-buy-order-reconciler-i3-009 거래내역 읽기·은행 꼴·열 바꾸기·대조 이벤트가 정해진 매개변수로 난다
verifies: AC-group-buy-order-reconciler-i3-002, AC-group-buy-order-reconciler-i3-007; oracle: integration; observes: EVT-group-buy-order-reconciler-i3-03, EVT-group-buy-order-reconciler-i3-04, EVT-group-buy-order-reconciler-i3-05, EVT-group-buy-order-reconciler-i3-06, EVT-group-buy-order-reconciler-i3-08

- 전제: TC-008 과 같다(같은 컨텍스트라 둘째 페이지부터는 동의 기록이 남아 배너가 없다). 페이지마다 1차 표본 주문표에서 시작한다.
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

### TC-group-buy-order-reconciler-i3-011 구독 안내 진입과 머리줄 진입의 가격 안내·사전 등록 이벤트가 갈린다
verifies: AC-group-buy-order-reconciler-i3-004, AC-group-buy-order-reconciler-i3-007; oracle: integration; observes: EVT-group-buy-order-reconciler-i3-10, EVT-group-buy-order-reconciler-i3-11, EVT-group-buy-order-reconciler-i3-12, EVT-group-buy-order-reconciler-i3-13, EVT-group-buy-order-reconciler-i3-14

- 전제: 4절 빌드(측정 ID 와 에뮬레이터 주소)와 gtag 처리, Firestore 에뮬레이터(`demo-gonggu-jangbu`). `/` 에서 `consent_accept` 를 누른다. 정리 도구와 가격 안내 사이 이동은 `next/link` 클라이언트 이동이라 같은 문서의 `window.dataLayer` 를 계속 본다.
- 동작 가: 1차 표본 주문표에서 `download_xlsx_button` 으로 내려받고 `upsell_button` 을 누른다. `pricing_title` 이 보이면 `email_input` 에 `tc011a@example.com` 을 넣고 `submit_button` 을 누른다.
- 관측 결과 가: `upgrade_click` 이 `{trigger: 'sheet_upsell'}` 로 정확히 한 번 있다. 가격 안내가 열린 뒤 `pricing_view` 가 `{trigger: 'sheet_upsell'}` 로, `upsell_pricing_view` 가 매개변수 값 없이 각각 정확히 한 번 있고 `limit_pricing_view` 는 없다. 2차 `done_message` 「등록했어요. 구독이 열리면 이 주소로 알려 드릴게요.」 가 보인 뒤 `preregister_submit` 과 `upsell_preregister_submit` 이 각각 정확히 한 번(매개변수 값 없음) 있고 `limit_preregister_submit` 은 없으며, `tc011a@example.com` 이 dataLayer 어디에도 없다.
- 동작 나: 새 페이지에서 `/` 를 열고 `pricing_link` 로 가격 안내에 간다. `email_input` 에 `tc011b@example.com` 을 넣고 `submit_button` 을 누른다.
- 관측 결과 나: `pricing_view` 가 `{trigger: 'nav'}` 로 한 번 있고 `upsell_pricing_view` 는 없다. 2차 `done_message` 가 보인 뒤 `preregister_submit` 이 한 번 있고 `upsell_preregister_submit` 은 없다.
- 동작 다: 새 페이지에서 `/pricing/` 을 주소로 바로 연다.
- 관측 결과 다: `pricing_title` 이 보인 뒤 `pricing_view` 가 `{trigger: 'nav'}` 로 정확히 한 번 있다(EVT-11 의 `trigger: load`).

### TC-group-buy-order-reconciler-i3-012 동의 전이나 거절 뒤에는 새 흐름에서도 GA4 를 부르지 않는다
verifies: AC-group-buy-order-reconciler-i3-007; oracle: integration

- 전제: TC-007 과 같은 빌드와 요청 기록. 저장소가 빈 컨텍스트로 `/` 를 연다.
- 동작: 배너를 누르지 않은 채 1차 표본 주문표에서 `download_xlsx_button` 으로 내려받고 `i3/bank-kakaobank.csv` 를 넣어 대조한다. 새 페이지(배너가 다시 뜬다)에서 `consent_reject` 를 누르고 1차 표본 주문표에 `i3/bank-encrypted.xlsx` 를 넣은 뒤 `download_xlsx_button` 으로 내려받고 `upsell_button` 을 누른다.
- 관측 결과: 동작 내내 호스트가 `googletagmanager.com`·`google-analytics.com` 으로 끝나는 요청이 하나도 없고 `window.dataLayer` 에 이벤트 항목이 없다. 거절 뒤 localStorage `gonggu-jangbu.consent` 가 `reject` 다.

## 5. 실행 환경(테스트 계획 4절 원문)

- 테스트 루트: Playwright 시험은 `apps/web/e2e/`, vitest 인수 시험은 `apps/web/test/acceptance/`, 표본 파일은 `apps/web/test/fixtures/i3/`(1·2차 표본은 `apps/web/test/fixtures/`·`fixtures/i2/`)다. 이 계획의 TC 는 모두 Playwright 라 `apps/web/e2e/` 아래 `*.spec.ts` 에 있고 테스트 이름 앞머리가 TC-ID 다.
- 실행: ADR-0003 CIC-0015 명령(`npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`). `test:acceptance` 빌드는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 과 `GA4_MEASUREMENT_ID=G-TESTTC0000` 을 넣는다. Playwright `webServer` 는 `node scripts/serve-static.mjs out 4173` 이다.
- gtag 처리: `https://www.googletagmanager.com/gtag/js*` 요청을 route 로 가로채 빈 스크립트를 돌려준다. 이벤트는 gtag 큐 `window.dataLayer` 의 `['event', 이름, 매개변수]` 항목으로 관측한다. 「매개변수 값 없음」 은 매개변수 객체가 없거나 키가 없다는 뜻이다.
- 브라우저: Playwright Chromium 하나, 뷰포트 390×844, 시간대 `Asia/Seoul`, 로케일 `ko-KR`, `acceptDownloads: true`. 「오늘 YYYYMMDD」 는 시험이 같은 시간대로 셈한 날짜다.
- xlsx 읽기: 시험 코드가 `apps/web` 의존성의 SheetJS 0.20.3 으로 내려받은 파일을 읽는다(앱과 같은 판). 표본 엑셀도 같은 판으로 만든다. 표본을 다시 만들면 바이트가 바뀔 수 있어 스크립트와 결과 파일을 함께 커밋한다.
- 도구 판: Node 는 `apps/web/.nvmrc`, Playwright·vitest·SheetJS 는 `apps/web/package-lock.json`, Java 는 `.tool-versions` 의 `zulu-21.54.109`(Firestore 에뮬레이터).
- 리포트: CIC-0015 가 vitest `acceptance-report.json` 과 Playwright `playwright-report.json` 을 artifact `ultra-acceptance-report` 로 올린다(실패해도 올린다).

## 6. 회귀 보존(테스트 계획 5절 원문)

1차 Playwright 인수 시험 TC-group-buy-order-reconciler-001~012, 2차 TC-group-buy-order-reconciler-i2-001~016(`apps/web/e2e/`)과 1·2차 단위 시험은 이번 증분 뒤에도 green 이어야 한다. 1·2차 동작은 spec REQ-005·006 과 ADR-0003 이 정한 아래 변경 말고는 바뀌지 않는다. 아래 변경은 이 증분 설계가 정한 것이라 그 동작을 바꾸는 task 가 같은 PR 에서 그 시험을 함께 고친다. 그 밖의 이유로 1·2차 시험을 고치거나 지우지 않는다.

- 화면 Key: keys.md 1절대로 i3 레지스트리에 있는 요소는 이 에픽 Key(`ux.group_buy_order_reconciler_i3.*`)로 바꿔 단다. 1·2차 시험이 그 요소를 찾는 Key 문자열만 같은 요소 이름의 i3 Key 로 바꾼다. i3 레지스트리에 없는 요소(유사 이름 제안·손으로 잇기·금액 확인 필요·안내 문구·30명 초과 안내·형식 오류·`done_message` 등)의 2차 Key 는 그대로라 그 시험은 고치지 않는다. 요소 이름과 기대 동작은 그대로다.
- 은행 꼴 알아보기(ADR-0003 2.2절): 1·2차 거래내역 표본(`bank.csv`·`bank-euckr.csv`·`i2/bank-header.xlsx`·`i2/bank-header.xls`·`i2/bank-suggest.csv`·`i2/bank-reminder.csv`·`i2/bank-007.csv`)의 열 제목 「보낸분」·「입금액」 은 국민은행 꼴 후보와 같아 이제 `kb` 로 알아본다. 그래서 「보낸분」·「입금액」 이 계속 미리 골라지고 시험의 열 고르기 단계는 그대로 돈다. 화면에 「국민은행 거래내역으로 알아봤어요」 상자가 더 보이지만 1·2차 시험은 그 자리를 보지 않는다.
- 이벤트 매개변수(ADR-0003 2.7절): `reconcile_complete` 객체를 견주는 1차 TC-010, 2차 TC-011·012 의 기대값에 `bank_preset: 'kb'` 를 더한다. `bank_parse_failed` 객체를 견주는 1차 TC-010(붙여 넣기 → `reason: 'no_table'`), 2차 TC-011(붙여 넣기 `no_table`, 열 제목 없는 xlsx `no_header`, txt `extension`)의 기대값에 `reason` 을 더한다.
- 이벤트 허용 표: dataLayer 이벤트 이름·매개변수 값을 허용 표와 견주는 1차 TC-007·2차 TC-008 의 표를 2차 analytics-spec 과 이 증분 analytics-spec(EVT-01~14)을 합친 표로 바꾼다(ADR-0003 2.9절). 1·2차 흐름에서도 이제 `bank_parsed`·`bank_preset_recognized`·`bank_input_attempt` 가 나기 때문이다.
- 그대로인 것: CSV 내려받기 바이트(1차 TC-004), 2차 오류 문구 넷, 30명 안내의 `upgrade_click`(매개변수 없음)과 `pricing_view` `{trigger: 'limit_30'}`, 1차 표본 주문표(2차 테스트 계획 가정 A1 이 REQ-005 로 올라왔다). 2차 TC-002 는 상품표를 먼저 넣으므로 REQ-006 의 영향을 받지 않는다.

이 계획의 배치: 시험 경로가 QA 소유라 위 바꿈은 구현 PR 이 아니라 이 task 가 진입 웨이브에서 먼저 한다. TASK-1 이 Key 를 바꿔 달고 `bank_preset`·`reason` 을 채우면 green 이 된다.

### 이 증분 이벤트 허용 값(analytics-spec 1절, 2차 표와 합칠 몫)

| 이벤트 | 매개변수 → 허용 값 |
|---|---|
| order_sheet_download | `format`: csv·xlsx, `people_bucket`: 1-10·11-30·31+ |
| order_sheet_xlsx_download | 없음 |
| bank_parsed | `bank_format`: csv·xls·xlsx·paste, `bank_preset`: kakaobank·tossbank·kb·shinhan·woori·hana·nh·none |
| bank_preset_recognized | 없음 |
| bank_columns_edit | `bank_preset`: kakaobank·tossbank·kb·shinhan·woori·hana·nh |
| bank_input_attempt | 없음 |
| bank_parse_failed | `bank_format`: csv·xls·xlsx·paste·unknown, `reason`: encrypted·no_header·no_table·extension·unreadable |
| reconcile_complete | `bank_format`: csv·xls·xlsx·paste, `bank_preset`: 여덟 값, `unmatched_bucket`·`unpaid_bucket`: 0·1-3·4-10·11+ |
| bank_encrypted_fail | 없음 |
| upgrade_click | `trigger`: sheet_upsell(30명 안내는 매개변수 없음) |
| pricing_view | `trigger`: nav·limit_30·sheet_upsell |
| upsell_pricing_view | 없음 |
| preregister_submit | 없음 |
| upsell_preregister_submit | 없음 |

2절(동의 원문): GA4 를 쓰면 쿠키 동의 배너가 늘 들어간다. 동의 전에는 어떤 이벤트도 보내지 않고 gtag 스크립트도 넣지 않는다. 「허용 안 함」 을 고르면 끝까지 보내지 않는다. 배너는 UX-i3-01 의 `consent_banner` 이고 수락 버튼은 `data-sdlc-consent="accept"` 를 단다.

## 7. 테스트 계획 N절(원문 발췌)

- 단가 열: ADR-0003 N절 상류 확인 요청(제안 표지 `[S2]`)의 답을 기다린다. 이 계획의 E1 과 TC-001 은 ADR 2.1절의 지금 머리(`주문자,상품,옵션,수량,금액`)로 적었다. 선택지 1 이면 TC-001 의 사람별 시트 비교를 「CSV 에 있는 열의 값이 같고 단가 열이 숫자 칸」 으로, 선택지 2 면 E1·1차 TC-004 의 CSV 기대 묶음에 단가 열을 더하고, 선택지 3 이면 지금 그대로 둔다. 답이 오면 이 절과 TC-001 을 함께 고친다.
- 암호 걸린 xlsx 표본은 ADR-0003 2.3절대로 `XLSX.CFB` 로 만든 합성 파일이다. 엑셀이 실제로 암호를 건 파일과 같은 구조인지는 ADR Risks 의 추론에 기댄다. 실제 파일 대조는 이 계획 밖이다.
- A1. AC-006 의 「2차 표본 기대 주문표」 는 2차 TC-002 가 만든 E2(이름 열 「이름」, 주문 열 「사과 5kg 부사」「감귤 3kg」「기타 주문」)다. 「기타 주문」 은 상품명과 같은 열 제목이 아니라 다시 고르기로 켜지지 않으므로, TC-006 동작 가는 다시 골라진 상태를 먼저 관측한 뒤 2차 TC-002 와 같이 「기타 주문」 을 손으로 켜고 처리한다.
- A2. 상품표 없이 폼 응답을 고르면 주문 열이 하나도 켜지지 않는다(ADR-0003 2.5절 「빈 상품 목록으로 다시 고른다」). TC-006 동작 나는 이 가정에 기대지 않게 「이미 켜진 칸이 있으면 끈다」 를 두었다.
- A3. 은행 꼴 표본의 열 제목은 ADR-0003 2.2절 표의 첫 후보를 그대로 썼다.
- A4. 열 바꾸기 이벤트(`bank_columns_edit`)는 「처음 바꿨을 때 그 거래내역에서 한 번」 이라 되돌리고 다른 칸을 바꿔도 한 번이다(analytics-spec EVT-05).
- release.json 스모크의 `tc` 두 칸(`TC-group-buy-order-reconciler-i3-001` 은 `/`, `TC-group-buy-order-reconciler-i3-004` 는 `/pricing/`)은 이 계획의 같은 번호 TC 와 맞다.

## 8. ADR-0003 7절 CIC-0015(원문)

- job: .github/workflows/ci.yml#acceptance
- 명령: `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`
- 필수: 아니오(job id 에 acceptance 가 들어 필수 체크에서 빠진다)
- 무엇을 보나: 2차와 같다. `test:acceptance` 는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080`·`GA4_MEASUREMENT_ID=G-TESTTC0000` 으로 빌드한 뒤 vitest 인수 시험(`acceptance-report.json`)과 Playwright(`playwright-report.json`, `webServer` 는 `node scripts/serve-static.mjs out 4173`)를 차례로 돈다. Playwright 는 내려받은 xlsx 를 SheetJS 로 다시 읽어 시트·칸 형식을 본다. 실패해도 두 JSON 리포트를 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`, design-infra-10). Firestore 에뮬레이터는 저장소 `.tool-versions` 의 `java zulu-21.54.109` 를 쓴다(등록부 3절).
