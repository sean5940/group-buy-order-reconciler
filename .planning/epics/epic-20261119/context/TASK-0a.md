# TASK-0a 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 이 task 가 따르는 승인본의 해당 절 사본이다. 인용 줄(`> `)과 코드 블록은 원문 그대로다. 원본과 어긋나면 원본이 맞다.

## 1. ADR-0004 2.1절 색과 테마 변수

- 원본: Product `decisions/adr/0004-redesign-theme-layout.md` (입력 매니페스트 git_blob `6536597d77491d0d71c7c3396018625d02bc96bb`)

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
> - 단위 시험이 `THEME_TOKENS` 와 `globals.css` 의 변수 값이 같은지, `THEME_TOKENS` 쌍의 대비(본문 4.5:1, 경계·포커스 3:1)를 견준다. 인수 시험은 화면의 계산된 색을 `THEME_TOKENS` 와 견준다. 옛 청록 넷과 옛 바탕 둘(`#F3F5F4`·`#101614`)의 값은 시험 파일에만 둔다(`lib/` 에 두면 `design_color_drift` 에 걸린다).

## 2. THEME_TOKENS 값 (DESIGN.md 색 역할 표에서 옮김)

- 원본: Product `DESIGN.md` (승인 blob `0dfc515f39cd82d4931f7ce5468ed3dffe47f18c`). 원문 표는 `brief.md` 4.4절 「Colors — 색 역할」 과 「대조 상태」 에 그대로 있다. 아래는 그 두 표를 `ThemeToken` 이름으로 풀어 적은 것이다. hex 는 글자까지 그대로 적는다(대문자).

| ThemeToken | light | dark |
|---|---|---|
| canvas | #EAE4F2 | #17131F |
| surface | #FFFFFF | #221D2C |
| ink | #1E1A24 | #ECE8F2 |
| ink-muted | #584F66 | #B2A9C2 |
| primary | #6A2A8A | #C9A3F0 |
| on-primary | #FFFFFF | #1D0F2B |
| control-border | #7A7189 | #857B96 |
| hairline | #D6CFE0 | #3A3347 |
| error | #B3261E | #FF9C92 |
| band | #1E1A24 | #ECE8F2 |
| on-band | #FFFFFF | #17131F |
| status-paid | #1E7A3C | #7FD69A |
| status-paid-bg | #E6F4EA | #16301F |
| status-unpaid | #B3261E | #FF9C92 |
| status-unpaid-bg | #FBE9E7 | #3A1A17 |
| status-mismatch | #8A5A00 | #F2C25B |
| status-mismatch-bg | #FFF4D6 | #33280F |
| status-unmatched | #1F5C99 | #9CC7F2 |
| status-unmatched-bg | #E4EEF8 | #14283D |
| status-check | #584F66 | #B2A9C2 |
| status-check-bg | #EEEBF3 | #2C2638 |

- `status-check` 는 DESIGN.md 「금액 확인 필요(2차 증분)」 줄이다. 3차 코드의 변수 이름은 `--status-amount-check` 다(TASK-1 이 `--status-check` 로 바꾼다. 이 task 는 `globals.css` 를 고치지 않는다).
- DESIGN.md 대비 표(단위 시험 기대값. 소수 첫째 자리 반올림): 라이트 on-primary/primary 9.1, ink/surface 17.1, ink/canvas 13.7, ink-muted/surface 7.7, control-border/surface 4.6, control-border/canvas 3.7, primary/surface 9.1, primary/canvas 7.3, on-band/band 17.1. 다크 on-primary/primary 8.6, ink/surface 13.6, ink/canvas 15.1, ink-muted/surface 7.3, control-border/surface 4.1, control-border/canvas 4.6, primary/surface 7.8, primary/canvas 8.7, on-band/band 15.1.
- 주 색 색상각: DESIGN.md 는 primary `#6A2A8A` 의 HSL 색상각을 280도로 적었다. spec N절은 옛 청록 넷의 색상각이 161~170도라 「101~230도 구간 밖」 이면 60도 이상 다르다고 적었다.

## 3. ADR-0004 2.5절 주 버튼 자리

- 원본: 같은 ADR (git_blob `6536597d77491d0d71c7c3396018625d02bc96bb`)

> - `primaryAction(state)`(6절)가 지금 주 버튼 모양일 컨트롤 하나를 정한다.
>   - 주문 입력(대화 파일·붙여 넣은 대화·폼 응답 파일)이 없고 주문표도 없으면 `pick_order_file`(「대화 파일 고르기」, 폼 응답을 골랐으면 「폼 응답 CSV 고르기」).
>   - 주문 입력이 있고 주문표가 없으면 `process`(「주문표 만들기」).
>   - 주문표가 있고 거래내역을 읽었고 그 주문표에서 대조가 아직 끝나지 않았으면 `reconcile`(「입금 맞춰 보기」).
>   - 그 밖은 `null`(주 버튼 없음).
> - 바뀌는 것은 버튼 모양(주·보조·못 누름)뿐이다. 버튼의 Key, 글자, 누를 수 있는 조건, 누르면 하는 일은 3차 그대로다.

이 task 는 `primaryAction`·`hasOrderInput` 을 타입 기본값 스텁으로만 둔다(몸은 TASK-2).

## 4. ADR-0004 2.6절 Key (첫 불릿)

> - `lib/ux-keys.ts` 의 `UX_KEYS` 에 이 에픽 레지스트리의 열두 Key 를 더하고, 그 요소에 대응하던 3차 항목(pricing_link, tool_link, consent_banner, consent_text, consent_accept, consent_reject)과 2차 항목(empty_guide)을 뺀다. 그 밖의 Key 는 그대로다.

이 에픽 레지스트리의 열두 Key(원본 Product `epics/epic-20261119/ux/keys.md` 2절, git_blob `89dfd14347739cc50c4617943b9e0461ae30b3ed`. `uxkey:` 를 뗀 값):

```text
ux.epic_20261119.01.site_header
ux.epic_20261119.01.brand
ux.epic_20261119.01.pricing_link
ux.epic_20261119.01.page_body
ux.epic_20261119.01.value_line
ux.epic_20261119.01.consent_banner
ux.epic_20261119.01.consent_text
ux.epic_20261119.01.consent_accept
ux.epic_20261119.01.consent_reject
ux.epic_20261119.02.site_header
ux.epic_20261119.02.brand
ux.epic_20261119.02.tool_link
```

이 task 는 더하기만 한다. 빼기는 화면에서 Key 를 바꿔 다는 task 몫이다(3차 여섯은 TASK-1, 2차 empty_guide 는 TASK-2).

## 5. ADR-0004 6절 공개 API 시그니처 (이 task 가 만드는 파일)

- 원본: 같은 ADR 6절 (git_blob `6536597d77491d0d71c7c3396018625d02bc96bb`)

```text
apps/web/lib/theme/tokens.ts                                           // 새 파일
  export type ThemeMode = 'light' | 'dark'
  export type ThemeToken =
    | 'canvas' | 'surface' | 'ink' | 'ink-muted' | 'primary' | 'on-primary' | 'control-border' | 'hairline' | 'error' | 'band' | 'on-band'
    | 'status-paid' | 'status-paid-bg' | 'status-unpaid' | 'status-unpaid-bg' | 'status-mismatch' | 'status-mismatch-bg'
    | 'status-unmatched' | 'status-unmatched-bg' | 'status-check' | 'status-check-bg'
  export const THEME_TOKENS: Readonly<Record<ThemeMode, Readonly<Record<ThemeToken, string>>>>   // DESIGN.md colors 의 hex 그대로(dark 는 dark- 접두를 뗀 이름)
  export const THEME_CSS_VARIABLE: Readonly<Record<ThemeToken, string>>   // 2.1절 표. 예: canvas → '--background', control-border → '--input'
  export const FOCUS_RING_CSS_VARIABLE = '--ring'                       // 값은 primary 와 같다
  export function contrastRatio(foregroundHex: string, backgroundHex: string): number   // WCAG 2 상대 휘도 대비

apps/web/lib/layout.ts                                                 // 새 파일
  export const WIDE_MIN_WIDTH = 1024
  export const WIDE_MEDIA_QUERY = '(min-width: 1024px)'
  export const CONTAINER_MAX_WIDTH = { narrow: 640, wide: 1120 } as const
  export const CONTAINER_PADDING_X = { narrow: 16, wide: 32 } as const
  export const SITE_HEADER_HEIGHT = 52
  export const CONSENT_BAND_MAX_HEIGHT = { narrow: 96, wide: 68 } as const
  export const CONSENT_BAND_ATTRIBUTE = 'data-consent-band'            // 띠가 보이는 동안 html 요소에 'open'
  export function isWideViewport(): boolean                            // window.matchMedia(WIDE_MEDIA_QUERY).matches (DOM)

apps/web/lib/session/ledger-state.ts                                   // 바뀜(LedgerState 칸은 그대로)
  export type PrimaryAction = 'pick_order_file' | 'process' | 'reconcile' | null
  export function hasOrderInput(state: LedgerState): boolean           // 대화 파일·붙여 넣은 대화·폼 응답 파일 가운데 하나가 있다
  export function primaryAction(state: LedgerState): PrimaryAction     // 2.5절 규칙

apps/web/lib/ux-keys.ts                                                // 바뀜
  export const UX_KEYS: { /* 1~3차 항목에서 3차 pricing_link·tool_link·consent_banner·consent_text·consent_accept·consent_reject 와 2차 empty_guide 를 빼고 아래를 더한다 */
    'ux.epic_20261119.01.site_header', 'ux.epic_20261119.01.brand', 'ux.epic_20261119.01.pricing_link', 'ux.epic_20261119.01.page_body',
    'ux.epic_20261119.01.value_line', 'ux.epic_20261119.01.consent_banner', 'ux.epic_20261119.01.consent_text',
    'ux.epic_20261119.01.consent_accept', 'ux.epic_20261119.01.consent_reject',
    'ux.epic_20261119.02.site_header', 'ux.epic_20261119.02.brand', 'ux.epic_20261119.02.tool_link' }
```

`THEME_CSS_VARIABLE` 의 값(2.1절 표를 토큰마다 푼 것): canvas `--background`, surface `--card`, ink `--foreground`, ink-muted `--muted-foreground`, primary `--primary`, on-primary `--primary-foreground`, control-border `--input`, hairline `--border`, error `--destructive`, band `--band`, on-band `--band-foreground`, status-paid `--status-paid`, status-paid-bg `--status-paid-bg`, 나머지 status 토큰도 `--<토큰 이름>` 이다.

## 6. ADR-0004 7절 CI 체크 (이 task 의 게이트 명령)

- 원본: 같은 ADR 7절 (git_blob `6536597d77491d0d71c7c3396018625d02bc96bb`)

> ### CIC-0016 lint(네트워크 경계 포함)
> - 명령: `npm --prefix apps/web run lint`
> - 필수: 예
>
> ### CIC-0017 typecheck
> - 명령: `npm --prefix apps/web run typecheck`
> - 필수: 예
> - 무엇을 보나: 분석 이벤트가 `AnalyticsEvent` 유니언 밖 이름·매개변수를 받지 못한다. `THEME_TOKENS` 가 라이트·다크 모두 `ThemeToken` 전부를 담는다.
>
> ### CIC-0018 단위·통합 시험(인수 시험 제외)
> - 명령: `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json`
> - 필수: 예
> - 무엇을 보나: vitest. `test` 스크립트는 1~3차대로 `test/acceptance/**`·`e2e/**` 를 빼 인수 시험이 돌지 않는다(design-infra-05). `THEME_TOKENS` 대 `globals.css` 변수 값, 주 색 색상각과 대비 쌍, `primaryAction`, 1~3차 처리 함수의 단위 시험이 여기서 돈다.
>
> ### CIC-0019 정적 내보내기 빌드
> - 명령: `npm --prefix apps/web ci && npm --prefix apps/web run build`
> - 필수: 예
