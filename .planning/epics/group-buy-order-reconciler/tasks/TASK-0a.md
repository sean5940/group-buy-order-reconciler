<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: group-buy-order-reconciler
task-id: TASK-0a
deps: [TASK-0d, TASK-0c]
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0001, UXDR-0001]
authors: [TC-group-buy-order-reconciler-001, TC-group-buy-order-reconciler-002, TC-group-buy-order-reconciler-003, TC-group-buy-order-reconciler-004, TC-group-buy-order-reconciler-005, TC-group-buy-order-reconciler-006, TC-group-buy-order-reconciler-007, TC-group-buy-order-reconciler-008, TC-group-buy-order-reconciler-009, TC-group-buy-order-reconciler-010, TC-group-buy-order-reconciler-011, TC-group-buy-order-reconciler-012]
input-docs:
  - .planning/epics/group-buy-order-reconciler/brief.md
related:
  - .planning/epics/group-buy-order-reconciler/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-0a: 앱 뼈대·인터페이스 스텁·인수 시험(TC-001~012)

## 1. 목적

lite 경로라 이 task 가 스텁과 인수 시험을 함께 쓴다. `apps/web` 에 Next.js 앱 뼈대를 세우고 ADR-0001 6절 시그니처를 타입 기본값을 돌려주는 스텁으로 두고, 테스트 계획의 자동 TC 12개를 Playwright 인수 시험으로 써서 스텁 대상으로 컴파일되고 assertion 으로 실패하게 한다.

- 연결되는 brief 능력: ADR-0001 2·6·7절, 테스트 계획 1·2·4절, UX Key 레지스트리
- 끝나면: 구현 task 둘(TASK-1·TASK-2)이 서로 겹치지 않는 파일만 채우면 되고, 인수 시험이 구현이 맞는지 판정한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/` 전체 뼈대(아래 목록), `apps/web/e2e/`, `apps/web/test/fixtures/`, 저장소 루트 `firestore.rules`(스텁). `apps/web/test/acceptance/` 에는 파일을 두지 않는다(vitest 인수 시험이 없다. `test:acceptance` 의 vitest 단계는 `--passWithNoTests` 로 지나간다).
- `firestore.rules` 스텁: `rules_version = '2'; service cloud.firestore { match /databases/{database}/documents { match /{document=**} { allow read, write: if false; } } }`. TASK-0c 의 `firebase.json` 이 이 파일을 가리켜 에뮬레이터가 뜬다. 실제 규칙은 TASK-2 가 채운다. 스텁 아래에서 TC-008·011 의 등록은 거부돼 red 다.
- 앱 뼈대:
  - Next.js App Router + TypeScript + Tailwind + shadcn/ui. `package.json`·`package-lock.json`·`.nvmrc`(Node 22)·`next.config.ts`(`output: 'export'`, `trailingSlash: true`, `images.unoptimized: true`, `env` 에 `GA4_MEASUREMENT_ID`·`PREREGISTER_EMULATOR_HOST`·`SDLC_SITE_URL` 를 같은 이름으로 옮긴다. 빈 값이면 빈 문자열).
  - `tsconfig.json` 의 include 는 `**/*.ts`·`**/*.tsx` 다(시험·설정 파일도 타입 검사에 든다).
  - `package.json` scripts: `dev`=`next dev`, `build`=`next build`, `build:acceptance`=`PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 GA4_MEASUREMENT_ID=G-TESTTC0000 next build`, `lint`=`eslint .`, `typecheck`=`tsc --noEmit`, `test`=`vitest run --exclude "test/acceptance/**" --exclude "e2e/**"`, `test:acceptance`=`npm run build:acceptance && vitest run --dir test/acceptance --passWithNoTests --reporter=default --reporter=json --outputFile.json=acceptance-report.json && playwright test`.
  - ESLint flat 설정(`eslint.config.mjs`): `no-restricted-globals` 로 `fetch`·`XMLHttpRequest`·`WebSocket`·`EventSource`, `no-restricted-properties` 로 `navigator.sendBeacon`(그리고 `window.fetch`)을 막고 `lib/analytics/**`·`lib/preregister/**` 에서만 푼다(CIC-0001).
  - `playwright.config.ts`: `testDir: 'e2e'`, Chromium 하나, 뷰포트 390×844, `timezoneId: 'Asia/Seoul'`, `locale: 'ko-KR'`, `acceptDownloads: true`, `expect.timeout` 5000, 리포터 `[['list'], ['json', { outputFile: 'playwright-report.json' }]]`, `webServer` 는 `python3 -m http.server 4173 --directory out` 을 `http://127.0.0.1:4173` 으로 띄운다(`reuseExistingServer: false`).
  - `vitest.config.ts`(jsdom 아님, node 환경), `app/globals.css` 에 DESIGN.md 역할 토큰을 shadcn 테마 변수(`--background`·`--foreground`·`--border`·`--ring`·`--primary`·`--primary-foreground`·`--muted-foreground` 와 대조 상태 넷)로 라이트·다크 모두 둔다. 값 꼴은 shadcn 기본 꼴(HSL 또는 oklch)이다. 서체는 시스템 한글 산세리프 하나, 외부 글꼴 요청 없음.
  - `components/ui/` 에 shadcn 기본 부품(button·input·textarea·label·select·badge)만 둔다.
- 스텁(ADR-0001 6절 시그니처 그대로, 몸은 타입 기본값):
  - `lib/chat/parse-kakao.ts`·`lib/products/parse-product-table.ts`·`lib/orders/build-order-sheet.ts`·`lib/export/order-csv.ts`·`lib/bank/parse-bank.ts`·`lib/reconcile/reconcile.ts`·`lib/analytics/events.ts`·`lib/analytics/consent.ts`·`lib/analytics/ga4.ts`·`lib/preregister/submit.ts`. 예: `parseKakaoChat` 은 `{ format: 'unknown', messages: [] }`, `buildOrderSheet` 는 빈 배열과 0, `track` 은 아무것도 하지 않음, `readConsent` 는 `null`, `submitPreregistration` 은 `'failed'`, 버킷 함수는 첫 값.
  - `lib/ux-keys.ts` 는 스텁이 아니라 완성본이다: keys.md 의 51개 Key 를 모두 담는다(속성 이름은 `groupBuyOrderReconciler01PricingLink` 꼴, 값은 `ux.group_buy_order_reconciler.01.pricing_link` 꼴).
  - `components/ledger-tool.tsx`·`components/consent-banner.tsx`·`components/preregister-form.tsx` 는 시그니처대로 빈 묶음(`<div />`)이나 `null` 을 돌려준다.
  - 자리 파일(뒤 task 가 자기 파일만 채우게 미리 만든다): `components/site-footer.tsx`(`export function SiteFooter(): JSX.Element | null`, 스텁은 `null`), `lib/site-url.ts`(`export const SITE_URL: string`, 스텁은 `process.env.SDLC_SITE_URL || 'https://gonggu-jangbu.web.app'`).
  - `app/layout.tsx` 는 `<html lang="ko">` 와 `children`, `ConsentBanner`, `SiteFooter` 를 둔다. 이 task 뒤로 layout 은 TASK-2 만 고친다(메타데이터). `app/page.tsx` 는 `LedgerTool` 을, `app/pricing/page.tsx` 는 빈 `main` 과 `PreregisterForm` 을 그린다. `app/sitemap.ts`·`app/robots.ts`·`app/llms.txt/route.ts` 는 정적 내보내기 빌드가 통과하는 최소 스텁이다(`dynamic = 'force-static'`).
- 표본 파일: `apps/web/test/fixtures/` 에 `products.txt`·`chat-android.txt`·`chat-ios.txt`·`not-kakao.txt`·`bank.csv` 를 `context/TASK-0a.md` 의 테스트 계획 1절 원문 그대로(LF, UTF-8) 둔다. `chat-ios.txt` 는 날짜 머리만 `2026. 11. 14. 오후 9:02, 김민지 : …` 꼴로 바꾼다(머리 두 줄, 이어지는 줄 「감귤 3kg 2개」, 입장 알림 줄 포함). `bank-euckr.csv` 는 바이너리 파일을 두지 않고 시험 도우미가 `bank.csv` 를 `iconv-lite` 로 EUC-KR 바이트로 바꿔 `setInputFiles({ name: 'bank-euckr.csv', mimeType: 'text/csv', buffer })` 로 넣는다.
- 인수 시험: `apps/web/e2e/` 에 TC 마다 시험을 둔다. 시험 이름 앞머리는 TC-ID 다(`test('TC-group-buy-order-reconciler-001 표본 대화로 사람별 주문표가 나온다', …)`). 요소는 `[data-ux-key="<Key>"]` 로 `UX_KEYS` 값을 써서 찾는다. 묶음 안 데이터 행은 묶음으로 범위를 좁힌 뒤 글자로 찾는다. 이벤트는 `window.dataLayer` 의 `['event', 이름, 매개변수]` 항목으로 본다. `https://www.googletagmanager.com/gtag/js*` 는 route 로 빈 스크립트를 돌려준다. 에뮬레이터 REST 는 `http://127.0.0.1:8080/v1/projects/demo-gonggu-jangbu/databases/(default)/documents/preregistrations` 에 `Authorization: Bearer owner` 로 읽고, 시험 앞에 `DELETE http://127.0.0.1:8080/emulator/v1/projects/demo-gonggu-jangbu/databases/(default)/documents` 로 비운다.
- `lib/ux-keys.test.ts` 단위 시험 하나(51개, 모두 `ux.group_buy_order_reconciler.` 로 시작, 중복 없음). CIC-0003 이 빈 시험 묶음으로 실패하지 않게 한다.
- 명시적 제외: 해석·대조·CSV·분석·동의·사전 등록의 실제 동작과 실제 보안 규칙(TASK-1·TASK-2), CI workflow·`firebase.json`(인프라 소유, TASK-0c), 저장소 루트 `.tool-versions`·`.gitignore`(TASK-0d), `ultra.config.json`(고치지 않는다).
- 건드리면 회귀 나는 것: TASK-0d·TASK-0c 의 루트 파일.

## 3. 의존성

- 선행 task: TASK-0d(인수 시험이 Java 21 위에서 돌고 시험 산출물이 무시 목록에 든다), TASK-0c(`emulators:exec` 가 `firebase.json` 의 에뮬레이터 설정과 규칙 경로를 읽는다)
- 외부 자원·결정: npm 레지스트리(Next.js·React·Tailwind·shadcn·ESLint·vitest·@playwright/test·iconv-lite), Playwright Chromium(`npx playwright install chromium`)

## 4. 검증 기준

- [ ] V1: `npm --prefix apps/web run lint`, `npm --prefix apps/web run typecheck`, `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 가 모두 종료 코드 0 이고 마지막 명령의 리포트에 `TC-` 로 시작하는 시험이 없다(인수 시험이 CI 필수 체크에서 빠진다. vitest 에는 태그가 없어 `--exclude-tags acceptance` 대신 `--exclude "test/acceptance/**" --exclude "e2e/**"` 가 같은 제외다).
- [ ] V2: `npm --prefix apps/web run build` 가 종료 코드 0 이고 `apps/web/out/index.html`·`apps/web/out/pricing/index.html`·`apps/web/out/sitemap.xml`·`apps/web/out/robots.txt`·`apps/web/out/llms.txt` 가 생긴다.
- [ ] V3: 저장소 루트에서 ADR-0001 7절 CIC-0005 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌리면 `apps/web/playwright-report.json` 에 TC-001~TC-012 가 각각 시험 이름 앞머리로 하나 이상 있고, 모두 failed 이며 실패 원인이 `expect(...)` 단언이다(컴파일 오류·webServer 기동 실패·`page.click` 시간 초과가 아니다). 각 시험은 스텁에 처음 닿는 자리를 `await expect(locator).toBeVisible()` 같은 단언으로 둔다.
- [ ] V4: `npm --prefix apps/web test -- lib/ux-keys.test.ts` 가 통과한다(51개 Key, 접두, 중복 없음).
- [ ] V5: `apps/web/eslint.config.mjs` 에 `no-restricted-globals` 의 `fetch`·`XMLHttpRequest`·`WebSocket`·`EventSource` 와 `no-restricted-properties` 의 `sendBeacon` 이 있고 `lib/analytics/**`·`lib/preregister/**` 에만 풀린다(`grep -n "sendBeacon\|EventSource\|lib/analytics\|lib/preregister" apps/web/eslint.config.mjs`).
- [ ] V6: 인수 시험 파일의 `beforeAll`·`beforeEach`·`afterEach` 는 페이지 열기·route·에뮬레이터 비우기만 하고 단언을 두지 않는다(`grep -n "expect(" apps/web/e2e/*.ts` 의 줄이 모두 `test(` 몸 안이다).
- [ ] V7: V3 을 돌린 뒤 저장소 루트에서 `git status --short` 에 `firestore-debug.log`·`apps/web/out/`·`apps/web/playwright-report.json`·`apps/web/acceptance-report.json` 이 나오지 않는다(TASK-0d 의 무시 목록이 에뮬레이터·시험 산출물을 가린다).

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/firebase-gcp.md
- 정본 사본: `context/TASK-0a.md`(테스트 계획 1·2·4절 원문, ADR-0001 2·6·7절, UX Key 표).
- 테스트 계획 N절 가정: 옵션이 빈 상품표 행은 「옵션만으로 상품 찾기」 에 쓰지 않는다. 시험 기대값이 이 가정 위에 있다.
- TC-007·009·010·011·012 는 측정 ID 를 넣은 `build:acceptance` 빌드에서만 이벤트를 관측한다. `build:acceptance` 스크립트의 환경값은 package 스크립트 안에 두고 task V 줄에는 접두 없는 명령만 쓴다.
- 남은 위험: 화면 스텁이 빈 묶음이라 UI TC 는 모두 첫 요소 단언에서 red 가 된다(plan-qa-07 이 지목하는 꼴). 본문 단언은 TASK-1·TASK-2 PR 에서 처음 검증된다. lite 에서 화면 스텁을 그리는 것은 구현이라 피할 수 없다.
- lite 규칙은 TASK-0a 의 deps 를 비우라고 적었지만 V3 의 에뮬레이터 실행이 TASK-0d(Java 21)와 TASK-0c(`firebase.json`)의 파일 위에서만 돌아 full 경로의 TASK-0b 와 같이 둘에 기댄다(INDEX N절). `firebase.json` 은 인프라 소유라 이 task 가 쓰지 못한다.
