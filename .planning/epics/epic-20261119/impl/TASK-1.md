<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: epic-20261119
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-1.md
related:
  - .planning/epics/epic-20261119/context/TASK-1.md
supersedes: null
superseded-by: null
---

# Impl: TASK-1 테마 변수와 면 구성을 DESIGN.md 값으로 바꾸고 머리줄·동의 띠를 다시 짓기

## 판정 요약

- 만드는 것: `globals.css` 를 DESIGN.md 색(도장 보라, 옅은 보라 바탕)과 `THEME_CSS_VARIABLE` 이름으로 다시 쓰고, 단위 시험이 그 값을 `THEME_TOKENS` 와 견준다. 전표에서 테두리·그림자를 걷고 머리 아래 2px 먹 괘선을 단다. 붙박이 머리줄 둘을 `SiteHeader` 하나로 바꾸고, 동의 배너를 아래 먹 띠 한 줄로 다시 짓는다. 3차 Key 여섯을 이 에픽 Key 로 바꿔 달고 레지스트리에서 뺀다(전체 94개에서 88개).
- 지금 판정할 것: task V·brief·청사진과 다르게 가는 결정은 없다. 명세에 줄 단위 지시가 없는 자리는 brief 4.1·4.4 로 정했고 승인자가 훑을 선택은 넷이다. (a) 요약 줄(`SummaryBar`)은 전표가 아니라 canvas 위 한 줄로 둔다(4.1 default). (b) 「주문자 30명 초과」 안내(`LimitNotice`)는 경계색 테두리를 남긴다(4.4 「1~3차 항목」 표가 그대로 두라고 했다). (c) 오류 글자·오류 칸 테두리를 `status-unpaid` 에서 `destructive` 로 옮긴다(두 변수의 hex 가 같아 보이는 색은 안 바뀐다). (d) 반경을 전표 10·컨트롤 8 로 맞춘다(`@theme` 두 줄). 처리 방식 하나는 오케스트레이터 요청(3~5개)과 다르다. SKILL 의 파일 5개 한도를 지키느라 batch 가 7개다(A7).
- 남은 위험: (1) V1 인수 시험(에뮬레이터·Playwright)을 로컬에서 돌릴 수 있는지 확인하지 못했다. 못 돌리면 CI(CIC-0020)가 첫 판정이다. (2) 저장소에 `DESIGN.md` 가 없어 `ui_lint.py` 가 `design_color_drift` 를 건너뛸 수 있다(5절). (3) 글자 크기를 키우면 동의 문장이 넉 줄이 되어 띠가 96 을 넘는다(task N절 기록 위험, 기본 글자 크기에서만 잰다). (4) 폰 375 에서 띠 높이 96 이하는 코드만으로 못 가리고 TC-004 와 `web_shot.py` 로 잰다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | — | — |

## 1. 가정·전제

- A1: 새 화면·모달·시트를 띄우지 않는다. `SiteHeader` 는 두 라우트 안 요소이고 동의 띠는 3차와 같은 화면 안 요소다. 컨테이너 대안 비교는 필요 없다.
- A2: 색 값의 정본은 머지된 `lib/theme/tokens.ts` 의 `THEME_TOKENS` 다(값 표는 `context/TASK-0a.md` 2절). `globals.css` 에는 대문자 hex 를 글자 그대로 적고 `hsl()` 로 바꿔 적지 않는다. 주석에는 옛 hex 를 남기지 않는다.
- A3: 1~3차 e2e 는 이미 이 에픽 Key 와 새 동의 문장을 쓴다(`e2e/support.ts` 16~28행, `redesign-layout.spec.ts` 111행 확인). 이 task 는 `e2e/**` 를 고치지 않는다. 옛 Key 를 `UX_KEYS` 에서 빼도 e2e 가 깨지지 않는다.
- A4: `SiteHeader` 높이는 `lib/layout.ts` 의 `SITE_HEADER_HEIGHT` 를 `style={{ height }}` 로 단다. 그릇은 본문과 같은 `mx-auto max-w-160 px-4` 다(task 2절: 이 task 는 640, 1120 은 TASK-2).
- A5: 동의 띠 안쪽은 ADR 2.3 대로 `max-w-160 px-4` 에 `lg:max-w-280 lg:px-8` 을 더한다. TASK-2 가 본문 그릇을 1120 으로 넓히기 전까지 폭 1024 이상에서 띠 안쪽이 본문보다 넓다. TASK-2 는 본문·머리줄과 띠 안쪽이 같은 값인지 본다(Notes).
- A6: `color-scheme` 메타는 `layout.tsx` 의 `export const viewport = { colorScheme: 'light dark' }` 로 낸다(Next 16 `Viewport`). 빌드 산출물에 `name="color-scheme"` 이 0이면 `<head>` 에 `<meta>` 를 직접 넣는 쪽으로 바꾼다.
- A7: batch 는 SKILL 절차 4 대로 파일 5개 이하·200줄 이하로 자른다. 영향 파일이 27개라 요청한 3~5개보다 많은 7개가 된다. `globals.css` 는 값 치환이라 줄 수가 200을 넘어도 한 책임으로 둔다(batch 1).
- A8: 동의 띠 아래 여백은 CSS 규칙 `html[data-consent-band='open'] body` 로 준다. 값 96·68 은 CSS 에 글자로 적고, 같은 값인지는 `globals-css.test.ts` 한 케이스가 `CONSENT_BAND_MAX_HEIGHT` 와 견준다(task V2 에 없는 케이스다. 두 곳의 숫자가 어긋나는 것을 인수 시험이 모두 잡지는 못한다).
- A9: 이 task 는 글자 크기(24·34)·`value_line`·`page_body`·격자·`metadata` 를 건드리지 않는다(TASK-2). `lib/session/ledger-state.ts` 의 `pressWordmark` 는 쓰는 곳이 없어지지만 지우지 않는다(task 2절).
- A10: 이 환경의 qmd 색인이 0건이라 영향 파일은 Read 와 단일 경로 Grep 으로 확인했다. graphify MCP 는 연결이 끊겨 있다(5절).

## 2. 영향 파일

아래 경로는 모두 Read 또는 Grep 으로 실재를 확인했다. 신규 둘(`site-header.tsx`, `globals-css.test.ts`)은 상위 디렉토리(`components/`, `lib/theme/`)의 실재를 확인했고 같은 이름 파일은 없다(Glob 0건).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/app/globals.css` | 수정 | 옛 변수 이름·`.dark`·`@custom-variant`·`:not(.light)`·`hsl()` 걷기, 새 변수 21개와 `--ring`, 띠 아래 여백 규칙 | read |
| `apps/web/app/layout.tsx` | 수정 | `viewport.colorScheme` 로 `color-scheme` 메타 | read |
| `apps/web/app/og.png/route.ts` | 수정 | 8~11행 `hsl()` 상수 넷을 `THEME_TOKENS.light` 로 | read |
| `apps/web/lib/theme/globals-css.test.ts` | 신규 | `globals.css` 변수 값과 `THEME_TOKENS` 대조(V2), 띠 여백 96·68 대조 | read |
| `apps/web/components/ui/badge.tsx` | 수정 | 19행 `status-amount-check` 클래스를 `status-check` 로 | read |
| `apps/web/components/ui/button.tsx` | 수정 | 8행 `disabled:opacity-50` 을 못 누르는 모양(`--border` 바탕)으로 | read |
| `apps/web/components/ui/input.tsx` | 수정 | 11행 오류 테두리를 `destructive` 로 | read |
| `apps/web/components/ui/textarea.tsx` | 수정 | 10행 오류 테두리를 `destructive` 로 | read |
| `apps/web/components/ledger/intake-section.tsx` | 수정 | 전표 면·머리 괘선, 못 누르는 모양 중복 클래스, 오류 색, 로딩 막대 색 | read |
| `apps/web/components/ledger/bank-section.tsx` | 수정 | 전표 면·머리 괘선, 안내 상자 바탕, 못 누르는 모양, 오류 색 | read |
| `apps/web/components/ledger/order-section.tsx` | 수정 | 전표 면·머리 괘선, 장부 표 머리 줄 1px | read |
| `apps/web/components/ledger/reconcile-section.tsx` | 수정 | 전표 면·머리 괘선, 안내 상자 바탕, `scroll-mt-18` 걷기 | read |
| `apps/web/components/ledger/needs-check-section.tsx` | 수정 | 전표 면·머리 괘선, 원문 안내 상자 바탕 | read |
| `apps/web/components/ledger/summary-bar.tsx` | 수정 | 전표 면을 걷어 canvas 위 한 줄로 | read |
| `apps/web/components/ledger/link-picker.tsx` | 수정 | 못 누르는 모양 중복 클래스 걷기 | read |
| `apps/web/components/ledger/reminder-section.tsx` | 수정 | 전표 면·머리 괘선, 복사 실패 글자 색 | read |
| `apps/web/components/faq-section.tsx` | 수정 | 전표 면·머리 괘선 | read |
| `apps/web/components/site-header.tsx` | 신규 | `SiteHeader`(서버 컴포넌트, `screen` 둘) | read |
| `apps/web/app/page.tsx` | 수정 | `SiteHeader screen="tool"` 놓기 | read |
| `apps/web/app/pricing/page.tsx` | 수정 | 옛 머리줄 걷고 `SiteHeader screen="pricing"`, 전표 면·머리 괘선, 아이콘 색 | read |
| `apps/web/components/ledger-tool.tsx` | 수정 | 옛 `sticky` 머리줄과 워드마크 버튼 걷기, 쓰지 않는 import 걷기 | read |
| `apps/web/components/preregister-form.tsx` | 수정 | 전표 면, 읽기 전용·안내 상자 바탕, 오류 색 | read |
| `apps/web/components/consent-banner.tsx` | 수정 | 먹 띠 한 줄로 다시 짓기, `ResizeObserver` 걷고 `data-consent-band`, 새 문장·새 Key | read |
| `apps/web/lib/ux-keys.ts` | 수정 | 3차 항목 여섯 빼기, 머리 주석 갱신 | read |
| `apps/web/lib/ux-keys.test.ts` | 수정 | 3차 48개(01 이 41, 02 가 7)·전체 88개 단언 | read |

**손대지 말 것**:

- `apps/web/lib/theme/tokens.ts`·`tokens.test.ts`, `lib/layout.ts`·`layout.test.ts`: TASK-0a 가 만들었다. 읽기만 한다.
- `apps/web/lib/analytics/**`, `lib/preregister/**`, `lib/session/**`(`pressWordmark` 와 그 시험 포함): 바꾸지 않는다.
- `apps/web/e2e/**`, `test/**`(인수 시험·경계 시험), CI workflow, `ultra.config.json`, `firestore.rules`.
- `apps/web/components/ui/select.tsx`: 어느 파일도 import 하지 않는다(Grep 0건). 선택 칸은 네이티브 `<select>` 에 `border-input` 과 포커스 외곽선이 이미 있다.
- `apps/web/components/ledger/limit-notice.tsx`: 경계색 테두리를 남긴다(판정 요약 (b)). `components/site-footer.tsx`: 읽고 바꿀 곳이 없다고 판단했다(그릇이 이미 `max-w-160 px-4`, 색이 역할 클래스, 포커스가 `outline-ring`).
- 1~3차 처리 결과·문구, 동의 저장·gtag 넣기·`footer_first_visit`·`data-sdlc-consent`·첫 그리기에 안 그리는 동작, 바닥 법적 링크, FAQPage JSON-LD, 사전 등록 폼의 입력 요소.

## 3. Commit 로드맵

게이트 명령은 하나다: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119`. batch 끝마다 돌려 `GATE_VERIFY_RESULT=green` 을 받는다(TASK-0a 6절 기록상 build·lint·typecheck·test 를 함께 본다). 이 문서를 쓰는 단계에서는 돌리지 않았다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 테마 변수와 단위 시험 | `apps/web/app/globals.css`, `apps/web/components/ui/badge.tsx`, `apps/web/lib/theme/globals-css.test.ts`, `apps/web/app/layout.tsx`, `apps/web/app/og.png/route.ts` | 게이트 명령. 새 테스트 파일 `lib/theme/globals-css.test.ts`(결함 종류: 단위 변환 — hex 를 CSS 변수로 옮김, null 빈값 — 변수 누락) |
| 2 | ui 부품 못 누르는 모양·오류 테두리 | `apps/web/components/ui/button.tsx`, `apps/web/components/ui/input.tsx`, `apps/web/components/ui/textarea.tsx` | 게이트 명령. 새 판정 없음(클래스 문자열만 바뀐다) |
| 3 | 전표 면 1 — 넣기·대조·주문표·결과·확인 필요 | `apps/web/components/ledger/intake-section.tsx`, `bank-section.tsx`, `order-section.tsx`, `reconcile-section.tsx`, `needs-check-section.tsx`(모두 `components/ledger/` 아래) | 게이트 명령. 새 판정 없음 |
| 4 | 전표 면 2 — 요약 줄·고르기·안내 문구·FAQ | `apps/web/components/ledger/summary-bar.tsx`, `link-picker.tsx`, `reminder-section.tsx`, `apps/web/components/faq-section.tsx` | 게이트 명령. 새 판정 없음 |
| 5 | 공용 머리줄과 가격 안내 면 | `apps/web/components/site-header.tsx`, `apps/web/app/page.tsx`, `apps/web/app/pricing/page.tsx`, `apps/web/components/ledger-tool.tsx`, `apps/web/components/preregister-form.tsx` | 게이트 명령. 새 테스트 파일 없음: 단위 환경이 node 라 렌더 시험이 없고 화면 동작(링크 이동·위치)은 TC-004·006 이 받는다 |
| 6 | 동의 띠 다시 짓기 | `apps/web/components/consent-banner.tsx`, `apps/web/app/globals.css`, `apps/web/lib/theme/globals-css.test.ts` | 게이트 명령. 기존 `globals-css.test.ts` 에 띠 여백 케이스를 더한다(결함 종류: 단위 변환 — 96·68 두 곳 숫자 일치). 띠 동작은 TC-004·009 가 받는다 |
| 7 | 3차 Key 여섯 정리 | `apps/web/lib/ux-keys.ts`, `apps/web/lib/ux-keys.test.ts` | 게이트 명령, 이어서 V4·V5·V6 명령. 기존 `ux-keys.test.ts` 를 고친다(결함 종류: 경계값 — 개수) |

번호 순서를 지킨다. batch 5·6 은 batch 1 의 변수(`--band` 등)에 기대고, batch 7 은 옛 Key 를 쓰는 곳이 batch 5·6 으로 모두 사라진 뒤에만 가능하다. batch 2~4 는 서로 순서가 상관없다.

### 바꿀 지점 (현재 코드 기준 줄 번호)

공통 규칙: 전표 클래스 `rounded-xl border bg-card p-4` 는 `border` 만 뺀다(반경은 batch 1 의 `--radius-xl` 이 10 으로 만든다). 전표 머리는 제목 줄에 `border-b-2 border-foreground pb-3` 를 단다. 줄 번호는 이 문서를 쓴 시점 기준이다.

**Batch 1**

- `globals.css`
  - 3행 `@custom-variant dark` 삭제. 5~11행 머리 주석은 새 역할 설명으로 쓴다(옛 hex 주석 삭제).
  - 12~44행 `:root`: 값을 `THEME_TOKENS.light` 의 hex 로 바꾼다. 이름은 `THEME_CSS_VARIABLE` 21개와 `--ring`(primary 와 같은 값). 15·21·26·29~30행 등 옛 `hsl()` 값 전부 해당한다.
  - 새 변수: `--destructive`, `--band`, `--band-foreground`. 같은 세 개를 `@theme inline` 에 `--color-destructive`·`--color-band`·`--color-band-foreground` 로 잇는다.
  - 42~43·73~74·106~107행 `--status-amount-check(-bg)` 를 `--status-check(-bg)` 로, 144~145행 `--color-status-amount-check(-bg)` 를 `--color-status-check(-bg)` 로 바꾼다. 41행 크림 근접색 주석은 지운다.
  - shadcn 보조(`--card-foreground`·`--popover`·`--secondary`·`--muted`·`--accent` 와 각 `-foreground`)는 `var(--foreground)`·`var(--card)`·`var(--background)` 참조로 둔다(23~28행, 19~20행). 그림자 변수는 이미 없고 새로 두지 않는다.
  - 46~75행 `.dark { }` 와 77~109행 `:root:not(.light)` 블록을 지우고 `@media (prefers-color-scheme: dark) { :root { … } }` 하나에 `THEME_TOKENS.dark` 값을 적는다.
  - 113~116행 반경: `--radius-xl` 을 `calc(var(--radius) + 2px)`(10), `--radius-md` 를 `var(--radius)`(8)로 바꾼다.
- `badge.tsx` 19행: `bg-status-amount-check-bg text-status-amount-check` 를 `bg-status-check-bg text-status-check` 로. 변형 이름 `amount_check` 는 `ResultGroup['status']` 와 맞아 그대로 둔다.
- `layout.tsx`: 1행 `import type { Metadata, Viewport }`, 14행 뒤 `export const viewport: Viewport = { colorScheme: 'light dark' };`.
- `og.png/route.ts`: 4행에 `import { THEME_TOKENS } from '@/lib/theme/tokens'`. 8~11행을 `canvas`·`surface`·`hairline`·`primary` 로 바꾸고 7행 주석을 고친다. 도형 배치는 그대로다.
- `globals-css.test.ts`(신규): `readFileSync(new URL('../../app/globals.css', import.meta.url))`. `:root` 블록을 `@media (prefers-color-scheme: dark)` 앞과 뒤에서 하나씩 뽑아 `--이름: 값;` 을 읽는다. `THEME_CSS_VARIABLE` 21개 이름과 `--ring` 값이 `THEME_TOKENS.light`(`--ring` 은 `primary`)와 대소문자 무시로 같고, 다크 블록이 `THEME_TOKENS.dark` 와 같다고 단언한다. 시험 파일에 hex 리터럴을 적지 않는다(값은 `THEME_TOKENS` 에서 읽는다). 시험 파일에 `status-amount-check` 낱말도 쓰지 않는다(V4 grep 범위가 `lib` 다).

**Batch 2**

- `button.tsx` 8행: `disabled:opacity-50` 을 `disabled:bg-border disabled:text-muted-foreground` 로 바꾼다. 같은 줄 `transition-[color,box-shadow]` 는 `transition-colors` 로 줄인다(그림자를 안 쓴다).
- `input.tsx` 11행, `textarea.tsx` 10행: `aria-invalid:border-status-unpaid` 를 `aria-invalid:border-destructive` 로. 포커스는 이미 `focus-visible:outline-2 outline-offset-2 outline-ring`, 테두리는 `border-input` 이라 더 바꾸지 않는다.

**Batch 3**

- `intake-section.tsx`: 110행 `text-status-unpaid` → `text-destructive`. 129행 진행 막대 바탕 `bg-muted` → `bg-border`. 134~136행 뼈대 막대 `bg-muted` → `bg-background`. 214·373행 `border-status-unpaid` → `border-destructive`. 414행 전표에서 `border` 삭제. 415행 `h2` 에 머리 괘선 클래스. 463행 `className` 을 `"w-full"` 로 줄인다(`disabled:bg-muted …` 는 batch 2 의 기본값과 어긋나 지운다).
- `bank-section.tsx`: 91행 `text-status-unpaid` → `text-destructive`. 149행 `bg-muted` → `bg-background`. 192행 `disabled:` 중복 삭제(`className="w-full"`). 221행 `border` 삭제. 224행 `h2` 머리 괘선. 241행 `border-status-unpaid` → `border-destructive`.
- `order-section.tsx`: 76행 `border` 삭제. 78행 제목·인원 줄 `div` 에 머리 괘선 클래스. 87행 장부 표 머리 줄 `border-b-2` → `border-b`(brief 4.4 장부 표: 머리 아래 1px 먹 줄).
- `reconcile-section.tsx`: 91행 `bg-muted` → `bg-background`. 293행 `scroll-mt-18` 과 `border` 삭제(붙박이 머리줄이 없어 여백이 필요 없다). 296~300행 `h2` 머리 괘선.
- `needs-check-section.tsx`: 25행 `border` 삭제. 27행 제목·건수 `div` 머리 괘선. 54행 `bg-muted` → `bg-background`.

**Batch 4**

- `summary-bar.tsx` 19~21행: `rounded-xl border bg-card p-4` 를 지워 `className="flex flex-col gap-2"` 로(전표가 아니라 canvas 위 한 줄).
- `link-picker.tsx` 52행: `disabled:bg-muted …` 클래스 삭제(`className` 속성째).
- `reminder-section.tsx`: 52행 `border` 삭제. 55~60행 `h2` 머리 괘선. 122행 `text-status-unpaid` → `text-destructive`.
- `faq-section.tsx`: 8행 `border` 삭제. 9행 `h2` 머리 괘선(`pb-3`). 13행 문답 사이 hairline(`border-t`)은 그대로다.

**Batch 5**

- `site-header.tsx`(신규, 서버 컴포넌트): `header` 에 묶음 Key(`epic2026111901SiteHeader` / `epic2026111902SiteHeader`), `position` 기본값, 바탕 클래스 없음, `style={{ height: SITE_HEADER_HEIGHT }}`. 안 그릇은 `mx-auto flex h-full max-w-160 items-center justify-between px-4`. 워드마크는 `text-xl font-extrabold` 에 안쪽 `span` 의 `border-b-3 border-double border-primary`(order-section 45행 `DOUBLE_RULE` 와 같은 꼴). `tool`: 워드마크가 `next/link` 로 `/`(Key `epic2026111901Brand`), 오른쪽 「가격 안내」 `next/link` 로 `/pricing/`(Key `epic2026111901PricingLink`, `from` 없음). `pricing`: 워드마크는 글자(Key `epic2026111902Brand`), 오른쪽 「주문 정리로 돌아가기」 `next/link` 로 `/`(Key `epic2026111902ToolLink`). 링크는 `inline-flex min-h-11 items-center rounded-md px-2 text-[0.9375rem] font-semibold text-primary` 에 포커스 외곽선 클래스(`focus-visible:outline-2 outline-offset-2 outline-ring`)를 단다.
- `page.tsx`: 4행 근처에 `SiteHeader` import. 55행 `LedgerTool` 앞에 `<SiteHeader screen="tool" />`.
- `ledger-tool.tsx`: 3행 `Link` import, 9행 `pressWordmark`(`shouldConfirmLeave` 는 남긴다), 17행 `updateLedgerState`(`useLedgerState` 는 남긴다), 20행 `FOCUS_RING` 상수를 지운다. 46~63행 `sticky top-0` `header` 전체를 지우고 반환에서 `<>` 를 걷어 `main` 만 남긴다. `Lock`·`UX_KEYS`(`EmptyGuide`·`PrivacyNote`)는 계속 쓴다.
- `pricing/page.tsx`: 2행 `Link`, 10행 `FOCUS_RING` 삭제. 38~49행 옛 `sticky` 머리줄을 `<SiteHeader screen="pricing" />` 로 바꾼다(`UX_KEYS` 는 `PricingTitle` 등이 계속 쓴다). 58행 `border` 삭제. 59~62행 무료 제목 `h2`(60행)에 머리 괘선 클래스. 66행 `Check` 에 `text-status-paid`, 79행 `Plus` 에 `text-primary`(brief 4.2 default). 72행 `border-t pt-4` hairline 은 그대로다.
- `preregister-form.tsx`: 68·87행 `border` 삭제. 103행 `read-only:bg-muted` → `read-only:bg-background read-only:text-muted-foreground`. 111행 `text-status-unpaid` → `text-destructive`. 125행 `bg-muted` → `bg-background`.

**Batch 6**

- `consent-banner.tsx`
  - 3행 `useRef` import 삭제, `CONSENT_BAND_ATTRIBUTE` 를 `@/lib/layout` 에서 가져온다. 34행 `bannerRef` 삭제.
  - 42~54행 `ResizeObserver` 효과를 지우고 대신 `visible` 이 참인 동안 `document.documentElement.setAttribute(CONSENT_BAND_ATTRIBUTE, 'open')`, 정리 함수에서 `removeAttribute` 를 하는 효과를 둔다.
  - 69~75행: `ref` 삭제, Key 를 `epic2026111901ConsentBanner` 로, 클래스를 `fixed inset-x-0 bottom-0 z-40 bg-band text-band-foreground` 로 바꾼다(`shadow-[…hsl(…)]` 삭제). `role="region"`·`aria-label` 은 그대로다.
  - 76행 안쪽: `mx-auto flex max-w-160 items-center justify-between gap-3 px-4 py-3 lg:max-w-280 lg:px-8`(`flex-col`·`sm:` 변형 삭제).
  - 77~79행: `consent_text` Key 를 `epic2026111901ConsentText` 로, 문장을 「방문 통계용 분석 쿠키를 써도 될까요? 파일 내용은 담지 않아요.」 로 바꾼다.
  - 80~101행: 버튼 묶음 `flex shrink-0 gap-2`, `flex-1 sm:flex-none` 삭제. 「허용 안 함」은 `variant="outline"` 에 `h-11 border-band-foreground bg-transparent text-band-foreground hover:bg-band-foreground/15 hover:text-band-foreground focus-visible:outline-band-foreground`. 「허용」은 `h-11 border-band-foreground bg-band-foreground text-band hover:bg-band-foreground/90 hover:text-band focus-visible:outline-band-foreground`. Key 는 `epic2026111901ConsentReject`·`epic2026111901ConsentAccept` 다. `data-sdlc-consent`·`onClick={() => choose(…)}`·`choose` 본문은 한 줄도 안 바꾼다. 클래스가 `cn` 의 `twMerge` 에서 의도대로 이기는지 빌드 산출물 CSS 로 확인한다.
- `globals.css`: `@layer base` 안 `body` 규칙 뒤에 `html[data-consent-band='open'] body { padding-bottom: 96px; }`, `@media (min-width: 1024px)` 안에서 `68px`.
- `globals-css.test.ts`: `CONSENT_BAND_ATTRIBUTE`·`CONSENT_BAND_MAX_HEIGHT` 를 `@/lib/layout` 에서 읽어 위 규칙의 바깥 값이 `narrow`, 미디어 안 값이 `wide` 와 같다고 단언한다.

**Batch 7**

- `ux-keys.ts`: 39~43행(`I301PricingLink`·`I301ConsentBanner`·`I301ConsentText`·`I301ConsentAccept`·`I301ConsentReject`)과 87행(`I302ToolLink`) 삭제. 1행 주석 「3차 Key 54개」 를 「48개(UX-i3-01 41개, UX-i3-02 7개)」 로 고친다. 사용처는 batch 5·6 이 끝낸 `consent-banner.tsx`(73·77·85·95행)·`ledger-tool.tsx`(57행)·`pricing/page.tsx`(43행) 뿐이었다(Grep 확인).
- `ux-keys.test.ts`: `I3_KEYS_FROM_BRIEF` 에서 44~48행·90행 여섯 줄 삭제, 42행 주석을 48개로. 143~148행 시험 제목과 단언을 54→48, 46→41, 8→7 로. 157~161행 제목과 `toHaveLength(94)` 를 88 로.

## 4. 검증 매핑

task 의 V 는 모두 batch 7 이 끝난 상태에서 만족한다. 시나리오 칸에 어느 batch 가 몫을 지는지 적는다. V 마다 게이트가 하나라 행을 나누지 않았다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 7 | integration | 에뮬레이터 안에서 Playwright 인수 시험을 돌린다: `redesign-theme.spec.ts`(TC-002), `redesign-layout.spec.ts`(TC-004·006), `redesign-analytics.spec.ts`(TC-008·009), 회귀로 `redesign-regression.spec.ts`(TC-007)와 1~3차 `*.spec.ts`. 단언은 `playwright-report.json` 의 상태다. batch 3·5·6 이 화면 쪽 몫이고 7 이 끝나야 옛 Key 가 없는 상태가 된다. 로컬 실행 가능 여부는 확인하지 못했다(필요: Java, Firestore 에뮬레이터 내려받기, Playwright 브라우저). 못 돌리면 6절에 `미실행` 으로 적고 CI 가 판정한다 | V1: 저장소 루트에서 CIC-0020 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-epic-20261119-002·004·006·008·009 가 모두 passed 다(integration 층). TC-epic-20261119-007(`baseline: green`)과 1차 TC-group-buy-order-reconciler-001~012, 2차 TC-group-buy-order-reconciler-i2-001~016, 3차 TC-group-buy-order-reconciler-i3-001~012 도 모두 passed 다(회귀). |
| V2 | 7 | unit | `lib/theme/globals-css.test.ts`(batch 1·6): 라이트 `:root` 의 21개 변수와 `--ring`, 다크 `@media` 블록의 21개 변수가 `THEME_TOKENS` 와 같고, 변수 하나의 값을 바꾸면 실패한다. `lib/ux-keys.test.ts`(batch 7): 3차 48개·이 에픽 12개·전체 88개. 게이트 명령이 두 파일을 돌린다 | V2: 단위 시험이 기대값을 낸다(명령 `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 종료 코드 0). `lib/theme/globals-css.test.ts` 가 `globals.css` 의 `:root` 블록에서 `THEME_CSS_VARIABLE` 21개 이름과 `--ring` 의 값이 `THEME_TOKENS.light` 와(`--ring` 은 `primary` 와) 대소문자를 가리지 않고 같고, `@media (prefers-color-scheme: dark)` 블록의 같은 이름 값이 `THEME_TOKENS.dark` 와 같다고 단언한다. 변수 하나의 값을 다른 hex 로 바꾸면 이 시험이 실패한다. `lib/ux-keys.test.ts` 가 3차 48개·이 에픽 12개·전체 88개를 단언한다. |
| V3 | 7 | static | 게이트 명령이 `npm --prefix apps/web run lint` 와 `typecheck` 를 포함해 batch 끝마다 종료 코드 0 을 낸다. `typecheck` 는 쓰지 않는 import(`ledger-tool.tsx`·`pricing/page.tsx`)와 빠진 Key 속성 참조를 잡는다 | V3: `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다. |
| V4 | 7 | static | task 가 적은 확인 명령을 batch 7 뒤 한 번 돌린다(재귀 grep 이 막히면 Grep 도구로 같은 패턴을 센다). `globals.css` 의 `prefers-color-scheme: dark` 줄 수 1 이상, `^\.dark`·`custom-variant dark`·`:not\(\.light\)`·`hsl\(` 줄 수 0. `app`·`components`·`lib` 의 `status-amount-check` 0줄. `ux-keys.ts` 의 3차 여섯 속성 이름 0. 시험 파일 새 낱말도 이 범위를 지킨다 | V4: `grep -c "prefers-color-scheme: dark" apps/web/app/globals.css` 가 1 이상이고 `grep -cE "^\.dark\|custom-variant dark\|:not\(\.light\)\|hsl\(" apps/web/app/globals.css` 가 0 이다. `grep -rn "status-amount-check" apps/web/app apps/web/components apps/web/lib` 가 0줄이다. `grep -cE "I301(PricingLink\|ConsentBanner\|ConsentText\|ConsentAccept\|ConsentReject)\|I302ToolLink" apps/web/lib/ux-keys.ts` 가 0 이다. |
| V5 | 7 | static | `npm --prefix apps/web ci && npm --prefix apps/web run build` 종료 코드 0(게이트 명령의 build 와 겹쳐도 `ci` 는 따로 돌린다). 이어서 `apps/web/out/index.html` 에서 `name="color-scheme"` 과 `ux.epic_20261119.01.site_header`, `out/pricing/index.html` 에서 `ux.epic_20261119.02.site_header` 의 줄 수가 각각 1 이상(`grep -c`, 0건이면 종료 코드 1 이라 출력 값으로 본다). 0이면 A6 의 대체안으로 바꾼다 | V5: `npm --prefix apps/web ci && npm --prefix apps/web run build` 가 종료 코드 0 이고 `grep -c "name=\"color-scheme\"" apps/web/out/index.html` 과 `grep -c "ux.epic_20261119.01.site_header" apps/web/out/index.html` 과 `grep -c "ux.epic_20261119.02.site_header" apps/web/out/pricing/index.html` 이 각각 1 이상이다. |
| V6 | 7 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에 `design_color_drift`·`raw_color`·`ai_tell_hex` 줄이 없다. 화면 코드에서 `hsl(` 이 남는 곳은 `consent-banner.tsx` 74행 그림자와 `og.png/route.ts` 상수였고 batch 1·6 이 지운다. `DESIGN.md` 를 못 찾았다는 stderr 가 나오면 5절 리스크 2 의 대체 절차를 따른다 | V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에 `design_color_drift`·`raw_color`·`ai_tell_hex` 줄이 없다(색을 정의하는 파일의 색이 모두 DESIGN.md 에 있고 화면 코드에 색 리터럴이 없다). |

게이트 배정 근거: V2 는 DOM 이 없는 파일 읽기와 상수 대조라 `unit` 이다. V3~V6 은 명령이 규칙을 판정하므로 `static` 이다. V1 은 task 가 층을 `integration` 으로 못 박았다. 이 앱의 단위 환경은 node 라 `widget` 이 없다. 화면 동작(링크 이동, 띠가 닫힘, 고정 띠 위치)은 V1 이 받고 `unit` 으로 뽑을 판정이 새로 생기지 않는다. 동의 띠 안 `data-consent-band` 를 다는 효과는 DOM 에 닿아야 보여서 단위로 뽑지 못한다.

## 5. 리스크·트레이드오프

- 리스크 1 (공용 부품 fan-in): `Button` 은 `components/` 파일 10개가 import 한다(Grep 파일 단위, 호출 지점 수 아님). batch 2 는 `disabled` 클래스 문자열만 바꾸고 props·`variant`·`size` 는 그대로라 호출자는 깨지지 않는다. 못 누르는 모양이 모든 호출자에서 한 번에 바뀌므로 batch 3·4 가 중복 클래스(`disabled:bg-muted …`)를 같은 흐름에서 걷는다. `UX_KEYS` 는 16개 파일이 읽지만 빼는 속성 여섯의 호출자는 3개 파일이고 batch 7 앞에 모두 새 Key 로 옮긴다. `Badge` 는 2개, `Input` 은 1개, `Textarea` 는 3개 파일이다. graphify skip 사유: graphify MCP 연결이 끊겨(CONNECTION_CLOSED) caller 목록을 못 받았고, 변경이 클래스·상수 이름에 한정돼 위 파일 단위 Grep 으로 갈음했다.
- 리스크 2 (`design_color_drift` 건너뜀): 이 저장소에는 `DESIGN.md` 가 없다(Glob 0건). `ui_lint.py` 가 Product 쪽 파일을 못 찾으면 그 규칙만 건너뛴다. 대응: `--design` 에 임시 파일을 준다. brief 4.4 에서 색 표 두 개(「Colors — 색 역할」·「대조 상태」)만 `/tmp` 에 옮겨 쓴 파일이다. `brief.md` 를 그대로 주지 않는다(옛 청록·옛 바탕 hex 가 든 표가 있어 검사가 느슨해진다). 건너뛰었다면 `globals-css.test.ts` 가 `THEME_TOKENS` 와 같음을 보장하고 `tokens.ts` 가 DESIGN.md 값임은 TASK-0a 가 확인했다는 것을 6절에 적는다.
- 리스크 3 (`twMerge` 충돌): 동의 띠 버튼이 `variant="outline"` 기본 클래스(`border-input bg-card text-primary hover:bg-accent`)를 덮어쓴다. `band-foreground` 색 이름을 `twMerge` 가 색으로 인식하지 못하면 둘 다 남아 순서에 기대게 된다. 대응: batch 6 에서 빌드한 CSS 로 두 버튼의 계산된 색을 확인한다. 안 맞으면 `Button` 대신 `<button>` 에 클래스를 직접 적는다.
- 리스크 4 (띠 높이): 폰 375 의 띠는 안 여백 12+12 와 석 줄 문장(14px 행간 1.6 에서 약 67)로 91 이다. 버튼 둘이 넓어지면 문장 칸이 좁아져 넉 줄이 된다. 대응: 버튼 가로 안 여백은 `Button` 기본 `px-4` 로 두고 TC-004(높이 합 100 이하)와 375 `web_shot.py` 로 잰다. 넘으면 버튼 `px-3` 으로 줄인다. 글자 크기 확대 시 96 초과는 task 에 기록된 위험이다.
- 리스크 5 (옛 Key 가 두 군데 공존하는 중간 상태): batch 5·6 사이에는 `consent-banner.tsx` 가 아직 3차 Key 를 쓴다. batch 별 게이트는 통과하고 TC 는 최종 상태에서만 본다. 대응: 각 batch 는 build·lint·typecheck 가 green 인 상태로만 commit 한다.
- 리스크 6 (페이지가 TASK-2 와 같은 파일을 고친다): `page.tsx`·`pricing/page.tsx`·`consent-banner.tsx` 는 TASK-2 도 건드린다. 대응: 이 task 는 `SiteHeader` 놓기와 면 클래스까지만 고치고 `metadata`·두 단·`page_body` 를 건드리지 않는다.
- 트레이드오프: 파일 5개 한도 때문에 batch 가 7개라 commit 이 늘지만 각 commit 이 한 책임이라 되돌리기 쉽다. 승인자가 줄이고 싶으면 batch 2 를 1 에, 3·4 를 합쳐도 되지만 그러면 SKILL 의 파일 한도를 넘는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | 4절이 V 를 모두 batch 7 에 매핑해 이 batch 에서 끝나는 V 는 없다. 이 batch 몫만 적는다.<br>V2 일부 · unit `apps/web/lib/theme/globals-css.test.ts` 2 passed(라이트 22개·다크 22개 변수가 `THEME_TOKENS` 와 같음). `ux-keys.test.ts` 48·88 단언은 batch 7 몫이라 not-yet.<br>V3 이 시점 충족 · static 게이트 lint·typecheck green.<br>V4 일부 · static Grep: `globals.css` 의 `prefers-color-scheme: dark` 1줄, `^\.dark`·`custom-variant dark`·`:not\(\.light\)`·`hsl\(` 0줄, `app`·`components`·`lib` 의 `status-amount-check` 0줄. 남은 `hsl(` 은 `consent-banner.tsx:74`(batch 6 몫), 3차 Key 여섯은 batch 7 몫.<br>V5 일부 · static 게이트 build green, `out/index.html` 의 `name="color-scheme"` 1줄. `site_header` 두 줄은 batch 5 몫.<br>V6 일부 · `ui_lint.py apps/web` 출력 0줄, stderr 도 없음. `DESIGN.md` 없이 `design_color_drift` 를 건너뛰었는지는 확인하지 못했다.<br>V1 미실행 · integration 은 batch 7 에서 본다.<br>게이트: `GATE_VERIFY_RESULT=green checks=4 sha=535007d tree=518658e3d93d5bb40ee08579c27c597a38f47309 tests=unset` | skip: `.planning/graphify-out/graph.json` 이 없고 graphify MCP 연결도 끊겼다. 바꾼 공용 이름은 CSS 변수 `--status-amount-check(-bg)` → `--status-check(-bg)` 하나다. Grep 으로 쓰는 곳이 `badge.tsx` 한 파일뿐임을 확인하고 같은 batch 에서 고쳤다. `layout.tsx` 의 `viewport` 는 Next 규약 export 라 호출자가 없다 | 판별자: `globals-css.test.ts`.<br>(1) 라이트 `--border` 를 다른 hex 로 바꾸자 라이트 케이스 red(1 failed, 1 passed).<br>(2) 다크 `--status-check-bg` 를 다른 hex 로 바꾸자 다크 케이스 red.<br>(3) 라이트 `--destructive` 줄을 지우자 `undefined` 로 라이트 케이스 red.<br>세 번 모두 Edit 로 되돌렸고 다시 돌려 2 passed 를 확인했다 | 테스트: `apps/web/lib/theme/globals-css.test.ts` ← V2 — 케이스 2개 / 경계값 0·단위 변환 2·판정 순서 0·null 빈값 0·화면 동작 0. 변수 누락은 같은 두 케이스가 `undefined` 비교로 잡는다(revert (3) 확인)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V2·단위 변환 대응. 라이트·다크는 한쪽 변이가 한쪽 케이스만 깨서 결과가 다른 시나리오다<br>주석 문체: 직역·의인화·자리 0건. `og.png/route.ts` 7행의 「인라인 style 은 CSS 변수를 못 읽어」 는 옛 주석 앞부분을 그대로 두었다 |
| 2 | 4절에 이 batch 로 매핑된 V 는 없다.<br>V3 이 시점 충족 · static 게이트 lint·typecheck green.<br>빌드 CSS(`out/_next/static/chunks/*.css`)에 `disabled:bg-border`·`disabled:text-muted-foreground`·`aria-invalid:border-destructive`·`bg-status-check-bg` 가 생성된 것을 Grep 으로 확인했다.<br>게이트: `GATE_VERIFY_RESULT=green checks=4 sha=535007d tree=3b3a5798e9d592cbe7f3252c094b11e168374e2d tests=unset` | skip: `graph.json` 이 없다. `Button`·`Input`·`Textarea` 의 export·props·`variant`·`size` 는 그대로고 클래스 문자열만 바꿨다 | 해당 없음: 새 판정과 새 시험이 없다 | 테스트: 미작성 — 결함 종류 다섯에 드는 판정이 없다. 못 누르는 모양과 오류 테두리의 색 클래스만 바꿨고 렌더 결과 자체를 보는 시험은 「쓰지 않는 것」 이다<br>테스트 이름: 대조할 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 추가·수정한 주석 0건 |
| 3 | 4절에 이 batch 로 매핑된 V 는 없다. 이 batch 몫만 적는다.<br>V3 이 시점 충족 · static 게이트 lint·typecheck green.<br>V6 일부 · `ui_lint.py apps/web` 출력 0줄(`raw_color` 없음).<br>V1 미실행 · 화면 쪽 몫은 클래스만 바꿨고 integration 은 batch 7 에서 본다. 처리 결과·문구·`data-ux-key` 는 한 줄도 안 바꿨다.<br>빌드 CSS(`out/_next/static/chunks/0n6jpg6t7ldpw.css`)에 `.text-destructive`·`.border-destructive`·`.border-b-2`·`.border-foreground`·`.border-b`·`.bg-background`·`.bg-border` 가 생성된 것을 Grep 으로 확인했다.<br>`components/ledger` 다섯 파일에 `status-unpaid`·`bg-muted`·`scroll-mt-18`·`rounded-xl border`·`disabled:bg-muted` 0줄(남은 것은 batch 4 파일과 손대지 않는 `limit-notice.tsx`).<br>화면 띄워 찍기는 하지 않았다. 게이트 래퍼 밖의 실행을 막은 위임이라 task 끝의 `web_shot.py`(N절) 몫으로 남긴다.<br>미충족(범위 밖 결함): `button.tsx` 8행(batch 2)이 `disabled:text-muted-foreground[&_svg]:pointer-events-none` 로 공백 없이 붙어 있다. 그래서 못 누르는 모양의 글자색 클래스가 어떤 요소에도 붙지 않는다. 이 batch 가 계획대로 `intake-section.tsx`·`bank-section.tsx` 의 중복 `disabled:` 클래스를 걷었다. 그 뒤로 「주문표 만들기」·「입금 맞춰 보기」가 못 누를 때 hairline 바탕에 흰 글자(`text-primary-foreground`)로 보인다. DESIGN.md 의 「못 누르는 버튼은 hairline 바탕에 ink-muted 글자」와 다르다. batch 4 빌드 CSS 에 `disabled\:bg-border:disabled` 는 있고 `disabled\:text-muted-foreground` 규칙은 0건이다(Grep). 고치려면 `button.tsx` 8행에 공백 하나를 넣는다. 범위 밖이라 손대지 않았다.<br>게이트: `GATE_VERIFY_RESULT=green checks=4 sha=2e8211a tree=81e24ef48da6d5259a84d13b071db126680a3a25 tests=unset` | skip: `graph.json` 이 없고 graphify MCP 연결도 끊겼다. 다섯 파일의 export 이름·props 는 그대로고 클래스 문자열만 바꿨다 | 해당 없음: 새 판정과 새 시험이 없다 | 테스트: 미작성 — 결함 종류 다섯에 드는 판정이 없다. 면 테두리·머리 괘선·안내 상자 바탕·오류 색 클래스만 바꿨고 렌더 결과 자체를 보는 시험은 「쓰지 않는 것」 이다<br>테스트 이름: 대조할 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 추가·수정한 주석 0건 |
| 4 | 4절에 이 batch 로 매핑된 V 는 없다. 이 batch 몫만 적는다.<br>V3 이 시점 충족 · static 게이트 lint·typecheck green.<br>V6 일부 · `ui_lint.py apps/web` 출력 0줄(`raw_color` 없음).<br>V1 미실행 · integration 은 batch 7 에서 본다. 처리 결과·문구·`data-ux-key` 는 한 줄도 안 바꿨다.<br>`components/` 아래 `rounded-xl border` 는 손대지 않는 `limit-notice.tsx` 와 batch 5 몫 `preregister-form.tsx` 에만 남았다. `status-unpaid`·`bg-muted` 도 `preregister-form.tsx`(batch 5)와 `badge.tsx` 의 미입금 칩 변형에만 남았다(Grep).<br>미충족(범위 밖 결함): batch 3 행의 `button.tsx` 8행 공백 누락이 이 batch 에서 「선택한 주문자에게 잇기」(`link-picker.tsx`)에도 번졌다. 이 batch 가 그 버튼의 중복 `disabled:` 클래스를 걷어서다. 그 결과 빌드 CSS 에 `disabled\:text-muted-foreground` 규칙이 0건이 됐다.<br>화면 띄워 찍기는 하지 않았다(batch 3 행과 같은 사유).<br>게이트: `GATE_VERIFY_RESULT=green checks=4 sha=2e8211a tree=d9ae723b8b97872f3297dc9635e80690c83a5c0b tests=unset` | skip: `graph.json` 이 없고 graphify MCP 연결도 끊겼다. 네 파일의 export 이름·props 는 그대로고 클래스 문자열만 바꿨다 | 해당 없음: 새 판정과 새 시험이 없다 | 테스트: 미작성 — 결함 종류 다섯에 드는 판정이 없다. 요약 줄의 면 클래스, 머리 괘선, 복사 실패 글자 색, 못 누르는 모양 중복 클래스만 바꿨고 렌더 결과 자체를 보는 시험은 「쓰지 않는 것」 이다<br>테스트 이름: 대조할 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 추가·수정한 주석 0건 |
| 5 | 4절에 이 batch 로 매핑된 V 는 없다. 이 batch 몫만 적는다.<br>V3 이 시점 충족 · static 게이트 lint·typecheck green(쓰지 않는 `Link`·`FOCUS_RING`·`pressWordmark`·`updateLedgerState` import 를 걷은 뒤).<br>V5 일부 · static 게이트 build green. `out/index.html` 에 `ux.epic_20261119.01.site_header`·`01.brand`·`01.pricing_link`, `out/pricing/index.html` 에 `ux.epic_20261119.02.site_header`·`02.brand`·`02.tool_link` 가 있다(Grep `-o`, HTML 이 한 줄이라 개수 대신 일치 조각으로 봤다). 3차 `i3.01.pricing_link`·`i3.02.tool_link` 는 두 파일에 0건.<br>V6 일부 · `ui_lint.py apps/web` 출력 0줄.<br>V1 미실행 · 머리줄 `position` 이 기본값(클래스에 `sticky`·`fixed` 없음)인 것과 링크 이동은 TC-004·006 이 batch 7 뒤에 본다.<br>빌드 CSS(`out/_next/static/chunks/3ftij7-o6m15c.css`)에 `.border-double`·`.border-primary`·`.text-[0.9375rem]`·`.text-status-paid`·`read-only:bg-background` 가 생성된 것을 Grep 으로 확인했다.<br>`pressWordmark` 는 `lib/session/ledger-state.ts` 와 그 시험에 그대로 두었다(쓰는 곳만 0).<br>워드마크 링크에 `inline-flex min-h-11 items-center` 를 더했다. 옛 워드마크 버튼의 `min-h-11` 누름 높이 44 를 잇기 위해서이며 계획 줄에는 없다.<br>화면 띄워 찍기는 하지 않았다. 게이트 래퍼 밖 실행을 막은 위임이라 task 끝의 `web_shot.py`(N절) 몫으로 남긴다.<br>게이트: `GATE_VERIFY_RESULT=green checks=4 sha=98acc96 tree=41f2be64aaf2824bf41e0b1bbca6e9192d66c069 tests=unset` | skip: `graph.json` 이 없고 graphify MCP 연결도 끊겼다. `SiteHeader` 는 새 export 라 기존 호출자가 없다. `LedgerTool`·`PricingPage`·`PreregisterForm` 의 export·props 는 그대로다 | 해당 없음: 새 판정과 새 시험이 없다 | 테스트: 미작성 — 결함 종류 다섯에 드는 판정이 없다. `SiteHeader` 의 `screen` 분기는 Key·링크 대상 상수를 고를 뿐이고 링크 이동은 TC-004·006(integration)이 받는다. 단위 환경이 node 라 렌더 시험이 없다<br>테스트 이름: 대조할 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: `site-header.tsx` 머리 주석 「페이지와 함께 흘러간다」(흘려보낸다 계열 직역) → 「화면에 붙지 않아 페이지와 함께 스크롤된다」. 새 주석은 이 한 줄뿐이다 |
| 6 | 4절이 V 를 모두 batch 7 에 매핑해 이 batch 몫만 적는다.<br>V2 일부 · unit `apps/web/lib/theme/globals-css.test.ts` 3 passed(테마 변수 2개에 띠 여백 1개를 더했다). 띠 여백 케이스는 4절 V2 시나리오 밖이고 A8 이 더한 것이다.<br>V3 이 시점 충족 · static 게이트 lint·typecheck green(`useRef`·`bannerRef` 를 걷은 뒤).<br>V4 일부 · `consent-banner.tsx` 의 `hsl(` 그림자를 걷어 화면 코드의 `hsl(` 이 0이다. 3차 Key 여섯은 batch 7 몫.<br>V6 일부 · `ui_lint.py apps/web` 출력 0줄.<br>V1 미실행 · 띠 위치·높이·사라짐(TC-004), 동의 뒤 흐름(TC-008·009)은 batch 7 뒤 integration 으로 본다. `choose` 본문·`data-sdlc-consent`·`role`·`aria-label`·`serverSnapshot` 첫 그리기·`loadGa4` 효과는 한 줄도 안 바꿨다.<br>빌드 CSS(`out/_next/static/chunks/09sj5l9qn1-34.css`)에 `html[data-consent-band=open] body{padding-bottom:96px}` 와 `@media (min-width:1024px){…padding-bottom:68px}` 가 있다. `.bg-band`·`.text-band`·`.text-band-foreground`·`.border-band-foreground`·`hover:bg-band-foreground/15`·`focus-visible:outline-band-foreground`·`.lg:max-w-280` 도 생성됐다(Grep).<br>리스크 3(`twMerge`): 실행 확인은 Bash 가 막혀 못 했다. 대신 `node_modules/tailwind-merge` 3.7.0 소스를 읽었다. 테마 색 무리가 `color: [isAny]` 라 `border-band-foreground`·`text-band`·`outline-band-foreground` 가 각각 `border-color`·`text-color`·`outline-color` 무리로 묶여 `outline` 변형의 `border-input`·`text-primary`·`focus-visible:outline-ring` 을 뒤에서 이긴다. `outline-2`(`outline-w`)·`text-base`(`font-size`)는 다른 무리라 남는다.<br>화면 띄워 찍기와 375 띠 높이 측정은 하지 않았다(batch 5 행과 같은 사유, 리스크 4 는 TC-004 와 `web_shot.py` 몫).<br>게이트: `GATE_VERIFY_RESULT=green checks=4 sha=98acc96 tree=b6f766003aa2a1736abee78c0c6a5f09655d5f8d tests=unset` | skip: `graph.json` 이 없고 graphify MCP 연결도 끊겼다. `ConsentBanner` 의 export 와 반환 타입은 그대로다. `CONSENT_BAND_ATTRIBUTE` 는 TASK-0a 가 만든 상수를 읽기만 한다 | 판별자: `globals-css.test.ts` 띠 여백 케이스.<br>(1) `globals.css` 좁은 폭 `96px` 를 `95px` 로 바꾸자 red(`expected { narrow: 95, wide: 68 }`, 1 failed 2 passed).<br>(2) 넓은 폭 `68px` 를 `67px` 로 바꾸자 red(`{ narrow: 96, wide: 67 }`).<br>둘 다 Edit 로 되돌렸고 `--only` 로 다시 돌려 `GATE_PARTIAL_RESULT=green` 을 확인했다 | 테스트: `apps/web/lib/theme/globals-css.test.ts` ← V2(A8 이 더한 케이스) — 케이스 1개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 0·화면 동작 0. 규칙이 없으면 `undefined` 로 같은 케이스가 실패한다<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V2·단위 변환 대응. 좁은 폭과 넓은 폭은 「띠가 열리면 여백이 띠 높이 상한과 같다」 한 결과를 보는 두 단언이라 합쳤다<br>주석 문체: `consent-banner.tsx` 효과 주석 「globals.css 가 여백을 두게 한다」(파일을 주어로 세움) → 「여백은 globals.css 규칙으로 생긴다」. 그 밖에 `globals.css` 여백 규칙 주석, 시험의 `readBandPadding` 주석은 걸린 것 없음 |
| 7 | V1 미충족(미실행) · integration. 래퍼 `gate_verify.sh` 에 인수 시험 경로가 없고(옵션은 `--config`·`--base`·`--only` 셋) 위임이 러너 직접 호출을 막아 CIC-0020 을 돌리지 못했다. 4절 계획대로 CI 가 첫 판정이다.<br>V2 충족 · unit `apps/web/lib/theme/globals-css.test.ts` 3 passed, `apps/web/lib/ux-keys.test.ts` 7 passed(3차 48·에픽 12·전체 88). 게이트 test 단계 green.<br>V3 충족 · static 게이트 lint·typecheck green.<br>V4 충족 · static Grep 도구: `globals.css` 의 `prefers-color-scheme: dark` 1줄, `^\.dark`·`custom-variant dark`·`:not\(\.light\)`·`hsl\(` 0줄. `app`·`components`·`lib` 의 `status-amount-check` 0줄, `hsl(` 0줄. `ux-keys.ts` 의 3차 여섯 속성 이름 0줄. 옛 Key 문자열은 저장소 전체(`node_modules`·`out`·`.planning` 밖)에서 `ux-keys.ts`·`ux-keys.test.ts` 밖에 없었고 지운 뒤 0이다.<br>V5 충족 · static 게이트의 `npm --prefix apps/web ci && npm --prefix apps/web run build` green. `out/index.html` 에 `name="color-scheme"`·`ux.epic_20261119.01.site_header`, `out/pricing/index.html` 에 `name="color-scheme"`·`ux.epic_20261119.02.site_header` 가 있다(HTML 이 한 줄이라 `-o` 일치 조각으로 봤다). 두 파일에 3차 `pricing_link`·`tool_link`·`consent_*` 는 0건.<br>V6 충족 · static `ui_lint.py apps/web` 출력 0줄, stderr 도 없음. `~/Product/group-buy-order-reconciler/DESIGN.md` 가 있어(Glob) `design_color_drift` 는 건너뛰지 않고 돈 것으로 본다(5절 리스크 2 의 대체 절차는 쓰지 않았다).<br>게이트: `GATE_VERIFY_RESULT=green checks=4 sha=98acc96 tree=6bb10d59de286a8cc4331287c90cca1499207f14 tests=unset`. 그 뒤 batch 5 주석 한 줄을 고치고 마지막 트리로 다시 돌렸다: `GATE_VERIFY_RESULT=green checks=4 sha=98acc96 tree=9b73d9c23e80cb793d9e929c9cf5427c90933d7f tests=unset` | skip: `.planning/graphify-out/graph.json` 이 없고 graphify MCP 연결도 끊겼다. 공용 상수 `UX_KEYS` 에서 속성 여섯을 지웠다. 대신 Grep 으로 속성 이름 사용처를 셌다: `apps/web` 전체에서 `ux-keys.ts` 정의 줄 6개뿐(호출자 0). batch 5·6 이 `consent-banner.tsx`·`ledger-tool.tsx`·`pricing/page.tsx` 사용처를 먼저 옮겼다. typecheck green 이 남은 참조 0을 한 번 더 확인한다 | 판별자: `ux-keys.test.ts`.<br>지운 `groupBuyOrderReconcilerI302ToolLink` 한 줄을 `ux-keys.ts` 에 되살리자 2 failed 5 passed(3차 48 단언이 49, 전체 88 단언이 89). Edit 로 되돌렸고 `--only` 로 다시 돌려 `GATE_PARTIAL_RESULT=green` 을 확인했다 | 테스트: `apps/web/lib/ux-keys.test.ts` ← V2 — 바꾼 케이스 2개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 새 케이스는 없고 기존 두 케이스의 개수와 기대 목록을 고쳤다<br>테스트 이름: 제목 2개 대조. 「brief 표의 54개와 하나도 다르지 않다」 는 이제 brief 표와 다른 목록이라 「에픽 Key 로 바꾼 여섯을 뺀 48개와 하나도 다르지 않다」 로 고쳤다. 「전체가 88개다」 는 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V2·경계값(개수) 대응. 3차 48 과 전체 88 은 되살리기 변이 하나에 둘 다 깨졌지만 2차·에픽 Key 가 늘면 전체 88 만 깨져 결과가 다르다<br>주석 문체: 직역·의인화·자리 0건. 고친 주석은 `ux-keys.ts` 머리 1·2행과 `ux-keys.test.ts` 목록 위 한 줄이다 |
| 8 (tc_mismatch 재작업) | V1 충족 · integration. 저장소 루트에서 CIC-0020 명령(`npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`)을 로컬에서 돌렸다. `apps/web/playwright-report.json` 에서 TC-epic-20261119-002·004·006·008·009 가 passed, 회귀 TC-007 과 1~3차 TC 가 모두 passed 다(49개 중 46 passed). red 셋은 TC-001·003·005 이고 task N절이 TASK-2 몫으로 적은 것이다(처음 상태 주 버튼 모양·얻는 것 문장·`page_body`).<br>고친 결함 둘(앞 batch 가 인수 시험을 못 돌려 놓친 것).<br>(1) 포커스 고리: Tailwind v4 에서 `outline-none` 이 `--tw-outline-style:none` 을 고정해 `focus-visible:outline-2` 가 `outline-style:none` 을 받았다. TC-002 가 `bank_paste` 의 `outline-style` 이 `none` 이라 red 였다. 빌드 CSS 에서 `.outline-none{--tw-outline-style:none;outline-style:none}` 을 확인했다. `focus-visible:outline-solid` 를 `button`·`input`·`textarea`·`select`·`site-header`(둘)·`site-footer`·`bank-section`·`intake-section`·`reminder-section` 의 포커스 클래스에 더했다.<br>(2) 상태 머리 색: TC-002 가 상태 머리 요소(`*_title`)의 글자색을 `THEME_TOKENS` 상태 토큰과 견주는데 색이 안쪽 칩에만 있고 머리 `h3` 는 본문색(`#1E1A24`)이었다. `reconcile-section.tsx` 의 상태 메타에 `titleColor` 를 더해 `h3` 에 상태 글자색 클래스를 달았다.<br>게이트: `GATE_VERIFY_RESULT=green checks=4 sha=72d56bc tree=d7ce5a15cae8ca10b7564198923d1d6b1c63134b tests=unset` | skip: `graph.json` 이 없고 graphify MCP 연결도 끊겼다. 클래스 문자열과 `GroupMeta` 필드 하나만 바꿨고 export·props 는 그대로다 | 판별자: TC-002. 고치기 전 같은 시험이 (1)에서 `outline-style` `none`, (2)에서 상태 머리 글자색 `#1E1A24` 로 각각 red 였고 고친 뒤 passed 로 바뀐 것을 두 번 실제 실행으로 확인했다 | 테스트: 미작성 — 새 판정이 없다. 기존 인수 시험 TC-002 가 두 결함을 이미 잡는다<br>테스트 이름: 대조할 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 추가·수정한 주석 0건 |

## N. Notes

- stack_references(`~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/firebase-gcp.md`)는 이 문서를 쓰는 동안 읽지 않았다. 색 역할 이름은 `context/TASK-1.md`·`context/TASK-0a.md` 와 brief 4.4 로 확인했다.
- 이 task 를 끝낼 때 ui-quality 5절 출시 전 확인을 `web_shot.py` 로 찍어 PR 에 붙인다(375·1280, 라이트·다크, 동의 띠가 보이는 처음 화면과 대조를 끝낸 화면). 사진을 찍을 수 있는지도 로컬에서 확인하지 못했다. 못 찍으면 PR 본문에 사유를 적는다.
- 인수 시험(V1)은 에뮬레이터·브라우저가 필요하다. 로컬에서 돌릴 수 있는지 불명이라 문서에는 가능성만 적었다. 워커가 돌렸으면 명령과 `playwright-report.json` 의 통과 수를 6절에 옮겨 적는다.
- TASK-2 에 넘기는 것: 본문 그릇을 1120 으로 넓힐 때 `consent-banner.tsx` 안쪽 클래스(`lg:max-w-280 lg:px-8`)와 `SiteHeader` 그릇을 같은 값으로 맞춘다. 가격 안내의 아이콘 색(`text-status-paid`·`text-primary`)은 이 task 가 단다. TASK-2 는 `EmptyGuide` Key 를 걷을 때 `ledger-tool.tsx` 의 문단을 함께 바꾼다.
- `RootLayout` 의 `<SiteFooter />`·`<ConsentBanner />` 순서는 그대로다. 띠는 `fixed` 라 문서 순서와 무관하다.
- 판정 요약 표의 `없음` 행은 오케스트레이터 요청에 따랐다. 세는 행은 0이다(SKILL 의 행 세기 규칙은 첫 칸이 `없음` 인 행을 세지 않는다).
