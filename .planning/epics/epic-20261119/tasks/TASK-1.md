<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261119
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261119-001, REQ-epic-20261119-003, REQ-epic-20261119-005, REQ-epic-20261119-006, UX-epic-20261119-01, UX-epic-20261119-02]
decided-by: [ADR-0004, UXDR-0004]
tested-by: [TC-epic-20261119-002, TC-epic-20261119-004, TC-epic-20261119-006, TC-epic-20261119-008, TC-epic-20261119-009]
input-docs:
  - .planning/epics/epic-20261119/brief.md
related:
  - .planning/epics/epic-20261119/context/TASK-1.md
supersedes: null
superseded-by: null
---

# TASK-1: 테마 변수와 면 구성을 DESIGN.md 값으로 바꾸고 머리줄·동의 띠를 다시 짓기

## 1. 목적

두 화면의 색과 면을 새 DESIGN.md 값(도장 보라, 옅은 보라 바탕 위 테두리·그림자 없는 흰 전표)으로 바꾸고, 붙박이 머리줄을 흘려보내는 공용 머리줄로, 동의 배너를 화면 아래 먹 띠 한 줄로 다시 짓는다. 머리줄 링크 둘과 동의 띠 넷의 Key 를 이 에픽 Key 로 바꿔 단다. 웹 venture 기본 셋 가운데 「지표 이벤트와 동의 배너」 몫이 이 task 다(이벤트는 3차 그대로 두고 동의 띠만 다시 짓는다).

- 연결되는 brief 능력: REQ-001·003·005·006, UX-01(empty·reconciled·dark·darkfirst 의 색·머리줄·동의 띠)·UX-02(머리줄·색), ADR-0004 2.1·2.2·2.3·2.6·2.7, UXDR-0004 색·면·머리줄·동의 띠
- 끝나면: 주최자가 두 화면을 라이트·다크 어느 쪽으로 열어도 새 색과 전표 면으로 보고, 폰 첫 화면에서 붙는 띠는 동의 띠 하나(높이 100 이하)이며, 머리줄 「가격 안내」 로 가격 안내에 간다. 분석 이벤트와 동의 규칙은 3차 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 테마: `apps/web/app/globals.css`, `apps/web/app/layout.tsx`(`color-scheme` 메타), `apps/web/app/og.png/route.ts`(색 값을 `THEME_TOKENS.light` 로), 단위 시험 `apps/web/lib/theme/globals-css.test.ts`(새 파일. `globals.css` 를 글로 읽어 변수 값을 `THEME_TOKENS` 와 견준다)
  - 공용 컴포넌트: `apps/web/components/site-header.tsx`(새 파일), `apps/web/components/consent-banner.tsx`, `apps/web/components/site-footer.tsx`(그릇 클래스·색), `apps/web/components/ui/*`(버튼·입력·선택·칩의 테두리·포커스·못 누르는 모양)
  - 화면 면 구성(클래스만): `apps/web/components/ledger-tool.tsx`(옛 머리줄 걷기), `apps/web/components/ledger/*.tsx`·`faq-section.tsx`·`preregister-form.tsx`(전표 테두리·그림자 걷기, 전표 머리 괘선, 상태 색 클래스 이름), `apps/web/app/page.tsx`·`apps/web/app/pricing/page.tsx`(`SiteHeader` 놓기)
  - Key: `apps/web/lib/ux-keys.ts`·`ux-keys.test.ts`(3차 여섯 항목 빼기)
- 규칙의 정본은 `context/TASK-1.md` 2절(ADR-0004 사본)이다. 요점만 적는다.
  - `globals.css`: `:root` 에 라이트 값, `@media (prefers-color-scheme: dark)` 의 `:root` 에 다크 값. 변수 이름은 `THEME_CSS_VARIABLE`. 값은 `THEME_TOKENS` 의 hex 를 글자 그대로 적는다(`hsl()` 로 바꿔 적지 않는다). `.dark` 블록·`@custom-variant dark`·`:root:not(.light)` 를 지운다. `--status-amount-check`·`--status-amount-check-bg` 는 `--status-check`·`--status-check-bg` 로 바꾸고 쓰는 클래스도 함께 바꾼다. `--band`·`--band-foreground`·`--destructive` 를 더하고 Tailwind 테마(`@theme inline`)에 잇는다. shadcn 보조 변수(`--secondary`·`--muted`·`--accent`·`--popover` 와 각 `-foreground`)를 남기려면 값은 DESIGN.md 에 있는 색(`var(--background)`·`var(--card)`·`var(--foreground)` 참조)이어야 한다. 그림자 변수는 두지 않는다.
  - 전표: `bg-card`, 반경 10, 테두리·그림자 없음, 머리(제목 줄) 아래 `border-b-2 border-foreground` 하나. 전표 안 묶음은 hairline 줄, 안내 상자는 `bg-background`. 못 누르는 버튼은 `--border` 바탕에 `--muted-foreground` 글자다(`opacity` 로 흐리지 않는다). 포커스는 `--ring` 2px 바깥선·2px 띄움을 `outline` 으로 그린다(입력 칸·선택 칸 포함. `box-shadow` 고리를 쓰지 않는다). 입력 칸·선택 칸·보조 버튼 테두리는 `--input` 1px 이상이다.
  - `SiteHeader`(서버 컴포넌트): ADR 6절 시그니처와 2.2절. `position` 기본값, 높이 52, 바탕 없음. `screen="tool"` 은 `site_header`·`brand`(`next/link` 로 `/`)·`pricing_link`, `screen="pricing"` 은 02 `site_header`·`brand`(글자)·`tool_link`. 워드마크는 20/800 에 primary 두 줄 밑줄(`3px double`)이다. 그릇 클래스는 본문과 같은 것을 쓴다(이 task 에서는 3차 본문 폭 640 에 맞춘다. `lg` 폭 1120 은 TASK-2 가 머리줄과 본문을 함께 넓힌다).
  - `ConsentBanner`: ADR 2.3절. `fixed` 아래, `bg-band text-band-foreground`, 문장 왼쪽·버튼 둘 오른쪽 한 줄(「허용 안 함」 다음 「허용」, 높이 44), 안 여백 위아래 12·좌우 16, 폭 375 에서 높이 96 이하. 문장은 「방문 통계용 분석 쿠키를 써도 될까요? 파일 내용은 담지 않아요.」 다. 띠 안 포커스는 `--band-foreground` 2px 바깥선. 보이는 동안 `html` 에 `data-consent-band="open"`(`CONSENT_BAND_ATTRIBUTE`)을 달고 `globals.css` 가 `body` 아래 여백을 96px(`min-width: 1024px` 에서 68px)로 준다. 3차의 `ResizeObserver` 여백은 걷는다. 동의 저장·gtag 넣기·`footer_first_visit`·`data-sdlc-consent` 속성·첫 그리기에 안 그리는 동작은 한 줄도 바꾸지 않는다.
  - Key: 화면에서 `pricing_link`·`tool_link`·`consent_banner`·`consent_text`·`consent_accept`·`consent_reject` 를 이 에픽 Key 로 바꿔 달고 `UX_KEYS` 에서 대응 3차 항목 여섯을 지운다. `ux-keys.test.ts` 는 3차 48개(01 이 41, 02 가 7), 전체 88개로 고친다. 그 밖의 Key 는 그대로다.
- 워드마크: 3차 정리 도구의 워드마크는 누르면 `pressWordmark`(확인 뒤 모두 비우기)를 부르는 버튼이었다. ADR 2.2·6절은 `SiteHeader` 를 서버 컴포넌트로, 워드마크를 `/` 로 가는 `next/link` 로 정했다. ADR 대로 짓는다. `lib/session/ledger-state.ts` 의 `pressWordmark` 와 그 단위 시험은 지우지 않는다(INDEX N절 열린 점).
- 명시적 제외: 본문 그릇 `page_body` Key·`lg` 격자·얻는 것 문장·`primaryAction` 에 따른 버튼 모양·대조 뒤 스크롤 조건·가격 안내 두 단·`metadata`(TASK-2), `lib/theme/tokens.ts`·`lib/layout.ts`(TASK-0a 가 만들었다. 읽기만 한다), `lib/analytics/**`·`lib/preregister/**`(바꾸지 않는다), 인수 시험과 `e2e/**`(QA 소유), CI workflow, `ultra.config.json`, `firestore.rules`.
- 건드리면 회귀 나는 것: 1~3차 처리 결과와 문구 전부(클래스만 바꾼다), 동의 전에는 gtag 를 넣지 않는 것, `footer_first_visit` 한 번, 사전 등록 폼의 입력 요소가 이메일 하나인 것, 바닥 법적 링크(`/privacy`·`/operator`), 대조 상태의 아이콘·라벨, FAQPage JSON-LD, 동의 띠를 닫지 않은 채 띠 아래 요소를 누르는 1~3차 시험(본문 아래 여백이 띠 높이 이상이어야 한다).

## 3. 의존성

- 선행 task: TASK-0m(머지된 `THEME_TOKENS`·`lib/layout.ts`·새 Key 속성·인수 시험 위에서 돈다)
- 외부 자원·결정: 없음(새 의존·새 외부 도구 없음)

## 4. 검증 기준

- [ ] V1: 저장소 루트에서 CIC-0020 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-epic-20261119-002·004·006·008·009 가 모두 passed 다(integration 층). TC-epic-20261119-007(`baseline: green`)과 1차 TC-group-buy-order-reconciler-001~012, 2차 TC-group-buy-order-reconciler-i2-001~016, 3차 TC-group-buy-order-reconciler-i3-001~012 도 모두 passed 다(회귀).
- [ ] V2: 단위 시험이 기대값을 낸다(명령 `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 종료 코드 0). `lib/theme/globals-css.test.ts` 가 `globals.css` 의 `:root` 블록에서 `THEME_CSS_VARIABLE` 21개 이름과 `--ring` 의 값이 `THEME_TOKENS.light` 와(`--ring` 은 `primary` 와) 대소문자를 가리지 않고 같고, `@media (prefers-color-scheme: dark)` 블록의 같은 이름 값이 `THEME_TOKENS.dark` 와 같다고 단언한다. 변수 하나의 값을 다른 hex 로 바꾸면 이 시험이 실패한다. `lib/ux-keys.test.ts` 가 3차 48개·이 에픽 12개·전체 88개를 단언한다.
- [ ] V3: `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다.
- [ ] V4: `grep -c "prefers-color-scheme: dark" apps/web/app/globals.css` 가 1 이상이고 `grep -cE "^\.dark|custom-variant dark|:not\(\.light\)|hsl\(" apps/web/app/globals.css` 가 0 이다. `grep -rn "status-amount-check" apps/web/app apps/web/components apps/web/lib` 가 0줄이다. `grep -cE "I301(PricingLink|ConsentBanner|ConsentText|ConsentAccept|ConsentReject)|I302ToolLink" apps/web/lib/ux-keys.ts` 가 0 이다.
- [ ] V5: `npm --prefix apps/web ci && npm --prefix apps/web run build` 가 종료 코드 0 이고 `grep -c "name=\"color-scheme\"" apps/web/out/index.html` 과 `grep -c "ux.epic_20261119.01.site_header" apps/web/out/index.html` 과 `grep -c "ux.epic_20261119.02.site_header" apps/web/out/pricing/index.html` 이 각각 1 이상이다.
- [ ] V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에 `design_color_drift`·`raw_color`·`ai_tell_hex` 줄이 없다(색을 정의하는 파일의 색이 모두 DESIGN.md 에 있고 화면 코드에 색 리터럴이 없다).

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/firebase-gcp.md
- 정본 사본: `context/TASK-1.md`(이 task 의 TC 원문, ADR-0004 2.1~2.3·2.6·2.7·6절 해당 시그니처·7절 명령, analytics-spec 2절). 화면 배치·문구·Key 는 `brief.md` 4.1(empty·reconciled·dark·darkfirst·보이는 문구)·4.2·4.3, 색·면·컴포넌트 규칙은 `brief.md` 4.4(DESIGN.md)다. 색 값 표는 `context/TASK-0a.md` 2절이다.
- TC-002 가 이 task 하나로 green 이 되는 근거: 동의 띠를 `consent_reject`(이 task 가 바꿔 단다)로 닫고, 「입금 맞춰 보기」 는 3차에서도 대조 전에 주 버튼 모양(`variant="default"`)이며, 나머지 단언은 색·테두리·포커스·상태 칩이다. `primaryAction` 스텁(`null`)을 버튼 모양에 잇지 않는다(TASK-2 몫).
- TC-001·003·005 는 이 task 뒤에도 red 다(처음 상태의 주 버튼 모양, 얻는 것 문장, `page_body`·격자는 TASK-2 다).
- 3차 `ledger-tool.tsx` 와 `pricing/page.tsx` 의 머리줄은 `sticky top-0` 이었고 대조 결과 전표의 `scroll-mt-18` 은 그 머리줄 높이만큼의 여백이다. 머리줄을 흘려보내면 그 여백도 필요 없다.
- 이 task 를 끝낼 때 ui-quality 5절 출시 전 확인을 `web_shot.py` 로 찍어 PR 에 붙인다(375·1280, 라이트·다크, 동의 띠가 보이는 처음 화면과 대조를 끝낸 화면). 시안과 견줄 구획은 brief 4.1 의 empty·reconciled·dark 상태 명세다.
- 남은 위험: 글자 크기 확대에서 동의 문장이 넉 줄이 되면 띠 높이가 96 을 넘는다(ADR Risks). 기본 글자 크기에서만 잰다.
