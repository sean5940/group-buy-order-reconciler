# TASK-0d 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 이 task 가 따르는 승인된 테스트 계획과 관련 절의 사본이다. 인용 줄(`> `)은 원문 그대로다. 원본과 어긋나면 원본이 맞다.

- 원본: Product `epics/epic-20261119/test-plan.md` (입력 매니페스트 git_blob `435748d02ddeb6e066c503952dc9b8abe1755176`)

## 1. 테스트 계획 1절 범위와 전략

> - lite 경로라 AC 마다 TC 하나를 같은 번호로 둔다(TC-001~008 이 AC-001~008). TC-009 는 TC-008 흐름으로 일으킬 수 없는 꼬리말 첫 방문 이벤트(EVT-05)를 새 동의 띠에서 본다.
> - 모든 TC 는 integration 이다. 정적 내보내기 빌드(`apps/web/out/`)를 띄운 브라우저에서 Playwright 가 뷰포트와 `colorScheme` 을 바꿔 가며 계산된 색(`getComputedStyle`)·경계 상자(`getBoundingClientRect`)·Tab 순서(`document.activeElement`)·요청 기록·`window.dataLayer` 를 관측한다.
> - device_manual TC 는 없다. 색·대비·자리·겹침·이벤트는 모두 브라우저 자동화로 잰다(design-engineer-14). 운영 배포 뒤에만 볼 수 있는 TC 도 없다(`phase: post_deploy` 없음). 「다른 서비스와 눈에 다른 색인가」 같은 사람 판단은 AC 가 아니고 S3 디자인 검토와 S5 화면 검토가 본다.
> - `baseline: green` 은 TC-007 하나다. TC-007 은 1~3차 표본 흐름의 결과가 재디자인 뒤에도 같은지만 보고, 이번에 바뀌는 Key·문구·색·자리를 쓰지 않게 적었다(동의 띠는 3차에도 있는 `data-sdlc-consent` 속성으로 닫는다). 그래서 인수 시험을 쓰자마자 3차 구현에서 green 이다. 나머지 TC 는 이 에픽 Key(`ux.epic_20261119.*`)나 새 색·자리를 관측하므로 구현 전에는 red 다.
> - 순수 함수와 상수(`THEME_TOKENS` 대 `globals.css` 변수 값, `contrastRatio`, `primaryAction` 의 네 갈래, `lib/layout.ts` 상수)는 구현 task 가 단위 시험으로 둔다(CIC-0018). 이 계획의 TC 는 화면에서 AC 결과만 본다.
> - 화면 요소는 `data-ux-key` 속성으로 찾는다. Key 표기는 아래와 같다.
>   - `brand`·`consent_banner` 처럼 맨 이름은 이 에픽 레지스트리의 `ux.epic_20261119.01.<요소>` 다. 가격 안내 화면 요소는 「02 `brand`」 처럼 적고 `ux.epic_20261119.02.<요소>` 를 뜻한다.
>   - 「3차 `chat_file`」 은 `ux.group_buy_order_reconciler_i3.01.chat_file`, 「3차 02 `email_input`」 은 `ux.group_buy_order_reconciler_i3.02.email_input` 이다(keys.md 1절이 적은, Key 를 바꾸지 않는 요소).
>   - 「2차 `done_message`」 는 `ux.group_buy_order_reconciler_i2.02.done_message` 다(3차 테스트 계획과 같은 표기).
>
> ### 재는 법
>
> - 「계산된 색」 은 `getComputedStyle` 의 `rgb()`·`rgba()` 값을 hex 로 바꾼 것이다. 기대값은 ADR-0004 6절 `THEME_TOKENS[mode][token]` 을 import 해 견주고, 아래 표의 DESIGN.md 값 넷은 시험 파일에 글자로도 적어 함께 견준다(코드 상수가 DESIGN.md 와 어긋난 채 통과하지 않게 한다).
>
> | 역할 | 라이트 | 다크 |
> |---|---|---|
> | 주 행동(primary) | `#6A2A8A` | `#C9A3F0` |
> | 바탕(canvas) | `#EAE4F2` | `#17131F` |
>
> - 「페이지 바탕」 은 `body` 의 계산된 `background-color` 다. 투명이면 `html` 의 값을 쓴다.
> - 「요소의 바탕」 은 그 요소에서 조상으로 올라가며 처음 만나는 불투명한 `background-color` 다.
> - 「색상각」 은 계산된 색을 HSL 로 바꾼 H 값이고 두 각의 차이는 원 위의 짧은 쪽(0~180도)이다. 옛 청록 넷(`#0B6B5B`·`#0A6B57`·`#0B6E4F`·`#0F6B57`)과 옛 바탕 둘(`#F3F5F4`·`#101614`)은 시험 파일에만 적는다(ADR-0004 2.1절).
> - 「대비」 는 WCAG 2 상대 휘도 대비다. 시험이 ADR-0004 6절 `contrastRatio` 를 import 해 계산된 색 둘로 잰다.
> - 「고정 띠」 는 그 순간 화면에 보이는(경계 상자 넓이가 0 보다 큰) 요소 가운데 계산된 `position` 이 `fixed` 나 `sticky` 인 것 전부다. 시험이 `document.querySelectorAll('*')` 로 모아 센다. Key 로 고르지 않으므로 설계에 없는 붙는 요소가 생겨도 잡힌다.
> - 「뷰포트 안에 있다」 는 경계 상자의 왼쪽·위가 0 이상, 오른쪽이 뷰포트 폭 이하, 아래가 뷰포트 높이 이하라는 뜻이다. 「겹친다」 는 두 경계 상자의 가로 범위와 세로 범위가 모두 0 보다 크게 겹친다는 뜻이다.
> - 좌표 비교의 허용 오차는 1px 다.
> - 동의 띠는 동의 기록을 읽은 뒤에 그려진다(ADR-0004 2.3절). 처음 방문 화면을 재는 TC 는 `consent_banner` 가 보일 때까지 기다린 뒤 잰다.
>
> ### 표본 파일
>
> 새 표본을 만들지 않는다. 1~3차 테스트 계획이 정한 표본과 기대값을 그대로 쓴다(spec N. Notes). 경로는 `apps/web/test/fixtures/` 아래 상대 경로다.
>
> - 1차 표본: `chat-android.txt`, `products.txt`, `bank.csv`. 기대값은 1차 테스트 계획 1절 「표본 기대값」 과 TC-004(CSV 바이트), 「표본 거래내역의 기대 대조 결과」 다.
> - 2차 표본: `i2/form-responses.csv`. 기대값은 2차 테스트 계획 1절 E2 다.
> - 3차 표본: `i3/bank-kakaobank.csv`. 기대값은 3차 테스트 계획 1절 E1(xlsx 두 시트)·E2(은행 꼴 대조)다.
>
> 「1차 표본 주문표」 는 3차 `chat_file` 로 `chat-android.txt` 를 고르고 3차 `product_table` 에 `products.txt` 내용을 넣고 3차 `process_button` 을 눌러 만든 화면이다(3차 테스트 계획 2절과 같다).

1~3차 기대값(행 내용, CSV 바이트, xlsx 두 시트, 은행 꼴 대조)의 글은 이 사본에 없다. 이미 머지된 1~3차 인수 시험(`apps/web/e2e/acceptance/ledger.spec.ts`·`i2-ledger.spec.ts`·`i3-sheet.spec.ts`·`i3-bank.spec.ts`)의 기대값 상수와 단언이 그 기대값의 Source 쪽 정본이다. TC-007 은 그 시험들의 기대값을 그대로 쓴다.

## 2. 테스트 계획 2절 테스트 케이스

> 공통 전제(따로 적지 않으면): 4절의 인수 시험 빌드, 저장소가 빈 브라우저 컨텍스트(저장된 동의 선택 없음), 기본 글자 크기, `colorScheme: 'light'`, 스크롤하지 않은 상태. 「폰」 은 뷰포트 375×667, 「넓은 화면」 은 1280×800 이다.
>
> ### TC-epic-20261119-001 두 화면의 주 버튼과 바탕 색이 라이트·다크 모두 DESIGN.md 값이고 주 색이 옛 청록과 60도 이상 다르다
> verifies: AC-epic-20261119-001; oracle: integration
>
> - 전제: 공통 전제. 폰 뷰포트. `colorScheme` 을 `light` 와 `dark` 로 각각 둔 컨텍스트 둘.
> - 동작: 컨텍스트마다 `/` 를 열어 3차 `chat_file` 의 보이는 컨트롤(「대화 파일 고르기」)의 바탕과 페이지 바탕을 읽는다. 이어서 `/pricing/` 을 열어 3차 02 `submit_button`(「출시 알림 받기」)의 바탕과 페이지 바탕을 읽는다.
> - 관측 결과(화면 둘 × 테마 둘, 네 경우 모두):
>   - 주 버튼 바탕이 `THEME_TOKENS[mode].primary` 와 같고 1절 표의 값(라이트 `#6A2A8A`, 다크 `#C9A3F0`)과 같다.
>   - 페이지 바탕이 `THEME_TOKENS[mode].canvas` 와 같고 1절 표의 값(라이트 `#EAE4F2`, 다크 `#17131F`)과 같다.
>   - 주 버튼 바탕의 색상각이 옛 청록 넷 각각과 60도 이상 다르다.
>   - 페이지 바탕이 라이트에서 `#F3F5F4` 가 아니고 다크에서 `#101614` 가 아니다.
>   - 주 버튼 글자색이 `THEME_TOKENS[mode]['on-primary']` 와 같다.
>
> ### TC-epic-20261119-002 라이트·다크 모두 대비 기준을 지키고 대조 상태 넷이 색·아이콘·글자로 보인다
> verifies: AC-epic-20261119-002; oracle: integration
>
> - 전제: 공통 전제. 폰 뷰포트. 동의 띠는 `consent_reject` 로 닫는다. `colorScheme` 을 `light` 와 `dark` 로 각각 둔 컨텍스트 둘. 컨텍스트마다 1차 표본 주문표를 만든다.
> - 동작: 3차 `bank_file` 로 `bank.csv` 를 고른다. 「입금 맞춰 보기」(3차 `reconcile_button`)가 주 버튼인 이때 그 글자색과 바탕을 읽는다. 3차 `reconcile_button` 을 눌러 대조를 끝낸다. 3차 `bank_paste` 를 키보드로 포커스한다(앞 요소에서 Tab 으로 옮겨 `:focus-visible` 이 걸리게 한다). 색을 읽는다.
> - 관측 결과(두 테마 모두):
>   - 본문 글자: 3차 `order_section` 안 주문 행 글자색과 그 요소의 바탕, 대조 결과 전표(3차 `reconcile_section`) 안 설명 문장 글자색과 그 요소의 바탕의 대비가 각각 4.5:1 이상이다.
>   - 주 버튼: 대조 전에 읽은 3차 `reconcile_button` 의 글자색과 바탕의 대비가 4.5:1 이상이고 바탕이 `THEME_TOKENS[mode].primary` 다.
>   - 입력 칸 경계: 3차 `bank_paste` 와 3차 `name_column` 안 선택 칸의 계산된 테두리 색(`border-top-color`, 테두리 폭 1px 이상)과 그 칸이 놓인 전표 바탕(칸의 부모에서 잰 「요소의 바탕」)의 대비가 3:1 이상이다.
>   - 포커스 표시: 포커스된 3차 `bank_paste` 의 계산된 `outline-style` 이 `none` 이 아니고 `outline-width` 가 2px 이상이며 `outline-color` 와 전표 바탕의 대비가 3:1 이상이다.
>   - 대조 상태 넷: 3차 `unmatched_title`·`mismatch_title`·`unpaid_title`·`paid_title` 이 모두 보이고 저마다 `svg` 아이콘 하나 이상과 글자 라벨(차례로 「주인 없는 입금」·「금액 불일치」·「미입금」·「입금 완료」)을 함께 담는다.
>   - 상태 색: 네 상태 머리의 라벨 글자색이 차례로 `THEME_TOKENS[mode]` 의 `status-unmatched`·`status-mismatch`·`status-unpaid`·`status-paid` 와 같고, 네 글자색과 네 칩 바탕색 어느 것도 `THEME_TOKENS[mode].primary`(대조 전에 읽은 주 버튼 바탕)와 같지 않다.
>
> ### TC-epic-20261119-003 폰 첫 화면에 서비스 이름과 얻는 것 문장과 주 행동이 온전히 보인다
> verifies: AC-epic-20261119-003; oracle: integration
>
> - 전제: 공통 전제. 폰 뷰포트. `/` 를 열고 `consent_banner` 가 보일 때까지 기다린다. 동의를 고르지 않고 스크롤하지 않는다.
> - 동작: `brand`, `value_line`, 3차 `chat_file` 의 보이는 컨트롤, 고정 띠 전부의 경계 상자를 읽는다. 그다음 3차 `chat_file` 의 보이는 컨트롤을 누른다.
> - 관측 결과:
>   - `brand` 의 글자가 「공구장부」 이고 뷰포트 안에 있다.
>   - `value_line` 의 글자가 「카톡 대화나 폼 응답을 넣으면 사람별 주문표를 만들고 입금까지 맞춰 봐요.」 이고(release.json `/` 스모크 문구와 같다) 뷰포트 안에 있다.
>   - 3차 `chat_file` 의 보이는 컨트롤의 글자가 「대화 파일 고르기」 이고 뷰포트 안에 있다.
>   - 위 셋 어느 것도 고정 띠(이때 `consent_banner` 가 그 가운데 있다) 어느 것과도 겹치지 않는다.
>   - 컨트롤을 누르면 파일 고르기가 열린다(Playwright `filechooser` 이벤트). 새 버튼이 아니라 있는 첫 입력 단계다.
>   - `value_line` 은 1차 표본 주문표를 만든 뒤에는 페이지에 없다(ADR-0004 2.4절 「보이는 조건은 그대로」).
>
> ### TC-epic-20261119-004 폰 첫 화면에서 고정 띠 높이 합이 100px 이하이고 겹쳐 쌓이지 않으며 「허용 안 함」 으로 띠가 사라진다
> verifies: AC-epic-20261119-004; oracle: integration
>
> - 전제: 공통 전제. 폰 뷰포트. 저장소가 빈 컨텍스트 둘: 하나는 `/` 를, 다른 하나는 `/pricing/` 을 처음 연다. `consent_banner` 가 보일 때까지 기다린다.
> - 동작: 고정 띠 전부의 경계 상자와 `consent_banner` 안 요소를 읽는다. 그다음 `consent_reject` 를 누르고 다시 읽는다.
> - 관측 결과(두 화면 모두):
>   - 고정 띠들의 높이 합이 100px 이하다.
>   - 고정 띠가 둘 이상이면 어느 둘도 겹치지 않고, 뷰포트의 같은 가장자리(위 끝이 0 이거나 아래 끝이 667)에 함께 닿아 있지 않다. 설계대로면 고정 띠는 `consent_banner` 하나다.
>   - 머리줄 묶음(`/` 는 `site_header`, `/pricing/` 은 02 `site_header`)의 계산된 `position` 이 `fixed` 도 `sticky` 도 아니다.
>   - `consent_banner` 가 뷰포트 안에 있고 그 안에 `consent_text` 「방문 통계용 분석 쿠키를 써도 될까요? 파일 내용은 담지 않아요.」, `consent_reject` 「허용 안 함」(`data-sdlc-consent="reject"`), `consent_accept` 「허용」(`data-sdlc-consent="accept"`)이 보인다. 두 버튼 모두 뷰포트 안에 있다.
>   - `consent_reject` 를 누르면 `consent_banner` 가 페이지에서 사라지고 고정 띠가 하나도 없다. localStorage `gonggu-jangbu.consent` 가 `reject` 다.
>
> ### TC-epic-20261119-005 넓은 화면에서 본문이 960px 이상이고 주문표와 입금 대조가 나란히 놓이며 폰에서는 한 단이다
> verifies: AC-epic-20261119-005; oracle: integration
>
> - 전제: 공통 전제. 넓은 화면 뷰포트. 동의 띠는 `consent_reject` 로 닫는다. 1차 표본 주문표를 만든다.
> - 동작 가: `page_body`, `brand`, `page_body` 의 첫 보이는 자식 요소, 3차 `order_section`, 3차 `bank_section` 의 경계 상자와 `document.documentElement.scrollWidth` 를 읽는다. 그다음 포커스를 문서 맨 앞에 두고 Tab 을 눌러 가며 포커스된 요소를 3차 `bank_section` 안 요소가 처음 포커스될 때까지 차례로 적는다.
> - 관측 결과 가:
>   - `page_body` 의 폭이 960px 이상이다.
>   - `brand` 의 왼쪽 x 와 `page_body` 의 첫 보이는 자식 요소의 왼쪽 x 가 같다.
>   - 3차 `order_section` 과 3차 `bank_section` 의 세로 범위가 겹치고 가로 범위는 겹치지 않으며 `order_section` 이 왼쪽이다.
>   - `scrollWidth` 가 뷰포트 폭(1280) 이하다(가로 스크롤 없음).
>   - Tab 순서에서 「파일 다시 넣기」 버튼(넣기 영역)이 3차 `order_section` 안 첫 포커스 요소보다 먼저이고, 그 요소가 3차 `bank_section` 안 첫 포커스 요소보다 먼저다. `bank_section` 안 요소가 처음 포커스되기 전까지 적힌 요소 가운데 `order_section` 안 요소(내려받기 단추)가 하나 이상 있다.
> - 동작 나: 같은 페이지에서 뷰포트를 1024×800 으로, 이어서 1023×800 으로 바꿔 두 영역의 경계 상자를 읽는다.
> - 관측 결과 나: 1024 에서는 관측 결과 가의 셋째·넷째 줄이 그대로 맞고 `page_body` 의 폭이 960px 이상이다. 1023 에서는 두 영역의 가로 범위가 겹치고 `order_section` 의 아래 끝이 `bank_section` 의 위 끝 이하다(한 단).
> - 동작 다: 같은 페이지에서 뷰포트를 375×667 로 바꿔 「파일 다시 넣기」 버튼, 3차 `order_section`, 3차 `bank_section` 의 경계 상자를 읽는다.
> - 관측 결과 다: 세 요소가 위에서 아래로 이 순서다(앞 요소의 아래 끝이 뒤 요소의 위 끝 이하). 두 영역의 가로 범위가 겹치고 `scrollWidth` 가 375 이하다.
>
> ### TC-epic-20261119-006 「가격 안내」 링크가 두 폭의 첫 화면에 보이고 가격 안내를 연다
> verifies: AC-epic-20261119-006; oracle: integration
>
> - 전제: 공통 전제. 저장소가 빈 컨텍스트 둘: 폰 뷰포트와 넓은 화면 뷰포트. `/` 를 열고 `consent_banner` 가 보일 때까지 기다린다. 동의를 고르지 않는다.
> - 동작: `pricing_link` 와 `consent_banner` 의 경계 상자를 읽는다. `pricing_link` 를 누른다.
> - 관측 결과(두 폭 모두):
>   - `pricing_link` 의 글자가 「가격 안내」 이고 뷰포트 안에 있으며 `consent_banner` 와 겹치지 않는다.
>   - 누르면 주소 경로가 `/pricing/` 이고 02 `brand` 「공구장부」, 3차 02 `pricing_title` 「가격 안내」, 3차 02 `email_input` 과 그 라벨 「구독 출시 알림 받을 이메일」(release.json `/pricing/` 스모크 문구와 같다)이 보인다.
>   - 가격 안내에서도 `consent_banner` 가 그대로 보이고(같은 컨텍스트, 아직 고르지 않았다) 02 `tool_link` 「주문 정리로 돌아가기」 를 누르면 주소 경로가 `/` 다.
>
> ### TC-epic-20261119-007 1~3차 표본 흐름의 주문표·내려받은 파일·대조 결과가 재디자인 뒤에도 같다
> verifies: AC-epic-20261119-007; oracle: integration; baseline: green
>
> - 전제: 공통 전제와 `acceptDownloads: true`. 뷰포트를 폰과 넓은 화면으로 각각 둔 컨텍스트 둘에서 같은 동작을 한다. 동의 띠는 `[data-sdlc-consent="reject"]` 버튼으로 닫는다. 요소는 1~3차 Key 로만 찾고 이 에픽 Key 를 쓰지 않는다(1절 baseline 설명).
> - 동작 가(1차 대화·상품표·거래내역): 1차 표본 주문표를 만들고 화면을 읽는다. 3차 `download_button` 으로 CSV 를, 3차 `download_xlsx_button` 으로 xlsx 를 내려받는다. 3차 `bank_file` 로 `bank.csv` 를 고르고 3차 `reconcile_button` 을 누른다.
> - 관측 결과 가:
>   - 3차 `order_section` 이 1차 기대 주문표와 같다: 주문자 4명, 확정 주문 행 7개(1차 테스트 계획 1절 「표본 기대값」 의 행), 전체 합계 308,000원.
>   - 3차 `needs_check_section` 에 「3건」 과 1차 기대 확인 필요 셋(최유나 「배 7.5kg 1개요」, 정도윤 「한라봉 주세요」, 박서준 「홍로 취소해 주세요」)이 원문과 함께 보인다.
>   - 내려받은 CSV 의 바이트가 1차 테스트 계획 TC-004 의 기대 내용과 같다.
>   - 내려받은 xlsx 를 SheetJS 로 읽으면 시트가 「사람별 주문표」「상품별 합계」 둘이고 행이 3차 테스트 계획 E1 과 같다.
>   - 대조 뒤 3차 `unmatched_group`·`mismatch_group`·`unpaid_group`·`paid_group` 이 1차 「표본 거래내역의 기대 대조 결과」 와 같다: 주인 없는 입금 2건(최유나엄마 30,000원, 정도윤 25,000원), 금액 불일치 1건(박서준, 주문 62,000원·입금 40,000원·22,000원 덜 냄), 미입금 1건(최유나 30,000원), 입금 완료 2건(김민지, 이하늘).
> - 동작 나(2차 폼 응답): 새 페이지에서 2차 TC-002 동작을 한다(3차 `source_form` 을 고르고 3차 `product_table` 에 `products.txt` 를 넣은 뒤 3차 `form_file` 로 `i2/form-responses.csv` 를 고르고 3차 `form_order_columns` 안 「기타 주문」 을 켜고 3차 `process_button` 을 누른다).
> - 관측 결과 나: 3차 `order_section` 이 2차 E2 와 같다(주문자 3명, 전체 합계 136,000원). 3차 `needs_check_section` 에 「2건」 이 보인다.
> - 동작 다(3차 은행 꼴): 새 페이지의 1차 표본 주문표에서 3차 `bank_file` 로 `i3/bank-kakaobank.csv` 를 고르고 화면을 읽은 뒤 3차 `reconcile_button` 을 누른다.
> - 관측 결과 다: 3차 `bank_preset` 에 「카카오뱅크 거래내역으로 알아봤어요」 가 보이고 3차 `name_column`·`amount_column` 안 선택 값이 「내용」·「거래금액」 이다. 대조 결과 네 묶음이 관측 결과 가의 마지막 줄과 같다(3차 E2).
> - 두 뷰포트의 관측 결과가 모두 같다.
>
> ### TC-epic-20261119-008 동의 뒤 전체 흐름에서 화면 경로와 분석 이벤트와 수집 항목이 3차와 같다
> verifies: AC-epic-20261119-008; oracle: integration; observes: EVT-epic-20261119-01, EVT-epic-20261119-02, EVT-epic-20261119-03, EVT-epic-20261119-04, EVT-epic-20261119-06, EVT-epic-20261119-07, EVT-epic-20261119-08, EVT-epic-20261119-09
>
> - 전제: 4절 빌드(측정 ID `G-TESTTC0000`, 에뮬레이터 주소)와 gtag 처리, Firestore 에뮬레이터(`demo-gonggu-jangbu`), `acceptDownloads: true`. 폰 뷰포트. `page.on('request')` 로 모든 요청의 URL·자원 종류·본문을, `page.on('framenavigated')` 로 주 프레임 주소를 기록한다. 저장소가 빈 컨텍스트로 `/` 를 열고 `consent_accept` 를 누른다.
> - 동작: 한 컨텍스트에서 차례로 한다.
>   - ① 1차 표본 주문표를 만들고 3차 `download_button` 과 3차 `download_xlsx_button` 으로 내려받은 뒤 3차 `bank_file` 로 `bank.csv` 를 고르고 3차 `reconcile_button` 을 누른다.
>   - ② `pricing_link` 를 눌러 가격 안내로 간다. 3차 02 `email_input` 에 `tc008@example.com` 을 넣고 3차 02 `submit_button` 을 누른다. 2차 `done_message` 가 보일 때까지 기다린다.
>   - ③ 새 페이지에서 `/` 를 열고(동의 기록이 남아 띠가 없다) TC-007 동작 나(폼 응답 처리)를 한다.
> - 관측 결과:
>   - 동의(EVT-01 `page_view`): 「허용」 을 누르기 전에는 호스트가 `googletagmanager.com`·`google-analytics.com` 으로 끝나는 요청과 `window.dataLayer` 항목이 하나도 없다. 누른 뒤 `https://www.googletagmanager.com/gtag/js` 요청이 `id=G-TESTTC0000` 으로 한 번 나가고 `window.dataLayer` 에 `['config', 'G-TESTTC0000', …]` 항목이 있으며 그 설정에 `send_page_view: false` 가 없다(gtag 가 `page_view` 를 기본으로 보낸다, ADR-0004 2.7절). ③ 의 새 페이지에서도 같은 `config` 항목이 있다.
>   - ① 뒤: `chat_parsed` 가 `{format: 'mobile_txt', orders_bucket: '1-10', …}` 로, `input_processed` 가 `{source: 'chat'}` 로 각각 정확히 한 번 있다(EVT-02·04). `order_sheet_download` 가 두 번이고 차례로 `format` 이 `csv`·`xlsx`, `people_bucket` 이 `1-10` 이다(EVT-08). `reconcile_complete` 가 `{bank_format: 'csv', bank_preset: 'kb', unmatched_bucket: '1-3', unpaid_bucket: '1-3'}` 로 정확히 한 번 있다(EVT-09, 3차 테스트 계획 5절 「`bank.csv` 는 `kb` 로 알아본다」).
>   - ② 뒤: `pricing_view` 가 `{trigger: 'nav'}` 로 정확히 한 번(EVT-06), `preregister_submit` 이 매개변수 값 없이 정확히 한 번 있다(EVT-07). `tc008@example.com` 이 dataLayer 어디에도 없다.
>   - ③ 뒤: 그 페이지의 dataLayer 에 `form_parsed` 가 `{format: 'form_csv', orders_bucket: '1-10'}` 로, `input_processed` 가 `{source: 'form'}` 로 각각 정확히 한 번 있다(EVT-03·04).
>   - 이벤트 허용 표: 세 단계에서 모은 dataLayer 의 이벤트 항목(`['event', 이름, 매개변수]`)마다 이름이 3차 analytics-spec 1절의 이름이나 그 머리말이 적은 2차 이벤트 이름 가운데 하나이고, 매개변수 키가 그 이벤트에 정해진 키뿐이며 값이 정해진 고정 값 가운데 하나다(3차 TC-007 이 쓰는 허용 표 그대로. 이 에픽이 표에 더하는 이름·키는 없다).
>   - 화면 경로: 기록된 주 프레임 주소의 경로(끝 `/` 를 뗀 값)가 `/` 와 `/pricing` 둘뿐이다. `/` 와 `/pricing/` 화면의 `a[href]` 가운데 같은 출처를 가리키는 것의 경로는 `/`·`/pricing` 과 모든 화면 바닥에 있는 법적 링크 `/privacy`·`/operator` 뿐이다(끝 `/` 를 뗀 값. 바닥 법적 링크는 SEO 정적 검사의 `legal_link_missing` 요건이라 지울 수 없다).
>   - 수집 항목: 가격 안내의 사전 등록 폼 안 입력 요소(`input`·`textarea`·`select`, 숨은 것 포함)가 3차 02 `email_input` 하나다. 사전 등록 수신처(에뮬레이터 `…/documents/preregistrations`)로 간 요청이 정확히 한 번이고 본문에 `tc008@example.com` 이 있으며, 에뮬레이터 REST(`Authorization: Bearer owner`)로 읽은 문서에서 사용자가 넣은 값을 담은 칸이 `email` 하나다(그 밖의 칸은 1차 TC-008 과 같은 `source: 'pricing'` 같은 고정 값이다).
>   - 기록된 모든 요청의 URL·본문에 1차 표본의 대화명·입금자명(김민지·박서준·이하늘·최유나·정도윤·최유나엄마)이 없다.
>
> ### TC-epic-20261119-009 꼬리말 링크로 처음 온 사용자가 새 동의 띠에서 허용하면 첫 방문 이벤트가 한 번 난다
> verifies: AC-epic-20261119-008; oracle: integration; observes: EVT-epic-20261119-05
>
> - 전제: TC-008 과 같은 빌드·gtag 처리. 폰 뷰포트. 저장소가 빈 컨텍스트 셋을 따로 만든다.
> - 동작: 컨텍스트 1 은 `/?utm_source=reminder_footer` 를 열고 `consent_accept` 를 누른다. 컨텍스트 2 는 `/` 를 열고 `consent_accept` 를 누른다. 컨텍스트 3 은 `/?utm_source=reminder_footer` 를 열고 `consent_reject` 를 누른다.
> - 관측 결과: 컨텍스트 1 의 dataLayer 에 `footer_first_visit` 이 매개변수 값 없이 정확히 한 번 있고, 같은 컨텍스트에서 같은 주소를 다시 열어도(띠가 없다) 늘지 않는다. 컨텍스트 2 에는 `footer_first_visit` 이 없다. 컨텍스트 3 에는 dataLayer 이벤트 항목이 없고 호스트가 `googletagmanager.com` 으로 끝나는 요청이 없다(2차 TC-014 와 같은 기대값을 새 띠 Key 로 본다).

## 3. 테스트 계획 4절 실행 환경

> - 테스트 루트: Playwright 시험은 `apps/web/e2e/`, vitest 인수 시험은 `apps/web/test/acceptance/`, 표본 파일은 `apps/web/test/fixtures/`(1차)·`fixtures/i2/`·`fixtures/i3/` 다. 이 계획의 TC 는 모두 Playwright 라 `apps/web/e2e/` 아래 `*.spec.ts` 에 있고 테스트 이름 앞머리가 TC-ID 다.
> - 실행: ADR-0004 CIC-0020 명령(`npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`). `test:acceptance` 빌드는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 과 `GA4_MEASUREMENT_ID=G-TESTTC0000` 을 넣는다. Playwright `webServer` 는 3차와 같다(`node scripts/serve-static.mjs out 4173`).
> - gtag 처리: `https://www.googletagmanager.com/gtag/js*` 요청을 route 로 가로채 빈 스크립트를 돌려준다(3차와 같다). 이벤트는 gtag 큐 `window.dataLayer` 의 `['event', 이름, 매개변수]` 항목으로 관측한다. 「매개변수 값 없음」 은 매개변수 객체가 없거나 키가 없다는 뜻이다.
> - 브라우저: Playwright Chromium 하나, 시간대 `Asia/Seoul`, 로케일 `ko-KR`, 기기 배율 1. 뷰포트와 `colorScheme` 은 TC 마다 컨텍스트 옵션으로 준다(375×667, 1280×800, `light`·`dark`). 3차까지의 기본 뷰포트 390×844 는 1~3차 시험에 그대로 둔다.
> - 색 상수: 시험이 `apps/web/lib/theme/tokens.ts` 의 `THEME_TOKENS`·`contrastRatio` 를 import 한다(ADR-0004 6절). 옛 청록 넷·옛 바탕 둘과 1절 표의 DESIGN.md 값 넷은 `apps/web/e2e/` 의 시험 파일에 적는다.
> - 도구 판: Node 는 `apps/web/.nvmrc`, Playwright·vitest·SheetJS 는 `apps/web/package-lock.json`, Java 는 `.tool-versions` 의 `zulu-21.54.109`(Firestore 에뮬레이터).
> - 리포트: CIC-0020 이 vitest `acceptance-report.json` 과 Playwright `playwright-report.json` 을 artifact `ultra-acceptance-report` 로 올린다(실패해도 올린다).

## 4. 테스트 계획 5절 회귀 보존

> 1차 TC-group-buy-order-reconciler-001~012, 2차 TC-group-buy-order-reconciler-i2-001~016, 3차 TC-group-buy-order-reconciler-i3-001~012(`apps/web/e2e/`)와 1~3차 단위 시험은 이번 증분 뒤에도 green 이어야 한다(REQ-006). 처리 결과(주문표 행, CSV·xlsx, 대조 건수), 분석 이벤트 이름·매개변수·횟수, 사전 등록, 오류 문구를 견주는 기대값은 고치지 않는다. 이벤트 허용 표도 그대로다.
>
> 아래 다섯 갈래만 이 증분 설계(UXDR-0004, ADR-0004 2.6절)가 바꾼 것이라 그 요소를 바꾸는 task 가 같은 PR 에서 시험을 함께 고친다. 이 계획은 구현 코드와 시험 코드를 보지 않아 시험 파일 이름 대신 고치는 규칙을 적는다. 규칙에 걸리지 않는 시험은 고치거나 지우지 않는다.
>
> 1. Key 바꿔 달기: 1~3차 시험과 공통 도우미(동의 닫기·수락)가 3차 Key 의 `pricing_link`·`tool_link`·`consent_banner`·`consent_text`·`consent_accept`·`consent_reject` 로 요소를 찾는 곳은 같은 요소 이름의 이 에픽 Key 로 바꾼다(`tool_link` 는 `ux.epic_20261119.02.tool_link`, 나머지는 `.01.`). 2차 `empty_guide` 로 찾는 곳은 `value_line` 으로 바꾼다. 요소 이름과 기대 동작은 그대로다. 걸리는 곳은 모든 시험의 공통 전제(동의 띠 닫기), 머리줄로 가격 안내에 가는 시험(1차 TC-011, 2차 TC-015, 3차 TC-011 동작 나), 동의 규칙 시험(1차 TC-012, 2차 TC-014·016, 3차 TC-012)이다.
> 2. 바뀐 문구 둘: 동의 띠 문장을 글자로 견주는 곳은 「방문 통계용 분석 쿠키를 써도 될까요? 파일 내용은 담지 않아요.」 로, 처음 안내 문단을 글자로 견주는 곳은 「카톡 대화나 폼 응답을 넣으면 사람별 주문표를 만들고 입금까지 맞춰 봐요.」 로 바꾼다. 그 밖의 문구(페이지 제목, 버튼 글자, 오류 문구, 자주 묻는 질문)는 그대로라 고치지 않는다.
> 3. 자리와 스크롤: 머리줄이 화면에 붙어 있다고 보는 단언(위치 `sticky`·`fixed`, 스크롤 뒤에도 보임)은 지우거나 「붙지 않는다」 로 바꾼다. 대조 뒤 결과 전표로 스크롤하는지 견주는 단언은 폭 1024 미만 뷰포트에서만 둔다(1~3차 기본 뷰포트 390×844 에서는 그대로 맞다).
> 4. 주 버튼 모양: 처음 상태에서 「주문표 만들기」 가 주 버튼 모양이라고 보는 단언은 ADR-0004 2.5절 규칙(주문 입력이 없으면 파일 고르기 버튼이 주 버튼)으로 바꾼다. 버튼의 글자, 누를 수 있는 조건, 누른 뒤 동작을 견주는 단언은 그대로다.
> 5. 옛 색 값: 청록 `#0B6B5B`, 바탕 `#F3F5F4`·`#101614`, 「주인 없는 입금」 보라 `#4B3FA8` 같은 옛 색을 견주는 단언은 `THEME_TOKENS` 의 같은 역할 값으로 바꾼다.
>
> 동의 띠가 화면 아래에 붙으면서 띠를 닫지 않은 채 흐름을 도는 시험(1차 TC-012, 2차 TC-016, 3차 TC-012 의 앞 절반)이 띠 아래 요소를 누르게 될 수 있다. ADR-0004 2.3절의 본문 아래 여백(띠 높이만큼)이 있어 Playwright 가 요소를 띠 위로 스크롤해 누를 수 있어야 한다. 그 시험이 띠에 가려 실패하면 시험이 아니라 아래 여백 구현이 틀린 것이다.

## 5. 테스트 계획 N절 (이 task 가 쓰는 가정)

> - 엔지니어·사람 확인 요청(이 트랙이 고칠 수 없는 것):
>   - Product `pipeline.yaml` `trace.test_roots` 가 아직 템플릿 기본값(`["test/", "integration_test/"]`)이다. `["apps/web/e2e/", "apps/web/test/acceptance/"]` 로 바꿔야 S4b 의 TC 앵커(anchored-by)가 잡힌다(1~3차 테스트 계획 N절과 같은 요청).
>   - 3차 `chat_file` Key 가 숨은 `input[type=file]` 에 달렸는지 보이는 버튼에 달렸는지 이 트랙은 알 수 없다. TC-001·003 은 「보이는 컨트롤」 을 잰다: Key 요소가 보이면 그 요소, 숨어 있으면 그 input 과 이어진 보이는 라벨·버튼(글자 「대화 파일 고르기」)이다. 시험 작성 task 가 도우미 하나로 정한다.
> - 가정(ADR·화면 명세가 정하지 않아 이 계획이 정한 것):
>   - A1. AC-001 의 「DESIGN.md 색 역할 표의 값과 같다」 는 시험이 `THEME_TOKENS` 와 견주고 주 행동·바탕 넷은 DESIGN.md 의 hex 를 시험 파일에 글자로도 적어 견준다. 나머지 역할 값이 DESIGN.md 와 같은지는 `ui_lint` `design_color_drift` 와 CIC-0018 단위 시험(ADR-0004 2.1절)이 본다. DESIGN.md 의 이 네 값이 바뀌면 1절 표와 TC-001 을 함께 고친다.
>   - A2. AC-002 의 「본문 글자」 는 전표 안 주문 행 글자와 대조 결과 설명 문장으로, 「입력 칸 경계」 는 대조까지 끝낸 상태에 보이는 3차 `bank_paste` 와 3차 `name_column` 선택 칸으로 쟀다. keys.md 1절이 든 `chat_paste`·`product_table` 은 주문표가 만들어지면 요약 줄로 접혀 그 상태에 없다. 같은 `--input` 변수를 쓰므로(ADR-0004 2.1절) 값은 같다.
>   - A3. AC-002 의 주 버튼은 대조를 누르기 직전의 3차 `reconcile_button` 으로 쟀다. 대조가 끝난 뒤에는 주 버튼이 없다(ADR-0004 2.5절 `primaryAction` 이 `null`).
>   - A4. 포커스 표시는 계산된 `outline` 으로 잰다(ADR-0004 2.1절 「2px 바깥선」). 구현이 `box-shadow` 고리로 그리면 TC-002 가 red 이고 ADR 과도 어긋난다.
>   - A5. AC-005 의 「본문 첫 요소」 는 `page_body` 의 첫 보이는 자식 요소, 「넣기 영역」 은 주문표가 만들어진 상태에 남는 「파일 다시 넣기」 버튼이다(UX-01 wide 상태). 이 버튼은 Key 가 아니라 역할과 글자로 찾는다. 1024·1023 경계는 REQ-004 의 「폭 1024 미만에서는 한 단」 을 본 것이다.
>   - A6. AC-004 의 높이 합은 spec 값 100px 로 쟀다. 설계 값(폭 375 에서 띠 96 이하, UXDR-0004)은 글꼴 줄 높이에 달려 있어 시험 기준으로 쓰지 않았다.
>   - A7. AC-008 의 「기록된 분석 이벤트」 는 ADR-0004 N절 읽기대로 `window.dataLayer` 의 이벤트 항목이다. `page_view` 는 gtag 가 보내는 것이라 gtag 스크립트를 빈 것으로 바꾼 시험에서는 실제 전송을 볼 수 없다. TC-008 은 `config` 항목이 있고 `send_page_view` 를 끄지 않았다는 것으로 EVT-01 을 본다. 실제 `page_view` 수집은 S6 스모크(`trigger: load`)가 운영 주소에서 본다.
>   - A8. AC-008 의 「사전 등록 요청 본문의 입력 항목이 이메일 하나」 는 폼의 입력 요소 수와 에뮬레이터 문서의 사용자 입력 칸으로 쟀다. 문서의 고정 칸(`source` 등)은 1차 TC-008 이 본 3차 그대로의 꼴이다.
> - TC 와 구현 task: TC-001·002 는 테마 변수, TC-003 은 첫 화면 머리와 주 버튼 자리, TC-004·009 는 동의 띠, TC-005 는 넓은 화면 격자, TC-006 은 머리줄을 바꾸는 일로 green 이 된다. TC-008 은 `consent_accept`·`pricing_link` 두 Key 가 달리면 green 이다. 어느 TC 도 공통 머리 단언으로 다른 task 가 채울 값을 견주지 않는다. 공통 전제의 동의 닫기는 TC-007 만 `data-sdlc-consent` 속성을 쓰고 나머지는 새 Key 를 쓴다.

## 6. 이 에픽 Key 와 이벤트

- 원본: Product `epics/epic-20261119/ux/keys.md` 2절 (git_blob `89dfd14347739cc50c4617943b9e0461ae30b3ed`). 표는 `brief.md` 4.1·4.2 절에 그대로 있다. `UX_KEYS` 속성 이름은 TASK-0a 가 더한 `epic2026111901…`·`epic2026111902…` 꼴이다(예: `ux.epic_20261119.01.consent_reject` → `epic2026111901ConsentReject`).
- 원본: Product `epics/epic-20261119/analytics-spec.md` 1절 (git_blob `f000e0362a5cd001742ed272b2e675f786f3ef6e`). TC-008·009 가 `observes` 로 보는 이벤트의 이름과 매개변수 값:

> ### EVT-epic-20261119-01 방문자가 화면을 열었다
> instruments: MET-epic-20261119-01, MET-epic-20261119-02, MET-epic-20261119-03; event-name: page_view; trigger-path: /; trigger: load; conversion: false; collects: ga4_cookie
>
> ### EVT-epic-20261119-02 주최자가 대화 처리를 끝냈다
> 매개변수: `format`=`mobile_txt`|`pc_txt`|`pc_csv`|`en_txt`|`unknown`, `orders_bucket`=`0`|`1-10`|`11-30`|`31+`, `needs_check_ratio_bucket`=`0`|`1-10`|`11-30`|`31+`(2차 그대로).
>
> ### EVT-epic-20261119-03 주최자가 폼 응답 처리를 끝냈다
> 매개변수: `format`=`form_csv`|`unknown`, `orders_bucket`=`0`|`1-10`|`11-30`|`31+`(2차 그대로).
>
> ### EVT-epic-20261119-04 주최자가 주문 입력 처리를 끝냈다(판정용)
> 매개변수: `source`=`chat`|`form`(2차 그대로).
>
> ### EVT-epic-20261119-05 안내 문구 꼬리말 링크로 처음 온 사용자가 분석에 동의했다
> 매개변수: 없음.
> 세는 시점: 첫 화면이 `utm_source=reminder_footer` 가 붙은 주소로 열렸고 그 브라우저에 동의 기록이 없던 사용자가 동의 띠의 「허용」(`ux.epic_20261119.01.consent_accept`)을 누른 직후 한 번(2차 그대로). MET-02 의 보조다(꼬리말로 처음 들어온 사용자를 따로 본다).
>
> ### EVT-epic-20261119-06 주최자가 가격 안내를 봤다
> 매개변수: `trigger`=`nav`|`limit_30`|`sheet_upsell`(주소에 `from=sheet_upsell` 이면 `sheet_upsell`, `from=limit_30` 이면 `limit_30`, 그 밖은 `nav`. 3차 그대로).
>
> ### EVT-epic-20261119-07 주최자가 구독 출시 알림을 사전 등록했다
> 매개변수: 없음. 이메일은 이벤트에 담지 않고 Firestore `preregistrations` 에만 쓴다(ADR-0001).
>
> ### EVT-epic-20261119-08 주최자가 주문표를 내려받았다
> 매개변수: `format`=`csv`|`xlsx`, `people_bucket`=`1-10`|`11-30`|`31+`(3차 그대로).
>
> ### EVT-epic-20261119-09 주최자가 입금 대조를 끝냈다
> 매개변수: `bank_format`=`csv`|`xls`|`xlsx`|`paste`, `bank_preset`=`kakaobank`|`tossbank`|`kb`|`shinhan`|`woori`|`hana`|`nh`|`none`, `unmatched_bucket`=`0`|`1-3`|`4-10`|`11+`, `unpaid_bucket`=`0`|`1-3`|`4-10`|`11+`(3차 그대로).

이벤트 허용 표는 `apps/web/e2e/support.ts` 의 `EVENT_PARAMS`(3차 TC-007 이 쓰는 표) 그대로다. 바꾸지 않는다.

## 7. ADR-0004 7절 CIC-0020 (실행 명령)

- 원본: Product `decisions/adr/0004-redesign-theme-layout.md` 7절 (git_blob `6536597d77491d0d71c7c3396018625d02bc96bb`)

> ### CIC-0020 acceptance 인수 시험
> - job: .github/workflows/ci.yml#acceptance
> - 명령: `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`
> - 필수: 아니오(job id 에 acceptance 가 들어 필수 체크에서 빠진다)
