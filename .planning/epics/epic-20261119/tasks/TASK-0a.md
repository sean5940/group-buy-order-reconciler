<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261119
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0004, UXDR-0004]
input-docs:
  - .planning/epics/epic-20261119/brief.md
related:
  - .planning/epics/epic-20261119/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-0a: 색 토큰·배치 상수·주 버튼 판정 스텁·이 에픽 Key 12개

## 1. 목적

3차 앱(`apps/web`) 위에 재디자인이 기댈 자리를 깐다. 인수 시험이 import 하는 색 토큰(`THEME_TOKENS`)과 대비 함수, 구현 task 둘이 함께 읽는 배치 상수, `primaryAction` 스텁, `UX_KEYS` 의 이 에픽 Key 12개를 둔다. 화면은 바꾸지 않는다. 인수 시험은 QA 소유 경로라 TASK-0d 가 쓴다.

- 연결되는 brief 능력: ADR-0004 2.1(색 값의 코드 쪽 정본)·2.5·2.6·6절, UX Key 레지스트리(brief 4.1·4.2 표), DESIGN.md 색 역할(brief 4.4)
- 끝나면: TASK-0d 가 `THEME_TOKENS`·`contrastRatio`·새 Key 속성으로 인수 시험을 쓰고, 구현 task 둘이 이미 있는 상수와 시그니처 위에서 화면만 바꾼다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/lib/theme/`(새 디렉토리, `tokens.ts`·`tokens.test.ts`), `apps/web/lib/layout.ts`·`layout.test.ts`(새 파일), `apps/web/lib/session/ledger-state.ts`·`ledger-state.test.ts`, `apps/web/lib/ux-keys.ts`·`ux-keys.test.ts`
- 색 토큰(`lib/theme/tokens.ts`, ADR-0004 6절 시그니처 그대로):
  - `THEME_TOKENS` 는 `context/TASK-0a.md` 2절 표의 값을 글자 그대로(대문자 hex) 담는다. 값의 출처는 DESIGN.md 색 역할 표와 대조 상태 표다(brief 4.4).
  - `THEME_CSS_VARIABLE` 은 ADR 2.1절 표 그대로다. `FOCUS_RING_CSS_VARIABLE` 은 `'--ring'` 이다.
  - `contrastRatio` 는 WCAG 2 상대 휘도 대비를 바로 구현한다. 인수 시험과 단위 시험이 함께 쓰는 계약 함수라 스텁으로 두지 않는다.
  - 이 파일에는 DESIGN.md 에 있는 색만 적는다. 옛 청록·옛 바탕 값을 `lib/` 아래 어느 파일에도(시험 파일 포함) 색 글자로 적지 않는다(`ui_lint` `design_color_drift` 가 `lib/**/*.ts` 를 본다).
- 배치 상수(`lib/layout.ts`): ADR 6절 상수 일곱과 `isWideViewport()` 를 그대로 둔다. `isWideViewport` 는 `window.matchMedia(WIDE_MEDIA_QUERY).matches` 한 줄이라 바로 구현한다(`window` 가 없으면 `false`).
- 주 버튼 판정(`lib/session/ledger-state.ts`): `PrimaryAction` 타입을 더하고 `hasOrderInput` 은 `false`, `primaryAction` 은 `null` 을 돌려주는 타입 기본값 스텁으로 둔다(몸은 TASK-2). `LedgerState` 칸과 다른 함수는 바꾸지 않는다.
- UX Key(`lib/ux-keys.ts`): 이 에픽 Key 12개(`context/TASK-0a.md` 4절)를 더한다. 속성 이름 규칙은 1~3차와 같다(`ux.epic_20261119.01.consent_reject` → `epic2026111901ConsentReject`).
  - 3차 여섯(`pricing_link`·`tool_link`·`consent_banner`·`consent_text`·`consent_accept`·`consent_reject`)과 2차 `empty_guide` 는 이 task 에서 지우지 않는다. 화면이 아직 그 Key 를 단다. 화면에서 바꿔 다는 task 가 지운다(TASK-1 이 여섯, TASK-2 가 하나).
  - 화면 코드의 `data-ux-key` 값은 바꾸지 않는다. 테스트 계획 1절 「나머지 TC 는 이 에픽 Key 나 새 색·자리를 관측하므로 구현 전에는 red 다」 가 red-first 근거다.
  - `lib/ux-keys.test.ts` 를 고친다: 이 에픽 Key 가 brief 4.1·4.2 표의 12개와 같고(01 이 9, 02 가 3), 2차 28개·3차 54개는 그대로이며 전체 94개, 값 중복 없음, 속성 이름 규칙.
- 컴포넌트 파일(`components/site-header.tsx` 등)은 이 task 가 만들지 않는다. 인수 시험이 import 하지 않고 화면에 놓는 순간 Key 가 달려 red-first 가 깨진다. TASK-1 이 만든다.
- 명시적 제외: `app/globals.css`·화면 컴포넌트·`app/**`(TASK-1·TASK-2), 인수 시험과 `e2e/**`·`playwright.config.ts`(QA, TASK-0d), CI workflow(인프라, TASK-0c), `lib/analytics/events.ts`(바꾸지 않는다, ADR 2.7), `ultra.config.json`(고치지 않는다).
- 건드리면 회귀 나는 것: 1~3차 화면 동작과 단위 시험 전부, `lib/session/ledger-state.ts` 의 기존 함수, 네트워크 경계 lint(`lib/` 가 `components/` 를 import 하지 않는다).

## 3. 의존성

- 선행 task: 없음(진입 웨이브 첫 task. 앱은 1~3차에서 이미 있다)
- 외부 자원·결정: 없음(새 의존을 들이지 않는다)

## 4. 검증 기준

- [ ] V1: `npm --prefix apps/web run lint`, `npm --prefix apps/web run typecheck`, `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 가 모두 종료 코드 0 이고 마지막 명령의 리포트(`apps/web/test-report.json`)에 이름이 `TC-` 로 시작하는 시험이 없다(인수 시험을 CI 필수 체크에서 빼는 제외. vitest 는 태그가 없어 `test` 스크립트의 `--exclude "test/acceptance/**" --exclude "e2e/**"` 가 `--exclude-tags acceptance` 와 같은 제외다).
- [ ] V2: `npm --prefix apps/web test -- lib/theme/tokens.test.ts lib/layout.test.ts lib/ux-keys.test.ts` 가 통과한다. 단언: `THEME_TOKENS.light`·`THEME_TOKENS.dark` 가 `context/TASK-0a.md` 2절 표의 21개 값과 글자까지 같다. `THEME_CSS_VARIABLE` 이 21개 토큰 모두에 `--` 로 시작하는 서로 다른 이름을 주고 `canvas` 가 `--background`, `control-border` 가 `--input`, `error` 가 `--destructive`, `band` 가 `--band` 다. `contrastRatio('#000000', '#FFFFFF')` 가 21 이고 인자 순서를 바꿔도 같다. 두 테마 모두 `on-primary`/`primary`, `ink`/`surface`, `ink`/`canvas`, `ink-muted`/`surface`, `on-band`/`band`, 상태 다섯의 글자/바탕 대비가 4.5 이상이고 `control-border`/`surface`, `control-border`/`canvas`, `primary`/`surface`, `primary`/`canvas` 대비가 3 이상이다. 두 테마 `primary` 의 HSL 색상각이 101~230도 구간 밖이다. `WIDE_MIN_WIDTH` 가 1024 이고 `WIDE_MEDIA_QUERY` 가 `(min-width: 1024px)`, `CONTAINER_MAX_WIDTH` 가 `{narrow: 640, wide: 1120}`, `CONSENT_BAND_MAX_HEIGHT` 가 `{narrow: 96, wide: 68}` 다. 이 에픽 Key 12개가 brief 표와 같고 전체 94개다.
- [ ] V3: `npm --prefix apps/web ci && npm --prefix apps/web run build` 가 종료 코드 0 이고 `grep -c "ux.epic_20261119" apps/web/out/index.html apps/web/out/pricing/index.html` 가 두 파일 모두 0 이다(화면에 새 Key 를 달지 않았다. Key 바꿔 달기는 TASK-1·TASK-2 몫).
- [ ] V4: `git diff --stat epic/epic-20261119 -- apps/web/app apps/web/components apps/web/e2e apps/web/lib/analytics` 가 빈 출력이다(화면·인수 시험·분석 계약을 건드리지 않았다).

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 정본 사본: `context/TASK-0a.md`(ADR-0004 2.1·2.5·2.6 첫 불릿·6절 해당 시그니처·7절 CIC-0016~0019 명령, DESIGN.md 색 값을 토큰 이름으로 푼 표, 이 에픽 Key 12개).
- DESIGN.md 의 YAML `colors` 블록은 brief 사본에 실리지 않았다(brief 4.4 는 본문 표부터 옮겼다). 토큰 값은 본문 「Colors — 색 역할」 표와 「대조 상태」 표에서 옮겼고 이름은 ADR 6절 `ThemeToken` 이다.
- 남은 위험: `primaryAction` 스텁이 `null` 이라 이 task 뒤에도 화면의 버튼 모양은 3차 그대로다. 버튼 모양을 `primaryAction` 에 잇는 것은 TASK-2 다.
