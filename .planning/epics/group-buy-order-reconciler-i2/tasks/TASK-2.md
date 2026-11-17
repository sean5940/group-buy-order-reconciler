<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: group-buy-order-reconciler-i2
task-id: TASK-2
deps: [TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-group-buy-order-reconciler-i2-003, REQ-group-buy-order-reconciler-i2-004, REQ-group-buy-order-reconciler-i2-005, REQ-group-buy-order-reconciler-i2-007, REQ-group-buy-order-reconciler-i2-008, UX-group-buy-order-reconciler-i2-01, UX-group-buy-order-reconciler-i2-02]
decided-by: [ADR-0002, UXDR-0002]
tested-by: [TC-group-buy-order-reconciler-i2-003, TC-group-buy-order-reconciler-i2-004, TC-group-buy-order-reconciler-i2-005, TC-group-buy-order-reconciler-i2-007, TC-group-buy-order-reconciler-i2-008, TC-group-buy-order-reconciler-i2-011, TC-group-buy-order-reconciler-i2-012, TC-group-buy-order-reconciler-i2-013, TC-group-buy-order-reconciler-i2-014, TC-group-buy-order-reconciler-i2-015, TC-group-buy-order-reconciler-i2-016]
input-docs:
  - .planning/epics/group-buy-order-reconciler-i2/brief.md
related:
  - .planning/epics/group-buy-order-reconciler-i2/context/TASK-2.md
supersedes: null
superseded-by: null
---

# TASK-2: 거래내역 엑셀·금액 확인 필요·유사 이름 제안·미입금 안내 문구·가격 안내 진입·FAQ·SEO(통합 흐름)

## 1. 목적

정리 도구의 ③ 단계와 그 뒤를 2차 증분으로 넓히고 이 에픽의 통합 흐름을 닫는다. 은행 xls·xlsx 를 사이트 번들 안의 SheetJS 로 읽고, 주문 합계 0원 주문자를 「금액 확인 필요」 로 빼고, 주인 없는 입금에 비슷한 이름을 제안하고, 남은 금액이 있는 주문자로 안내 문구를 채워 복사하게 한다. 가격 안내 진입(머리줄·30명 한도)과 꼬리말 첫 방문 이벤트, 자주 묻는 질문·검색 노출, 옛 Key 정리도 이 task 다. 웹 venture 기본 셋(SEO 파일·지표 이벤트와 동의·바닥 법적 링크)의 남은 몫과 S6 사전 검사를 함께 맡는다.

- 연결되는 brief 능력: REQ-003·004·005·007(0원)·008, UX-i2-01(reconciled·reminder·bankerror·FAQ), UX-i2-02, ADR-0002 2.1(거래내역)·2.2·2.3·2.4·2.5
- 끝나면: 주최자가 은행 엑셀로 대조하고, 제안을 눌러 잇고, 안내 문구를 복사해 단톡방에 붙인다. 모든 새 흐름에서 파일 내용이 네트워크로 나가지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 순수 함수와 단위 시험: `apps/web/lib/bank/`(`bank-format.ts`·`read-workbook.ts`·`load-workbook-reader.ts`, `decodeBankFile` 이 `decodeText` 를 부른다), `apps/web/lib/reconcile/`(`amount_check`·`remainingAmount`·`reminderTargets`·`suggest.ts`), `apps/web/lib/reminder/`, `apps/web/lib/site.ts`, `apps/web/lib/seo/faq.ts`, `apps/web/lib/analytics/referral.ts`
  - 상태: `apps/web/lib/session/ledger-store.ts` 의 거래내역·잇기·안내 문구 칸, `apps/web/components/ledger/ledger-state.ts` 의 대조 쪽 함수
  - 화면: `apps/web/components/ledger/bank-section.tsx`(`BANK_FILE_ACCEPT`, 오류 문구 넷), `reconcile-section.tsx`(제안 상자·금액 확인 필요 묶음), `reminder-section.tsx`, `apps/web/components/consent-banner.tsx`(`footer_first_visit`), `pricing-view-tracker.tsx`, `preregister-form.tsx`(`entry`), `apps/web/app/pricing/page.tsx`, `apps/web/app/page.tsx`(메타데이터·FAQPage JSON-LD), `apps/web/components/faq-section.tsx`(1차 `components/ledger/faq-section.tsx` 를 옮기고 UX-i2-01 FAQ 넷으로 바꾼다), `apps/web/app/llms.txt/route.ts`(지원 형식 설명)
  - 정리: `apps/web/lib/ux-keys.ts` 와 그 시험에서 1차 Key 항목 51개를 지운다(TASK-0d 뒤로 쓰는 곳이 없다).
- 규칙의 정본은 `context/TASK-2.md` 의 ADR-0002 사본과 테스트 계획 N절 가정 A4·A5 다.
  - 엑셀 모듈은 `import()` 로만 불러 별도 청크가 된다. 첫 화면 무게는 1차와 같다.
  - 제안은 결과를 읽기만 하고 「이 주문자에게 잇기」 가 1차 `ManualLinks` 에 더한다.
  - 꼬리말 주소는 `siteOrigin()`(빌드 값 `SDLC_SITE_URL`, 비면 `window.location.origin`)이다.
- 이벤트(동의한 경우만): `reconcile_complete`(같은 주문표에서 처음 한 번, `bank_format`=csv|xls|xlsx|paste, `unpaid_bucket`), `bank_parse_failed`, `name_suggest_shown`(주문표마다 한 번), `name_suggest_accept`, `reminder_shown`, `reminder_copy`(성공만), `footer_first_visit`, `pricing_view`(`trigger`), `limit_pricing_view`, `preregister_submit`, `limit_preregister_submit`.
- S6 사전 검사(2026-11-11 규칙): 통합 흐름 task 라 `seo_static.py` 와 `ui_lint.py` 가 0건인지 이 task 가 본다. 페이지마다 title·description 이 다르고 `<h1>` 이 하나다.
- 명시적 제외: 대화·폼 입력과 옵션 불일치·30명 안내(TASK-1), `lib/analytics/events.ts` 타입(TASK-0a), 인수 시험과 표본 파일, `firestore.rules`(바꾸지 않는다), CI workflow, `ultra.config.json`. 바닥 법적 링크(`/privacy`·`/operator`)는 1차에서 이미 있어 바꾸지 않는다.
- 건드리면 회귀 나는 것: 1차 CSV·붙여 넣기 대조와 손으로 잇기·잇기 취소, 1차 사전 등록, 1차 FAQPage JSON-LD 가 첫 화면에 남아 있는 것, 네트워크 경계 lint, TASK-1 의 입력 흐름.

## 3. 의존성

- 선행 task: TASK-1(TC-007·008·015·016 이 TASK-1 의 옵션 불일치·폼 입력·30명 안내와 `upgrade_button` 위에서 돈다. 통합 흐름 task 라 나머지 구현 task 에 기댄다)
- 외부 자원·결정: 없음(SheetJS 는 TASK-0a 가 의존성으로 설치했다)

## 4. 검증 기준

- [ ] V1: 저장소 루트에서 CIC-0010 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-group-buy-order-reconciler-i2-001~016 이 모두 passed 이고(이 task 몫은 003·004·005·007·008·011·012·013·014·015·016), 1차 TC-group-buy-order-reconciler-001~012 도 모두 passed 다(integration 층).
- [ ] V2: 단위 시험이 기대값을 낸다(명령 `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 종료 코드 0). `readBankWorkbook` 이 `i2/bank-header.xlsx`·`i2/bank-header.xls` 에서 5행을 열 제목으로 읽고 `toDeposits` 결과가 `test/fixtures/bank.csv` 와 같으며, `i2/bank-noheader.xlsx` 는 `no_header`, CFB 서명과 `EncryptionInfo` 를 담은 바이트는 `encrypted`, 깨진 바이트는 `unreadable` 이다. `suggestOrderers` 가 E4 표와 같고 금액 같은 후보가 앞이며 세 명에서 자른다. `reminderTargets`·`buildReminderText` 가 E5 일곱 줄을 내고 `setFooter` 가 마지막 줄만 붙이고 뗀다. 합계 0원 주문자는 `amount_check` 이고 이름이 같은 입금과 짝짓지 않는다(E6).
- [ ] V3: `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다.
- [ ] V4: `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`) 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://gonggu-jangbu.web.app` 가 0건이다(FAQPage 포함, `page_title_duplicate`·`page_h1_not_one` 없음).
- [ ] V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다(위반 0건).
- [ ] V6: `grep -rnE "\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b" apps/web/lib/bank apps/web/lib/reconcile apps/web/lib/reminder apps/web/lib/seo apps/web/lib/site.ts apps/web/lib/session` 가 0줄이고 `grep -rn "cdn.sheetjs.com" apps/web/app apps/web/components apps/web/lib` 가 0줄이며, `grep -rn "ux\.group_buy_order_reconciler\.0" apps/web/app apps/web/components apps/web/lib` 가 0줄이다(1차 Key 정리).

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/firebase-gcp.md
- 정본 사본: `context/TASK-2.md`(이 task 의 TC 원문과 E3~E6, 공통 전제·실행 환경, N절 가정, ADR-0002 2.1 거래내역·2.2~2.5·6절 해당 시그니처, analytics-spec EVT-06~17·2절, release.json). 화면 배치·문구·Key 는 `brief.md` 4.1~4.4 다. UX-i2-01 「보이는 문구」 표의 뒤쪽(대조 결과·제안·안내 문구 줄)은 brief 사본이 80줄에서 잘렸으므로 `context/TASK-2.md` 5절 상태별 명세의 문구를 쓴다.
- 1차 TC-group-buy-order-reconciler-010 은 TASK-0d 가 새 값(`csv`·`paste`·`unpaid_bucket`)으로 고쳐 두었다. 이 task 가 `bank_format` 을 바꾸면 green 이 된다(ADR-0002 2.3).
- 이 task 를 끝낼 때 ui-quality 5절 출시 전 확인을 `web_shot.py` 로 찍어 PR 에 붙인다.
- 남은 위험: 엑셀 청크를 미리 불러오기 전에 연결이 끊기면 엑셀을 읽지 못한다(ADR-0002 Risks). 운영 빌드에 `SDLC_SITE_URL` 이 비면 꼬리말이 미리보기 주소를 단다. 둘 다 S6 배포 뒤 확인 몫이다.
