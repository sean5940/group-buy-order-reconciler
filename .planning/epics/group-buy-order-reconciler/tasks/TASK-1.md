<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: group-buy-order-reconciler
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-group-buy-order-reconciler-001, REQ-group-buy-order-reconciler-002, REQ-group-buy-order-reconciler-003, REQ-group-buy-order-reconciler-004, REQ-group-buy-order-reconciler-005, UX-group-buy-order-reconciler-01]
decided-by: [ADR-0001, UXDR-0001]
tested-by: [TC-group-buy-order-reconciler-001, TC-group-buy-order-reconciler-002, TC-group-buy-order-reconciler-003, TC-group-buy-order-reconciler-004, TC-group-buy-order-reconciler-005, TC-group-buy-order-reconciler-006, TC-group-buy-order-reconciler-007, TC-group-buy-order-reconciler-009, TC-group-buy-order-reconciler-010]
input-docs:
  - .planning/epics/group-buy-order-reconciler/brief.md
related:
  - .planning/epics/group-buy-order-reconciler/context/TASK-1.md
supersedes: null
superseded-by: null
---

# TASK-1: 정리 도구 화면(주문표·확인 필요·CSV·입금 대조·손으로 잇기)과 분석·동의

## 1. 목적

정리 도구(`/`, UX-01) 한 화면의 세 단계를 만든다. 대화 txt 와 상품표로 사람별 주문표·옵션별 발주 수량·확인 필요를 보이고, CSV 를 내려주고, 거래내역으로 주문과 입금을 네 갈래로 나누고 주인 없는 입금을 손으로 잇는다. 분석 이벤트와 쿠키 동의 배너도 이 task 가 만든다. 파일 내용은 어떤 네트워크 요청에도 싣지 않는다.

- 연결되는 brief 능력: REQ-001~005, UX-01, UXDR-0001, ADR-0001 2절(처리 흐름·해석 규칙·대조 규칙·CSV·네트워크 경계·분석)
- 끝나면: 주최자가 카톡 대화와 상품표로 주문표를 만들어 내려받고 거래내역으로 입금을 확인한다. 동의한 사용자만 정해진 매개변수의 이벤트를 보낸다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 순수 함수: `apps/web/lib/chat/`, `apps/web/lib/products/`, `apps/web/lib/orders/`, `apps/web/lib/export/`, `apps/web/lib/bank/`, `apps/web/lib/reconcile/`(각 디렉토리 옆에 vitest 단위 시험 `*.test.ts`)
  - 분석·동의: `apps/web/lib/analytics/events.ts`·`consent.ts`·`ga4.ts`(와 단위 시험), `apps/web/components/consent-banner.tsx`
  - 화면: `apps/web/components/ledger-tool.tsx`(UX-01 의 모든 Key 요소. 머리줄 워드마크와 `pricing_link`, 페이지 제목 `<h1>` 하나 포함)와 그 화면만 쓰는 하위 컴포넌트 `apps/web/components/ledger/`
- 규칙은 `context/TASK-1.md` 의 ADR-0001 2절 사본과 화면 명세 UX-01 이 정본이다. 테스트 계획 N절 가정대로 옵션이 빈 상품표 행은 「옵션만으로 상품 찾기」 에 쓰지 않는다.
- 이벤트: `chat_parsed`(처리가 끝날 때마다 한 번. 상품표 오류로 대화를 읽기 전에 멈추면 보내지 않는다), `order_sheet_download`, `reconcile_complete`(같은 주문표에서 처음 한 번만), `bank_parse_failed`. 매개변수는 analytics-spec 1절 고정 값뿐이다. `track` 은 동의가 `accept` 이고 측정 ID 가 있을 때만 gtag(`window.dataLayer.push(arguments)`)로 보낸다. 동의 전·거절 뒤에는 gtag 스크립트를 넣지 않는다.
- 동의 배너는 `layout.tsx` 가 이미 그린다(TASK-0a). 이 task 는 `consent-banner.tsx` 의 몸만 채운다. 수락·거절 버튼은 `data-sdlc-consent="accept"`·`"reject"` 를 함께 단다.
- 명시적 제외: 가격 안내 화면·사전 등록(`lib/preregister/`, `components/preregister-form.tsx`, `app/pricing/`), `app/layout.tsx`·`app/page.tsx` 의 메타데이터·JSON-LD, sitemap·robots·llms, 바닥 링크(`components/site-footer.tsx`), `firestore.rules`(모두 TASK-2). 인수 시험 파일(`apps/web/e2e/`)과 표본 파일은 고치지 않는다.
- 건드리면 회귀 나는 것: `lib/ux-keys.ts`(TASK-0a 완성본), `eslint.config.mjs` 의 네트워크 경계 규칙, `app/globals.css` 토큰.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 없음(GA4 측정 ID 는 빌드 환경 변수로만 받는다)

## 4. 검증 기준

- [ ] V1: 저장소 루트에서 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`(CIC-0005 명령) 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-001·002·003·004·005·006·007·009·010 의 시험이 모두 passed 다(integration 층). TC-012 는 가격 안내 화면(`pricing_title`, TASK-2 산출)을 단언하므로 TASK-2 V1 이 판정한다.
- [ ] V2: 단위 시험이 표본 파일로 테스트 계획 1절 기대값을 낸다. `buildOrderSheet(parseKakaoChat(chat-android.txt), products.txt)` 의 주문자·품목 행·합계·옵션별 수량·확인 필요 3건(사유 `unknown_product`·`no_quantity`·`change_or_cancel`)이 1절 표와 같고 `chat-ios.txt` 도 같은 결과다. `reconcile` 결과가 1절 기대 대조 결과와 같다. `orderSheetCsv` 가 `﻿` 로 시작하고 CRLF 이며 TC-004 의 첫 묶음과 글자까지 같다. `decodeBankFile` 이 EUC-KR 바이트를 `bank.csv` 와 같은 글로 읽는다. 명령: `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 종료 코드 0.
- [ ] V3: `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다.
- [ ] V4: `grep -rnE "\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b" apps/web/lib/chat apps/web/lib/products apps/web/lib/orders apps/web/lib/export apps/web/lib/bank apps/web/lib/reconcile apps/web/components/ledger-tool.tsx apps/web/components/ledger` 결과가 0줄이고, `grep -rnE "localStorage|sessionStorage|indexedDB" apps/web/lib apps/web/components` 결과가 `apps/web/lib/analytics/consent.ts` 줄뿐이다.
- [ ] V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다(위반 0건).

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/firebase-gcp.md
- 정본 사본: `context/TASK-1.md`(이 task 의 TC 원문, 테스트 계획 1·4절, ADR-0001 2·6절, analytics-spec 1·2절, UX-01 3·4절 문구와 Key).
- 화면 문구는 UX-01 「보이는 문구」 표 글자 그대로 쓴다. 금액은 `Intl.NumberFormat('ko-KR')` 뒤에 「원」, 숫자 열은 `tabular-nums`·오른쪽 정렬, 합계 아래 `3px double` 밑줄(DESIGN.md, brief 4.4 사본).
- `<h1>` 은 페이지 제목 「카톡 공구 주문 정리와 입금 확인」 하나다. TASK-2 의 SEO 검사(`page_h1_not_one`)가 페이지마다 h1 하나를 본다.
- 이 task 를 끝낼 때 ui-quality 5절 출시 전 확인(375·1280 폭, 다크, 키보드, 동작 줄이기)을 `web_shot.py` 로 찍어 PR 에 붙인다.
- 2026-11-17 수리: TC-012 를 tested-by 와 V1 에서 TASK-2 로 옮겼다. TC-012 가 가격 안내 제목(`pricing_title`)을 단언해 이 task 범위에서 통과할 수 없었고 TASK-2 는 이 task 에 기대므로 교착이었다(첫 워커가 `needs_human` 으로 멈춤).
- 남은 위험: `reconcile_complete` 의 `bank_format` 은 입력 종류(`csv_file`·`pasted_table`)다(ADR-0001 N절). 화면 명세의 「은행 형식 이름」 문구와 다르지만 ADR·analytics-spec 이 앞선다.
