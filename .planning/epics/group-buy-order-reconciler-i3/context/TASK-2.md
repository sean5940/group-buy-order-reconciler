# TASK-2 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-2 가 따르는 상류 원문을 옮긴 것이다. 원문과 다르면 원문이 앞선다. 화면 배치·상태·문구·Key 는 Source `brief.md` 4.1(UX-i3-01 default·loading·upsell·보이는 문구)·4.2(UX-i3-02)·4.3(UXDR-0003)·4.4(DESIGN.md)를 쓴다. 표본 파일 원문은 `context/TASK-0a.md` 2절이다.

## 1. 출처

| 사본 절 | 원본 경로(Product) | git_blob |
|---|---|---|
| 2·3 | epics/group-buy-order-reconciler-i3/test-plan.md 1절 E1, 2절 공통 전제와 TC-001·004·007·008·011·012, 4절, N절 단가 항목 | 749107449ec1513d4778a40fd2dc5e943e25f9a9 |
| 4·5 | decisions/adr/0003-xlsx-and-bank-presets.md 2.1·2.6·2.7·2.8절, 6절 가운데 이 task 의 심볼, N절 상류 확인 요청 | feb2033981a64cd860888482bf5d0e5680b6e315 |
| 6 | epics/group-buy-order-reconciler-i3/analytics-spec.md EVT-01·02·10~14, 2절 | c985bb8b03879ddb35809f69b7006f676dae169f |
| 7 | epics/group-buy-order-reconciler-i3/release.json | 9d0e09e8d510786097260a227353f4e656714e20 |

## 2. 표본 기대값 E1(원문)

**E1. xlsx 주문표**(1차 표본 주문표). 「사람별 주문표」 시트는 머리 `주문자,상품,옵션,수량,금액` 과 1차 테스트 계획 TC-004 의 첫 묶음 일곱 행, 「상품별 합계」 시트는 머리 `상품,옵션,발주 수량` 과 둘째 묶음 네 행이다(ADR-0003 2.1절). 단가 열은 ADR-0003 N절 상류 확인 요청의 답을 따른다(N절). 옵션이 없는 칸(감귤 3kg)은 비었거나 빈 글자다.

1차 TC-004 의 CSV 기대 바이트는 Source 의 1차 인수 시험(`apps/web/e2e/acceptance/ledger.spec.ts`)과 `lib/export/order-csv.test.ts` 에 있다. 이 task 는 CSV 바이트를 바꾸지 않는다.

## 3. TC 원문(이 task 의 tested-by)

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

### TC-group-buy-order-reconciler-i3-004 xlsx 를 받은 뒤에만 구독 안내 줄이 보이고 가격 안내를 연다
verifies: AC-group-buy-order-reconciler-i3-004; oracle: integration

- 전제: 공통 전제와 Firestore 에뮬레이터(4절). 1차 표본 주문표.
- 동작: `download_button` 으로 CSV 를 내려받고 화면을 읽는다. 이어서 `download_xlsx_button` 으로 xlsx 를 내려받고 화면을 읽는다. 그다음 `upsell_button` 을 누른다.
- 관측 결과:
  - CSV 만 받은 뒤 `upsell_notice` 가 페이지에 없다.
  - xlsx 를 받은 뒤 `order_section` 안, `download_button` 아래에 `upsell_notice` 가 있고 `upsell_title` 「여러 회차를 이어 관리하려면」, `upsell_text` 「회차마다 주문표를 새로 만들지 않고 누적 잔액과 상품표를 이어 쓰는 구독이 열릴 예정이에요. 지금 쓰는 기능은 그대로 무료예요.」, `upsell_button` 「구독 안내 보기」 가 보인다. 같은 때 `order_section` 의 주문 행(1차 기대 주문표 일곱 행)과 `bank_file`·`bank_paste` 가 보이고 `bank_paste` 에 글을 넣을 수 있다. 모달·대화 상자(`role="dialog"`)가 없다.
  - `upsell_button` 을 누르면 주소 경로가 `/pricing/` 이고 검색 문자열에 `from=sheet_upsell` 이 있으며 `pricing_title` 「가격 안내」, `email_input` 과 그 라벨 「구독 출시 알림 받을 이메일」 이 보인다(release.json `/pricing/` 스모크 문구와 같다).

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

실행 환경(테스트 계획 4절 원문): 실행은 ADR-0003 CIC-0015 명령(`npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`). `test:acceptance` 빌드는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 과 `GA4_MEASUREMENT_ID=G-TESTTC0000` 을 넣는다. Playwright `webServer` 는 `node scripts/serve-static.mjs out 4173` 이다. gtag 처리: `https://www.googletagmanager.com/gtag/js*` 요청을 route 로 가로채 빈 스크립트를 돌려준다. 이벤트는 gtag 큐 `window.dataLayer` 의 `['event', 이름, 매개변수]` 항목으로 관측한다. 「매개변수 값 없음」 은 매개변수 객체가 없거나 키가 없다는 뜻이다. 브라우저: Playwright Chromium 하나, 뷰포트 390×844, 시간대 `Asia/Seoul`, 로케일 `ko-KR`, `acceptDownloads: true`.

테스트 계획 N절 단가 항목(원문): 단가 열: ADR-0003 N절 상류 확인 요청(제안 표지 `[S2]`)의 답을 기다린다. 이 계획의 E1 과 TC-001 은 ADR 2.1절의 지금 머리(`주문자,상품,옵션,수량,금액`)로 적었다. 선택지 1 이면 TC-001 의 사람별 시트 비교를 「CSV 에 있는 열의 값이 같고 단가 열이 숫자 칸」 으로, 선택지 2 면 E1·1차 TC-004 의 CSV 기대 묶음에 단가 열을 더하고, 선택지 3 이면 지금 그대로 둔다. 답이 오면 이 절과 TC-001 을 함께 고친다.

## 4. ADR-0003 2.1·2.6·2.7·2.8절(원문)

### 2.1 주문표 xlsx(REQ-001)

- 표 하나에서 두 출력: `orderSheetTables(sheet)`(6절)가 CSV 두 묶음과 같은 머리·행을 돌려준다.
  - 「사람별 주문표」: 머리 `주문자,상품,옵션,수량,금액`, 행은 화면 품목 행 순서(ADR-0001 2절 CSV 첫 묶음).
  - 「상품별 합계」: 머리 `상품,옵션,발주 수량`, 행은 옵션별 합계(CSV 둘째 묶음).
  - 수량·금액·발주 수량 칸은 `number`, 나머지는 `string` 이다.
  - 단가 열을 어느 시트·파일에 둘지는 이 ADR 이 정하지 않는다. N절 「상류 확인 요청」 의 질문으로 사람에게 묻는다(아래 「단가 칸」 줄).
  - `orderSheetCsv` 는 이 표를 직렬화하는 꼴로 바꾸고 출력 바이트는 그대로다(BOM, CRLF, RFC 4180 인용, 수식 주입 방지 `'` 접두). 1·2차 CSV 시험이 바뀌지 않는다.
- xlsx 쓰기: `buildOrderWorkbook(tables)` 가 SheetJS `utils.aoa_to_sheet` 로 시트 둘(이름 「사람별 주문표」「상품별 합계」, 이 순서)을 만들고 `write(wb, {type: 'array', bookType: 'xlsx', compression: true})` 로 바이트를 돌려준다.
  - 숫자 칸은 셀 형식 숫자(`t: 'n'`)다. 금액 칸은 표시 서식 `#,##0`, 수량·발주 수량 칸은 `0` 이다. 머리 줄은 글자 칸이다.
  - 글자 칸은 원래 글을 그대로 둔다. xlsx 글자 칸은 수식으로 계산되지 않아 CSV 의 `'` 접두가 필요 없다. 그래서 AC-001 의 「행이 같다」 는 CSV 칸에서 그 접두를 뗀 값과 견준다.
  - 금액·수량은 정수라 xlsx 의 숫자 값과 CSV 의 글자가 같은 수다.
  - 단가 칸: 승인된 REQ-001·AC-001 은 「수량·단가·금액 칸」 이 숫자 칸이어야 한다고 적었고, 같은 AC-001 은 xlsx 시트의 행이 CSV 의 사람별 행·옵션별 합계 행과 같아야 한다고 적었다. 그런데 1·2차 CSV 사람별 묶음(ADR-0001 2절 `주문자,상품,옵션,수량,금액`)에는 단가 열이 없다. 두 문장을 함께 지키는 꼴은 spec 문장을 고치거나 1·2차 CSV 동작을 바꿔야 해서 S3 가 정할 수 없다. 그래서 N절 「상류 확인 요청」 에 선택지와 제안 표지를 적고 답을 기다린다. 단가 값은 `ProductRow.unitPrice`(ADR-0001 6절)로 이미 있어 어느 답이든 6절 시그니처는 그대로이고 바뀌는 것은 `orderSheetTables` 의 사람별 머리와 행(단가 열을 금액 앞에 넣을지)과 그것을 CSV 직렬화에도 쓸지뿐이다. 답이 오기 전에는 S3 승인을 받지 않는다.
- 파일 이름은 `orderSheetXlsxFileName(today)` = `공구주문표_YYYYMMDD.xlsx` 로 CSV 이름(`공구주문표_YYYYMMDD.csv`)과 확장자만 다르다. 내려받기는 기존 `downloadBytes`(Blob + `a[download]`)다.
- 쓰기 모듈 `lib/export/order-xlsx.ts` 는 `import('xlsx')` 를 품고 `import()` 로만 불러 엑셀 읽기와 같은 SheetJS 청크를 나눠 쓴다. `prefetchSheetModules()` 가 정리 도구가 붙은 뒤 `requestIdleCallback`(없으면 `setTimeout` 1000)에서 읽기·쓰기 모듈을 함께 미리 불러 둔다(UX-i3-01 offline `na`). 외부 주소에서 스크립트를 받지 않는다(REQ-007, AC-007).
- 단추 상태: 누른 뒤 300ms 안에 끝나지 않으면 글자를 「엑셀 파일 만드는 중」 으로 바꾸고 `disabled` 로 둔다. 끝나면 되돌린다(UX-i3-01 loading).
- 분석: 파일을 내려준 직후 `order_sheet_download`(`format`=xlsx)와 판정용 `order_sheet_xlsx_download` 를 한 번씩 보낸다. CSV 단추는 2차처럼 `format`=csv 만 보낸다.

S3 는 위 「답이 오기 전에는 S3 승인을 받지 않는다」 문장과 달리 단가 질문의 답 없이 승인됐다(brief 1절). 이 계획은 6절 지금 머리로 짰다(INDEX N절 열린 점).

### 2.6 xlsx 뒤 구독 안내와 가격 안내 진입(REQ-004)

- 정리 도구 상태에 `xlsxDownloadedThisRound: boolean` 을 둔다. xlsx 내려받기가 끝나면 `true`, 「주문표 만들기」 로 새 주문표가 생기거나 「파일 다시 넣기」 로 비우면 `false` 다. `true` 일 때만 order_section 안 두 내려받기 단추 아래에 upsell_notice 를 그린다. 포커스·스크롤을 옮기지 않고 닫기 버튼이 없다.
- 「구독 안내 보기」(upsell_button)는 `next/link` 로 `SHEET_UPSELL_PRICING_HREF` = `/pricing/?from=sheet_upsell` 에 간다. 누를 때 `upgrade_click`(`trigger`=sheet_upsell)을 보낸다. 2차 30명 안내의 `upgrade_click` 은 매개변수 없이 그대로 보낸다(2차 시험이 객체를 통째로 견줘도 깨지지 않게, design-engineer-03).
- 가격 안내는 `pricingTrigger(location.search)` 가 `from=sheet_upsell` 이면 `sheet_upsell`, `from=limit_30` 이면 `limit_30`, 그 밖은 `nav` 다. `PricingViewTracker` 가 `pricing_view`(`trigger`)를 보내고 `sheet_upsell` 이면 판정용 `upsell_pricing_view` 도 보낸다. `PreregisterForm` 은 `entry` 가 `sheet_upsell` 이면 성공 때 판정용 `upsell_preregister_submit` 도 보낸다. 화면과 문구는 진입에 따라 달라지지 않는다.
- 결과 지키기는 2차 그대로 모듈 범위 메모리 저장소다. 가격 안내에서 돌아오면 안내 줄도 그대로 보인다.

### 2.7 분석과 동의

- 측정 ID·동의 규칙은 ADR-0001·0002 그대로다(`GA4_MEASUREMENT_ID`, 「허용」 전에는 gtag 를 넣지 않음).
- 이벤트 이름·매개변수·세는 시점의 정본은 `epics/group-buy-order-reconciler-i3/analytics-spec.md` 이고 타입은 6절 `AnalyticsEvent` 다. 2차 이벤트 가운데 이 spec 이 다시 적지 않은 것(chat_parsed·form_parsed·input_processed·input_unreadable·name_suggest_*·reminder_*·footer_first_visit·limit_*)은 2차 spec 그대로 보낸다.
- 매개변수 값은 고정 값뿐이다. 은행 꼴 이름은 id(`kakaobank` 등)이고 열 제목·파일 이름·금액은 담지 않는다(REQ-007).

### 2.8 검색 노출

- `FAQ_ITEMS` 에 UX-i3-01 3절 질문 5·6 과 답 5·6 을 더한다. 보이는 묶음과 FAQPage JSON-LD 가 같은 배열을 쓰는 것은 2차 그대로다(design-infra-07).
- `app/page.tsx` `metadata` 의 `title.absolute`·`description` 에 spec 5절 검색어 「공구 주문서 엑셀 정리」「은행 거래내역 엑셀 입금 확인」 을 더한다. 화면 제목(h1)은 바꾸지 않는다.
- `llms.txt` 본문에 xlsx 내려받기와 은행 꼴 미리 고르기 한 줄씩을 더한다. sitemap·robots·Open Graph 를 만드는 자리는 1·2차 그대로다(design-infra-08).

질문 5·6 과 답 5·6 문구(UX-i3-01 「보이는 문구」 원문):

| 자리 | 문구 |
|---|---|
| 질문 5 | 공구 주문서를 엑셀로 정리할 수 있나요? |
| 답 5 | 카톡 대화나 폼 응답 CSV 와 상품표를 넣어 주문표를 만든 뒤 「주문표 엑셀(xlsx) 내려받기」 를 누르면 사람별 주문표와 상품별 합계 두 시트로 된 엑셀 파일을 받아요. 파일은 이 브라우저 안에서 만들어요. |
| 질문 6 | 은행 거래내역 엑셀로 입금 확인을 할 수 있나요? |
| 답 6 | 은행 앱에서 받은 거래내역 엑셀(xls, xlsx)이나 CSV 를 넣으면 입금자명과 입금액으로 주문자와 맞춰 봐요. 카카오뱅크, 토스뱅크, 국민, 신한, 우리, 하나, 농협 거래내역은 열을 미리 골라 두어요. 암호가 걸린 파일은 열 수 없어요. |

## 5. ADR-0003 6절 가운데 이 task 의 심볼(원문)

```text
apps/web/lib/export/order-tables.ts                                    // 새 파일
  export type SheetCell = string | number
  export interface SheetTable { header: readonly string[]; rows: readonly (readonly SheetCell[])[] }
  export interface OrderSheetTables { people: SheetTable; totals: SheetTable }
  export const PEOPLE_SHEET_NAME = '사람별 주문표'
  export const TOTALS_SHEET_NAME = '상품별 합계'
  export function orderSheetTables(sheet: OrderSheet): OrderSheetTables   // 머리 '주문자,상품,옵션,수량,금액' / '상품,옵션,발주 수량'(사람별 머리의 단가 열은 N절 상류 확인 요청 답을 따른다), 숫자 칸은 number

apps/web/lib/export/order-csv.ts                                       // 바뀜(출력 바이트 같음)
  export function orderSheetCsv(sheet: OrderSheet): string            // orderSheetTables 를 직렬화. BOM, CRLF, ' 접두
  export function orderSheetFileName(today: Date): string             // '공구주문표_YYYYMMDD.csv'
  export function orderSheetXlsxFileName(today: Date): string         // '공구주문표_YYYYMMDD.xlsx'
  export function downloadText(content: string, fileName: string, mime: string): void
  export function downloadBytes(bytes: Uint8Array, fileName: string, mime: string): void   // Blob + a[download](DOM)
  export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

apps/web/lib/export/order-xlsx.ts                                      // 새 파일. import() 로만 부른다(SheetJS 청크)
  export function buildOrderWorkbook(tables: OrderSheetTables): Uint8Array   // 시트 둘(이 순서), 숫자 칸 t:'n', 금액 '#,##0', 수량 '0'

apps/web/lib/sheet/load-sheet-modules.ts                               // 새 파일(ADR-0002 load-workbook-reader.ts 를 대신한다)
  export function loadWorkbookReader(): Promise<typeof import('../bank/read-workbook')>
  export function loadWorkbookWriter(): Promise<typeof import('../export/order-xlsx')>
  export function prefetchSheetModules(): void                        // requestIdleCallback(없으면 setTimeout 1000)에서 둘 다
  export const XLSX_BUSY_DELAY_MS = 300

apps/web/lib/limits.ts                                                 // 바뀜
  export const SHEET_UPSELL_PRICING_HREF = '/pricing/?from=sheet_upsell'

apps/web/lib/seo/faq.ts                                                // 바뀜
  export const FAQ_ITEMS: readonly FaqItem[]                          // UX-i2-01 질문 1~4 + UX-i3-01 질문 5·6

apps/web/lib/session/ledger-state.ts
  export interface LedgerState { /* 2차 칸 + bankInput: BankInput | null, bankColumnsEdited: boolean, formOrderColumnsTouched: boolean, xlsxDownloadedThisRound: boolean */ }

apps/web/components/ledger-tool.tsx                                    // 'use client', 바뀜
  export function LedgerTool(): JSX.Element                          // UX-i3-01 Key 요소, 마운트 뒤 prefetchSheetModules

apps/web/components/pricing-view-tracker.tsx                           // 바뀜
  export function PricingViewTracker(): null                         // pricing_view(trigger), limit_30 이면 limit_pricing_view, sheet_upsell 이면 upsell_pricing_view

apps/web/components/preregister-form.tsx                               // 바뀜
  export function PreregisterForm(props: { submit?: typeof submitPreregistration; entry?: PricingTrigger }): JSX.Element   // 성공 시 preregister_submit, entry 에 따라 limit_/upsell_preregister_submit

apps/web/app/page.tsx                                                  // 바뀜
  export const metadata: Metadata                                    // title.absolute·description 에 3차 검색어
```

분석 이벤트 타입과 `pricingTrigger` 는 TASK-0a 가 `lib/analytics/events.ts` 에 6절대로 완성했다. 이 task 는 그 파일을 고치지 않고 부르기만 한다.

ADR-0003 N절 상류 확인 요청(원문):

- 질문: 승인된 REQ-group-buy-order-reconciler-i3-001·AC-group-buy-order-reconciler-i3-001 은 xlsx 의 「수량·단가·금액 칸」 이 숫자 칸이고 시트 행이 CSV 의 사람별 행·옵션별 합계 행과 같아야 한다고 적었는데 1·2차 CSV 에는 단가 열이 없습니다. 단가를 어떻게 할까요?
- 선택지 1: xlsx 「사람별 주문표」 시트에만 단가 열(금액 앞)을 더하고 CSV 는 1·2차 그대로 둔다. AC-001 의 「행이 같다」 를 「CSV 에 있는 열의 값이 같다」 로 고쳐야 한다.
- 선택지 2: CSV 사람별 묶음에도 단가 열을 더해 두 파일의 열을 맞춘다. 1차 REQ-group-buy-order-reconciler-003·AC-group-buy-order-reconciler-004 의 CSV 동작이 바뀌므로 i3 spec 에 그 변경을 REQ·AC 로 적어야 한다(spec N절 「1차·2차 동작은 바뀌지 않는다」 문장도 고친다).
- 선택지 3: REQ-001·AC-001 에서 「단가」 를 빼고 숫자 칸은 수량·금액·발주 수량으로 둔다.
- 제안 표지: `[S2]`.
- 이 ADR 은 답 전까지 단가 열을 정하지 않는다(2.1절). 답을 받으면 2.1절 「단가 칸」 줄과 6절 `orderSheetTables` 주석만 고친다.

## 6. analytics-spec EVT-01·02·10~14, 2절(원문)

### EVT-group-buy-order-reconciler-i3-01 주최자가 주문표를 내려받았다
instruments: MET-group-buy-order-reconciler-i3-01, MET-group-buy-order-reconciler-i3-02, MET-group-buy-order-reconciler-i3-04; event-name: order_sheet_download; trigger-path: /; trigger: flow; conversion: true; collects: ga4_cookie

매개변수: `format`=`csv`|`xlsx`, `people_bucket`=`1-10`|`11-30`|`31+`(주문표 주문자 수).
세는 시점: 「주문표 CSV 내려받기」(`ux.group_buy_order_reconciler_i3.01.download_button`)나 「주문표 엑셀(xlsx) 내려받기」(`ux.group_buy_order_reconciler_i3.01.download_xlsx_button`)를 눌러 브라우저가 파일을 내려준 직후 누를 때마다 한 번. North Star(MET-01)를 재는 전환 이벤트이고 MET-02·MET-04 의 분모다. xlsx 를 만들지 못하면 보내지 않는다.

### EVT-group-buy-order-reconciler-i3-02 주최자가 주문표를 xlsx 로 내려받았다(판정용)
instruments: MET-group-buy-order-reconciler-i3-02; event-name: order_sheet_xlsx_download; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: 없음.
세는 시점: `order_sheet_download` 를 `format`=`xlsx` 로 보낼 때 같은 순간에 한 번. MET-02 의 분자다.

### EVT-group-buy-order-reconciler-i3-10 주최자가 구독 안내 버튼을 눌렀다
instruments: MET-group-buy-order-reconciler-i3-06; event-name: upgrade_click; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: xlsx 뒤 구독 안내 줄에서는 `trigger`=`sheet_upsell`. 2차 30명 안내 버튼은 2차대로 매개변수 없이 보낸다.
세는 시점: 「구독 안내 보기」(`ux.group_buy_order_reconciler_i3.01.upsell_button`)를 누를 때마다 가격 안내로 가기 전에 한 번. xlsx 를 내려받아야 버튼이 보인다. MET-06 보조다(판정은 사전 등록 비율로 한다).

### EVT-group-buy-order-reconciler-i3-11 주최자가 가격 안내를 봤다
instruments: MET-group-buy-order-reconciler-i3-06; event-name: pricing_view; trigger-path: /pricing/; trigger: load; conversion: false; collects: ga4_cookie

매개변수: `trigger`=`nav`|`limit_30`|`sheet_upsell`(주소에 `from=sheet_upsell` 이면 `sheet_upsell`, `from=limit_30` 이면 `limit_30`, 그 밖은 `nav`).
세는 시점: 가격 안내 제목(`ux.group_buy_order_reconciler_i3.02.pricing_title`)이 화면에 보였을 때 페이지 열람마다 한 번. 동의 상태에서 `/pricing/` 을 열면 바로 난다. `sheet_upsell` 값이 이번에 늘었다. `limit_30`·`nav` 는 2차·1차 지표가 본다.

### EVT-group-buy-order-reconciler-i3-12 주최자가 구독 안내로 가격 안내를 봤다(판정용)
instruments: MET-group-buy-order-reconciler-i3-06; event-name: upsell_pricing_view; trigger-path: /pricing/; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: 없음.
세는 시점: `pricing_view` 를 `trigger`=`sheet_upsell` 로 보낼 때 같은 순간에 한 번. 「구독 안내 보기」 로 열린 주소(`/pricing/?from=sheet_upsell`)여야 나서 스모크가 일으키지 않는다. MET-06 의 분모다.

### EVT-group-buy-order-reconciler-i3-13 주최자가 구독 출시 알림을 사전 등록했다
instruments: MET-group-buy-order-reconciler-i3-06; event-name: preregister_submit; trigger-path: /pricing/; trigger: flow; conversion: true; collects: preregister_email

매개변수: 없음. 이메일은 이벤트에 담지 않고 Firestore `preregistrations` 에만 쓴다(ADR-0001).
세는 시점: 「출시 알림 받기」(`ux.group_buy_order_reconciler_i3.02.submit_button`)를 눌러 수신처가 성공을 돌려주고 등록 완료 문구가 보였을 때 한 번. 형식 오류·연결 없음·수신처 실패에는 보내지 않는다. 진입과 상관없이 보낸다.

### EVT-group-buy-order-reconciler-i3-14 구독 안내 진입의 주최자가 사전 등록했다(판정용)
instruments: MET-group-buy-order-reconciler-i3-06; event-name: upsell_preregister_submit; trigger-path: /pricing/; trigger: flow; conversion: false; collects: preregister_email

매개변수: 없음.
세는 시점: 가격 안내가 `trigger`=`sheet_upsell` 로 열린 같은 페이지에서 `preregister_submit` 을 보낼 때 같은 순간에 한 번. MET-06 의 분자다.

### 2절 동의 전에는 보내지 않는다(쿠키 동의 배너)

GA4 를 쓰면 쿠키 동의 배너가 늘 들어간다. 동의 전에는 어떤 이벤트도 보내지 않고 gtag 스크립트도 넣지 않는다. 「허용 안 함」 을 고르면 끝까지 보내지 않는다.
배너는 UX-i3-01 의 `consent_banner` 이고 수락 버튼은 `data-sdlc-consent="accept"` 를 단다(S6 스모크가 이 속성으로 수락한다).
동의 전에 나야 하는 지표는 없다. 동의하지 않은 사용자는 모든 지표의 분모·분자에서 함께 빠진다.

## 7. release.json(원문)

```json
{
  "template": "release/v1",
  "epic": "group-buy-order-reconciler-i3",
  "adr": "ADR-9001",
  "target": "firebase-hosting",
  "project": "gonggu-jangbu-sean5940",
  "service_name": "공구장부",
  "site": "gonggu-jangbu",
  "build": {"command": "npm --prefix apps/web ci && npm --prefix apps/web run build", "output_dir": "apps/web/out", "cwd": "."},
  "smoke": [
    {"path": "/", "tc": "TC-group-buy-order-reconciler-i3-001", "expect_text": "공구 주문서를 엑셀로 정리할 수 있나요?"},
    {"path": "/pricing/", "tc": "TC-group-buy-order-reconciler-i3-004", "expect_text": "구독 출시 알림 받을 이메일"}
  ],
  "domain": {"wanted": [], "purchase": false},
  "analytics": {"provider": "ga4", "measurement_env": "GA4_MEASUREMENT_ID"},
  "db_migrations": []
}
```

`service_name` 「공구장부」 는 S6 `seo_static` 이 index title 에서 찾는다(`title_missing_service_name`). 메타데이터 검색어를 더할 때 title 에서 서비스 이름을 지우지 않는다.
