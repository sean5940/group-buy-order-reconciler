<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: group-buy-order-reconciler-i3
task-id: TASK-2
deps: [TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-group-buy-order-reconciler-i3-001, REQ-group-buy-order-reconciler-i3-004, REQ-group-buy-order-reconciler-i3-007, UX-group-buy-order-reconciler-i3-01, UX-group-buy-order-reconciler-i3-02]
decided-by: [ADR-0003, UXDR-0003]
tested-by: [TC-group-buy-order-reconciler-i3-001, TC-group-buy-order-reconciler-i3-004, TC-group-buy-order-reconciler-i3-007, TC-group-buy-order-reconciler-i3-008, TC-group-buy-order-reconciler-i3-011, TC-group-buy-order-reconciler-i3-012]
input-docs:
  - .planning/epics/group-buy-order-reconciler-i3/brief.md
related:
  - .planning/epics/group-buy-order-reconciler-i3/context/TASK-2.md
supersedes: null
superseded-by: null
---

# TASK-2: 주문표 xlsx 내려받기·xlsx 뒤 구독 안내·가격 안내 진입·FAQ·SEO(통합 흐름)

## 1. 목적

주문표 아래에 xlsx 내려받기를 더하고 이 에픽의 통합 흐름을 닫는다. CSV 와 같은 표 함수에서 「사람별 주문표」「상품별 합계」 두 시트를 숫자 칸으로 만들어 사이트 안 SheetJS 청크로 내려주고, xlsx 를 받은 회차에만 구독 안내 줄을 보이고, 가격 안내가 진입(구독 안내·30명 한도·머리줄)을 매개변수로 가르게 한다. 자주 묻는 질문 둘·검색어·llms.txt 와 웹 venture 기본 셋의 남은 몫(SEO 파일·지표 이벤트와 동의)·S6 사전 검사도 이 task 다.

- 연결되는 brief 능력: REQ-001·004·007, spec 5절 SEO, UX-i3-01(default·loading·upsell·empty FAQ), UX-i3-02(진입), ADR-0003 2.1·2.6·2.7·2.8
- 끝나면: 주최자가 주문표를 엑셀 두 시트로 받아 이어 쓰고, 받은 뒤 구독 안내를 눌러 가격 안내에서 사전 등록한다. 모든 새 흐름에서 파일 내용이 네트워크로 나가지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 순수 함수와 단위 시험: `apps/web/lib/export/`(`order-tables.ts`, `order-csv.ts` 를 표 직렬화로 바꾸되 출력 바이트는 그대로, `order-xlsx.ts`), `apps/web/lib/sheet/load-sheet-modules.ts`(`prefetchSheetModules`), `apps/web/lib/seo/faq.ts`(질문 5·6)
  - 상태: `apps/web/lib/session/ledger-state.ts` 의 `xlsxDownloadedThisRound` 와 그 갱신 함수(새 주문표·「파일 다시 넣기」 에서 `false`)
  - 화면: `apps/web/components/ledger/order-section.tsx`(내려받기 소제목·설명·xlsx 단추 `download_xlsx_button`·CSV 단추, 300ms 넘으면 「엑셀 파일 만드는 중」, 구독 안내 줄 `upsell_notice`·`upsell_title`·`upsell_text`·`upsell_button`), `apps/web/components/ledger-tool.tsx`(마운트 뒤 `prefetchSheetModules`), `apps/web/components/pricing-view-tracker.tsx`·`preregister-form.tsx`(`entry`)·`apps/web/app/pricing/page.tsx`(진입 셋), `apps/web/app/page.tsx`(메타데이터 검색어), `apps/web/components/faq-section.tsx`, `apps/web/app/llms.txt/route.ts`
- 규칙의 정본은 `context/TASK-2.md` 의 ADR-0003 사본이다.
  - xlsx 시트 이름·순서·머리·숫자 칸(`t:'n'`, 금액 `#,##0`, 수량·발주 수량 `0`)은 ADR 2.1. 글자 칸은 원래 글 그대로다(CSV 의 `'` 접두 없음). 파일 이름은 `공구주문표_YYYYMMDD.xlsx`.
  - 사람별 시트 머리는 ADR 6절 지금 꼴(`주문자,상품,옵션,수량,금액`)이다. 단가 열은 상류 질문의 답을 기다린다(N절).
  - 쓰기 모듈은 `import()` 로만 불러 엑셀 읽기와 같은 청크를 쓴다. 외부 주소에서 스크립트를 받지 않는다.
  - 구독 안내 줄은 포커스·스크롤을 옮기지 않고 닫기 버튼이 없다. CSV 만 받으면 보이지 않는다.
- 이벤트(동의한 경우만, `context/TASK-2.md` 7절): `order_sheet_download`(`format`=csv|xlsx)와 xlsx 면 같은 순간 `order_sheet_xlsx_download`, `upgrade_click`(`trigger`=sheet_upsell, 30명 안내는 매개변수 없이 그대로), `pricing_view`(`trigger`=nav|limit_30|sheet_upsell)와 `sheet_upsell` 이면 `upsell_pricing_view`, `preregister_submit` 과 진입이 `sheet_upsell` 이면 `upsell_preregister_submit`. xlsx 를 만들지 못하면 `order_sheet_download` 를 보내지 않는다.
- S6 사전 검사(웹 venture 통합 흐름 task): `release.json` `build.command` 로 운영 빌드를 돌리고 `seo_static.py`·`ui_lint.py` 가 0건인지 본다. 페이지마다 title·description 이 다르고 `<h1>` 이 하나다. 바닥 법적 링크(`/privacy`·`/operator`)는 1차에서 이미 있어 바꾸지 않는다.
- 명시적 제외: 은행 꼴·실패 이유·단위 숫자·폼 다시 고르기·기존 요소 Key 바꿔 달기(TASK-1), `lib/analytics/events.ts` 타입(TASK-0a), 인수 시험과 표본 파일, `firestore.rules`, CI workflow, `ultra.config.json`, 가격 안내 화면 문구(2차 그대로, UXDR-0003 N절).
- 건드리면 회귀 나는 것: 1차 CSV 내려받기 바이트(BOM·CRLF·RFC 4180 인용·`'` 접두), 2차 30명 안내의 `upgrade_click`(매개변수 없음)과 `pricing_view` `{trigger: 'limit_30'}`, 1·2차 사전 등록, 1·2차 FAQPage JSON-LD 질문 1~4, TASK-1 의 거래내역 흐름, 첫 화면 무게(SheetJS 가 첫 화면 청크에 들지 않는다).

## 3. 의존성

- 선행 task: TASK-1(TC-007·012 가 TASK-1 의 은행 꼴 미리 고르기·암호 실패 흐름 위에서 돌고, TC-011 이 TASK-1 이 바꿔 단 `pricing_link`·`email_input` Key 를 쓴다. 통합 흐름 task 라 나머지 구현 task 에 기댄다)
- 외부 자원·결정: 없음(SheetJS 0.20.3 은 이미 의존성이다)

## 4. 검증 기준

- [ ] V1: 저장소 루트에서 CIC-0015 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-group-buy-order-reconciler-i3-001~012 가 모두 passed 이고(이 task 몫은 001·004·007·008·011·012), 1차 TC-group-buy-order-reconciler-001~012 와 2차 TC-group-buy-order-reconciler-i2-001~016 도 모두 passed 다(integration 층).
- [ ] V2: 단위 시험이 기대값을 낸다(명령 `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 종료 코드 0). 1차 표본 주문표로 `orderSheetTables` 가 `context/TASK-2.md` E1 의 두 표(머리 포함 사람별 8행, 합계 5행)를 내고, `orderSheetCsv` 출력 바이트가 바꾸기 전 1차 시험의 기대 바이트와 같으며, `buildOrderWorkbook` 결과를 SheetJS 로 다시 읽으면 시트 이름이 차례로 「사람별 주문표」「상품별 합계」 이고 수량·금액·발주 수량 데이터 칸이 `t === 'n'`, 금액 칸 서식이 `#,##0`, 수량 칸 서식이 `0` 이다. `orderSheetXlsxFileName(new Date(2026, 10, 18))` 이 `공구주문표_20261118.xlsx` 다. `FAQ_ITEMS` 가 여섯이고 다섯째 질문이 「공구 주문서를 엑셀로 정리할 수 있나요?」 다.
- [ ] V3: `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다.
- [ ] V4: `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`) 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://gonggu-jangbu.web.app` 가 0건이다(FAQPage 포함, `page_title_duplicate`·`page_h1_not_one` 없음). 같은 빌드에서 `grep -c "공구 주문서를 엑셀로 정리할 수 있나요?" apps/web/out/index.html` 가 1 이상이고 `grep -l "cdn.sheetjs.com" -r apps/web/out` 가 0줄이다.
- [ ] V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다(위반 0건).
- [ ] V6: `grep -rnE "\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b" apps/web/lib/export apps/web/lib/sheet apps/web/lib/seo apps/web/lib/session` 가 0줄이고 `grep -rn "cdn.sheetjs.com" apps/web/app apps/web/components apps/web/lib` 가 0줄이다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/firebase-gcp.md
- 정본 사본: `context/TASK-2.md`(이 task 의 TC 원문과 E1, 공통 전제·실행 환경, ADR-0003 2.1·2.6·2.7·2.8·6절 해당 시그니처, analytics-spec EVT-01·02·10~14·2절, release.json). 화면 배치·문구·Key 는 `brief.md` 4.1(UX-i3-01 default·loading·upsell·보이는 문구)·4.2·4.3·4.4 다.
- 단가 열(ADR-0003 N절 상류 확인 요청, 제안 표지 `[S2]`)은 답이 없어 ADR 6절 지금 머리대로 만든다. TC-001 은 「단가 열이 있으면 숫자 칸」 이라 이 머리로 green 이 된다. 답이 선택지 1·2 로 오면 spec·ADR·테스트 계획을 바꾸는 CR 이 먼저이고 이 task 범위를 넘는다.
- 이 task 를 끝낼 때 ui-quality 5절 출시 전 확인을 `web_shot.py` 로 찍어 PR 에 붙인다(375·1280, 구독 안내 줄이 보이는 상태 포함).
- 남은 위험: 쓰기 청크를 미리 불러오기 전에 연결이 끊기면 xlsx 를 만들지 못한다(ADR Risks). S6 배포 뒤 `order_sheet_download` 의 `format` 비율로 본다.
