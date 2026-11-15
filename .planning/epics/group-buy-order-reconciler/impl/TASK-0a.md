---
doc-type: impl
epic-key: group-buy-order-reconciler
task-id: TASK-0a
created: 2026-11-16
status: done
input-docs:
  - .planning/epics/group-buy-order-reconciler/tasks/TASK-0a.md
  - .planning/epics/group-buy-order-reconciler/context/TASK-0a.md
  - .planning/epics/group-buy-order-reconciler/brief.md
---

# TASK-0a 구현 문서: 앱 뼈대와 인터페이스 스텁

## 0. 판정 요약

### 지금 판정할 것

- 없음. task 본문이 정한 파일·스크립트·시그니처를 그대로 따랐다.

### 미결 사안

| 사안 | 영향 | 제안 |
|---|---|---|
| 없음 | - | - |

### 가정과 관습적 선택

- 의존성 판: 승인된 판 목록이 없어서 `npm install <이름>@latest` 로 받은 판을 lock 에 고정했다(Next 16.4.6, React 19.3.1, Tailwind 4, vitest 5.1, ESLint 9). ESLint 는 `eslint-config-next` 16 의 peer 범위 때문에 9 가 깔렸다.
- ESLint 설정은 Next 16 의 flat 설정(`eslint-config-next/core-web-vitals`·`/typescript`) 위에 네트워크 규칙을 얹었다. `window.fetch` 외에 `window.XMLHttpRequest`·`window.WebSocket`·`window.EventSource`·`globalThis.fetch` 도 같은 규칙으로 막았다(전역 이름 우회를 함께 막는 쪽이 CIC-0001 취지에 맞다).
- `next-env.d.ts` 는 추적하지 않는다(`apps/web/.gitignore`). Next 16 이 이 파일에서 `.next/types/*.d.ts` 를 import 해서 CI 순서(빌드 전 `typecheck`)에서 커밋본이 깨진다.
- `tsconfig.json` 의 include 는 task 가 정한 `**/*.ts`·`**/*.tsx` 에 `next build` 가 스스로 `.next/types/**/*.ts`·`.next/dev/types/**/*.ts` 를 덧붙였다. 빌드할 때마다 다시 쓰므로 그 판을 그대로 둔다.
- `UX_KEYS` 는 `as const satisfies { readonly [id: string]: string }` 로 선언했다. 6절 시그니처 타입에 대입할 수 있는 더 좁은 타입이라 뒤 task 가 없는 속성 이름을 쓰면 타입 검사에서 걸린다.
- shadcn 부품은 `npx shadcn` 이 무인 권한 밖이라 shadcn new-york 기본 소스를 손으로 옮기고 높이(48)·포커스 바깥선(2px primary, 2px 띄움)·보조 버튼 글자색(primary)을 DESIGN.md 컴포넌트 절에 맞췄다. button 의 `destructive` 변형은 DESIGN.md 에 오류 색 hex 가 없어 뺐다. badge 에는 대조 상태 넷(`paid`·`unpaid`·`mismatch`·`unmatched`) 변형을 더했다.
- 테마 변수 값 꼴은 HSL(`hsl(h s% l%)`)이다. 줄 끝 주석에 DESIGN.md 원래 hex 를 적었다. secondary·muted·accent 는 canvas, card·popover 는 surface, input 은 control-border 로 이었다.
- 작은 변경 예외 밖(파일 40여 개)이지만 앱 뼈대는 task 본문이 파일마다 내용을 정해 둔 기계적 작업이라 이 세션이 batch 하나로 직접 구현했다. 리뷰는 건너뛰지 않았다.

## 1. 목적

`apps/web` 에 Next.js 정적 앱 뼈대를 세우고 ADR-0001 6절 시그니처를 스텁으로 둔다. 게이트(`npm --prefix apps/web ...`)가 돌 앱이 이 task 에서 처음 생긴다.

## 2. 영향 파일

- `apps/web/` 설정: `package.json`·`package-lock.json`·`.nvmrc`·`.gitignore`·`next.config.ts`·`tsconfig.json`·`eslint.config.mjs`·`vitest.config.ts`·`postcss.config.mjs`·`components.json`
- `apps/web/app/`: `globals.css`·`layout.tsx`·`page.tsx`·`pricing/page.tsx`·`sitemap.ts`·`robots.ts`·`llms.txt/route.ts`
- `apps/web/components/`: `ledger-tool.tsx`·`consent-banner.tsx`·`preregister-form.tsx`·`site-footer.tsx`, `ui/` 의 button·input·textarea·label·select·badge
- `apps/web/lib/`: 스텁 10개, `ux-keys.ts`(완성본)·`ux-keys.test.ts`·`site-url.ts`·`utils.ts`
- `apps/web/test/fixtures/`: `products.txt`·`chat-android.txt`·`chat-ios.txt`·`not-kakao.txt`·`bank.csv`
- 저장소 루트 `firestore.rules`(전부 막는 스텁)

## 3. batch 로드맵

| batch | 내용 | 검증 |
|---|---|---|
| 1 | 위 파일 전부 | 게이트 래퍼 |

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | 게이트 래퍼(lint·typecheck·test). 리포트에 `TC-` 시험 없음 |
| V2 | `npm --prefix apps/web run build` 뒤 `out/` 다섯 파일 |
| V3 | `npm --prefix apps/web test -- lib/ux-keys.test.ts` |
| V4 | `grep -n "sendBeacon\|EventSource\|lib/analytics\|lib/preregister" apps/web/eslint.config.mjs` 와 임시 탐침 파일 lint |

## 6. 자가검증 기록

### batch 1

- 테스트: `apps/web/lib/ux-keys.test.ts` 4건(51개·UX-01 42개·UX-02 9개, 접두, 중복 없음, 속성 이름이 값에서 나온 낙타 표기와 같음). 결함 종류: 레지스트리 누락·오타·중복.
- lint·typecheck·test: 모두 종료 코드 0. 단위 시험 1파일 4건 통과.
- build: `next build` 종료 코드 0. `out/index.html`·`out/pricing/index.html`·`out/sitemap.xml`·`out/robots.txt`·`out/llms.txt` 생성 확인.
- 네트워크 규칙 탐침: `components/probe-network.ts` 에 `fetch`·`navigator.sendBeacon`·`EventSource` 를 쓰자 lint 가 3건 error 로 막았고 같은 내용의 `lib/analytics/probe-network.ts` 는 통과했다. 탐침 두 파일은 커밋하지 않고 지웠다.
