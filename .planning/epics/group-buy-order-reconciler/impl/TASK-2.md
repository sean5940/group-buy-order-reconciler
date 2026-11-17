<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: group-buy-order-reconciler
task-id: TASK-2
input-docs:
  - .planning/epics/group-buy-order-reconciler/brief.md
  - .planning/epics/group-buy-order-reconciler/tasks/TASK-2.md
related:
  - .planning/epics/group-buy-order-reconciler/context/TASK-2.md
supersedes: null
superseded-by: null
---

# Impl: TASK-2 가격 안내·사전 등록·Firestore 규칙·SEO 파일·바닥 법적 링크(통합 흐름)

## 판정 요약

- 만드는 것: TASK-0a 스텁 몸을 채운다. 사전 등록 전송, Firestore 생성 전용 규칙과 확인 스크립트, UX-02 가격 안내 화면(폼·머리줄·두 목록·`pricing_view`), 바닥 법적 링크, SEO 파일(sitemap·robots·llms.txt·site-url), 두 페이지 메타데이터·`WebApplication` JSON-LD·og 이미지. 7개 batch, 커밋 7개.
- 지금 판정할 것: task V·brief·UX-02 와 다르게 가는 결정은 없다. 아래는 명세가 안 정한 곳을 채운 판단이다.
  1. batch 를 task 제안(3개)보다 잘게 7개로 나눴다. 제안 batch 1 은 전송 로직과 보안 규칙 두 책임이고 화면 batch 는 5파일·200줄을 넘는다.
  2. task 2절 밖 새 파일 셋: `components/preregister-state.ts`(+`.test.ts`, 화면 동작 판정 시험), `components/pricing-view-tracker.tsx`(`pricing/page.tsx` 는 `metadata` 를 내보내는 서버 페이지라 `pricing_view` 를 보낼 클라이언트 조각이 따로 필요), `lib/site-url.test.ts`. 하네스가 막을 때의 대안은 A2.
  3. UX-02 가 안 적은 동작(A6): 수신처 실패 문구에 `email_error` Key 를 돌려 쓴다 / 연결 없음 문구는 칸을 고쳐도 남는다 / 이메일 앞뒤 공백을 걷는다 / 머리줄 워드마크는 링크가 아닌 글자 / 폼에 `noValidate`.
  4. 메타데이터·`llms.txt`·JSON-LD 문구는 승인 문구가 없다. spec 5절 검색어 셋과 승인된 화면 문장만 써서 N절에 초안을 적었다. 보이는 화면 글은 승인 문구 밖에서 짓지 않는다.
- 남은 위험: (a) 첫 화면 정적 본문 200자(`static_text_empty`)는 합산 추정 250자라 빠듯하다. 모자라면 글을 짓지 않고 PR 에 `BLOCK_REASON=spec_gap`. (b) FAQPage JSON-LD 를 안 두므로 S6 가 `seo_faq` 기본값으로 걸면 `faq_missing` 한 건이 남는다(INDEX N절). (c) V1·V3·V5·V6 은 에뮬레이터·전체 빌드가 필요해 메인이 모든 batch 뒤 직접 돈다. 워커는 batch 마다 래퍼 게이트만 돈다. (d) 이 worktree 에 `ultra.config.json` 이 없어 게이트 명령은 읽지 않았다(TASK-1 과 같음). (e) 운영 Firestore 의 교차 출처 요청(CORS)은 에뮬레이터로만 확인된다. 운영은 S6 smoke 몫이다.

UX-02 대조: brief 4.2 의 상태 다섯(default·loading·error·offline·done)과 Key 9개를 1절 표로 구현 위치에 매핑했다. 빠진 Key 없음. 4.4 DESIGN.md 사본은 화면 batch(3·4·5)가 `design_md` 로 쓴다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 규칙 정본은 `context/TASK-2.md`(TC 원문·ADR-0001 2절·EVT-05·06)와 brief 4.2·4.4 다. 스텁 머리 주석의 「TASK-2 가 채운다」는 task 2절이 정본이라 이 task 가 채운다.
- A2: 새 파일 셋은 task 2절의 「추정」 영향 모듈 밖이다. 하네스가 막으면 `pricing-view-tracker` 는 `preregister-form.tsx` 의 두 번째 export 로, `preregister-state` 는 `submit.ts` 의 export 로 합친다. 시험 파일 둘은 합칠 수 없어 막히면 PR 에 `BLOCK_REASON=spec_gap`.
- A3: 컨테이너: `/pricing/` 는 새 화면이고 라우트(`app/pricing/page.tsx`)로 만든다. 대안은 `/` 위 모달, 바텀시트, `/` 안 접이 절이다. 배제 근거: ADR-0001 2절·spec 5절이 `/`·`/pricing/` 를 각각 색인 대상으로 두고, EVT-05 `trigger-path` 가 `/pricing/` 이며, TASK-1 `pricing_link` 가 `/pricing/` 로 이동하고, `seo_static` 의 페이지별 title·설명·`<h1>` 검사가 별도 문서를 전제한다. 모달·시트·접이 절이면 검색 노출·직접 열람·열람 지표 경로가 사라진다. 시안 헤더 모양은 근거로 쓰지 않았다.
- A4: `pricing/page.tsx` 는 서버 컴포넌트라 정적 본문(제목·두 목록·가격 안내 문장)이 서버에서 그려져 검색 엔진이 읽는다. 클라이언트는 `PricingViewTracker`(마운트 이펙트 한 번, `useRef` 로 개발 모드 이중 실행 방지)와 `PreregisterForm` 둘이다. `pricing_view` 는 열람마다 한 번이다(EVT-05).
- A5: 폼 흐름: 제출하면 `trim()` 한 값을 앱이 `isValidEmail` 로 먼저 본다. 틀리면 `submit` 을 안 부르고 `invalid`, 이메일 칸에 포커스(수신처 요청 0건, TC-008 나). 맞으면 `loading` 을 거쳐 `submit(value)` 결과로 `done`·`offline`·`failed`·`invalid` 로 간다. `submit` 이 던져도 `failed`. `ok` 일 때만 `track({ name: 'preregister_submit', params: {} })` 를 한 번 부른다(이메일은 어디에도 안 넣는다). 성공 뒤 폼이 사라져 두 번 낼 수 없다.
- A6: 명세 밖 판단: (a) 수신처 실패 문구는 UX-02 `error` 가 「같은 자리」 라고 해서 `email_error` Key·`role="alert"` 요소를 형식 오류와 돌려 쓴다(`aria-invalid` 는 형식 오류일 때만). (b) `offline` 은 칸을 고쳐도 남는다(「고치기 시작하면 지운다」 는 `error` 에만 적혀 있고 연결 여부는 안 바뀐다). (c) `submitPreregistration` 이 앞뒤 공백을 걷은 값으로 검사·전송하고 `done` 의 「등록한 주소」 도 그 값이다. (d) 워드마크는 동작이 안 적혀 `span`, 돌아가는 길은 `tool_link` 하나. (e) `<form noValidate>`: 켜 두면 `tc008@` 에서 submit 이벤트가 안 나고 브라우저 팝업이 `email_error` 를 대신한다.
- A7: `submit.ts` 정규식 `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`·254자와 `firestore.rules` 의 `matches`·`size()` 는 같은 규칙이어야 한다. 규칙은 전체 일치(RE2), 따옴표 안 백슬래시는 겹쳐 쓴다(N절). 어긋나면 앱은 통과시키고 규칙이 막아 `failed` 가 뜬다.
- A8: 바닥 링크는 `next/link` 에 `prefetch={false}`. `/privacy/`·`/operator/` 는 S6 가 만들 페이지라 지금 없고, 미리 읽기를 두면 없는 경로 요청이 매 화면 난다.
- A9: 전송은 `Content-Type: application/json` 이라 교차 출처 사전 요청이 난다. 에뮬레이터와 Google API 는 허용한다. 막히면 TC-008 이 `failed` 로 떨어져 V1 에서 드러난다.
- A10: og 이미지는 `apps/web/app/og.png/route.ts`(1200×630 PNG, 외부 요청 없음, Open Graph 가 SVG 를 잘 못 읽어 PNG)가 빌드 때 `out/og.png` 로 만든다. `force-static` 라우트에서 `next/og` 의 `ImageResponse` 로 도형만 그린다(글자 없음, 글꼴 요청 없음). 처음 계획은 `public/og.png` 를 저장소 밖 node 스크립트로 만드는 것이었으나 무인 세션에서 `node`·`python3` 임의 스크립트 실행이 권한으로 거부돼 바꿨다(메인 결정). 자식 페이지 `openGraph` 가 부모를 통째로 바꾸므로 두 페이지가 각자 완전한 `openGraph` 를 둔다.

UX-02 대조(Key 는 `data-ux-key={UX_KEYS.groupBuyOrderReconciler02<이름>}`):

| 영역(상태) | Key | 구현 위치 |
|---|---|---|
| 머리줄: 워드마크 글자, 「주문 정리로 돌아가기」(44px 이상, `/`) | `tool_link` | `pricing/page.tsx` |
| default: `<h1>` 「가격 안내」와 머리 문장 | `pricing_title` | `pricing/page.tsx` |
| default: 무료·구독 두 묶음을 hairline 으로 나눔(체크·더하기 아이콘 각 세 줄), 구독 아래 가격 안내 문장 | `free_title`, `paid_title` | `pricing/page.tsx` |
| default: 라벨·이메일 칸(`type=email`·`autoComplete=email`·자리표시)·도움말·주 버튼 | `email_input`, `submit_button` | `preregister-form.tsx` |
| loading: 읽기 전용 칸, 「등록하는 중」·눌림 막힘, `aria-busy`, 10초는 `submit.ts` | `submit_button` | `preregister-form.tsx`, `submit.ts` |
| error: 2px 오류 테두리(`Input` 의 `aria-invalid` 스타일)·경고 아이콘 + 문구 `role="alert"`·포커스 이동·고치면 지움, 수신처 실패는 같은 자리·입력값 유지 | `email_error` | `preregister-form.tsx`, `preregister-state.ts` |
| offline: 입력값 유지, 회색 상자 + 와이파이 끊김 아이콘 + 문구 `role="status"`, 버튼 눌림 | `offline_message` | `preregister-form.tsx` |
| done: 체크 아이콘 + 등록 완료 문구 `role="status"`, 등록한 주소, 보조 버튼 「주문 정리로 돌아가기」 | `done_message` | `preregister-form.tsx` |

문구는 brief 4.2 문구 표 23줄을 글자 그대로 쓴다. 색은 토큰 클래스만(`bg-card`·`bg-muted`·`text-muted-foreground`·`text-primary`·`text-status-unpaid`)이고 hex·`rgb(` 를 `.tsx`·`.ts`·`.mjs` 에 쓰지 않는다. 컴포넌트는 `ui/button`·`ui/input`·`ui/label`, 한 열 `max-w-160`·머리줄 `h-14`·`FOCUS_RING` 은 `ledger-tool.tsx` 모양을 따르되 그 파일은 고치지 않는다.

인수 시험(`pricing.spec.ts`·`privacy-analytics.spec.ts` TC-012·`support.ts`)이 쓰는 셀렉터 계약:

| 시험이 하는 일 | 구현이 맞출 것 | 파일 |
|---|---|---|
| `emailInput.fill`, `submitButton.click` | Key 가 `<input>`·`type="submit"` 버튼 자체에 달린다. 폼은 `noValidate` | preregister-form |
| `email_error` 문구, `done_message` 문구·`toHaveCount(0)` | 형식 오류일 때만 `email_error`, 완료 때만 `done_message` 가 DOM 에 있다 | preregister-form |
| TC-008 나: 수신처 요청 0건 | 형식이 틀리면 `submit` 을 안 부른다(A5) | preregister-form |
| `readPreregistrations`, smoke 「구독 출시 알림 받을 이메일」 | 본문 `fields.email`·`fields.source='pricing'`(stringValue), 라벨이 정적 HTML 에 나온다 | submit, preregister-form |
| TC-011·012: `pricing_view`·`preregister_submit` 각 한 번, `pricing_title` 보임 | 트래커 이펙트 한 번, 완료 뒤 `track` 한 번, `h1` 에 Key | pricing-view-tracker, preregister-form, pricing/page |

## 2. 영향 파일

신규 파일은 아직 없는 것이 정상이다. 수정 파일은 모두 Read 로 실재를 확인했다(스텁). qmd codebase 컬렉션은 결과 0건이라 경로는 Read·Glob 으로 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/preregister/submit.ts` | 수정 | `isValidEmail`·`preregisterUrl`·`submitPreregistration` 몸(시한·연결 없음·공백) | read |
| `apps/web/lib/preregister/submit.test.ts` | 신규 | 254자 경계·`tc008@`·환경 변수 주소·연결 없음·시한 시험 | read |
| `firestore.rules` | 수정 | 모두 거부 스텁을 `preregistrations` 생성 전용 규칙으로 | read |
| `apps/web/lib/preregister/rules-check.mjs` | 신규 | 에뮬레이터 REST 로 규칙이 막고 허용하는지 확인(앱이 import 안 함) | read |
| `apps/web/package.json` | 수정 | `test:rules` 스크립트 한 줄 | read |
| `apps/web/components/preregister-state.ts` | 신규 | 폼 단계 판정 순수 함수 | read |
| `apps/web/components/preregister-state.test.ts` | 신규 | 화면 동작 판정 시험 | read |
| `apps/web/components/preregister-form.tsx` | 수정 | UX-02 폼 전체(다섯 상태·Key·분석 이벤트) | read |
| `apps/web/components/pricing-view-tracker.tsx` | 신규 | `pricing_view` 를 열람마다 한 번 보내는 클라이언트 조각 | read |
| `apps/web/app/pricing/page.tsx` | 수정 | 머리줄·제목·두 목록·폼 조립(batch 4), 메타데이터(batch 7) | read |
| `apps/web/components/site-footer.tsx` | 수정 | `/privacy/`·`/operator/` 링크 | read |
| `apps/web/lib/site-url.ts` | 수정 | 끝 슬래시 정리와 주소 잇기 도우미 | read |
| `apps/web/lib/site-url.test.ts` | 신규 | 끝 슬래시·빈 값 시험 | read |
| `apps/web/app/sitemap.ts` | 수정 | `/`·`/pricing/` 두 주소 | read |
| `apps/web/app/robots.ts` | 수정 | 모두 허용 + `Sitemap:` 줄 | read |
| `apps/web/app/llms.txt/route.ts` | 수정 | 서비스 설명과 두 주소 | read |
| `apps/web/app/layout.tsx` | 수정 | `metadataBase`·title 틀 | read |
| `apps/web/app/page.tsx` | 수정 | `/` 메타데이터·og·`WebApplication` JSON-LD | read |
| `apps/web/app/og.png/route.ts` | 신규 | og 이미지를 빌드 때 만드는 force-static 라우트(A10) | read |

**손대지 말 것**: `components/ledger-tool.tsx`·`components/ledger/*`·`lib/analytics/*`(TASK-1, `track` 은 부르기만 한다), `firebase.json`(TASK-0c, 이미 `firestore.rules` 와 포트 8080 을 가리킨다), `e2e/`·`playwright.config.ts`·`test/fixtures/*`(QA 소유), `lib/ux-keys.ts`·`components/ui/*`·`app/globals.css`, `eslint.config.mjs`·`next.config.ts`·`vitest.config.ts`, `privacy/`·`operator/` 페이지(S6), 보이지 않는 FAQ JSON-LD.

## 3. Commit 로드맵

게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/group-buy-order-reconciler` 래퍼로만 돈다(시험 파일이 있으면 `--only <파일>`, 없으면 전체. `~` 는 글자 그대로). 래퍼가 lint·typecheck·test·build 를 돈다. 워커는 V1·V3·V5·V6 을 충족 판정으로 쓰지 않고 보고에 「메인 확인」 으로 적는다. 워커의 모든 응답에는 tool call 이 있어야 하고 「이제 ~하겠습니다」 단독 응답은 안 된다. 새 파일에 `localStorage`·`sessionStorage`·`indexedDB` 낱말을 쓰지 않고(주석 포함, `source-scan.test.ts` 가 `lib`·`components` 를 읽는다) 네트워크 낱말은 `lib/preregister/` 안에서만 쓴다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 사전 등록 전송 | `lib/preregister/submit.ts`, `lib/preregister/submit.test.ts` | `--only apps/web/lib/preregister/submit.test.ts` |
| 2 | Firestore 생성 전용 규칙과 확인 스크립트 | `firestore.rules`, `lib/preregister/rules-check.mjs`, `package.json` | 시험 파일 없음 → 전체 래퍼. 메인이 V3 |
| 3 | 사전 등록 폼(다섯 상태) | `components/preregister-state.ts`, `components/preregister-state.test.ts`, `components/preregister-form.tsx` | `--only apps/web/components/preregister-state.test.ts`. 메인이 TC-008 |
| 4 | 가격 안내 화면 조립과 열람 이벤트 | `components/pricing-view-tracker.tsx`, `app/pricing/page.tsx` | 전체 래퍼. 메인이 TC-011·012 |
| 5 | 바닥 법적 링크 | `components/site-footer.tsx` | 전체 래퍼. 메인이 `legal_link_missing` |
| 6 | 사이트 주소와 sitemap·robots·llms.txt | `lib/site-url.ts`, `lib/site-url.test.ts`, `app/sitemap.ts`, `app/robots.ts`, `app/llms.txt/route.ts` | `--only apps/web/lib/site-url.test.ts` |
| 7 | 두 페이지 메타데이터·JSON-LD·og 이미지 | `app/layout.tsx`, `app/page.tsx`, `app/pricing/page.tsx`, `public/og.png` | 전체 래퍼. 메인이 V5 |

batch 3 은 약 200줄 언저리다. 넘으면 `preregister-state.*` 를 앞 batch(3a)로 떼고 폼을 3b 로 한다. 스텁 `pricing/page.tsx` 가 이미 `<PreregisterForm />` 을 그려 batch 3 부터 `/pricing/` 에 폼이 보인다. batch 7 의 `og.png` 는 batch 시작에 N절 절차로 만든다.

커밋 메시지 초안과 시험 이름(`it` 제목):

1. `feat(web): 구독 출시 알림 이메일을 형식 확인 뒤 Firestore 로 보내고 연결 없음·시한 초과를 가른다`
   - 254자는 통과 255자는 거절 / `tc008@`·`a@b`·공백 든 값 거절 / 환경 변수가 비면 운영 주소 있으면 에뮬레이터 주소 / 형식 오류는 네트워크 없이 invalid_email(연결 없음과 겹쳐도 앞선다) / 연결이 없으면 offline / 성공이면 ok·본문은 email·source 만 / 앞뒤 공백을 걷는다 / 거절 응답·예외·시한 초과는 failed
2. `feat(rules): preregistrations 에 생성만 허용하고 나머지는 막는 규칙과 확인 스크립트를 둔다`
   - 시험 파일 없음. 스크립트가 케이스별로 출력: 정상 생성 200 / 키 하나 더·이메일 꼴 아님·`source` 가 pricing 아님·255자·`source` 없음·목록 읽기·문서 읽기·수정·삭제 403
3. `feat(web): 가격 안내 이메일 폼이 형식 오류·연결 없음·실패·완료를 보이고 완료 때 등록 이벤트를 보낸다`
   - 결과마다 다음 단계가 정해진다 / 등록하는 중과 완료 뒤에는 다시 제출하지 못한다 / 칸을 고치면 형식 오류·수신처 실패는 지워지고 연결 없음·완료는 남는다
4. `feat(web): 가격 안내 화면에 머리줄과 무료·구독 기능 목록을 두고 열람 이벤트를 한 번 보낸다`
5. `feat(web): 첫 화면과 가격 안내 바닥에 개인정보처리방침·운영자 정보 링크를 둔다`
6. `feat(web): sitemap·robots·llms.txt 를 사이트 주소로 만든다` — 끝 슬래시를 걷는다 / 빈 값과 undefined 는 기본 주소 / 경로를 이을 때 슬래시가 겹치지 않는다
7. `feat(web): 두 페이지에 제목·설명·Open Graph 와 WebApplication JSON-LD 를 더한다`

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3, 4 | integration | `pricing.spec.ts` TC-008(batch 3 뒤)·TC-011, `privacy-analytics.spec.ts` TC-012(batch 4 뒤). 마지막에 메인이 CIC-0005 명령으로 TC-001~012(TASK-1 TC 회귀 포함) | 저장소 루트에서 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`(CIC-0005 명령) 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-001~TC-012 가 모두 passed 다(TC-008·011·012 는 이 task 몫, 나머지는 회귀 확인. integration 층. TC-012 는 가격 안내 화면이 있어야 통과해 TASK-1 에서 옮겨 왔다). |
| V1 | 3 | unit | `preregister-state.test.ts`: 결과→단계, 제출 중·완료 뒤 재제출 막기, 고치면 지워지는 오류 종류 | 저장소 루트에서 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`(CIC-0005 명령) 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-001~TC-012 가 모두 passed 다(TC-008·011·012 는 이 task 몫, 나머지는 회귀 확인. integration 층. TC-012 는 가격 안내 화면이 있어야 통과해 TASK-1 에서 옮겨 왔다). |
| V2 | 1 | unit | `submit.test.ts`: 254·255자, `tc008@`, 환경 변수 빈 값·있는 값 주소, `isOnline` 거짓 → offline, 응답 없는 `fetchImpl` + 작은 `timeoutMs` → failed, 형식이 연결 확인보다 앞 | `isValidEmail`·`preregisterUrl`·`submitPreregistration` 단위 시험이 통과한다: 254자 초과·`tc008@` 거부, `PREREGISTER_EMULATOR_HOST` 가 비면 운영 주소(`https://firestore.googleapis.com/v1/projects/gonggu-jangbu-sean5940/databases/(default)/documents/preregistrations`), `isOnline` 이 거짓이면 `'offline'`, `timeoutMs` 안에 응답이 없으면 `'failed'`. 명령: `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 종료 코드 0. |
| V3 | 2 | integration | `node lib/preregister/rules-check.mjs` 를 에뮬레이터 안에서. 정상 생성 200(대조군: 이게 200 이 아니면 모두 거부 스텁인 채라 나머지 403 도 못 믿는다), 키 하나 더·이메일 꼴 아님·`source` 가 `pricing` 아님·목록 읽기·삭제 403, 추가로 255자·`source` 없음·문서 읽기·수정 403 | 보안 규칙이 에뮬레이터에서 막는다. 저장소 루트에서 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:rules"` 가 종료 코드 0 이다. `test:rules` 는 이 task 가 더하는 스크립트 `node lib/preregister/rules-check.mjs` 다. 스크립트는 `.test.ts` 가 아니라 `test` 스크립트(CIC-0003)의 vitest 에 잡히지 않는다. 스크립트는 인증 없는 REST 요청(`http://127.0.0.1:8080/v1/projects/demo-gonggu-jangbu/databases/(default)/documents/preregistrations`)에 대해 `email`·`source` 만 든 문서 생성은 200, 키 하나 더 든 생성·이메일 꼴 아닌 생성·`source` 가 `pricing` 이 아닌 생성·목록 읽기·삭제는 403 임을 보고, 하나라도 다르면 그 경우를 출력하고 종료 코드 1 로 끝난다. |
| V4 | 1~7 | static | 매 batch 래퍼 게이트의 `build`. batch 7 뒤 `out/og.png`·`sitemap.xml`·`robots.txt`·`llms.txt`·`pricing/index.html` 이 생겼는지 본다 | `npm --prefix apps/web ci && npm --prefix apps/web run build` 가 종료 코드 0 이다(release.json `build.command`, `ultra.config.json` gates 마지막 줄). |
| V5 | 5, 6, 7 | static | V4 뒤 메인이 `seo_static.py` 를 돈다. 코드별 해소: `legal_link_missing`(5), `sitemap_*`·`robots_*`·`llms_missing`(6, 입력 경계는 `site-url.test.ts`), `title_*`·`description_missing`·`og_missing`·`jsonld_missing`·`page_*`(7), `static_text_empty`(첫 화면 글자 수) | V4 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://gonggu-jangbu.web.app --no-faq` 가 찾는 것이 0건이다(`legal_link_missing`·`page_title_duplicate`·`page_description_duplicate`·`page_h1_not_one`·`static_text_empty` 포함). `--no-faq` 는 INDEX N절 FAQ 열린 점 때문이다. |
| V6 | 3, 4, 5, 7 | static | 화면 batch 뒤 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web`. 판정은 마지막에 메인이 한다 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다(위반 0건). |
| V7 | 1~7 | static | 매 batch 래퍼의 `npm --prefix apps/web run lint`·`typecheck`(`rules-check.mjs` 도 lint 대상) | `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다. |

## 5. 리스크·트레이드오프

- 규칙과 앱이 같은 이메일 규칙을 두 곳에 쓴다(A7). 대응: batch 2 스크립트가 정상 꼴과 `tc008@` 류를 규칙에 직접 넣어 본다. 정규식을 고치면 두 곳과 시험을 함께 고친다. 규칙 문자열이 따옴표·백슬래시에서 어긋나 정상 이메일도 막으면 정상 생성 200 대조군이 403 으로 드러난다.
- 에뮬레이터가 `firestore.rules` 를 읽는지는 `firebase.json`(TASK-0c)에 달렸다. Read 로 `"rules": "firestore.rules"` 를 확인했고 그 파일은 안 고친다.
- 교차 출처 사전 요청(A9)은 TC-008 이 에뮬레이터로 본다. `text/plain` 으로 바꿔 피하는 것은 Firestore 가 본문을 JSON 으로 못 읽을 수 있어 하지 않는다.
- `pricing_view` 이중 발사: `useRef` 가드. TC-011 은 운영 빌드(`out/`)라 한 번 마운트다.
- `static_text_empty`: 서버 렌더 글(h1 17자·안내 40자·개인정보 안내 30자·머리줄·① 단계 라벨·도움말·붙여 넣기·상품표 라벨·바닥 링크)을 세면 250자 안팎이다. batch 7 뒤 메인이 V5 로 잰다. 모자라면 글을 짓지 않고 `BLOCK_REASON=spec_gap`.
- `og:image` 는 확장자 파일이라 `trailingSlash: true` 에서도 슬래시가 안 붙는다고 보나, batch 7 뒤 `out/index.html` 의 `og:image` 가 `https://gonggu-jangbu.web.app/og.png` 인지 읽어 확인한다.
- `rules-check.mjs` 의 `process`·`fetch` 가 `no-undef` 에 걸리면 파일 머리에 `/* global fetch, process */`(설정은 안 고친다).
- 에뮬레이터 8080·4400 포트 점유(TASK-0d·TASK-1 에서 반복)는 에뮬레이터를 메인이 마지막에만 돌려 피한다.
- 트레이드오프: 규칙 시험을 `.test.ts` 가 아닌 `.mjs` 로 둔다(task 2절). `test` 스크립트의 vitest 에 에뮬레이터 의존이 섞이지 않는 대신 규칙 회귀는 `test:rules` 를 부르는 쪽에 달려 있다.
- 공용 심볼 fan-in: 바뀌는 export 는 `SITE_URL`(유지, 도우미 추가), `submitPreregistration`·`isValidEmail`·`preregisterUrl`(시그니처 유지, 몸만), `PreregisterForm`(props 유지), `SiteFooter`. Read 로 센 사용처는 `sitemap.ts`·`pricing/page.tsx`·`layout.tsx` 각 하나로 5 미만이고 호환된다. graphify skip 사유: 이 세션에서 graphify MCP 연결이 닫혀 있고 qmd codebase 컬렉션이 0건이라 대조군 호출을 못 했다. caller 수는 Read 결과이고 확정 근거가 아니다. typecheck 가 호환을 한 번 더 본다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — 비어 있다는 것 자체가 미실행 신호다.
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · unit apps/web/lib/preregister/submit.test.ts (254·255자, `tc008@`, 환경 변수 빈 값·있는 값 주소, 연결 없음 offline, 시한 초과 failed, 형식이 연결 확인보다 앞). V4·V7 충족 · 래퍼 전체 lint·typecheck·test·build green | skip: graphify MCP 연결이 닫혀 있어 호출 못 함(CONNECTION_CLOSED). 바뀐 export 는 시그니처를 유지한 몸 채우기뿐이고 Read 로 센 사용처는 아직 없다(폼은 batch 3). 확정 근거 아님, typecheck 가 호환을 봤다 | 판별자: `EMAIL_MAX_LENGTH` 254 를 255 로, `email.trim()` 을 `email` 로 잠시 바꿔 `--only` 실행. 두 변이 모두 red(255자 거절·공백 걷기 시험 2건 실패). 되돌린 뒤 green | 테스트: apps/web/lib/preregister/submit.test.ts ← V2 — 케이스 12개 / 경계값 4(254·255자, 형식 거절 값, 시한 초과)·단위 변환 0·판정 순서 2(형식이 연결 확인보다 앞, 연결 없음이 전송보다 앞)·null 빈값 3(환경 변수 빈 값·있는 값, 공백 걷기)·화면 동작 0 = 9<br>테스트 이름: 제목 12개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 12개 = 케이스 12개, 종류 밖 3개(성공 본문, 거절 응답 failed, 전송 예외 failed)는 V2 가 직접 부른 응답 분기라 유지. 예외 failed 는 거절 응답 failed 와 같은 방향이라 중복 후보지만 try/catch 를 지우는 변이를 이 케이스만 잡아 남겼다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 not-yet · integration `node lib/preregister/rules-check.mjs` 를 에뮬레이터 안에서 돌려야 충족. 워커는 에뮬레이터를 안 돌렸고 메인이 `test:rules` 로 확인한다(대기 V3). 규칙 문법은 에뮬레이터가 처음 판정한다. V4·V7 충족 · 래퍼 전체 lint(`rules-check.mjs` 포함)·typecheck·test·build green | skip: graphify MCP 연결이 닫혀 있어 호출 못 함(CONNECTION_CLOSED). export 심볼 변경 없음(규칙 파일·스크립트·package.json 한 줄) | 안 돌림: 판별자인 에뮬레이터 실행이 메인 몫이다. 메인이 `firestore.rules` 를 스텁(모두 거부)으로 되돌려 정상 생성이 200 이 아닌지 보면 대조군이 된다 | 테스트: 미작성 — 시험 파일 없음. 규칙 판정은 `.test.ts` 가 아니라 에뮬레이터 확인 스크립트 `rules-check.mjs`(task 2절·V3)가 맡고 vitest 에 에뮬레이터 의존을 섞지 않는다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 unit 충족 · unit apps/web/components/preregister-state.test.ts (결과별 다음 단계, 형식 오류면 보내지 않음, 등록하는 중·완료 뒤 제출 무시, 칸을 고치면 형식 오류·수신처 실패만 지움). V1 integration(TC-008) not-yet · 메인 확인(에뮬레이터 인수 시험). V4·V7 충족 · 래퍼 전체 lint·typecheck·test·build green. V6 not-yet · 메인 확인(ui_lint) | skip: graphify MCP 연결이 닫혀 있어 호출 못 함(CONNECTION_CLOSED). `PreregisterForm` props 는 그대로이고 새 export(`submitAction`·`stageAfterResult`·`stageAfterEdit`·`PreregisterStage`)는 폼 한 곳만 쓴다. Read 로 센 `PreregisterForm` 사용처는 `pricing/page.tsx` 하나. 확정 근거 아님, typecheck 가 호환을 봤다 | 판별자: `submitAction` 의 무시 조건에서 `done` 을 빼고, `stageAfterEdit` 의 지움 조건에서 `failed` 를 빼서 `--only` 실행. 두 변이 모두 red(시험 2건 실패). 되돌린 뒤 green | 테스트: apps/web/components/preregister-state.test.ts ← V1 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4<br>테스트 이름: 제목 4개 대조, 걸린 것 없음. 3절 초안 「결과마다 다음 단계가 정해진다」 → 「수신처가 성공을 돌려주면 완료, 연결 없음이면 연결 없음, 실패면 수신처 실패 단계가 된다」(결과를 제목에 적었다)<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V1·화면 동작 대응. 초안 셋째 제목의 「완료는 남는다」 는 완료 뒤 칸이 사라져 고칠 수 없어 뺐고, TC-008 나(형식 오류면 수신처 요청 0건)의 판정을 케이스로 더했다. 부정 단언마다 양성 대조(앞뒤 공백 든 맞는 주소는 send, 연결 없음 뒤는 send, 연결 없음은 남음)를 짝으로 뒀다<br>주석 문체: preregister-state.ts:1 「preregister-form.tsx 는 여기서 정한 단계대로 그린다」(파일을 주어로 세움) → 「화면은 preregister-form.tsx 에 있다」. 그 밖 직역·의인화·자리 0건 |
| 4 | V1 integration(TC-011·012) not-yet · 메인 확인(에뮬레이터 인수 시험). V4·V7 충족 · 래퍼 전체 lint·typecheck·test·build green, 빌드한 `out/pricing/index.html` 에 `<h1>` 하나·`pricing_title` Key·두 목록 문구·가격 안내 문장·이메일 라벨·`noValidate` 가 들어간 것을 grep 으로 확인. V6 not-yet · 메인 확인(ui_lint) | skip: graphify MCP 연결이 닫혀 있어 호출 못 함(CONNECTION_CLOSED). 새 export `PricingViewTracker` 는 `pricing/page.tsx` 한 곳만 쓰고 기존 export 시그니처 변경 없음 | 안 돌림: 시험 파일이 없다. 판별자는 TC-011 의 `pricing_view` 한 번 단언과 TC-012 의 동의 거절 뒤 이벤트 0건이고 메인이 V1 로 돈다 | 테스트: 미작성 — `pricing_view` 를 보낼지는 test-conventions 「쓰지 않는 것」 의 분석 이벤트 송신 확인이고, 페이지 조립은 문구·목록을 그리는 렌더 결과 자체라 단언 대상이 아니다. 동작은 TC-011·012(integration)가 확인한다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V5(`legal_link_missing`) not-yet · 메인 확인(`seo_static.py`). 빌드한 `out/index.html`·`out/pricing/index.html` 둘 다에 `href="/privacy/"`·`href="/operator/"` 가 있는 것을 grep 으로 확인. V4·V7 충족 · 래퍼 전체 lint·typecheck·test·build green. V6 not-yet · 메인 확인(ui_lint) | skip: graphify MCP 연결이 닫혀 있어 호출 못 함(CONNECTION_CLOSED). `SiteFooter` 는 props 없음 그대로이고 반환 타입만 `JSX.Element \| null` 에서 `JSX.Element` 로 좁혔다. Read 로 센 사용처는 `layout.tsx` 하나 | 안 돌림: 시험 파일이 없다. 판별자는 메인이 도는 `seo_static.py` 의 `legal_link_missing` 이다 | 테스트: 미작성 — 결함 종류 다섯 중 어느 것도 바꾸지 않았다. 판정 없이 고정 링크 둘을 그린다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V5(`sitemap_*`·`robots_*`·`llms_missing`) not-yet · static 메인 확인(`seo_static.py` 는 batch 7 뒤 한 번에 돈다). 빌드한 `out/sitemap.xml` 에 `/`·`/pricing/` 두 loc(기본 주소 시작), `out/robots.txt` 에 `Sitemap:` 줄, `out/llms.txt` 에 두 주소가 든 것을 Read 로 확인. V4·V7 충족 · 래퍼 전체 lint·typecheck·test·build green(`GATE_VERIFY_RESULT=green`) | skip: graphify MCP 연결이 닫혀 있어 호출 못 함(CONNECTION_CLOSED). `SITE_URL` 은 정의를 바꿨을 뿐 이름·타입 유지, 새 export `normalizeSiteUrl`·`siteUrl` 추가. Read 로 센 `SITE_URL` 사용처는 `sitemap.ts`·`layout.tsx`(batch 7 에서 바뀜)·`pricing/page.tsx` 라 5 미만. 확정 근거 아님, typecheck 가 호환을 봤다 | 판별자: 끝 슬래시 걷기(`/\/+$/` 제거)와 경로 앞 슬래시 정리(`/^\/+/` 를 `/^\//` 로)를 잠시 바꿔 `--only` 실행. 시험 4건 red(`//pricing/` 중복 슬래시 포함). 되돌린 뒤 green | 테스트: apps/web/lib/site-url.test.ts ← V5 — 케이스 4개 / 경계값 3(끝 슬래시·공백 걷기, 끝 슬래시 든 기준 주소에 앞 슬래시 경로 잇기, 앞 슬래시가 없거나 여럿인 경로 잇기)·단위 변환 0·판정 순서 0·null 빈값 1(undefined·빈 값·공백·슬래시뿐이면 기본 주소)·화면 동작 0 = 4<br>테스트 이름: 제목 4개 대조, 걸린 것 없음. 3절 초안 셋과 달리 경로 잇기를 둘로 나눴다(앞 슬래시가 있을 때와 없거나 여럿일 때)<br>케이스 판단: 시나리오 5개 = 케이스 4개, 1개 삭제 — 「정상 주소는 그대로 남는다」 는 경로 잇기 시험이 같은 변이(정상 주소를 바꾸는 변이)를 잡아 중복이라 지웠다. 나머지는 모두 V5 의 `sitemap_base_mismatch`·입력 경계 대응. 환경 변수에 따른 `siteUrl` 은 `vi.stubEnv` + 모듈 다시 불러오기로 읽었고 대체한 협력자 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V5(`title_*`·`description_missing`·`og_missing`·`jsonld_missing`·`page_*`·`static_text_empty`) static 충족 · 래퍼 전체 green 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://gonggu-jangbu.web.app --no-faq` 가 `RESULT tool=seo_static rc=0 errors=0 warnings=0`(`--service-name` 옵션은 이 스크립트에 없다). `out/index.html`·`out/pricing/index.html` 의 title(카톡 주문 정리와 공구 입금 확인 / 가격 안내 | 공구장부)·description·og:title·og:description·og:image(`https://gonggu-jangbu.web.app/og.png`)·canonical 이 서로 다르게 들어갔고 `/` 에 `WebApplication` JSON-LD 가 있다. `out/og.png` 가 생겼고 Read 로 열어 1200×630 도형(바탕·카드·막대·가로줄 넷·두 줄 밑줄)을 확인했다. 색은 `hsl(...)` 쉼표 표기가 satori 에서 제대로 읽혔다. V4·V7 충족 · 래퍼 전체 lint·typecheck·test·build green(`GATE_VERIFY_RESULT=green`). V6 not-yet · 메인 확인(`ui_lint.py apps/web` 는 출력 없이 끝났다) | skip: graphify MCP 연결이 닫혀 있어 호출 못 함(CONNECTION_CLOSED). 바뀐 export 는 없다(`metadata` 는 페이지 규약 export 이고 `og.png/route.ts` 의 `GET`·`dynamic` 은 신규 라우트 규약 export). 확정 근거 아님, typecheck 가 호환을 봤다 | 판별자: `/` 의 `description` 줄을 잠시 지워 래퍼 빌드 뒤 `seo_static.py` 를 돌리니 `ERROR description_missing index.html:0` 으로 red(rc=1). 되돌린 뒤 전체 래퍼 green, seo_static rc=0 | 테스트: 미작성 — 시험 파일 없음. 결함 종류 다섯 중 어느 것도 바꾸지 않았다(고정 문자열 메타데이터와 도형 그리기). 판별은 빌드 산출물을 읽는 `seo_static.py`(V5)가 맡는다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 게이트: 이 worktree 에 `ultra.config.json` 이 없어 래퍼 안 명령은 읽지 않았다. `--only` 가 종료 코드 2 를 내면 같은 파일을 `npm --prefix apps/web test -- <경로>` 로 돌리고 보고한다.
- 메인이 마지막에 도는 것: 루트에서 V3 명령, 루트에서 CIC-0005 명령(V1), 빌드 뒤 V5, `ui_lint.py`(V6). 에뮬레이터 주소 없는 운영 꼴 빌드도 한 번 해서 `out/` 안에 `127.0.0.1:8080` 이 없는지 본다.
- 규칙 초안(`firestore.rules`, 정확한 문법은 에뮬레이터가 판정한다): `match /preregistrations/{id}` 에 `allow create: if` 키가 `hasOnly(['email','source'])` 이고 `hasAll` 이며, `email is string`, `email.size() <= 254`, `email.matches('^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$')`(따옴표 안 백슬래시를 겹쳐 쓴다), `source == 'pricing'`(모두 `request.resource.data` 기준). `allow read, update, delete: if false`. 스텁의 `{document=**}` 전부 거부 묶음은 그대로 둔다.

- `submit.ts` 요지: 주소는 `process.env.PREREGISTER_EMULATOR_HOST`(구조 분해 없이 그대로 읽어야 Next `env` 치환이 먹는다)가 있으면 `http://<host>/v1/projects/demo-gonggu-jangbu/databases/(default)/documents/preregistrations`, 비면 운영 주소(V2). 순서는 `trim` → 형식 거짓이면 `'invalid_email'` → `isOnline()` 거짓이면 `'offline'` → `POST`(JSON 본문 `{fields:{email:{stringValue},source:{stringValue:'pricing'}}}`). 시한은 `AbortController` + `Promise.race`(응답 없는 가짜 `fetchImpl` 도 끝나게 abort 에만 기대지 않는다). 응답 `ok` 면 `'ok'`, 그 밖과 예외는 `'failed'`. 시험은 `vi.stubEnv`, `timeoutMs` 20ms 안팎.
- `rules-check.mjs` 요지: 호스트는 `FIRESTORE_EMULATOR_HOST` 또는 `127.0.0.1:8080`. 케이스마다 `이름: 기대 / 실제` 를 출력하고 하나라도 다르거나 에뮬레이터에 못 닿으면 종료 코드 1. 정상 생성 응답의 문서 이름을 수정·삭제 케이스에 쓴다. `Authorization` 헤더는 보내지 않는다(`Bearer owner` 는 규칙을 건너뛴다).
- 메타데이터 초안(워커가 확정하되 이 범위 안에서):
  - layout: `metadataBase: new URL(SITE_URL)`, `title: { default: '공구장부', template: '%s | 공구장부' }`.
  - `/`: title `카톡 주문 정리와 공구 입금 확인`, description `공구 정산이 막막할 때 카톡 대화 내보내기 txt 와 상품표로 사람별 주문표를 만들고, 은행 거래내역으로 공구 입금 확인까지 해요. 파일은 이 브라우저 안에서만 읽어요.`, canonical `/`.
  - `/pricing/`: title `가격 안내`, description `공구 정산, 공구 입금 확인, 카톡 주문 정리 기능을 지금은 모두 무료로 써요. 구독 출시 알림은 이메일로 받을 수 있어요.`, canonical `/pricing/`.
  - 두 페이지 `openGraph`: `title`(위 title + ` | 공구장부`), `description`, `url`, `siteName: '공구장부'`, `locale: 'ko_KR'`, `type: 'website'`, `images: [{ url: '/og.png', width: 1200, height: 630, alt: '공구장부' }]`. 두 페이지 title·description 은 서로 달라야 하고 제목·설명 합쳐 spec 5절 검색어 셋이 모두 든다.
  - JSON-LD(`/` 만, `script type="application/ld+json"`, `JSON.stringify` 결과의 `<` 는 유니코드 이스케이프(백슬래시 + u003c)로 바꿔 넣는다): `@type` `WebApplication`, `name` `공구장부`, `url` `siteUrl('/')`, `description`(위 `/` 설명), `inLanguage` `ko`, `applicationCategory` `BusinessApplication`, `operatingSystem` `Any`, `offers` 는 `Offer`·`price` `0`·`priceCurrency` `KRW`(「지금 있는 기능을 모두 무료」 는 승인 문장). FAQPage 는 두지 않는다.
  - `llms.txt`: `# 공구장부`, 한 줄 설명(첫 화면 `h1` 과 개인정보 안내 승인 문장을 그대로), `## 화면` 아래 두 주소와 한 줄씩. `Content-Type: text/plain; charset=utf-8` 유지.
  - `sitemap.ts`: `siteUrl('/')`·`siteUrl('/pricing/')`(`lastModified` 는 빌드마다 바뀌어 뺀다). `robots.ts`: 기존 규칙에 `sitemap: siteUrl('/sitemap.xml')`.
  - `site-url.ts`: 순수 함수 `normalizeSiteUrl(raw: string | undefined): string`(앞뒤 공백·끝 슬래시를 걷고 빈 값·undefined 면 `https://gonggu-jangbu.web.app`), `siteUrl(path: string): string`(앞 슬래시 하나만 두고 잇는다), `SITE_URL = normalizeSiteUrl(process.env.SDLC_SITE_URL)`.
- og 이미지(batch 7, 저장소 밖 임시 스크립트): `/tmp/make-og.mjs` 가 Node `zlib.deflateSync` 로 1200×630 8비트 RGB PNG 를 만든다(서명, `IHDR`, 줄마다 필터 바이트 0 을 붙인 `IDAT`, `IEND`. CRC 는 `zlib.crc32` 또는 직접 표). 글자 없이 DESIGN.md 색을 숫자 RGB 로 쓴다: canvas 라이트 바탕, hairline 가로줄 몇 개, 아래쪽 primary 색 굵은 줄 둘(합계 아래 두 줄 밑줄 모티프). 만든 뒤 `Read` 로 열어 그림을 보고 파일 크기와 1200×630 을 보고에 적는다. Node 를 못 돌리면 SVG 로 대신하지 말고 중단해 보고한다.
- 마크업·훅: `pricing/page.tsx` 는 `<header>`·`<main>` 을 직접 그리고 `SiteFooter` 는 레이아웃이 그린다. `<h1>` 은 「가격 안내」 하나다. `react-hooks/set-state-in-effect` 때문에 폼 상태는 이벤트 핸들러에서만 바꾸고 포커스도 핸들러에서 `ref.current?.focus()` 로 옮긴다. 아이콘은 `lucide-react` 의 `Check`·`Plus`·`TriangleAlert`·`WifiOff` 이고 이름이 없으면 typecheck 가 알려 준다.
