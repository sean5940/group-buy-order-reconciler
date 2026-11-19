# TASK-1 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 이 task 가 따르는 승인본의 해당 절 사본이다. 인용 줄(`> `)과 코드 블록은 원문 그대로다. 원본과 어긋나면 원본이 맞다.

- 화면 배치·문구·Key 표와 프로젝트 DESIGN.md 원문은 `brief.md` 4.1~4.4절에 있다(S4b 화면 batch 는 4.4절을 프로젝트 DESIGN.md 로 쓴다).
- 색 값은 머지된 `apps/web/lib/theme/tokens.ts` 의 `THEME_TOKENS` 가 코드 쪽 정본이다(값 표는 `context/TASK-0a.md` 2절).
- 재는 법(계산된 색·요소의 바탕·대비·고정 띠·뷰포트 안·겹친다·허용 오차)과 실행 환경은 `context/TASK-0d.md` 1절·3절에 원문이 있다.

## 1. 이 task 의 TC 원문

- 원본: Product `epics/epic-20261119/test-plan.md` 2절 (입력 매니페스트 git_blob `435748d02ddeb6e066c503952dc9b8abe1755176`)

> 공통 전제(따로 적지 않으면): 4절의 인수 시험 빌드, 저장소가 빈 브라우저 컨텍스트(저장된 동의 선택 없음), 기본 글자 크기, `colorScheme: 'light'`, 스크롤하지 않은 상태. 「폰」 은 뷰포트 375×667, 「넓은 화면」 은 1280×800 이다.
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

회귀로 함께 보는 TC-epic-20261119-007(`baseline: green`)의 원문은 `context/TASK-2.md` 1절과 `context/TASK-0d.md` 2절에 있다.

## 2. ADR-0004 2.1~2.3절·2.6절·2.7절

- 원본: Product `decisions/adr/0004-redesign-theme-layout.md` (입력 매니페스트 git_blob `6536597d77491d0d71c7c3396018625d02bc96bb`)

> ### 2.1 색과 테마 변수(REQ-001, AC-001·002)
>
> - 색 값의 코드 쪽 정본은 `lib/theme/tokens.ts` 의 `THEME_TOKENS`(6절)다. 라이트·다크마다 DESIGN.md YAML `colors` 의 값을 같은 이름으로 담는다(다크는 `dark-` 접두를 뗀 이름). 값은 DESIGN.md 의 hex 와 글자까지 같게 적는다.
> - `app/globals.css` 는 `:root` 에 라이트 값을, `@media (prefers-color-scheme: dark)` 안 `:root` 에 다크 값을 CSS 변수로 둔다. 변수 이름은 `THEME_CSS_VARIABLE`(6절)이 정한다.
>
> | DESIGN.md 역할 | CSS 변수 |
> |---|---|
> | canvas | `--background` |
> | surface | `--card` |
> | ink | `--foreground` |
> | ink-muted | `--muted-foreground` |
> | primary / on-primary | `--primary` / `--primary-foreground` |
> | control-border | `--input` |
> | hairline | `--border` |
> | error | `--destructive` |
> | 포커스 링(primary 와 같은 값) | `--ring` |
> | band / on-band | `--band` / `--band-foreground` |
> | status-paid·unpaid·mismatch·unmatched·check 와 각 `-bg` | `--status-<이름>` / `--status-<이름>-bg` |
>
> - 3차 `globals.css` 에 같은 역할의 변수가 다른 이름으로 있으면 그 이름을 지우고 위 이름으로 맞춘다. 화면 코드는 Tailwind 역할 클래스(`bg-primary`, `text-muted-foreground`, `bg-band` 등)만 쓰고 색 리터럴을 쓰지 않는다. `tailwind` 테마에 `band`·`status-*` 를 변수로 잇는다.
> - 다크 전환: 운영체제 설정(`prefers-color-scheme`)만 따른다. 전환 버튼·저장 값·`.dark` 클래스를 두지 않는다(새 기능을 넣지 않는다, REQ-006). `app/layout.tsx` 가 `<meta name="color-scheme" content="light dark">` 를 낸다.
> - 그림자 변수와 전표 테두리를 지운다. 전표는 `bg-card`, 반경 10, 머리 아래 `border-b-2 border-foreground` 하나다. 못 누르는 버튼은 `--border` 바탕에 `--muted-foreground` 글자다.
> - 「주인 없는 입금」 상태 색은 `--status-unmatched`·`--status-unmatched-bg` 값이 파랑으로 바뀐다. 상태 판정과 아이콘·라벨 코드는 그대로다.
> - 동의 띠 안 포커스 표시는 `--band-foreground` 2px 바깥선이다. 그 밖은 `--ring` 2px 바깥선, 2px 띄움이다.
> - 단위 시험이 `THEME_TOKENS` 와 `globals.css` 의 변수 값이 같은지, `THEME_TOKENS` 쌍의 대비(본문 4.5:1, 경계·포커스 3:1)를 견준다. 인수 시험은 화면의 계산된 색을 `THEME_TOKENS` 와 견준다. 옛 청록 넷과 옛 바탕 둘(`#F3F5F4`·`#101614`)의 값은 시험 파일에만 둔다(`lib/` 에 두면 `design_color_drift` 에 걸린다).
>
> ### 2.2 머리줄(REQ-003·005, AC-004·006)
>
> - `components/site-header.tsx` 의 `SiteHeader`(서버 컴포넌트)를 두 화면이 쓴다. `position` 은 기본값(`static`)이고 `sticky`·`fixed` 를 쓰지 않는다. 높이 52, 바탕 없음, 본문과 같은 그릇 클래스를 쓴다.
> - `screen="tool"`: 워드마크 「공구장부」(`next/link` 로 `/`, Key `01.brand`)와 「가격 안내」(`next/link` 로 `/pricing/`, Key `01.pricing_link`). 묶음 Key `01.site_header`.
> - `screen="pricing"`: 워드마크(글자만, Key `02.brand`)와 「주문 정리로 돌아가기」(`next/link` 로 `/`, Key `02.tool_link`). 묶음 Key `02.site_header`.
> - 「가격 안내」 링크는 3차처럼 `from` 없이 `/pricing/` 을 열어 `pricing_view` 의 `trigger` 가 `nav` 다. 링크 누름에 새 이벤트를 달지 않는다.
>
> ### 2.3 동의 띠(REQ-003, AC-004)
>
> - `components/consent-banner.tsx` 의 `ConsentBanner` 를 다시 짓는다. 화면에 붙는 요소는 이것 하나다: `position: fixed; left: 0; right: 0; bottom: 0`. `role="region"`, `aria-label="분석 쿠키 동의"`.
> - 안 구성은 문장(Key `01.consent_text`, 14px)이 왼쪽, 버튼 둘이 오른쪽 한 줄(「허용 안 함」 `01.consent_reject` 다음 「허용」 `01.consent_accept`, 높이 44)이다. 안 여백 위아래 12, 좌우 16. 폭 1024 이상에서는 안쪽을 본문 그릇 폭에 맞춘다.
> - 문장은 UX-01 3절의 줄인 문구다. 두 버튼의 글자, `data-sdlc-consent="accept"`·`"reject"` 속성, 동의 저장(`gonggu-jangbu.consent`), 「허용」 뒤에만 gtag 를 넣는 동작, `footer_first_visit` 동작은 ADR-0001·0002 그대로다. 가격 안내로 먼저 들어와도 같은 컴포넌트·같은 Key 다.
> - 띠가 보이는 동안 `document.documentElement` 에 `data-consent-band="open"` 을 달고 고르면 뗀다. `globals.css` 가 이 속성이 있을 때 `body` 아래 여백을 띠 높이 상한(`CONSENT_BAND_MAX_HEIGHT`, 좁은 폭 96, 넓은 폭 68)만큼 더한다.
> - 동의 기록을 읽기 전(첫 그리기)에는 띠를 그리지 않는 것도 3차 그대로다.
>
> ### 2.6 Key 와 시험 고치기 (첫 불릿)
>
> - `lib/ux-keys.ts` 의 `UX_KEYS` 에 이 에픽 레지스트리의 열두 Key 를 더하고, 그 요소에 대응하던 3차 항목(pricing_link, tool_link, consent_banner, consent_text, consent_accept, consent_reject)과 2차 항목(empty_guide)을 뺀다. 그 밖의 Key 는 그대로다.
>
> ### 2.7 분석·동의·판정 기준 (앞 세 불릿)
>
> - 측정 ID 는 빌드 때 환경 변수 `GA4_MEASUREMENT_ID`(release.json `analytics.measurement_env`)로 받고 값을 코드에 적지 않는다. 「허용」 전에는 gtag 스크립트를 넣지 않고 GA4 를 부르지 않는다. 「허용 안 함」 이면 끝까지 부르지 않는다(ADR-0001 그대로).
> - `lib/analytics/events.ts` 의 `AnalyticsEvent`·`ALLOWED_PARAM_VALUES`·`track` 을 바꾸지 않는다. 이벤트 이름·매개변수·보내는 때는 3차와 같다(REQ-006, AC-008). 이번 `analytics-spec.md` 는 hypothesis 의 MET 가 쓰는 있는 이벤트 아홉을 다시 적을 뿐이다.
> - `page_view` 는 `track` 이 보내는 이벤트가 아니라 gtag `config` 가 동의 뒤 기본으로 보내는 것이다(ADR-0002 2절 꼬리말 유입 줄). 이번에도 그 기본 동작을 끄지 않는다.

## 3. ADR-0004 6절 공개 API 시그니처 (이 task 몫)

```text
apps/web/components/site-header.tsx                                    // 새 파일, 서버 컴포넌트
  export function SiteHeader(props: { screen: 'tool' | 'pricing' }): JSX.Element   // position static, 높이 52. tool: site_header·brand(링크 '/')·pricing_link(링크 '/pricing/'). pricing: site_header·brand(글자)·tool_link(링크 '/')

apps/web/components/consent-banner.tsx                                 // 'use client', 바뀜
  export function ConsentBanner(): JSX.Element | null                  // position fixed bottom 0, role region, aria-label '분석 쿠키 동의'. consent_banner·consent_text·consent_reject(data-sdlc-consent="reject")·consent_accept(data-sdlc-consent="accept"). 보이는 동안 html[data-consent-band="open"]. 동의·gtag·footer_first_visit 동작은 그대로

apps/web/components/preregister-form.tsx                               // 바뀜(모양만, props 그대로)
  export function PreregisterForm(props: { submit?: typeof submitPreregistration; entry?: PricingTrigger }): JSX.Element

apps/web/app/layout.tsx                                                // 바뀜
  export default function RootLayout(props: { children: React.ReactNode }): JSX.Element   // meta color-scheme 'light dark', ConsentBanner

apps/web/app/page.tsx                                                  // 바뀜
  export default function Page(): JSX.Element                          // SiteHeader screen="tool", main[data-ux-key="ux.epic_20261119.01.page_body"]

apps/web/app/pricing/page.tsx                                          // 바뀜
  export default function PricingPage(): JSX.Element                   // SiteHeader screen="pricing", lg 두 단(7:5)

apps/web/app/globals.css                                               // 바뀜
  // :root 에 THEME_CSS_VARIABLE 이름으로 라이트 값, @media (prefers-color-scheme: dark) 의 :root 에 다크 값
  // html[data-consent-band="open"] body 의 아래 여백 96px, (min-width: 1024px) 에서 68px

apps/web/lib/analytics/events.ts                                       // 그대로(AnalyticsEvent·ALLOWED_PARAM_VALUES·track 을 바꾸지 않는다)
```

`page.tsx` 의 `main[data-ux-key=…page_body]`·`metadata` 와 `pricing/page.tsx` 의 lg 두 단은 TASK-2 몫이다. 이 task 는 두 page 에 `SiteHeader` 를 놓고 옛 머리줄을 걷는 것까지 한다.

## 4. analytics-spec 2절 동의 규칙

- 원본: Product `epics/epic-20261119/analytics-spec.md` (git_blob `f000e0362a5cd001742ed272b2e675f786f3ef6e`)

> GA4 를 쓰면 쿠키 동의 배너가 늘 들어간다. 동의 전에는 어떤 이벤트도 보내지 않고 gtag 스크립트도 넣지 않는다. 「허용 안 함」 을 고르면 끝까지 보내지 않는다.
> 배너는 UX-epic-20261119-01 의 `consent_banner`(화면 아래 먹 띠)이고 수락 버튼은 `data-sdlc-consent="accept"` 를 단다(S6 스모크가 이 속성으로 수락한다). 이번에 바뀐 것은 띠의 자리·크기·문장뿐이다.
> 동의 전에 나야 하는 지표는 없다. 동의하지 않은 사용자는 모든 지표의 분모·분자에서 함께 빠진다.

## 5. ADR-0004 7절 CI 체크 명령

> - CIC-0016: `npm --prefix apps/web run lint`
> - CIC-0017: `npm --prefix apps/web run typecheck`
> - CIC-0018: `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json`
> - CIC-0019: `npm --prefix apps/web ci && npm --prefix apps/web run build`
> - CIC-0020: `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`

(명령 문자열은 ADR 7절 각 항목의 「명령」 칸 그대로다. 항목 전문은 `context/TASK-0c.md` 1절.)
