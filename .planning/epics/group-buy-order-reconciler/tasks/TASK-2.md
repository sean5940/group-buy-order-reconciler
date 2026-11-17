<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: group-buy-order-reconciler
task-id: TASK-2
deps: [TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-group-buy-order-reconciler-006, UX-group-buy-order-reconciler-02]
decided-by: [ADR-0001, UXDR-0001]
tested-by: [TC-group-buy-order-reconciler-008, TC-group-buy-order-reconciler-011, TC-group-buy-order-reconciler-012]
input-docs:
  - .planning/epics/group-buy-order-reconciler/brief.md
related:
  - .planning/epics/group-buy-order-reconciler/context/TASK-2.md
supersedes: null
superseded-by: null
---

# TASK-2: 가격 안내·사전 등록·Firestore 규칙·SEO 파일·바닥 법적 링크(통합 흐름)

## 1. 목적

가격 안내(`/pricing/`, UX-02)와 구독 출시 알림 사전 등록을 만들고, 웹 venture 기본 셋(SEO 파일, 지표 이벤트 `pricing_view`·`preregister_submit`, 바닥 법적 링크)을 채운다. 모든 구현 task 뒤에 오는 통합 흐름 task 라서 S6 가 배포 전에 거르는 검사(운영 빌드·`seo_static`·`ui_lint`)를 여기서 먼저 돌린다.

- 연결되는 brief 능력: REQ-006, UX-02, ADR-0001 2절(사전 등록·검색 노출·분석), analytics-spec EVT-05·06
- 끝나면: 주최자가 가격 안내에서 이메일을 남기고, 검색 엔진·답변 엔진이 두 화면을 읽고, S6 가 생성할 `/privacy`·`/operator` 로 가는 링크가 첫 화면 바닥에 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 사전 등록: `apps/web/lib/preregister/submit.ts`(와 단위 시험), `apps/web/components/preregister-form.tsx`, `apps/web/app/pricing/page.tsx`(UX-02 전체, 머리줄 `tool_link`, `<h1>` 「가격 안내」 하나, `pricing_title` 이 보이면 `track({ name: 'pricing_view', params: { trigger: 'nav' } })` 를 페이지 열람마다 한 번, 등록 성공 뒤 `preregister_submit` 한 번)
  - 규칙: 저장소 루트 `firestore.rules` 의 TASK-0a 스텁(모두 거부)을 실제 규칙으로 바꾼다(`preregistrations` 에 생성만. 키는 `email`·`source` 둘뿐, `email` 은 254자 이하 문자열이고 이메일 꼴 정규식, `source` 는 `'pricing'`. 읽기·수정·삭제 거부).
  - 규칙 확인 스크립트: `apps/web/lib/preregister/rules-check.mjs`(Node 22 전역 `fetch` 로 에뮬레이터 REST 를 부르는 맨 node 스크립트. 앱이 import 하지 않는다. `lib/preregister/` 라 ESLint 네트워크 경계 안이다)와 `apps/web/package.json` 의 `test:rules` 스크립트 한 줄(`node lib/preregister/rules-check.mjs`). 인수 시험 경로(`apps/web/test/acceptance/`·`apps/web/e2e/`)에는 파일을 더하지 않는다.
  - SEO: `apps/web/app/layout.tsx`(루트 `metadata`: `metadataBase` = `SITE_URL`, 서비스 이름 「공구장부」 를 넣은 title 틀), `apps/web/app/page.tsx`(`metadata` 와 `WebApplication` JSON-LD), `apps/web/app/sitemap.ts`(`/`·`/pricing/` 두 주소, `SITE_URL` 로 시작), `apps/web/app/robots.ts`(모두 허용 + `Sitemap:` 줄), `apps/web/app/llms.txt/route.ts`(서비스 설명·두 주소), `apps/web/lib/site-url.ts`. title·description 은 두 페이지가 서로 다르고 「공구 정산」「공구 입금 확인」「카톡 주문 정리」 를 넣는다(spec 5절). Open Graph `og:title`·`og:description`·`og:image` 를 둔다(이미지는 저장소 안 정적 파일, 외부 요청 없음).
  - 바닥 링크: `apps/web/components/site-footer.tsx` 에 `/privacy/`·`/operator/` 링크(문구 「개인정보처리방침」·「운영자 정보」). 운영자 정보 값은 적지 않는다(S6 가 페이지를 만든다).
- 명시적 제외: UX-01 화면·해석·대조·분석 라이브러리(TASK-1. `track` 은 부르기만 한다), `privacy/`·`operator/` 페이지(S6), `firebase.json`(인프라 소유, TASK-0c)과 Firebase Hosting 설정(S6), 인수 시험 경로(QA 소유), 보이지 않는 FAQ 를 JSON-LD 에만 지어 넣기(ADR-0001 N절이 금했다).
- 건드리면 회귀 나는 것: TASK-1 의 `components/ledger-tool.tsx`·`lib/analytics/`(이 task 는 고치지 않는다), TASK-0c 의 `firebase.json`, 인수 시험 파일.

## 3. 의존성

- 선행 task: TASK-1(TC-011 이 `pricing_link`·동의 배너·`track` 을 쓴다)
- 외부 자원·결정: Firestore 에뮬레이터(`demo-gonggu-jangbu`), 운영 Firestore 프로젝트 `gonggu-jangbu-sean5940`(주소만 코드에 적는다. 배포는 S6)

## 4. 검증 기준

- [ ] V1: 저장소 루트에서 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`(CIC-0005 명령) 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-001~TC-012 가 모두 passed 다(TC-008·011·012 는 이 task 몫, 나머지는 회귀 확인. integration 층. TC-012 는 가격 안내 화면이 있어야 통과해 TASK-1 에서 옮겨 왔다).
- [ ] V2: `isValidEmail`·`preregisterUrl`·`submitPreregistration` 단위 시험이 통과한다: 254자 초과·`tc008@` 거부, `PREREGISTER_EMULATOR_HOST` 가 비면 운영 주소(`https://firestore.googleapis.com/v1/projects/gonggu-jangbu-sean5940/databases/(default)/documents/preregistrations`), `isOnline` 이 거짓이면 `'offline'`, `timeoutMs` 안에 응답이 없으면 `'failed'`. 명령: `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 종료 코드 0.
- [ ] V3: 보안 규칙이 에뮬레이터에서 막는다. 저장소 루트에서 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:rules"` 가 종료 코드 0 이다. `test:rules` 는 이 task 가 더하는 스크립트 `node lib/preregister/rules-check.mjs` 다. 스크립트는 `.test.ts` 가 아니라 `test` 스크립트(CIC-0003)의 vitest 에 잡히지 않는다. 스크립트는 인증 없는 REST 요청(`http://127.0.0.1:8080/v1/projects/demo-gonggu-jangbu/databases/(default)/documents/preregistrations`)에 대해 `email`·`source` 만 든 문서 생성은 200, 키 하나 더 든 생성·이메일 꼴 아닌 생성·`source` 가 `pricing` 이 아닌 생성·목록 읽기·삭제는 403 임을 보고, 하나라도 다르면 그 경우를 출력하고 종료 코드 1 로 끝난다.
- [ ] V4: `npm --prefix apps/web ci && npm --prefix apps/web run build` 가 종료 코드 0 이다(release.json `build.command`, `ultra.config.json` gates 마지막 줄).
- [ ] V5: V4 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://gonggu-jangbu.web.app --no-faq` 가 찾는 것이 0건이다(`legal_link_missing`·`page_title_duplicate`·`page_description_duplicate`·`page_h1_not_one`·`static_text_empty` 포함). `--no-faq` 는 INDEX N절 FAQ 열린 점 때문이다.
- [ ] V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다(위반 0건).
- [ ] V7: `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/firebase-gcp.md, ~/.ai-config/references/infra/integrations.md
- 정본 사본: `context/TASK-2.md`(TC-008·011 원문, 테스트 계획 4절, ADR-0001 2절 사전 등록·검색 노출·분석, 6절, analytics-spec EVT-05·06, UX-02 문구와 Key, seo_static 코드표).
- `track` 과 동의 상태는 TASK-1 의 `lib/analytics/` 를 그대로 쓴다. 이 task 에서 고치지 않는다.
- 지난 계획(반복 1)은 규칙 시험을 `apps/web/test/acceptance/` 에 두고 `firebase.json` 을 고치게 했다. 앞쪽은 QA 소유, 뒤쪽은 인프라 소유라 S4a 게이트가 `task_path_foreign` 으로 막아서 규칙 확인을 `lib/preregister/rules-check.mjs` 로 옮기고 `firebase.json` 은 TASK-0c 에 모았다.
- 정적 내보내기에서 `sitemap.ts`·`robots.ts`·`llms.txt/route.ts` 는 `export const dynamic = 'force-static'` 이 있어야 빌드된다.
- `SITE_URL` 기본값은 `https://gonggu-jangbu.web.app`(release.json `site`)이다. S6 가 `SDLC_SITE_URL` 로 실제 주소를 넣는다. V 줄에 환경값 접두를 쓰지 않는다.
- 남은 위험: 첫 화면 정적 본문이 200자에 못 미치면 `static_text_empty` 가 난다. 첫 화면의 처음 상태 글·① 단계 라벨·도움말·바닥 링크를 합쳐 200자 언저리다. 모자라면 승인된 문구 밖 글을 지어 넣지 말고 PR 에 `BLOCK_REASON=spec_gap` 으로 남긴다.
- 남은 위험: FAQPage JSON-LD 를 두지 않으므로 S6 가 `release.seo_faq` 기본값(true)으로 거르면 `faq_missing` 한 건이 남는다(INDEX N절 열린 점).
