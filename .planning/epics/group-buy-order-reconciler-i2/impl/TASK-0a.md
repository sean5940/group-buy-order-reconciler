---
doc-type: impl
epic-key: group-buy-order-reconciler-i2
task-id: TASK-0a
created: 2026-11-17
status: done
input-docs:
  - .planning/epics/group-buy-order-reconciler-i2/tasks/TASK-0a.md
  - .planning/epics/group-buy-order-reconciler-i2/context/TASK-0a.md
  - .planning/epics/group-buy-order-reconciler-i2/brief.md
---

# TASK-0a 구현 문서: 2차 Key·인터페이스 스텁·표본 파일·엑셀 의존성·시험 서버

## 0. 판정 요약

### 지금 판정할 것

- `ALLOWED_PARAM_VALUES` 의 키: ADR-0002 6절 주석은 「매개변수 이름 → 허용 값 전부」 이고 task V3 는 「17개 이벤트의 `ALLOWED_PARAM_VALUES`」 다. 1차 코드와 `gtagArgs` 는 이벤트 이름을 키로 쓴다. 이벤트 이름을 키로 두면 이벤트마다 허용 값을 더 좁게 막을 수 있고 V3 의 17개 단언과 맞아서 이벤트 이름 키를 그대로 두었다. 타입(`Readonly<Record<string, readonly string[]>>`)은 ADR 과 같다.

### 미결 사안

| 사안 | 영향 | 제안 |
|---|---|---|
| 없음 | - | - |

### 가정과 관습적 선택

- `xlsx` 는 `npm --prefix apps/web install https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` 로 넣었다. lock 의 `resolved`·`integrity`(sha512)로 고정된다.
- `node` 직접 실행은 무인 권한 밖이라 표본 생성은 `npm --prefix apps/web run fixtures` 로만 돌린다.
- 1차 Key 51개 항목은 `UX_KEYS` 에 남기고(1차 `e2e/support.ts` 가 import) 이 에픽 Key 76개를 더한다. 화면은 모두 새 Key 로 단다.

## 1. 목적

2차 증분(TASK-1·TASK-2)이 몸만 채우도록 ADR-0002 6절 시그니처를 스텁으로 깔고, 화면 Key 를 2차 Key 로 바꾸고, 표본·의존성·시험 서버·lint 예외를 만든다.

## 2. 영향 파일

- 도구: `apps/web/package.json`·`package-lock.json`·`eslint.config.mjs`, `apps/web/scripts/serve-static.mjs`·`make-fixtures.mjs`, `apps/web/test/fixtures/i2/` 16개
- 계약·스텁: `lib/analytics/events.ts`(+시험), `lib/chat/parse-kakao.ts`, `lib/orders/build-order-sheet.ts`, `lib/reconcile/reconcile.ts`, 새 파일 `lib/text/decode.ts`·`lib/csv/parse-csv.ts`·`lib/form/parse-form.ts`·`lib/bank/bank-format.ts`·`lib/bank/read-workbook.ts`·`lib/bank/load-workbook-reader.ts`·`lib/reconcile/suggest.ts`·`lib/reminder/reminder-text.ts`·`lib/reminder/copy.ts`·`lib/site.ts`·`lib/limits.ts`·`lib/seo/faq.ts`·`lib/session/ledger-store.ts`·`lib/analytics/referral.ts`
- 화면: `lib/ux-keys.ts`(+시험), `app/`·`components/` 의 `data-ux-key`, 새 `components/faq-section.tsx`·`components/ledger/limit-notice.tsx`·`components/ledger/reminder-section.tsx`, `components/ledger-tool.tsx`, `components/preregister-form.tsx`(`entry?`)

## 3. batch 로드맵

| batch | 내용 | 검증 |
|---|---|---|
| 1 | 도구: package.json scripts(typecheck·fixtures), eslint 예외, serve-static.mjs, make-fixtures.mjs, 표본 16개 | `npm --prefix apps/web run fixtures`, 래퍼 |
| 2 | 계약·스텁: events.ts 완성과 시험, 시그니처 변경, 새 스텁 파일 | 래퍼 `--only lib/analytics/events.test.ts` |
| 3 | 화면: ux-keys 76개와 시험, data-ux-key 바꾸기, 자리 컴포넌트, prefetch | 래퍼 `--only lib/ux-keys.test.ts`, 빌드 뒤 V2 grep |

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | 게이트 래퍼 green, test-report.json 에 `TC-` 없음 |
| V2 | 빌드 뒤 `out/index.html`·`out/pricing/index.html` grep |
| V3 | `npm --prefix apps/web test -- lib/ux-keys.test.ts lib/analytics/events.test.ts` |
| V4 | `npm --prefix apps/web run fixtures` 와 `git diff --stat` |
| V5 | package.json·eslint.config.mjs grep |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V4 충족 · static `npm --prefix apps/web run fixtures`(종료 코드 0, 표본 16개 확인). V5 충족 · static `npm --prefix apps/web run lint`(종료 코드 0)와 eslint.config.mjs grep(40행) | skip: export 심볼 변경 없음(scripts·설정·표본만) | 안 돌림: 판정을 새로 쓰거나 고친 코드 없음 | - 테스트: 미작성 — 표본·도구 스크립트·설정만 바꿨고 결함 종류 다섯에 드는 판정이 없다<br>- 테스트 이름: 제목 0개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 의 events 쪽 충족 · unit `apps/web/lib/analytics/events.test.ts`(17개 이벤트 허용 값 표, unpaidBucket·suggestBucket·pricingTrigger 경계, chatFormatParam). ux-keys 쪽은 batch 3. V1 의 typecheck(종료 코드 0)·lint(종료 코드 0, 경고 34건 — 스텁 미사용 매개변수의 `_` 접두를 eslint 기본 규칙이 무시하지 않음)는 맨 명령으로 확인했고, test 는 batch 범위 `--only` 6개 파일만 돌려 `GATE_PARTIAL_RESULT=green` | skip: graphify MCP 연결 실패, CLI 는 worktree 에 `graphify-out/graph.json` 이 없어 질의 불가. 대신 grep 으로 호출부를 셌다: `reconcileCompleteEvent`·`bankParseFailedEvent`·`chatParsedEvent` 호출은 `components/ledger/ledger-state.ts` 한 곳, `NeedsCheckReason` 라벨 맵은 `needs-check-section.tsx` 한 곳, `ReconcileStatus` 좁힘은 `ledger-state.ts` `linkCandidates` 한 곳 | 돌림: `unpaidBucket` 경계 3→2, `pricingTrigger` 비교 값 limit_30→limit_3, `reminder_copy` 허용 값에서 'off' 제거, `chatFormatParam` 에서 en_pc_txt 분기 제거 → events.test.ts 5건 red(`GATE_PARTIAL_RESULT=red`), 되돌린 뒤 green | - 테스트: apps/web/lib/analytics/events.test.ts ← V3 — 케이스 19개(새 7개, 고친 1개, 그대로 11개) / 경계값 4(unpaid·suggest·pricing 둘)·단위 변환 3(chatFormatParam 둘, en_pc_txt 이벤트)·판정 순서 0·null 빈값 0·화면 동작 0. 고친 1개는 17개 키 허용 값 표(V3 가 요구하는 표 고정)<br>- 테스트 이름: 제목 19개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 19개 = 케이스 19개, 새 7개 모두 V3 대응. 허용 값 필터가 보낼지 가르는 판정이라 gtagArgs 케이스는 더 늘리지 않았다. 17개 키 표는 spec 표를 글자 그대로 옮긴 기대 값이라 구현 상수에서 만들지 않았다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 의 ux-keys 쪽 충족 · unit `apps/web/lib/ux-keys.test.ts`(래퍼 `--only` 로 `GATE_PARTIAL_RESULT=green`). V2 충족 · static: 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5`(ci·lint·typecheck·test·build) 뒤 `grep -c "ux.group_buy_order_reconciler_i2.01.chat_file" apps/web/out/index.html` = 1, `grep -c "data-ux-key=\"ux.group_buy_order_reconciler\.0"` 가 `out/index.html`·`out/pricing/index.html` 둘 다 0. V1 충족 · 같은 전체 래퍼 green, `test-report.json` 에 `"TC-` 0건, lint 경고 34건은 batch 2 스텁 그대로(이 batch 파일 0건). `app/`·`components/` 에서 `groupBuyOrderReconciler0`·`ux.group_buy_order_reconciler.0` 0건 | skip: graphify MCP 연결 실패, CLI 는 worktree 에 `graphify-out/graph.json` 이 없어 질의 불가. 대신 grep 으로 셌다: `PreregisterForm`(선택 prop `entry?` 추가, 호환) 호출은 `app/pricing/page.tsx` 한 곳, `UX_KEYS`(항목 추가만, 1차 항목 유지) import 는 화면 11개 파일·`ux-keys.test.ts`·`e2e/support.ts` | 돌림: `ux-keys.ts` 의 `reminder_copied` 값을 `reminder_copy_done` 으로 바꾸자 `--only` 래퍼가 2건 red(brief 76개 대조, 속성 이름 규칙) `GATE_PARTIAL_RESULT=red`, 되돌린 뒤 green | - 테스트: apps/web/lib/ux-keys.test.ts ← V3 — 케이스 4개(고친 1개, 새 1개, 그대로 2개) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. Key 레지스트리는 결함 종류 다섯에 들지 않고 V3 가 76개·접두·중복 없음을 직접 요구해서 썼다<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V3 대응. 기대 Key 76개는 brief 4.1·4.2 표에서 옮긴 리터럴 배열이라 구현 상수에서 만들지 않았다. brief 배열과의 정렬 대조와 전체 개수 127개 단언으로 접두까지 확인해서 접두 단언은 따로 두지 않았다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V1 충족 · 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=e20989b`(커밋 전 작업 트리 포함), 시험 149개 통과·실패 0. `test-report.json` 에서 이름이 `TC-` 로 시작하는 시험 0건(1차 단위 시험 이름 중간에 `TC-004` 를 언급하는 1건은 인수 시험이 아니다). V4 재확인 · `npm --prefix apps/web run fixtures` 종료 코드 0, 다시 만든 뒤 `git status` 에 표본 변동 없음 | skip: 호출부 변화 없음(`runReconcile` 안 도우미 분리, 서버 스크립트) | 안 돌림: 판정을 바꾸지 않고 계산 위치만 옮겼다 | - 테스트: 미작성 — `runReconcile` 의 이벤트 값은 기존 `ledger-state.test.ts` 가 이미 단언한다. 서버 스크립트는 인수 시험 실행 환경 몫이다<br>- 주석 문체: 직역·의인화·자리 0건 |

## 7. 리뷰 결과

- 차단 0건.
- 권고 반영: `serve-static.mjs` 스트림 오류 처리, `runReconcile` 이 재대조 때도 대조를 돌리던 것.
- 권고 보류: `package-lock.json` 에서 xlsx 와 무관한 optional 패키지 4곳에 `"peer": true` 가 붙었다. `npm install` 이 lock 을 다시 쓰며 붙인 것이고 손으로 지우면 다음 설치 때 다시 생긴다. `npm ci` 가 green 이라 그대로 둔다.
- 참고(뒤 task 몫): `ResultGroup`·`groupsOf` 가 `amount_check` 를 아직 모른다. `reconcile_complete` 의 `unpaid_bucket` 은 지금 `unpaid` 상태만 센다. 둘 다 TASK-2 가 대조 몸을 채울 때 맞춘다.
- lint 경고 34건은 스텁의 미사용 매개변수다. ESLint 설정의 `argsIgnorePattern` 은 이 task 범위 밖이라 두었고 몸을 채우면 줄어든다.
