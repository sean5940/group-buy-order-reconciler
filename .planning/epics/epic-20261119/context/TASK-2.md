# TASK-2 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 이 task 가 따르는 승인본의 해당 절 사본이다. 인용 줄(`> `)과 코드 블록은 원문 그대로다. 원본과 어긋나면 원본이 맞다.

- 화면 배치·문구·Key 표와 프로젝트 DESIGN.md 원문은 `brief.md` 4.1~4.4절에 있다(empty·widefirst·wide 상태와 DESIGN.md 「Layout — 단계 토큰」).
- 재는 법(계산된 색·색상각·뷰포트 안·겹친다·허용 오차)과 실행 환경은 `context/TASK-0d.md` 1절·3절에 원문이 있다.

## 1. 이 task 의 TC 원문

- 원본: Product `epics/epic-20261119/test-plan.md` 2절 (입력 매니페스트 git_blob `435748d02ddeb6e066c503952dc9b8abe1755176`)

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

## 2. ADR-0004 2.4절·2.5절·2.6절·2.8절

- 원본: Product `decisions/adr/0004-redesign-theme-layout.md` (입력 매니페스트 git_blob `6536597d77491d0d71c7c3396018625d02bc96bb`)

> ### 2.4 본문 그릇과 넓은 화면 격자(REQ-002·004, AC-003·005)
>
> - 그릇: 머리줄 안쪽과 `main` 이 같은 클래스(`mx-auto w-full max-w-[640px] px-4 lg:max-w-[1120px] lg:px-8`)를 쓴다. 숫자는 `lib/layout.ts` 상수(6절)와 같다. 나란히 두기가 시작되는 폭은 1024(Tailwind `lg`)다. 정리 도구의 `main` 에 Key `01.page_body` 를 단다.
> - 문서 순서는 바꾸지 않는다: 머리 글(페이지 제목·얻는 것 문장·개인정보 안내) → 넣기 → 주문표 영역 → 입금 대조 영역 → 자주 묻는 질문. 단은 `lg:` 격자 자리(`grid-column`·`grid-row`)로만 옮기고 `order`·`tabindex` 양수·`position: sticky` 를 쓰지 않는다. 그래서 Tab 순서가 넣기·주문표·대조다.
> - 주문표가 없을 때(폭 1024 이상): 12칸 격자, 사이 32. 머리 글은 1~5칸 1행, 넣기 전표는 6~12칸 1~2행, 자주 묻는 질문은 1~5칸 2행이다.
> - 주문표가 있을 때(폭 1024 이상): 요약 줄(넣은 파일 요약과 「파일 다시 넣기」)은 전체 폭 1행, 주문표 영역(`order_section` 묶음과 확인 필요)은 왼쪽 반 2행, 입금 대조 영역(`bank_section` 묶음과 대조 결과)은 오른쪽 반 2행, 자주 묻는 질문은 전체 폭 3행이다. 두 영역은 `align-items: start` 로 위 끝을 맞춘다.
> - 가격 안내(폭 1024 이상): 12칸 격자에서 제목·머리 문장·기능 목록 전표가 1~7칸, 출시 알림 전표가 8~12칸이다.
> - 폭 1024 미만은 한 단이고 3차와 같은 위에서 아래 순서다.
> - 대조가 끝난 뒤 결과 전표로 스크롤하는 3차 동작은 `isWideViewport()` 가 거짓일 때만 한다.
> - 얻는 것 문장(Key `01.value_line`)은 2차 처음 안내 문단(2차 Key 요소 이름 empty_guide) 자리에 놓이고 그 문단과 Key 를 대신한다. 보이는 조건(주문표가 만들어지기 전)은 그대로다.
>
> ### 2.5 주 버튼 자리(REQ-002, AC-003)
>
> - `primaryAction(state)`(6절)가 지금 주 버튼 모양일 컨트롤 하나를 정한다.
>   - 주문 입력(대화 파일·붙여 넣은 대화·폼 응답 파일)이 없고 주문표도 없으면 `pick_order_file`(「대화 파일 고르기」, 폼 응답을 골랐으면 「폼 응답 CSV 고르기」).
>   - 주문 입력이 있고 주문표가 없으면 `process`(「주문표 만들기」).
>   - 주문표가 있고 거래내역을 읽었고 그 주문표에서 대조가 아직 끝나지 않았으면 `reconcile`(「입금 맞춰 보기」).
>   - 그 밖은 `null`(주 버튼 없음).
> - 바뀌는 것은 버튼 모양(주·보조·못 누름)뿐이다. 버튼의 Key, 글자, 누를 수 있는 조건, 누르면 하는 일은 3차 그대로다.
>
> ### 2.6 Key 와 시험 고치기
>
> - `lib/ux-keys.ts` 의 `UX_KEYS` 에 이 에픽 레지스트리의 열두 Key 를 더하고, 그 요소에 대응하던 3차 항목(pricing_link, tool_link, consent_banner, consent_text, consent_accept, consent_reject)과 2차 항목(empty_guide)을 뺀다. 그 밖의 Key 는 그대로다.
> - 이 바꿈으로 고쳐야 하는 1~3차 인수 시험은 아래 다섯 갈래다. 어느 시험인지는 테스트 계획 5절이 정하고 그 요소를 바꾸는 task 가 같은 PR 에서 고친다.
>   - 동의 띠·머리줄 링크를 옛 Key 로 찾는 시험과 공통 도우미(동의 닫기).
>   - 동의 띠 문장과 처음 안내 문단을 글자로 견주는 시험.
>   - 머리줄이 붙어 있다고 보거나 대조 뒤 스크롤을 넓은 뷰포트에서 견주는 시험.
>   - 「주문표 만들기」 가 처음부터 주 버튼 모양이라고 보는 시험.
>   - 옛 색 값(청록·회녹색 바탕·보라 상태 색)을 견주는 시험.
> - 처리 결과(주문표 행, CSV·xlsx, 대조 건수), 분석 이벤트, 사전 등록을 견주는 시험은 고치지 않는다(AC-007·008).
>
> ### 2.8 검색 노출
>
> - 정적 내보내기라 본문이 `out/index.html`·`out/pricing/index.html` 에 그대로 들어간다(ADR-0001 그대로). sitemap·robots·llms.txt·Open Graph·FAQPage JSON-LD 를 만드는 자리와 `SDLC_SITE_URL` 을 읽는 빌드 계약은 1~3차 그대로다. `FAQ_ITEMS` 를 바꾸지 않는다.
> - `app/page.tsx` `metadata`: `title.absolute` = `공구장부 | 공구 주문서 엑셀 정리와 입금 확인`, `description` = `공구장부는 카톡 대화나 폼 응답을 넣으면 사람별 주문표를 만들고 입금까지 맞춰 보는 도구예요. 공구 주문서 엑셀 정리, 은행 거래내역 엑셀 입금 확인을 브라우저 안에서 끝내요.` Open Graph 제목·설명도 같은 글이다. 화면 제목(h1)은 바꾸지 않는다(spec 5절).
> - `app/pricing/page.tsx` `metadata` 의 제목은 `가격 안내 | 공구장부` 다. 설명은 3차 그대로다.

인수 시험 경로(`apps/web/e2e/`)는 QA 소유라 2.6절의 「같은 PR 에서 고친다」 는 진입 웨이브의 QA task(TASK-0d)가 먼저 했다. 이 task 는 시험 파일을 고치지 않는다.

## 3. ADR-0004 6절 공개 API 시그니처 (이 task 몫)

```text
apps/web/lib/session/ledger-state.ts                                   // 바뀜(LedgerState 칸은 그대로)
  export type PrimaryAction = 'pick_order_file' | 'process' | 'reconcile' | null
  export function hasOrderInput(state: LedgerState): boolean           // 대화 파일·붙여 넣은 대화·폼 응답 파일 가운데 하나가 있다
  export function primaryAction(state: LedgerState): PrimaryAction     // 2.5절 규칙

apps/web/lib/layout.ts                                                 // TASK-0a 가 만들었다. 이 task 는 읽기만 한다
  export const WIDE_MIN_WIDTH = 1024
  export const WIDE_MEDIA_QUERY = '(min-width: 1024px)'
  export const CONTAINER_MAX_WIDTH = { narrow: 640, wide: 1120 } as const
  export const CONTAINER_PADDING_X = { narrow: 16, wide: 32 } as const
  export function isWideViewport(): boolean                            // window.matchMedia(WIDE_MEDIA_QUERY).matches (DOM)

apps/web/components/ledger-tool.tsx                                    // 'use client', 바뀜
  export function LedgerTool(): JSX.Element                            // value_line, primaryAction 에 따른 버튼 모양, lg 격자 자리, 대조 뒤 스크롤은 isWideViewport() 가 거짓일 때만. 1~3차 Key·문구·동작은 그대로

apps/web/components/faq-section.tsx                                    // 바뀜(모양과 격자 자리만)
  export function FaqSection(): JSX.Element

apps/web/app/page.tsx                                                  // 바뀜
  export const metadata: Metadata                                      // 2.8절 title.absolute·description
  export default function Page(): JSX.Element                          // SiteHeader screen="tool", main[data-ux-key="ux.epic_20261119.01.page_body"]

apps/web/app/pricing/page.tsx                                          // 바뀜
  export const metadata: Metadata                                      // title '가격 안내 | 공구장부'
  export default function PricingPage(): JSX.Element                   // SiteHeader screen="pricing", lg 두 단(7:5)
```

3차 코드의 `LedgerTool` 은 `props: { faq: ReactNode }` 를 받고 `FaqSection` 은 `props: { items }` 를 받는다. 6절은 두 시그니처를 props 없이 적었다. 자주 묻는 질문은 서버에서 그려 정적 HTML 에 들어가야 하므로(2.8절, `faq_missing`·`static_text_empty`) props 를 없앨지는 그 조건을 지키는 쪽으로 구현 세션이 정하고 PR 에 적는다.

## 4. ADR-0004 7절 CIC-0019·CIC-0020 과 release.json

> ### CIC-0019 정적 내보내기 빌드
> checks: AC-epic-20261119-006, AC-epic-20261119-008
>
> - job: .github/workflows/ci.yml#build
> - 명령: `npm --prefix apps/web ci && npm --prefix apps/web run build`
> - 필수: 예
> - 무엇을 보나: `output: 'export'` 빌드가 끝나고 `apps/web/out/index.html`(서비스 이름·얻는 것 문장·FAQ 묶음·FAQPage JSON-LD)·`out/pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 생긴다. 화면 경로가 `/` 와 `/pricing` 둘뿐이다.
>
> ### CIC-0020 acceptance 인수 시험
> - 명령: `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`
> - 필수: 아니오(job id 에 acceptance 가 들어 필수 체크에서 빠진다)

- 원본: Product `epics/epic-20261119/release.json` (git_blob `76ae4ed4e76312199e32e264d3e0ca3da5686d12`)

```json
{
  "template": "release/v1",
  "epic": "epic-20261119",
  "adr": "ADR-9001",
  "target": "firebase-hosting",
  "project": "gonggu-jangbu-sean5940",
  "service_name": "공구장부",
  "site": "gonggu-jangbu",
  "build": {"command": "npm --prefix apps/web ci && npm --prefix apps/web run build", "output_dir": "apps/web/out", "cwd": "."},
  "smoke": [
    {"path": "/", "tc": "TC-epic-20261119-003", "expect_text": "카톡 대화나 폼 응답을 넣으면 사람별 주문표를 만들고 입금까지 맞춰 봐요."},
    {"path": "/pricing/", "tc": "TC-epic-20261119-006", "expect_text": "구독 출시 알림 받을 이메일"}
  ],
  "domain": {"wanted": [], "purchase": false},
  "analytics": {"provider": "ga4", "measurement_env": "GA4_MEASUREMENT_ID"},
  "db_migrations": []
}
```

## 5. spec 5절 SEO

- 원본: Product `epics/epic-20261119/prd.md` 5절 (git_blob `05c8d2b825db72cf1db98839d25f1a35e1dd3e71`)

> 정리 도구(`/`)와 가격 안내(`/pricing`)를 3차와 같이 색인 대상으로 두고, 정리 도구의 제목·설명에 서비스 이름 「공구장부」와 첫 화면의 얻는 것 문장을 같은 뜻으로 담으며 「자주 묻는 질문」 묶음과 FAQPage JSON-LD 는 그대로 둔다.
