<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: group-buy-order-reconciler-i2
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-group-buy-order-reconciler-i2-001, REQ-group-buy-order-reconciler-i2-002, REQ-group-buy-order-reconciler-i2-006, REQ-group-buy-order-reconciler-i2-007, UX-group-buy-order-reconciler-i2-01]
decided-by: [ADR-0002, UXDR-0002]
tested-by: [TC-group-buy-order-reconciler-i2-001, TC-group-buy-order-reconciler-i2-002, TC-group-buy-order-reconciler-i2-006, TC-group-buy-order-reconciler-i2-009, TC-group-buy-order-reconciler-i2-010]
input-docs:
  - .planning/epics/group-buy-order-reconciler-i2/brief.md
related:
  - .planning/epics/group-buy-order-reconciler-i2/context/TASK-1.md
supersedes: null
superseded-by: null
---

# TASK-1: 주문 입력 넓히기(대화 다섯 형식·폼 응답 CSV)·옵션 불일치·30명 초과 안내

## 1. 목적

정리 도구(`/`, UX-i2-01)의 ① 단계와 주문표 쪽을 2차 증분으로 넓힌다. 대화 다섯 형식을 글 내용으로 알아보고, 폼 응답 CSV 를 열 고르기로 읽고, 단위 숫자가 옵션과 다른 메시지를 확인 필요로 보내고, 주문자가 30명을 넘으면 구독 안내를 보인다. 입력 쪽 분석 이벤트도 이 task 가 보낸다.

- 연결되는 brief 능력: REQ-001·002·006·007(옵션 불일치 부분), UX-i2-01(empty·form·error·default·loading 의 입력 쪽), ADR-0002 2.1(입력 읽기, 거래내역 제외)·2.2(옵션 불일치·30명 안내)
- 끝나면: 주최자가 PC·영어 대화나 폼 응답 CSV 로 사람별 주문표를 만들고, 30명 넘는 회차에서 구독 안내를 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 순수 함수와 단위 시험: `apps/web/lib/text/`(`decodeText`), `apps/web/lib/csv/`(`parseCsv`), `apps/web/lib/chat/`(다섯 문법·`CHAT_FORMAT_LABEL`), `apps/web/lib/form/`(`parseFormCsv`·`guessNameColumn`·`quantityColumnProduct`·`guessOrderColumns`), `apps/web/lib/orders/`(`buildOrderSheetFromForm`·`unitTokens`·옵션 불일치), `apps/web/lib/limits.ts`
  - 상태: `apps/web/lib/session/ledger-store.ts`(1차 `components/ledger/ledger-store.ts` 의 모듈 메모리 저장소를 옮기고 받은 곳·폼 표·열 고르기 칸을 더한다), `apps/web/components/ledger/ledger-state.ts` 의 입력 쪽 함수
  - 화면: `apps/web/components/ledger/intake-section.tsx`(받은 곳 라디오·폼 파일·이름 열 `<select>`·주문 열 체크 칸·형식 오류·폼 형식 오류), `summary-bar.tsx`(형식 이름·폼 요약), `needs-check-section.tsx`(사유 「상품표와 다른 옵션」, 폼 항목의 열 제목), `limit-notice.tsx`(30명 안내·`upgrade_button` 은 `next/link` 로 `LIMIT_PRICING_HREF`)
- 판정 규칙의 정본은 `context/TASK-1.md` 의 ADR-0002 2.1·2.2 사본과 테스트 계획 N절 가정 A1~A3 이다.
  - A1: 조각의 단위 숫자 가운데 찾은 상품의 상품명 글(같이 맞춘 글)에 들어 있는 것은 옵션 대조와 수량 읽기에서 빼고 상품명의 일부로 본다. 이 가정이 없으면 1차 표본(「사과 5kg 부사 2개요」)이 `option_mismatch` 가 되어 E1 과 1차 TC 가 깨진다.
  - PC 날짜 줄 문법은 요일 글자를 검사하지 않는다(ADR 예시의 「금요일」 은 실제로 토요일이다).
- 이벤트(동의한 경우만, `track`): `chat_parsed`(형식은 `chatFormatParam`), `form_parsed`, 그때마다 `input_processed`, 형식 `unknown` 이면 `input_unreadable`, `order_sheet_download`(폼 주문표 포함), `upgrade_click`. 매개변수는 TASK-0a 가 완성한 `events.ts` 타입 그대로다.
- 폼 응답 화면은 열 제목만 그리고 칸 값 미리보기를 두지 않는다(UXDR-0002 4절 A). 고르지 않은 열의 값은 `OrderSheet` 에 들어가지 않는다.
- 명시적 제외: 거래내역 xls·xlsx·`decodeBankFile`·대조·`amount_check`·유사 이름 제안·안내 문구·가격 안내 쪽 이벤트(`pricing_view`·`limit_pricing_view`·`limit_preregister_submit`)·FAQ·SEO·옛 Key 항목 지우기(모두 TASK-2). `lib/analytics/events.ts`(TASK-0a 완성본). 인수 시험(`apps/web/e2e/`)과 표본 파일은 고치지 않는다.
- 건드리면 회귀 나는 것: 1차 모바일 txt 판정(1차 TC-001·002·004), 대조·손으로 잇기(1차 TC-005·006), 가격 안내·사전 등록(1차 TC-008·011), 네트워크 경계 lint.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: 저장소 루트에서 CIC-0010 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-group-buy-order-reconciler-i2-001·002·006·009·010 이 모두 passed 다(integration 층). 1차 TC-group-buy-order-reconciler-001~009·011·012 도 passed 다(010 은 `bank_format` 을 바꾸는 TASK-2 V1 이 판정한다).
- [ ] V2: 단위 시험이 표본으로 기대값을 낸다(명령 `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 종료 코드 0). `parseKakaoChat` 이 `test/fixtures/chat-android.txt`·`i2/chat-pc-ko.txt`·`i2/chat-pc-ko.csv`·`i2/chat-mobile-en.txt`·`i2/chat-pc-en.txt` 를 각각 `mobile_txt`·`pc_txt`·`pc_csv`·`en_mobile_txt`·`en_pc_txt` 메시지 12개로 읽고 다섯의 `buildOrderSheet` 결과가 E1 과 같다. `parseFormCsv`+`buildOrderSheetFromForm` 이 `i2/form-responses.csv` 로 E2 를 내고 `i2/form-noheader.csv` 는 `{ok: false}` 다. `i2/chat-007.txt`+`i2/products-007.txt` 에서 박서준 메시지가 `option_mismatch` 다. `decodeText` 가 EUC-KR 바이트를 되읽고 `parseCsv` 가 따옴표 안 줄바꿈을 지킨다. `overFreeLimit` 이 30명 `false`, 31명 `true` 다.
- [ ] V3: `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다.
- [ ] V4: `grep -rnE "\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b" apps/web/lib/text apps/web/lib/csv apps/web/lib/chat apps/web/lib/form apps/web/lib/orders apps/web/lib/limits.ts apps/web/lib/session` 가 0줄이고 `grep -rnE "localStorage|sessionStorage|indexedDB" apps/web/lib/session apps/web/lib/form apps/web/components/ledger` 가 0줄이다.
- [ ] V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다(위반 0건).

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 정본 사본: `context/TASK-1.md`(이 task 의 TC 원문과 E1·E2, 공통 전제, N절 가정, ADR-0002 2.1·2.2·6절 해당 시그니처, analytics-spec EVT-01~05·15). 화면 배치·문구·Key 는 `brief.md` 4.1(UX-i2-01 원문)과 4.4(DESIGN.md)다.
- 화면 문구는 UX-i2-01 「보이는 문구」 글자 그대로 쓴다. 열 고르기는 기본 `<select>` 와 체크 칸으로 그려 팝오버 강조에 `--accent` 를 쓰지 않는다(ADR-0002 2.5).
- 이 task 를 끝낼 때 ui-quality 5절 출시 전 확인(375·1280 폭, 다크, 키보드, 동작 줄이기)을 `web_shot.py` 로 찍어 PR 에 붙인다.
- 남은 위험: 카카오톡 PC·영어 실제 줄 꼴이 표본과 다를 수 있다(ADR-0002 Risks). 표본 밖 꼴은 `unknown` 으로 세고 판정 지표(MET-02)가 본다.
