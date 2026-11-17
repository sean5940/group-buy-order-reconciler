<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: group-buy-order-reconciler-i3
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-group-buy-order-reconciler-i3-002, REQ-group-buy-order-reconciler-i3-003, REQ-group-buy-order-reconciler-i3-005, REQ-group-buy-order-reconciler-i3-006, REQ-group-buy-order-reconciler-i3-007, UX-group-buy-order-reconciler-i3-01, UX-group-buy-order-reconciler-i3-02]
decided-by: [ADR-0003, UXDR-0003]
tested-by: [TC-group-buy-order-reconciler-i3-002, TC-group-buy-order-reconciler-i3-003, TC-group-buy-order-reconciler-i3-005, TC-group-buy-order-reconciler-i3-006, TC-group-buy-order-reconciler-i3-009, TC-group-buy-order-reconciler-i3-010]
input-docs:
  - .planning/epics/group-buy-order-reconciler-i3/brief.md
related:
  - .planning/epics/group-buy-order-reconciler-i3/context/TASK-1.md
supersedes: null
superseded-by: null
---

# TASK-1: 3차 Key 바꿔 달기·은행 꼴 알아보기와 열 미리 고르기·거래내역 실패 이유·상품명 안 단위 숫자·폼 주문 열 다시 고르기

## 1. 목적

정리 도구의 입력 쪽(① 단계 폼 열 고르기, ③ 단계 거래내역 넣기)을 3차 증분으로 고친다. 화면 요소의 `data-ux-key` 를 이 에픽 레지스트리대로 바꿔 달고, 은행 거래내역의 열 제목으로 은행 꼴을 알아봐 입금자명·입금액 열을 미리 고르고, 읽지 못한 거래내역을 이유 다섯으로 가르고, 상품명 안 단위 숫자 규칙을 `optionUnitTokens` 로 옮기고, 폼 응답의 주문 열을 상품표가 바뀔 때 다시 고른다.

- 연결되는 brief 능력: REQ-002·003·005·006, REQ-007(이 흐름의 매개변수), UX-i3-01(reconciled·error·form 상태), UX Key 레지스트리(brief 4.1·4.2), ADR-0003 2.2~2.5·2.7·2.9
- 끝나면: 주최자가 은행 앱 거래내역을 넣으면 은행 이름과 미리 고른 두 열이 보이고, 암호 걸린 파일·열 제목 없음·표 없음·확장자·깨진 파일이 서로 다른 문구로 보인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 순수 함수와 단위 시험: `apps/web/lib/bank/`(`presets.ts`·`bank-format.ts`·`parse-bank.ts`·`read-workbook.ts`·`bank-input.ts`), `apps/web/lib/orders/build-order-sheet.ts`(`optionUnitTokens`, 대화·폼 두 경로가 같은 함수를 쓴다), `apps/web/lib/form/parse-form.ts`(`repickOrderColumns`)
  - 상태: `apps/web/lib/session/ledger-state.ts` 의 `bankInput`·`bankColumnsEdited`·`formOrderColumnsTouched` 칸과 그 갱신 함수, `apps/web/lib/session/ledger-store.ts`
  - 화면: `apps/web/components/ledger/bank-section.tsx`(은행 이름 상자 `bank_preset`, 미리 고른 열, 오류 문구 다섯과 아이콘), `apps/web/components/ledger/intake-section.tsx`(폼 주문 열 다시 고르기), `apps/web/components/ledger-tool.tsx` 의 거래내역·폼 쪽 연결
  - Key: 화면 코드(`app/`·`components/`)에서 i3 레지스트리(brief 4.1·4.2 표)에 같은 요소 이름이 있는 기존 요소 48개(01 의 40개, 02 의 8개)의 `data-ux-key` 를 i3 Key 로 바꿔 달고, `lib/ux-keys.ts` 와 그 시험에서 대응하는 2차 항목 48개를 지운다. 2차 Key 28개(유사 이름 제안·손으로 잇기·금액 확인 필요·안내 문구·30명 초과 안내·형식 오류·`done_message` 등)는 그대로다. 새 요소 `bank_preset` 은 이 task 가 i3 Key 로 단다. `download_xlsx_button`·`upsell_*` 는 TASK-2 가 만든다.
- 규칙의 정본은 `context/TASK-1.md` 의 ADR-0003 사본이다.
  - 은행 꼴은 `normalizeHeader`(NFC, 모든 공백 제거) 뒤 정확히 같은지로 본다. 한 은행만 맞을 때만 알아본다. 같은 열이 여럿이면 가장 왼쪽이다.
  - 꼴을 모르면 두 선택 칸을 비운다(「열을 고르세요」). 2차 `guessColumns` 의 이름·금액 미리 고르기는 쓰지 않고 `time` 만 쓴다.
  - CSV·붙여 넣기도 `findHeaderRow` 로 먼저 찾고 없으면 칸이 둘 이상인 첫 줄이다(1·2차 대조 결과가 바뀌지 않는다).
  - 실패 이유는 ADR 2.3 의 순서로 처음 맞는 하나다. 암호 칸을 두지 않는다.
  - 은행 꼴을 알아봐도 대조를 저절로 돌리지 않는다.
- 이벤트(동의한 경우만, `context/TASK-1.md` 7절): `bank_parsed`(`bank_format`, `bank_preset`)와 같은 순간 `bank_input_attempt`, 꼴을 알아봤으면 `bank_preset_recognized`. 실패마다 `bank_parse_failed`(`bank_format`, `reason`)와 `bank_input_attempt`, `encrypted` 면 `bank_encrypted_fail`. 알아본 꼴에서 열을 처음 바꾸면 `bank_columns_edit`(`bank_preset`) 한 번. `reconcile_complete` 에 `bank_preset`(주최자가 열을 바꿔도 읽을 때 알아본 꼴 그대로).
- 명시적 제외: xlsx 쓰기·내려받기 단추·구독 안내·가격 안내 진입·FAQ·SEO(TASK-2), `lib/analytics/events.ts` 타입(TASK-0a), 인수 시험과 표본 파일, CI workflow, `ultra.config.json`.
- 건드리면 회귀 나는 것: 1·2차 CSV·붙여 넣기·xls·xlsx 대조 결과(1·2차 표본은 국민은행 꼴로 알아봐 「보낸분」·「입금액」 이 계속 미리 골라진다), 2차 오류 문구 넷, 1차 표본 주문표(단위 숫자 규칙이 같은 결과를 낸다), 2차 TC-group-buy-order-reconciler-i2-002(상품표를 먼저 넣는 폼 흐름), 네트워크 경계 lint.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브의 스텁·Key 속성·인수 시험·CI 정의)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: 저장소 루트에서 CIC-0015 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-group-buy-order-reconciler-i3-002·003·005·006·009·010 이 모두 passed 이고(integration 층), 1차 TC-group-buy-order-reconciler-001~012 와 2차 TC-group-buy-order-reconciler-i2-001~016 도 모두 passed 다(Key 바꿔 달기·`bank_preset`·`reason`·허용 표 회귀).
- [ ] V2: 단위 시험이 기대값을 낸다(명령 `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 종료 코드 0). `matchBankPreset` 이 `test/fixtures/i3/` 은행 꼴 표본 일곱의 열 제목 줄에서 `context/TASK-1.md` E2 표의 꼴과 두 열 번호를 내고, `bank-unknown.csv`·`bank-ambiguous.csv` 열 제목에서 `null` 이며 1차 `test/fixtures/bank.csv` 열 제목(「보낸분」·「입금액」)에서 `kb` 다. `readBankWorkbook` 이 `i3/bank-encrypted.xlsx` 는 `encrypted`, `i2/bank-noheader.xlsx` 는 `no_header`, `i3/bank-broken.xlsx` 는 `unreadable` 이다. `findHeaderRow` 가 `bank-kakaobank.csv` 의 셋째 줄(번호 2)을 고른다. `optionUnitTokens('사과 5kg 부사 2개요', '사과 5kg')` 가 빈 배열이고 `optionUnitTokens('사과 3kg 부사 1개요', '사과 5kg')` 가 `['3kg']` 다. `repickOrderColumns` 가 `touched: false` 면 상품표로 다시 고르고 `true` 면 지금 열을 그대로 돌려준다.
- [ ] V3: `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다.
- [ ] V4: `grep -rnE "type=[\"']password[\"']|암호를 입력|비밀번호" apps/web/components apps/web/app` 가 0줄이고 `grep -rnE "\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b" apps/web/lib/bank apps/web/lib/form apps/web/lib/orders apps/web/lib/session` 가 0줄이다.
- [ ] V5: `grep -rnoE "ux\.group_buy_order_reconciler_i2\.[0-9]{2}\.[a-z_]+" apps/web/app apps/web/components | grep -cE "\.(pricing_link|consent_banner|consent_text|consent_accept|consent_reject|order_source|source_chat|source_form|chat_file|chat_paste|form_file|form_order_columns|form_order_columns_title|product_table|process_button|order_section|order_title|download_button|needs_check_section|needs_check_title|bank_section|bank_title|bank_file|bank_paste|bank_error|name_column|name_column_label|amount_column|amount_column_label|reconcile_button|reconcile_section|reconcile_title|unmatched_group|unmatched_title|mismatch_group|mismatch_title|unpaid_group|unpaid_title|paid_group|paid_title|tool_link|pricing_title|free_title|paid_title|email_input|submit_button|email_error|offline_message)$"` 가 0 이다(i3 에 같은 요소가 있는 2차 Key 가 화면 코드에 남지 않는다). 화면 코드가 Key 를 `UX_KEYS` 속성으로 다는 꼴이면 같은 대조를 `grep -rnoE "groupBuyOrderReconcilerI20[12][A-Za-z]+" apps/web/app apps/web/components` 결과로 한다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 정본 사본: `context/TASK-1.md`(이 task 의 TC 원문과 E2~E5, 공통 전제·실행 환경, N절 가정, ADR-0003 2.2~2.5·2.7·6절 해당 시그니처, analytics-spec EVT-03~09). 화면 배치·문구·Key 는 `brief.md` 4.1(UX-i3-01 reconciled·error·form)·4.3·4.4 다.
- 상품명 안 단위 숫자 규칙은 2차에서 `hasOptionMismatch` 안에 이미 들어 있다(2차 테스트 계획 가정 A1). 이 task 는 그 규칙을 ADR 6절 `optionUnitTokens(fragment, productName)` 로 꺼내 대화·폼 두 경로가 같은 함수를 쓰게 한다. 결과는 바뀌지 않아야 한다.
- 대응 2차 Key 항목을 지우면 `lib/ux-keys.test.ts` 의 개수 단언(전체 130 → 82, 2차 76 → 28)을 함께 고친다.
- 은행 꼴 표 후보는 ADR 2.2 근거 칸대로 대부분 추론이다. 실제 은행 파일과 다르면 `bank_preset`=none 으로 세는 것이 설계다. 표 값을 이 task 에서 바꾸지 않는다.
- 남은 위험: 열 제목 줄 찾기를 CSV 에도 쓰며 데이터 줄을 열 제목으로 잡을 수 있다(ADR Risks). 1·2차 CSV 표본 회귀가 V1 에 든다.
