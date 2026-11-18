<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: epic-20261119
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-0a.md
related:
  - .planning/epics/epic-20261119/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 색 토큰·배치 상수·주 버튼 판정 스텁·이 에픽 Key 12개

## 판정 요약

- 만드는 것: `lib/theme/tokens.ts`(색 값 정본 21개 x 2테마, CSS 변수 이름, 대비 함수)와 `lib/layout.ts`(배치 상수 일곱과 `isWideViewport`)를 새로 만들고, `ledger-state.ts` 에 `PrimaryAction` 타입과 스텁 두 함수, `ux-keys.ts` 에 이 에픽 Key 12개를 더한다. 화면은 한 줄도 안 바뀐다.
- 지금 판정할 것: task V·brief·청사진과 다르게 가는 결정은 없다. 다만 task 「2. 범위」의 추정 파일 중 `ledger-state.test.ts` 는 고치지 않기로 했다(A3). 스텁의 `null`·`false` 를 못 박는 시험은 TASK-2 가 몸을 채울 때 반대로 뒤집혀야 해서 거짓 초록만 남기 때문이다.
- 남은 위험: (1) `primaryAction` 스텁이 `null` 이라 이 task 뒤에도 버튼 모양은 3차 그대로다(TASK-2 몫). (2) `lib/**/*.ts` 는 `ui_lint` 의 `design_color_drift` 가 훑는다. 시험 파일에 DESIGN.md 밖 hex(`#000000` 포함)를 적으면 걸린다(A4). (3) THEME_TOKENS 와 `globals.css` 변수 값의 일치 시험은 CIC-0018 에 있으나 `globals.css` 를 고치는 TASK-1 몫이라 이 task 에는 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: `THEME_TOKENS` 의 hex 21x2 는 `context/TASK-0a.md` 2절 표를 글자 그대로(대문자) 옮긴다. DESIGN.md YAML `colors` 블록은 brief 사본에 없으므로(task Notes) 표가 유일한 근거다. 표와 DESIGN.md 대비 표가 어긋나 보이면(예: 소수 첫째 자리 반올림이 맞지 않음) 값을 고치지 말고 보고한다.
- A2: `contrastRatio(foregroundHex, backgroundHex)` 는 `#RRGGBB`(대소문자 무관)만 받는다. 모양이 틀리면 `RangeError` 를 던진다(조용히 NaN 을 돌려주면 대비 시험이 거짓 초록이 된다). 반올림하지 않은 값을 돌려주고 인자 순서가 바뀌어도 밝은 쪽을 분자로 두므로 같다.
- A3: 주 버튼 스텁(`hasOrderInput`=false, `primaryAction`=null)에는 동작 시험을 쓰지 않고 `ledger-state.test.ts` 도 고치지 않는다. 몸과 시험은 TASK-2 가 함께 쓴다. 타입·시그니처는 `npm run typecheck` 가 지킨다. 스텁은 `state` 를 쓰지 않으므로 `@typescript-eslint/no-unused-vars` 에 걸리면 `void state;` 한 줄로 쓴 것으로 표시한다(그래도 걸리면 `eslint-disable-next-line` 과 한 줄 사유 주석).
- A4: 시험 파일에 쓰는 색은 전부 `THEME_TOKENS` 에서 읽거나 DESIGN.md 에 있는 hex 뿐이다. `contrastRatio` 의 21 검증용 검정은 리터럴 `#000000` 을 쓰지 않고 조립한다(`` `#${'0'.repeat(6)}` ``). 흰색 `#FFFFFF` 는 surface 값이라 리터럴이어도 된다. 옛 청록 넷·옛 바탕 둘의 값은 어느 파일에도 적지 않는다(색상각 구간 밖 시험이 그 값을 대신 막는다).
- A5: batch 는 한 책임에 한 commit 규칙(SKILL 절차 4)대로 넷으로 나눈다. 색 토큰 시험을 포함한 diff 가 200줄을 넘기면 `contrastRatio` 와 그 시험을 떼어 batch 1b 로 commit 한다(포함 파일은 그대로다).
- A6: V4 의 `git diff --stat epic/epic-20261119 ...` 는 워커 worktree 에 로컬 `epic/epic-20261119` 가 없을 수 있어 `origin/epic/epic-20261119` 로 같은 비교를 한다(게이트 명령 `gate_verify.sh --base origin/epic/epic-20261119` 와 같은 기준이다).
- A7: 컴포넌트 파일은 만들지 않는다(task 2절). 화면의 `data-ux-key` 값과 3차 여섯·2차 `empty_guide` Key 는 지우지 않는다.

## 2. 영향 파일

3차 앱 안의 기존 파일은 Read 로 실재를 확인했다. 신규 파일은 상위 디렉토리(`apps/web/lib`)의 실재를 확인했고 현재 `lib/theme/`·`lib/layout*` 는 없다(Glob 0건).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/theme/tokens.ts` | 신규 | `ThemeMode`·`ThemeToken`·`THEME_TOKENS`·`THEME_CSS_VARIABLE`·`FOCUS_RING_CSS_VARIABLE`·`contrastRatio`(ADR-0004 6절) | read |
| `apps/web/lib/theme/tokens.test.ts` | 신규 | 21x2 값 일치, 변수 이름, 대비·색상각 단언(V2) | read |
| `apps/web/lib/layout.ts` | 신규 | 배치 상수 일곱과 `isWideViewport`(ADR 6절) | read |
| `apps/web/lib/layout.test.ts` | 신규 | 상수 넷(V2 명시)과 `isWideViewport` 판정 | read |
| `apps/web/lib/session/ledger-state.ts` | 수정 | `PrimaryAction` 타입, `hasOrderInput`·`primaryAction` 스텁 추가. `LedgerState` 칸과 기존 함수는 그대로 | read |
| `apps/web/lib/ux-keys.ts` | 수정 | 이 에픽 Key 12개 추가, 머리 주석 갱신. 3차 여섯·2차 `empty_guide` 는 그대로 | read |
| `apps/web/lib/ux-keys.test.ts` | 수정 | 이 에픽 Key 12개 단언 추가, 전체 82를 94로 | read |

**손대지 말 것**:

- `apps/web/app/**`, `apps/web/components/**`(`UX_KEYS` 를 읽는 파일 14개와 `ledger-state` 를 import 하는 파일 8개 포함), `apps/web/e2e/**`, `apps/web/lib/analytics/**`, `apps/web/app/globals.css`, `ultra.config.json`(V4 가 diff 로 확인).
- `apps/web/package.json`, `eslint.config.mjs`, `vitest.config.ts`, `tsconfig.json`: 읽기만 했다. 새 의존·설정 변경 없음. `lib/**` 규칙(`@/components` import 금지)은 새 파일이 지킨다.
- `lib/session/ledger-state.ts` 의 기존 함수와 `LedgerState` 칸. `lib/ux-keys.ts` 의 기존 항목(주석 문장 외).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 색 토큰 정본과 대비 함수 | `apps/web/lib/theme/tokens.ts`, `apps/web/lib/theme/tokens.test.ts` | `npm --prefix apps/web test -- lib/theme/tokens.test.ts`, `lint`, `typecheck`. 새 테스트 파일은 `lib/theme/tokens.test.ts`(결함 종류: 단위 변환·경계값 — 대비 계산, 색상각 구간 경계) |
| 2 | 배치 상수와 넓은 화면 판정 | `apps/web/lib/layout.ts`, `apps/web/lib/layout.test.ts` | `npm --prefix apps/web test -- lib/layout.test.ts`, `lint`, `typecheck`. 새 테스트 파일은 `lib/layout.test.ts`(결함 종류: null 빈값 — `window` 없음, 판정 — matchMedia 결과) |
| 3 | 주 버튼 판정 스텁 | `apps/web/lib/session/ledger-state.ts` | `typecheck`, `lint`, `npm --prefix apps/web test -- lib/session/ledger-state.test.ts`(기존 시험이 그대로 통과). 새 판정을 쓰지 않아 새 테스트 파일 없음(A3) |
| 4 | 이 에픽 Key 12개 | `apps/web/lib/ux-keys.ts`, `apps/web/lib/ux-keys.test.ts` | `npm --prefix apps/web test -- lib/ux-keys.test.ts`, 이어서 V1·V3·V4 전체. 새 테스트 파일은 없고 기존 `ux-keys.test.ts` 를 고친다(결함 종류: 경계값 — 개수, 값 중복, 속성 이름 규칙) |

batch 간 의존은 없다(어느 순서로 해도 된다). 번호 순으로 commit 한다.

### Batch 1 세부 (`lib/theme/tokens.ts`)

- 맨 위 주석 한두 줄: 색 값의 코드 쪽 정본이고 값은 DESIGN.md 와 글자까지 같다(ADR-0004 2.1).
- `ThemeMode`, `ThemeToken`(유니언 21개, context 5절 그대로), `THEME_TOKENS`(라이트·다크 각 21개, 대문자 hex). 타입은 `Readonly<Record<ThemeMode, Readonly<Record<ThemeToken, string>>>>` 로 두고 `satisfies` 로 21개 빠짐 없음을 `typecheck` 가 지키게 한다(CIC-0017).
- `THEME_CSS_VARIABLE`: canvas `--background`, surface `--card`, ink `--foreground`, ink-muted `--muted-foreground`, primary `--primary`, on-primary `--primary-foreground`, control-border `--input`, hairline `--border`, error `--destructive`, band `--band`, on-band `--band-foreground`, status 10개는 `--<토큰 이름>`(예: `status-check` → `--status-check`). `FOCUS_RING_CSS_VARIABLE = '--ring'`.
- `contrastRatio`: `#RRGGBB` 파싱 → sRGB 채널을 `c <= 0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4` 로 선형화 → `L = 0.2126R + 0.7152G + 0.0722B` → `(밝은 L + 0.05) / (어두운 L + 0.05)`. 형식이 틀리면 `RangeError`(A2).
- 파일 안에 옛 청록·옛 바탕 값을 적지 않는다.

### Batch 1 시험 (`lib/theme/tokens.test.ts`)

- 기대 표: `[토큰, 라이트, 다크]` 21행을 `context/TASK-0a.md` 2절에서 그대로 옮긴다. `THEME_TOKENS.light`·`dark` 가 표와 값까지 같고, 키 집합이 표의 21개와 정확히 같다(남거나 빠진 토큰 없음).
- 변수 이름: 21개 전부 `--` 로 시작, 서로 다름, `canvas`→`--background`·`control-border`→`--input`·`error`→`--destructive`·`band`→`--band`, 나머지 비 status 토큰은 ADR 2.1 표대로, status 토큰은 `--${토큰}`. `FOCUS_RING_CSS_VARIABLE` 은 `'--ring'` 이고 21개 값에 들어 있지 않다.
- 대비 함수: `contrastRatio('#FFFFFF', 검정 조립)` 이 `toBeCloseTo(21, 5)`, 인자 순서를 바꿔도 같다. 형식 오류 입력은 `RangeError`.
- DESIGN.md 대비 표 대조: 라이트·다크 각 9쌍(context 2절 마지막 불릿)을 `toBeCloseTo(기대, 1)` 로 견준다. 계산식이 틀리면 21 한 점으로는 못 잡는 어긋남을 잡는다.
- 두 테마 모두 4.5 이상: `on-primary`/`primary`, `ink`/`surface`, `ink`/`canvas`, `ink-muted`/`surface`, `on-band`/`band`, 상태 다섯(`status-X`/`status-X-bg`). 3 이상: `control-border`/`surface`, `control-border`/`canvas`, `primary`/`surface`, `primary`/`canvas`. 쌍 목록은 시험 안에 적은 이름 쌍에서 `THEME_TOKENS` 를 읽는다.
- 주 색 색상각: 시험 안 작은 `hueOf(hex)` 헬퍼(RGB→HSL 색상각)로 두 테마 `primary` 가 `101~230도` 밖(`< 101 || > 230`)임을 단언한다.

### Batch 2 세부 (`lib/layout.ts`)

- 상수 일곱: `WIDE_MIN_WIDTH=1024`, `WIDE_MEDIA_QUERY='(min-width: 1024px)'`, `CONTAINER_MAX_WIDTH={narrow:640,wide:1120} as const`, `CONTAINER_PADDING_X={narrow:16,wide:32} as const`, `SITE_HEADER_HEIGHT=52`, `CONSENT_BAND_MAX_HEIGHT={narrow:96,wide:68} as const`, `CONSENT_BAND_ATTRIBUTE='data-consent-band'`.
- `isWideViewport()`: `typeof window === 'undefined'` 이면 `false`, 아니면 `window.matchMedia(WIDE_MEDIA_QUERY).matches`. 네트워크 경계 lint 에 걸리는 이름은 쓰지 않는다.

### Batch 2 시험 (`lib/layout.test.ts`)

- 환경이 node 라 `window` 가 없다(`vitest.config.ts`). 제목은 소스 상수 이름이 아니라 동작으로 쓴다.
- V2 명시 상수 넷(`WIDE_MIN_WIDTH`·`WIDE_MEDIA_QUERY`·`CONTAINER_MAX_WIDTH`·`CONSENT_BAND_MAX_HEIGHT`)을 값으로 단언하고, 미디어 쿼리가 최소 폭에서 나온 문자열임(`(min-width: ${WIDE_MIN_WIDTH}px)` 와 같음)을 한 건 더한다. 나머지 세 상수(padding·header 높이·속성 이름)는 값을 되읽는 시험이 되므로 쓰지 않는다(`test-conventions.md` 「쓰지 않는 것」).
- `isWideViewport`: `window` 없음 → `false`; `vi.stubGlobal('window', { matchMedia })` 로 `matches: true` → `true`, `matches: false` → `false`; 넘긴 쿼리 문자열이 `WIDE_MEDIA_QUERY` 와 같음. 시험 뒤 `vi.unstubAllGlobals()` 로 복구한다.

### Batch 3 세부 (`lib/session/ledger-state.ts`)

- `canProcess` 근처에 둔다. `export type PrimaryAction = 'pick_order_file' | 'process' | 'reconcile' | null;`
- `export function hasOrderInput(state: LedgerState): boolean` 은 `false`, `export function primaryAction(state: LedgerState): PrimaryAction` 은 `null` 을 돌려준다. 각 함수 위 한 줄 주석에 "ADR-0004 2.5 규칙의 몸은 TASK-2 가 채우는 스텁" 이라고 쓴다.
- 기존 import·함수·`LedgerState` 칸·`INITIAL_LEDGER_STATE` 는 바꾸지 않는다.

### Batch 4 세부 (`lib/ux-keys.ts`, `lib/ux-keys.test.ts`)

- `UX_KEYS` 맨 끝(3차 `I302OfflineMessage` 뒤)에 `// epic-20261119 재디자인 UX-epic-20261119-01 정리 도구` 와 `-02 가격 안내` 구역 주석과 12개를 더한다. 속성 이름은 규칙대로: `epic2026111901SiteHeader`·`Brand`·`PricingLink`·`PageBody`·`ValueLine`·`ConsentBanner`·`ConsentText`·`ConsentAccept`·`ConsentReject`, `epic2026111902SiteHeader`·`Brand`·`ToolLink`. 값은 `ux.epic_20261119.01.site_header` 처럼 context 4절 목록 그대로다.
- 머리 주석 첫 줄을 "2차 28개·3차 54개와 에픽 20261119 12개를 함께 둔다"로 고친다. 둘째 줄의 "3차에 있는 요소에 3차 Key, 없으면 2차" 문장은 화면이 아직 그대로라 그대로 둔다(바꿔 다는 task 가 고친다).
- 시험: `EPIC_PREFIX='ux.epic_20261119.'`, `EPIC_KEYS_FROM_BRIEF`(12개 글자 그대로)를 추가한다. 이 에픽 Key 의 정렬한 값이 12개 목록과 같고, 01 이 9개·02 가 3개. 기존 2차 28개·3차 54개 단언은 그대로. 「전체가 82개」 시험은 94개(28+54+12)로 고치고 제목도 맞춘다(1차 Key 0개 단언은 유지). 값 중복 없음, 속성 이름 규칙 시험은 기존 그대로 새 항목까지 훑는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4 | static | `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0. batch 1~4 끝마다 돌린다. `typecheck` 가 `THEME_TOKENS` 21개 빠짐 없음과 스텁 시그니처를 본다 | V1: `npm --prefix apps/web run lint`, `npm --prefix apps/web run typecheck`, `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 가 모두 종료 코드 0 이고 마지막 명령의 리포트(`apps/web/test-report.json`)에 이름이 `TC-` 로 시작하는 시험이 없다(인수 시험을 CI 필수 체크에서 빼는 제외. vitest 는 태그가 없어 `test` 스크립트의 `--exclude "test/acceptance/**" --exclude "e2e/**"` 가 `--exclude-tags acceptance` 와 같은 제외다). |
| V1 | 4 | unit | 위 세 번째 명령을 그대로 돌려 종료 코드 0, 그리고 `apps/web/test-report.json` 의 시험 이름 가운데 `TC-` 로 시작하는 것이 0건(리포트를 읽어 센다). 기존 1~3차 시험이 전부 통과해 회귀가 없음 | V1: `npm --prefix apps/web run lint`, `npm --prefix apps/web run typecheck`, `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 가 모두 종료 코드 0 이고 마지막 명령의 리포트(`apps/web/test-report.json`)에 이름이 `TC-` 로 시작하는 시험이 없다(인수 시험을 CI 필수 체크에서 빼는 제외. vitest 는 태그가 없어 `test` 스크립트의 `--exclude "test/acceptance/**" --exclude "e2e/**"` 가 `--exclude-tags acceptance` 와 같은 제외다). |
| V2 | 1 | unit | `lib/theme/tokens.test.ts`: 21x2 값 일치, 변수 이름 넷과 나머지 매핑, `contrastRatio` 21·순서 무관, 4.5 이상 쌍과 3 이상 쌍, 두 테마 `primary` 색상각이 101~230도 밖 | V2: `npm --prefix apps/web test -- lib/theme/tokens.test.ts lib/layout.test.ts lib/ux-keys.test.ts` 가 통과한다. 단언: `THEME_TOKENS.light`·`THEME_TOKENS.dark` 가 `context/TASK-0a.md` 2절 표의 21개 값과 글자까지 같다. `THEME_CSS_VARIABLE` 이 21개 토큰 모두에 `--` 로 시작하는 서로 다른 이름을 주고 `canvas` 가 `--background`, `control-border` 가 `--input`, `error` 가 `--destructive`, `band` 가 `--band` 다. `contrastRatio('#000000', '#FFFFFF')` 가 21 이고 인자 순서를 바꿔도 같다. 두 테마 모두 `on-primary`/`primary`, `ink`/`surface`, `ink`/`canvas`, `ink-muted`/`surface`, `on-band`/`band`, 상태 다섯의 글자/바탕 대비가 4.5 이상이고 `control-border`/`surface`, `control-border`/`canvas`, `primary`/`surface`, `primary`/`canvas` 대비가 3 이상이다. 두 테마 `primary` 의 HSL 색상각이 101~230도 구간 밖이다. `WIDE_MIN_WIDTH` 가 1024 이고 `WIDE_MEDIA_QUERY` 가 `(min-width: 1024px)`, `CONTAINER_MAX_WIDTH` 가 `{narrow: 640, wide: 1120}`, `CONSENT_BAND_MAX_HEIGHT` 가 `{narrow: 96, wide: 68}` 다. 이 에픽 Key 12개가 brief 표와 같고 전체 94개다. |
| V2 | 2 | unit | `lib/layout.test.ts`: 상수 넷 값, 쿼리 문자열이 최소 폭과 같음, `isWideViewport` 의 `window` 없음·matches true·false | V2: `npm --prefix apps/web test -- lib/theme/tokens.test.ts lib/layout.test.ts lib/ux-keys.test.ts` 가 통과한다. 단언: `THEME_TOKENS.light`·`THEME_TOKENS.dark` 가 `context/TASK-0a.md` 2절 표의 21개 값과 글자까지 같다. `THEME_CSS_VARIABLE` 이 21개 토큰 모두에 `--` 로 시작하는 서로 다른 이름을 주고 `canvas` 가 `--background`, `control-border` 가 `--input`, `error` 가 `--destructive`, `band` 가 `--band` 다. `contrastRatio('#000000', '#FFFFFF')` 가 21 이고 인자 순서를 바꿔도 같다. 두 테마 모두 `on-primary`/`primary`, `ink`/`surface`, `ink`/`canvas`, `ink-muted`/`surface`, `on-band`/`band`, 상태 다섯의 글자/바탕 대비가 4.5 이상이고 `control-border`/`surface`, `control-border`/`canvas`, `primary`/`surface`, `primary`/`canvas` 대비가 3 이상이다. 두 테마 `primary` 의 HSL 색상각이 101~230도 구간 밖이다. `WIDE_MIN_WIDTH` 가 1024 이고 `WIDE_MEDIA_QUERY` 가 `(min-width: 1024px)`, `CONTAINER_MAX_WIDTH` 가 `{narrow: 640, wide: 1120}`, `CONSENT_BAND_MAX_HEIGHT` 가 `{narrow: 96, wide: 68}` 다. 이 에픽 Key 12개가 brief 표와 같고 전체 94개다. |
| V2 | 4 | unit | `lib/ux-keys.test.ts`: 이 에픽 Key 12개가 brief 목록과 같고(01 이 9, 02 가 3) 2차 28·3차 54 그대로, 전체 94, 값 중복 없음, 속성 이름 규칙 | V2: `npm --prefix apps/web test -- lib/theme/tokens.test.ts lib/layout.test.ts lib/ux-keys.test.ts` 가 통과한다. 단언: `THEME_TOKENS.light`·`THEME_TOKENS.dark` 가 `context/TASK-0a.md` 2절 표의 21개 값과 글자까지 같다. `THEME_CSS_VARIABLE` 이 21개 토큰 모두에 `--` 로 시작하는 서로 다른 이름을 주고 `canvas` 가 `--background`, `control-border` 가 `--input`, `error` 가 `--destructive`, `band` 가 `--band` 다. `contrastRatio('#000000', '#FFFFFF')` 가 21 이고 인자 순서를 바꿔도 같다. 두 테마 모두 `on-primary`/`primary`, `ink`/`surface`, `ink`/`canvas`, `ink-muted`/`surface`, `on-band`/`band`, 상태 다섯의 글자/바탕 대비가 4.5 이상이고 `control-border`/`surface`, `control-border`/`canvas`, `primary`/`surface`, `primary`/`canvas` 대비가 3 이상이다. 두 테마 `primary` 의 HSL 색상각이 101~230도 구간 밖이다. `WIDE_MIN_WIDTH` 가 1024 이고 `WIDE_MEDIA_QUERY` 가 `(min-width: 1024px)`, `CONTAINER_MAX_WIDTH` 가 `{narrow: 640, wide: 1120}`, `CONSENT_BAND_MAX_HEIGHT` 가 `{narrow: 96, wide: 68}` 다. 이 에픽 Key 12개가 brief 표와 같고 전체 94개다. |
| V3 | 4 | static | `npm --prefix apps/web ci && npm --prefix apps/web run build` 종료 코드 0. 이어서 `grep -c "ux.epic_20261119" apps/web/out/index.html apps/web/out/pricing/index.html` 의 두 파일 값이 모두 0(grep 은 0건이면 종료 코드 1 을 내므로 출력된 개수로 본다) | V3: `npm --prefix apps/web ci && npm --prefix apps/web run build` 가 종료 코드 0 이고 `grep -c "ux.epic_20261119" apps/web/out/index.html apps/web/out/pricing/index.html` 가 두 파일 모두 0 이다(화면에 새 Key 를 달지 않았다. Key 바꿔 달기는 TASK-1·TASK-2 몫). |
| V4 | 4 | static | `git diff --stat origin/epic/epic-20261119 -- apps/web/app apps/web/components apps/web/e2e apps/web/lib/analytics` 출력이 비어 있음(A6). `gate_verify.sh --base origin/epic/epic-20261119` 가 같은 기준으로 돈다 | V4: `git diff --stat epic/epic-20261119 -- apps/web/app apps/web/components apps/web/e2e apps/web/lib/analytics` 가 빈 출력이다(화면·인수 시험·분석 계약을 건드리지 않았다). |

게이트 배정 근거: 시험 대상은 전부 DOM 없는 순수 함수와 상수라 `unit` 이다. `isWideViewport` 만 `window` 를 쓰므로 `vi.stubGlobal` 로 `matchMedia` 를 바꿔 넣는다(협력자 1개). 화면을 안 바꾸는 task 라 `widget`·`device` 배정은 없다. V1 의 lint·typecheck 와 V3·V4 의 빌드·diff 는 명령이 규칙을 판정하는 `static` 이다.

## 5. 리스크·트레이드오프

- 리스크 1 (색 드리프트 검사): `lib/**/*.ts` 는 `ui_lint.py` 가 `.ts` 를 색 전용 확장자로 읽고 `design_color_drift` 로 DESIGN.md 밖 hex 를 정확히 일치로 잡는다. 주석 줄(`//`·`*` 시작)과 import 줄은 건너뛴다. 대응: A4. 시험의 검정은 조립하고 옛 색 값은 쓰지 않는다. 색상각 시험이 옛 청록 회귀를 대신 막는다.
- 리스크 2 (`UX_KEYS` 호출자): `UX_KEYS` 를 읽는 파일은 `app/pricing/page.tsx`·`components/**` 12개·`e2e/support.ts` 등 14개(Grep `UX_KEYS|ux-keys` 결과 기준, 시험 파일 제외). 이 task 는 속성을 더하기만 하고 지우거나 이름을 바꾸지 않아 호출자는 안 깨진다. `e2e/support.ts` 에는 `Object.values/keys/entries(UX_KEYS)` 가 없어(Grep 0건) 개수 증가가 e2e 에 닿지 않는다. 대응: 더하기만 하고 V3 로 빌드 산출물에 새 Key 가 안 들어간 것을 본다.
- 리스크 3 (`ledger-state` 호출자): `ledger-state` 를 import 하는 `components` 파일은 8개이고 이 task 는 export 를 더하기만 한다. 기존 시그니처는 그대로라 호환된다. graphify skip 사유: graphify MCP 연결이 끊겨 있고 변경이 추가 전용이라 caller 목록 대신 위 파일 단위 Grep 으로 갈음했다. 개수는 파일 단위 Grep 이라 호출 지점 수는 아니다.
- 리스크 4 (수치 어긋남): DESIGN.md 대비 표는 소수 첫째 자리로 반올림한 값이다. 계산이 0.05 안에서 안 맞으면 먼저 `contrastRatio` 구현(선형화 임계값 0.04045)을 의심하고, 그다음 A1 의 hex 옮김을 본다. DESIGN.md 값 자체를 고치지 않는다.
- 리스크 5 (스텁): `primaryAction` 이 `null` 인 채 머무는 동안 화면은 3차 그대로라 사용자 영향은 없다. TASK-2 가 몸과 시험을 함께 넣는 약속이므로 이 task 에서 가짜 규칙을 넣어 미리 맞추지 않는다.
- 트레이드오프: batch 를 오케스트레이터 예시(둘)보다 잘게 나눠 commit 이 넷이다. 대신 각 commit 이 한 책임이고 롤백 단위가 맞는다. 색 토큰 batch 가 200줄을 넘기면 A5 로 한 번 더 쪼갠다.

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
| 1 | V2 충족(색 토큰 몫) · unit apps/web/lib/theme/tokens.test.ts(21x2 값 일치, 변수 이름, 대비 4.5·3 쌍, DESIGN.md 대비 표 9쌍x2, 색상각). 전체 게이트 green 에서도 통과 | skip: graphify MCP 연결 끊김(CONNECTION_CLOSED). 신규 파일 추가뿐이라 기존 심볼의 이름·시그니처 변경 없음 | `contrastRatio` 선형화 지수 2.4 를 2.0 으로 바꿔 시험 3건 red(DESIGN.md 대비 표 라이트·다크 `on-primary/primary` 어긋남 등) 확인 뒤 되돌림 | - 테스트: apps/web/lib/theme/tokens.test.ts ← V2 — 케이스 13개(it.each 로 라이트·다크를 펼치면 실행 17건) / 경계값 4·단위 변환 2·판정 순서 0·null 빈값 1·화면 동작 0. 나머지 6개는 V2 가 글자까지 같다고 명시한 정본 값·변수 이름 대조라 다섯 종류에 들지 않는다<br>- 테스트 이름: 제목 13개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V 대응(종류 못 댄 6개는 위 사유)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족(배치 상수 몫) · unit apps/web/lib/layout.test.ts(상수 넷 값, 쿼리가 최소 폭과 같음, `window` 없음·matches true·false) | skip: graphify MCP 연결 끊김. 신규 파일 추가뿐이라 기존 심볼 변경 없음 | `isWideViewport` 의 `window` 없음 분기를 `false` 에서 `true` 로 뒤집어 시험 1건 red 확인 뒤 되돌림 | - 테스트: apps/web/lib/layout.test.ts ← V2 — 케이스 7개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 2. 나머지 3개는 V2 가 값을 명시한 상수(최대 폭·동의 띠 높이·쿼리 전달)라 다섯 종류에 들지 않는다. 전달한 쿼리 단언 1건은 matches 판정과 다른 관측점이라 따로 둔다<br>- 모킹: window.matchMedia 1개(대체 협력자 1개, 상한 미만)<br>- 테스트 이름: 제목 7개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 static 의 일부(typecheck·lint 가 스텁 시그니처를 본다) 충족 · 전체 게이트 `GATE_VERIFY_RESULT=green`(build·lint·typecheck·test) | skip: graphify MCP 연결 끊김. 변경은 export 추가뿐이고 기존 심볼 변경 없음. 파일 단위 Grep 갈음은 impl 문서 5절 리스크 3 | 안 돌림 — 새 판정이 없는 스텁이라 시험이 없고 뒤집어 볼 판별자가 없다. 기존 `ledger-state.test.ts` 가 그대로 통과 | - 테스트: 미작성 — 스텁은 항상 `false`·`null` 을 돌려줘 결함 종류 다섯 중 어느 것도 새로 쓰지 않는다. 몸과 시험은 TASK-2 가 함께 쓴다(A3)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · static lint·typecheck, unit `npm --prefix apps/web test` 전체 green 이고 `test-report.json` 의 `"title":"TC-` 0건. V2 충족 · unit apps/web/lib/ux-keys.test.ts(12개 목록 일치, 01 이 9·02 가 3, 전체 94). V3 충족 · static build 종료 0, `apps/web/out/index.html`·`out/pricing/index.html` 의 `ux.epic_20261119` 0건. V4 충족 · static `git diff --stat origin/epic/epic-20261119 -- apps/web/app apps/web/components apps/web/e2e apps/web/lib/analytics` 빈 출력 | skip: graphify MCP 연결 끊김. `UX_KEYS` 는 속성을 더하기만 했고 이름 변경·삭제가 없어 기존 호출자(impl 문서 5절 리스크 2 의 14개 파일)에 호환된다 | `epic_20261119.02.tool_link` 값을 `01` 로 바꿔 시험 2건 red(12개 목록 일치·속성 이름 규칙) 확인 뒤 되돌림 | - 테스트: apps/web/lib/ux-keys.test.ts ← V2 — 케이스 2개(새 단언 1·고친 단언 1) / 경계값 2(개수와 집합, 전체 94)·그 밖 0<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V 대응<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 0196a09
- stack_references(`~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`)는 색 역할 이름(ADR 2.1 표가 DESIGN.md 와 ui-quality 4절 이름을 잇는다)을 확인하는 데만 썼다. 새 컴포넌트·스타일이 없어 더 읽지 않았다.
- TASK-1 이 `globals.css` 변수 값과 `THEME_TOKENS` 의 일치 시험을 쓴다(CIC-0018). 그때 `--status-amount-check` 를 `--status-check` 로 바꾼다(context 2절). 이 task 의 `THEME_CSS_VARIABLE['status-check']` 는 이미 `--status-check` 다.
- 게이트 명령(`gate_verify.sh --base origin/epic/epic-20261119`)은 워커가 batch 끝마다 돌린다. 이 문서 작성 단계에서는 돌리지 않았다.
