<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: group-buy-order-reconciler-i3
task-id: TASK-2
input-docs:
  - .planning/epics/group-buy-order-reconciler-i3/brief.md
  - .planning/epics/group-buy-order-reconciler-i3/tasks/TASK-2.md
related:
  - .planning/epics/group-buy-order-reconciler-i3/context/TASK-2.md
supersedes: null
superseded-by: null
---

# Impl: TASK-2 주문표 xlsx 내려받기·xlsx 뒤 구독 안내·가격 안내 진입·FAQ·SEO(통합 흐름)

## 판정 요약

- 만드는 것: 주문표를 두 표(`orderSheetTables`)로 만들어 CSV(바이트 그대로)와 xlsx(시트 둘, 숫자 칸)로 직렬화하는 순수 함수와 단위 시험, xlsx 쓰기·읽기 청크 미리 불러오기, xlsx 를 받은 회차에만 보이는 구독 안내 줄 상태와 분석 이벤트 판정, 가격 안내 진입 셋(`nav`·`limit_30`·`sheet_upsell`)별 열람·사전 등록 이벤트, 주문표 아래 내려받기 묶음 화면(xlsx·CSV 단추 둘, 300ms 넘으면 「엑셀 파일 만드는 중」, 구독 안내 줄), FAQ 질문 5·6·검색어·`llms.txt` 한 줄씩.
- 지금 판정할 것 (근거 없이 가정으로 정한 곳. 무인 모드라 아래대로 진행):
  - J1. xlsx 를 만들지 못했을 때(쓰기 청크를 못 받음 등) 화면 반응은 brief 가 정하지 않았다(UX-i3-01 offline 은 `na`). 안내 문구를 새로 만들지 않고 단추를 원래 글자로 돌리며 `order_sheet_download`·구독 안내 줄도 내지 않는다(task 2절 「xlsx 를 만들지 못하면 보내지 않는다」). 거절된 청크 약속은 캐시에서 비워 다음 누름이 다시 받는다.
  - J2. batch 가 5개다(지시는 2~4개 정도). 한 batch 5파일 상한과 「순수 함수 batch / 화면 batch 분리」 지시를 함께 지키면 순수 셋(표·CSV / xlsx 쓰기·미리 불러오기 / 상태·이벤트) + 화면 하나 + 검색 노출 하나가 된다.
  - J3. 가격 안내 이벤트 판정(`pricingViewEvents`·`preregisterSubmitEvents`)을 task 2절 범위 안의 `lib/limits.ts` 에 둔다. 새 파일을 만들면 범위 밖 경로가 생긴다. `lib/analytics/events.ts` 는 TASK-0a 소유라 못 고친다.
  - J4. xlsx 쪽 `order_sheet_download` 는 `events.ts` 의 `orderSheetDownloadEvent` 가 `format: 'csv'` 고정이라 못 쓴다. `ledger-state.ts` 의 `xlsxDownloadEvents(sheet)` 가 `peopleBucket` 으로 직접 만든다(events.ts 는 부르기만).
  - J5. 첫 화면 title 문구. 기존 「공구 입금 확인」 을 「은행 거래내역 엑셀 입금 확인」 으로 넓히고 「공구 주문서 엑셀 정리」 를 더해 기존 검색어(카톡 주문 정리·미입금 안내 문구)는 빼지 않는다. 길이는 길어진다(약 55자). 정확한 최종 글은 batch 5 에서 정한다.
  - J6. task 2절이 영향 파일로 든 `app/pricing/page.tsx`·`components/faq-section.tsx` 는 읽어 보니 고칠 곳이 없다(진입은 클라이언트 컴포넌트가 주소에서 읽고, FAQ 는 배열을 그대로 그린다). 수정 없이 둔다. 고칠 일이 생기면 batch 4·5 포함 파일에 더해야 한다.
- 남은 위험:
  - V1(인수 시험, firebase 에뮬레이터)·V4(`seo_static`)·V5(`ui_lint`)는 메인이 마지막에 돈다. 돌리는 때는 4절 아래 「메인이 직접 돌릴 것」 에 적었다.
  - 300ms 뒤 「엑셀 파일 만드는 중」 은 타이머 한 줄이라 단위·인수 시험 어느 쪽도 못 잡는다. web_shot 으로 네트워크를 늦춘 모습을 눈으로 본다(5절).
  - `lucide-react` 의 `Layers`(겹 아이콘) 실재를 node_modules 가 없어 확인하지 못했다. batch 4 typecheck 가 보고, 없으면 `Layers2` 나 `Copy` 로 바꾼다.
  - `verify_gate_mapping.py` 결과는 `GATE_MAPPING=green`(assignment-only)이다. 게이트가 실제로 돌았는지는 워커의 `v_items_check` 가 본다.
  - 단가 열은 상류 답이 없어 ADR 6절 지금 머리로 짓는다(미결 사안 표).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 사람별 시트의 단가 열을 둘지(ADR-0003 N절 선택지 1·2·3, 제안 표지 `[S2]`) | 상류 확인 요청의 답(사람) | 답이 오기 전에는 머리 `주문자,상품,옵션,수량,금액` 으로 짓는다(TC-001 은 이 머리로 green). 답이 1·2 면 spec·ADR·테스트 계획을 바꾸는 CR 이 먼저이고 이 task 범위 밖이다 |

## 1. 가정·전제

- A1. 탐색은 Grep·Glob·Read 로 했다. qmd 는 이 worktree 에서 문서 0건이고 graphify MCP 는 연결이 닫혀 쓰지 못했다.
- A2. TASK-0a 가 만든 스텁이 이미 있다. `order-tables.ts`·`order-xlsx.ts` 는 빈 몸, `order-csv.ts` 의 `orderSheetXlsxFileName` 은 빈 글 반환·`downloadBytes` 는 빈 몸, `load-sheet-modules.ts` 의 `prefetchSheetModules` 는 빈 몸이다. `LedgerState.xlsxDownloadedThisRound` 필드와 처음값, `limits.ts` 의 `SHEET_UPSELL_PRICING_HREF`, `events.ts` 의 이벤트 타입·`PricingTrigger`·`pricingTrigger()`, `ux-keys.ts` 의 `DownloadXlsxButton`·`UpsellNotice`·`UpsellTitle`·`UpsellText`·`UpsellButton` Key 도 이미 있다. 이 task 는 그 몸과 연결을 채운다.
- A3. 「`load-workbook-reader` 대체 여부」: 이미 대체됐다. `lib/sheet/` 에는 `load-sheet-modules.ts` 하나뿐이고 옛 파일은 없다. 남은 일은 `prefetchSheetModules` 몸을 채우고 임시 `prefetchWorkbookReader` 를 지우는 것(그 호출자는 `ledger-tool.tsx` 하나)이다.
- A4. 새 화면·라우트·모달이 없다. 내려받기 묶음과 구독 안내 줄은 기존 `order_section` 안 요소다(UXDR-0003: 모달·닫기 없음, 포커스·스크롤 이동 없음). 컨테이너 대안 검토는 해당 없음.
- A5. 단가 열은 넣지 않는다(task N절). 사람별 머리 `주문자,상품,옵션,수량,금액`, 합계 머리 `상품,옵션,발주 수량`. 숫자 서식은 열 제목으로 정한다(`수량`·`발주 수량` → `0`, `금액` → `#,##0`). 나중에 단가 열이 오면 제목 표에 한 줄만 더하면 된다.
- A6. `components/**` 에는 위젯 시험 환경이 없다(vitest `environment: 'node'`, jsdom 없음, `format.test.ts` 하나뿐). 그래서 판정은 모두 `lib/**` 순수 함수로 뽑아 `unit` 으로 받고, 화면에 닿는지는 인수 시험(`integration`)이 받는다.
- A7. 인수 시험은 `apps/web/e2e/acceptance/i3-sheet.spec.ts`(TC-001·004)·`i3-analytics.spec.ts`(TC-008·011)·`i3-privacy.spec.ts`(TC-007·012)에 이미 있다(QA 소유, 고치지 않는다). 선택자는 `data-ux-key` 이고 구독 안내 줄은 `download_button` 보다 아래(y 좌표)여야 한다.
- A8. xlsx 단추를 누르는 동안 두 번 눌러도 파일이 한 번만 나가게 진행 중 표시(ref)로 막는다. 300ms 전에는 `disabled` 가 아니므로 이 ref 가 필요하다.
- A9. 구독 안내 줄에는 `role="status"` 나 `aria-live` 를 달지 않는다(포커스·스크롤·낭독을 끌어오지 않는다는 UXDR 취지, 명세에 낭독 요구 없음).
- A10. 쓰기 모듈은 `order-xlsx.ts` 맨 위에서 `import { utils, write } from 'xlsx'` 로 정적으로 읽고(`read-workbook.ts` 와 같은 꼴), 이 파일을 부르는 곳은 `loadWorkbookWriter()` 의 `import()` 하나뿐이다. `order-csv.ts`·`order-tables.ts`·`ledger-state.ts` 는 `order-xlsx` 를 값으로 가져오지 않는다(타입도 쓰지 않는다). 그래야 SheetJS 가 첫 화면 청크에 들지 않고 읽기와 같은 공유 청크를 쓴다.

## 2. 영향 파일

경로는 모두 Read·Grep·Glob 으로 실재를 확인했다. 신규 4개는 부모 폴더가 실재한다. qmd 는 문서 0건이라 쓰이지 않았고 모든 출처가 `read` 다. 경로는 저장소 루트 기준이다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/export/order-tables.ts` | 수정 | `orderSheetTables` 몸(스텁 → 사람별 행·합계 행) | read |
| `apps/web/lib/export/order-tables.test.ts` | 신규 | E1 두 표(사람별 머리 포함 8행, 합계 5행)·숫자 칸·빈 주문표 | read |
| `apps/web/lib/export/order-csv.ts` | 수정 | `orderSheetCsv` 를 표 직렬화로 바꿈(바이트 그대로), `orderSheetXlsxFileName`·`downloadBytes` 몸 | read |
| `apps/web/lib/export/order-csv.test.ts` | 수정 | 기존 단언은 그대로 두고 xlsx 파일 이름·빈 주문표 바이트 고정 케이스만 더함 | read |
| `apps/web/lib/export/order-xlsx.ts` | 수정 | `buildOrderWorkbook` 몸(시트 둘·숫자 칸·서식) | read |
| `apps/web/lib/export/order-xlsx.test.ts` | 신규 | 만든 바이트를 SheetJS 로 다시 읽어 시트 이름·`t`·`z` 단언 | read |
| `apps/web/lib/sheet/load-sheet-modules.ts` | 수정 | `prefetchSheetModules` 몸, `loadWorkbookWriter` 캐시·거절 시 비움, 임시 `prefetchWorkbookReader` 삭제(batch 4) | read |
| `apps/web/lib/sheet/load-sheet-modules.test.ts` | 신규 | 유휴 콜백 있음·없음(999ms/1000ms)·한쪽 거절 시 다시 시도 | read |
| `apps/web/lib/limits.ts` | 수정 | `SHEET_UPSELL_PRICING_HREF` 는 이미 있음. `pricingViewEvents`·`preregisterSubmitEvents` 추가 | read |
| `apps/web/lib/limits.test.ts` | 수정 | 진입 셋별 이벤트 목록 케이스 추가 | read |
| `apps/web/lib/seo/faq.ts` | 수정 | `FAQ_ITEMS` 에 질문 5·6 과 답 5·6, 머리 주석 | read |
| `apps/web/lib/seo/faq.test.ts` | 신규 | 여섯 개·다섯째 질문·질문 1~4 글 불변·JSON-LD 가 같은 배열 | read |
| `apps/web/lib/session/ledger-state.ts` | 수정 | `NO_RECONCILE` 에 `xlsxDownloadedThisRound: false`, `markXlsxDownloaded`, `xlsxDownloadEvents` | read |
| `apps/web/lib/session/ledger-state.test.ts` | 수정 | 구독 안내 표시 켜기·끄기, 이벤트 목록 케이스 | read |
| `apps/web/components/ledger/order-section.tsx` | 수정 | 내려받기 소제목·설명·xlsx 단추·CSV 단추(둘 다 보조 모양)·300ms 뒤 만드는 중·구독 안내 줄 | read |
| `apps/web/components/ledger-tool.tsx` | 수정 | 마운트 뒤 `prefetchWorkbookReader` → `prefetchSheetModules` | read |
| `apps/web/components/pricing-view-tracker.tsx` | 수정 | `pricingViewEvents(trigger)` 로 `pricing_view` 와 진입별 판정 이벤트 | read |
| `apps/web/components/preregister-form.tsx` | 수정 | `preregisterSubmitEvents(entry)` 로 성공 때 이벤트 목록 | read |
| `apps/web/app/pricing/page.tsx` | 수정 없음(확인) | 진입 셋은 클라이언트 컴포넌트가 주소에서 읽는다. 화면 문구는 2차 그대로(UXDR-0003 N절) | read |
| `apps/web/components/faq-section.tsx` | 수정 없음(확인) | `items` 배열을 그대로 `<details>` 로 그려 질문 5·6 이 저절로 들어온다 | read |
| `apps/web/app/page.tsx` | 수정 | `metadata` title·description 에 검색어 둘(화면 제목 h1 은 `ledger-tool.tsx` 라 안 건드림) | read |
| `apps/web/app/page-metadata.test.ts` | 수정 | title·description 둘 다 두 검색어를 담고 「공구장부」 가 남는지 단언 | read |
| `apps/web/app/llms.txt/route.ts` | 수정 | xlsx 내려받기·은행 꼴 미리 고르기 한 줄씩 | read |

**손대지 말 것**:

- `apps/web/lib/analytics/events.ts`·`events.test.ts`: TASK-0a 소유. 부르기만 한다(`track`·`peopleBucket`·`pricingTrigger`·`PricingTrigger`).
- `apps/web/e2e/acceptance/**`·`apps/web/e2e/support.ts`·`apps/web/test/fixtures/**`: QA 소유. 고치면 scope_violation.
- `firestore.rules`·CI workflow·`ultra.config.json`.
- `apps/web/components/ledger/limit-notice.tsx`: 2차 30명 안내의 `upgrade_click` 은 `params: {}`(매개변수 없음) 그대로. 구독 안내 줄만 `{trigger: 'sheet_upsell'}` 를 싣는다.
- CSV 출력 바이트(BOM·CRLF·RFC 4180 인용·`'` 접두)와 `orderSheetFileName`. `order-csv.test.ts` 의 기존 단언은 한 글자도 안 바꾼다.
- `apps/web/lib/bank/**`·`intake-section.tsx`·`bank-section.tsx`·`reconcile-section.tsx`·`ux-keys.ts`: TASK-1 몫이고 이미 끝났다.
- `lib/export`·`lib/sheet`·`lib/seo`·`lib/session` 아래 글(주석 포함)에 네트워크 호출 낱말(V6 grep 이 세는 `fetch`·`XMLHttpRequest`·`WebSocket`·`EventSource`·`sendBeacon`)과 `cdn.sheetjs.com` 을 쓰지 않는다.
- 가격 안내 화면 문구·구조(2차 그대로).

## 3. Commit 로드맵

batch 1~3 은 순수 함수(화면 아님), batch 4 가 화면 파일을 바꾸는 유일한 batch, batch 5 는 검색 노출(서버 메타·문구 데이터, `page.tsx` 는 `metadata` 글만 바꾸고 JSX 는 그대로). 각 batch 끝에 아래 명령 하나로 시험·정적 검사를 돈다: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/group-buy-order-reconciler-i3` (batch 시험만 볼 때는 `--only <시험 파일>`).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 주문표 두 표 만들기와 CSV 직렬화(바이트 그대로)·xlsx 파일 이름·바이트 내려받기 | `apps/web/lib/export/order-tables.ts`, `apps/web/lib/export/order-tables.test.ts`, `apps/web/lib/export/order-csv.ts`, `apps/web/lib/export/order-csv.test.ts` | `--only lib/export/order-tables.test.ts`, `--only lib/export/order-csv.test.ts`. 단위 변환·null 빈값(옵션 없는 칸, 0건 주문표)을 새로 쓰므로 새 시험이 이 batch 에 있다 |
| 2 | xlsx 쓰기와 읽기·쓰기 청크 미리 불러오기 | `apps/web/lib/export/order-xlsx.ts`, `apps/web/lib/export/order-xlsx.test.ts`, `apps/web/lib/sheet/load-sheet-modules.ts`, `apps/web/lib/sheet/load-sheet-modules.test.ts` | `--only lib/export/order-xlsx.test.ts`, `--only lib/sheet/load-sheet-modules.test.ts`. 단위 변환(숫자 칸·서식)·경계값(999/1000ms)·null 빈값(유휴 콜백 없음) 새 시험 |
| 3 | 구독 안내 표시 상태와 분석 이벤트 판정(주문표 xlsx 이벤트·가격 안내 진입 셋) | `apps/web/lib/session/ledger-state.ts`, `apps/web/lib/session/ledger-state.test.ts`, `apps/web/lib/limits.ts`, `apps/web/lib/limits.test.ts` | `--only lib/session/ledger-state.test.ts`, `--only lib/limits.test.ts`. 판정 순서(이벤트 목록 순서)·화면 동작 판정(회차별 표시 켜기·끄기)을 새로 쓰므로 새 시험이 이 batch 에 있다 |
| 4 | 화면: 주문표 내려받기 묶음(xlsx·CSV 단추, 만드는 중)·구독 안내 줄·청크 미리 불러오기 연결·가격 안내 진입 이벤트 연결 | `apps/web/components/ledger/order-section.tsx`, `apps/web/components/ledger-tool.tsx`, `apps/web/lib/sheet/load-sheet-modules.ts`(임시 `prefetchWorkbookReader` 삭제만), `apps/web/components/pricing-view-tracker.tsx`, `apps/web/components/preregister-form.tsx` | 전체 `gate_verify.sh`(lint·typecheck·단위). 화면 판정은 batch 3 단위 시험이 받고 화면에 닿는지는 V1 인수 시험이 받는다. 이 batch 끝에 `web_shot.py` 로 375·1280 을 찍는다(구독 안내 줄 보이는 상태 포함) |
| 5 | 검색 노출: FAQ 질문 5·6·첫 화면 검색어·llms.txt | `apps/web/lib/seo/faq.ts`, `apps/web/lib/seo/faq.test.ts`, `apps/web/app/page.tsx`, `apps/web/app/page-metadata.test.ts`, `apps/web/app/llms.txt/route.ts` | `--only lib/seo/faq.test.ts`, `--only app/page-metadata.test.ts`. 새 시험이 같은 batch 에 있다 |

batch 설명(워커가 몸을 짤 때의 세부):

- batch 1:
  - `orderSheetTables`: 사람별 행은 `orderers` 의 `lines` 를 순서대로 `[name, product, option, quantity, amount]`, 합계 행은 `optionTotals` 를 `[product, option, quantity]`. 머리는 상수로 두고 `quantity`·`amount` 는 `number` 그대로.
  - `orderSheetCsv`: `[머리, ...행]` 두 묶음을 지금과 같은 모양으로 잇는다(첫 묶음, 빈 줄 하나, 둘째 묶음, 끝 CRLF, 맨 앞 BOM). `textCell`·`row` 는 그대로 두고 표를 돌려 쓴다. 0건 주문표는 `머리\r\n\r\n머리\r\n`.
  - `orderSheetXlsxFileName`: `orderSheetFileName` 과 날짜 글 만드는 부분을 공유하고 확장자만 `.xlsx`.
  - `downloadBytes`: `downloadText` 와 같은 `a[download]` 누르기를 작은 내부 함수 하나로 묶어 둘이 쓴다(1초 뒤 주소 풀기 그대로). TS 가 `Uint8Array` 를 `BlobPart` 로 안 받으면 `new Blob([bytes.slice()], ...)` 로 복사한다.
  - 새 시험: `order-tables.test.ts` 는 1차 표본(`chat-android.txt`·`products.txt`)으로 E1 을 단언한다. `order-csv.test.ts` 에는 `orderSheetXlsxFileName(new Date(2026, 10, 18))` 과 0건 주문표 바이트 두 케이스만 더한다.
- batch 2:
  - `buildOrderWorkbook`: 두 표마다 `utils.aoa_to_sheet([header, ...rows])` 를 만들고 데이터 셀 중 `number` 인 칸에 열 제목으로 정한 서식 `z` 를 단다(`수량`·`발주 수량` → `0`, `금액` → `#,##0`). 글자 칸은 원래 글 그대로(`'` 접두 없음). 시트는 「사람별 주문표」「상품별 합계」 순으로 `utils.book_new`·`book_append_sheet` 하고 `write(wb, {type: 'array', bookType: 'xlsx', compression: true})` 결과를 `new Uint8Array(...)` 로 돌려준다.
  - 시험은 `read(bytes, {type: 'array', cellNF: true})` 로 되읽는다(서식 `z` 는 `cellNF` 가 있어야 읽힌다). 케이스: 시트 이름과 순서, 머리 칸 `t === 's'`, 수량·금액·발주 수량 데이터 칸 `t === 'n'` 과 `z`, 주문자·상품·옵션 칸은 숫자 아님, `=` 로 시작하는 이름이 `'` 없이 그대로, 0건 표는 머리만 있는 시트 둘.
  - `prefetchSheetModules`: `requestIdleCallback` 이 있으면 거기서, 없으면 `setTimeout(…, 1000)` 에서 `loadWorkbookReader()`·`loadWorkbookWriter()` 를 함께 부르고 실패는 삼킨다(눌렀을 때 다시 시도). `loadWorkbookWriter` 도 읽기처럼 약속을 캐시하고 거절되면 비운다. 이 batch 에서는 `prefetchWorkbookReader` 를 그대로 둔다(호출자 `ledger-tool.tsx` 가 batch 4 까지 쓴다).
  - 시험은 `vi.resetModules`·`vi.doMock` 으로 두 모듈 로드 횟수를 센다(모킹 두 곳과 타이머만, 상한 3 미만).
- batch 3:
  - `NO_RECONCILE` 에 `xlsxDownloadedThisRound: false` 를 더한다. 그러면 새 주문표(`applyOutcome` 의 `sheet`·`no_orders`·`format_error`)와 「파일 다시 넣기」(`pressReset`)에서 꺼지고, 워드마크는 처음 상태로 돌아가 꺼진다. 같은 회차에 거래내역을 읽어도(`withNewBank`) 안 꺼진다.
  - `markXlsxDownloaded(state)`: 표시만 켠다.
  - `xlsxDownloadEvents(sheet)`: `[order_sheet_download{format: 'xlsx', people_bucket}, order_sheet_xlsx_download{}]` 순서.
  - `limits.ts`: `pricingViewEvents(trigger)` → `nav` 는 `[pricing_view]`, `limit_30` 은 `[pricing_view, limit_pricing_view]`, `sheet_upsell` 은 `[pricing_view, upsell_pricing_view]`. `preregisterSubmitEvents(entry)` → 항상 `preregister_submit` 먼저, `limit_30` 이면 `limit_preregister_submit`, `sheet_upsell` 이면 `upsell_preregister_submit`. 모두 `params` 는 매개변수 없음(`pricing_view` 만 `{trigger}`). `events.ts` 는 타입만 가져온다(`import type`).
  - 기존 `ledger-state.test.ts` 의 `toEqual({...INITIAL_LEDGER_STATE, reconcileScrollRequest: 1})` 류 단언은 필드가 이미 처음값에 있어 그대로 통과한다.
- batch 4:
  - `order-section.tsx`: 「전체 합계」 줄 아래, 기존 CSV 단추 자리에 hairline 위 줄(`border-t pt-4`)로 나눈 묶음. 소제목(h3) 「주문표 내려받기」, 설명 한 줄, 단추 둘(위 xlsx `download_xlsx_button`, 아래 CSV `download_button`)을 둘 다 `variant="outline"`·`Download` 아이콘·`w-full`(높이 48 은 `Button` 기본)로 같은 모양. CSV 단추는 지금 `default`(주 버튼) 모양이라 `outline` 으로 바꾼다. `data-ux-key` 와 `download` 동작은 그대로.
  - xlsx 누름: 진행 중 ref 가 켜져 있으면 무시. `setTimeout(setBusy(true), XLSX_BUSY_DELAY_MS)` 를 걸고 `loadWorkbookWriter()` → `buildOrderWorkbook(orderSheetTables(sheet))` → `downloadBytes(bytes, orderSheetXlsxFileName(new Date()), XLSX_MIME)` 가 성공한 직후 `updateLedgerState(markXlsxDownloaded)` 와 `xlsxDownloadEvents(sheet).forEach(track)`. 실패(J1)면 둘 다 하지 않는다. `finally` 에서 타이머를 풀고 busy·ref 를 끈다. busy 동안 글자 「엑셀 파일 만드는 중」, `disabled`.
  - 구독 안내 줄: `state.xlsxDownloadedThisRound` 가 참일 때만 두 단추 바로 아래(같은 `section` 안)에 `data-ux-key=upsell_notice` 묶음(`border-t pt-4`, 박스·그림자 없음). `Layers` 아이콘, 제목 h3 `upsell_title`, 설명 `upsell_text`, 「구독 안내 보기」 는 `next/link` 로 `SHEET_UPSELL_PRICING_HREF`, `buttonVariants({variant: 'outline'})`, `onClick` 에서 `track({name: 'upgrade_click', params: {trigger: 'sheet_upsell'}})`(`limit-notice.tsx` 와 같은 꼴). 닫기 버튼·`role="dialog"`·포커스 이동·스크롤 이동 없음. 문구는 brief 4.1 보이는 문구 절 그대로.
  - `ledger-tool.tsx`: `prefetchSheetModules` 로 바꿔 부른다. 이어서 `load-sheet-modules.ts` 의 `prefetchWorkbookReader` 를 지운다(남은 호출자 없음을 Grep 으로 확인).
  - `pricing-view-tracker.tsx`: `pricingViewEvents(pricingTrigger(window.location.search)).forEach(track)`(한 번만 보내는 ref 가드는 그대로).
  - `preregister-form.tsx`: 성공 때 `preregisterSubmitEvents(props.entry ?? pricingTrigger(window.location.search)).forEach(track)`.
  - ui_lint 주의: 리터럴에 `...` 3점·영문 대문자만 든 글·「확인」 단독 버튼·글 끝 `→` 를 쓰지 않는다. 색은 기존 토큰 클래스(`border`·`text-muted-foreground`)만 쓴다.
- batch 5:
  - `FAQ_ITEMS` 에 brief 4.1 보이는 문구 절의 질문 5·답 5·질문 6·답 6 을 글자 그대로 더한다. 질문 1~4 는 한 글자도 안 바꾼다.
  - `page.tsx`: 두 검색어 「공구 주문서 엑셀 정리」「은행 거래내역 엑셀 입금 확인」 이 `TITLE`(「공구장부」 유지)과 `DESCRIPTION` 에 모두 부분 문자열로 들어가게 한다. `openGraph.title` 은 계속 `TITLE` 과 같다(기존 시험).
  - `llms.txt`: `## 주문표 내려받기`(사람별 주문표·상품별 합계 두 시트 xlsx 와 CSV, 엑셀 파일도 브라우저 안에서 만든다)와 `## 은행 꼴 미리 고르기`(카카오뱅크·토스뱅크·국민·신한·우리·하나·농협 거래내역은 입금자명 열·입금액 열을 미리 고르고 다르면 바꾼다) 두 절을 더한다. 기존 줄은 그대로.

## 4. 검증 매핑

사람이 눈으로 확인할 것 칸은 task V 문구 그대로다. 게이트 칸은 다섯 값뿐이다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2, 3, 5 | unit | TC-001·004·008·011 이 기대하는 판정을 먼저 단위로 받는다. `order-tables.test.ts`(E1 두 표), `order-xlsx.test.ts`(시트 이름·`t`·`z`), `ledger-state.test.ts`(구독 안내 표시 켜기·끄기, `xlsxDownloadEvents` 순서), `limits.test.ts`(진입 셋별 이벤트), `faq.test.ts`(질문 5·6) | V1: 저장소 루트에서 CIC-0015 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-group-buy-order-reconciler-i3-001~012 가 모두 passed 이고(이 task 몫은 001·004·007·008·011·012), 1차 TC-group-buy-order-reconciler-001~012 와 2차 TC-group-buy-order-reconciler-i2-001~016 도 모두 passed 다(integration 층). |
| V1 | 4 | integration | 위 명령을 batch 5 까지 끝난 뒤 메인이 돈다. 이 task 몫: `i3-sheet.spec.ts`(TC-001·004), `i3-analytics.spec.ts`(TC-008·011), `i3-privacy.spec.ts`(TC-007·012). 1·2차 인수 시험 전체도 같은 실행에서 본다. 시험 파일은 고치지 않는다 | V1: 저장소 루트에서 CIC-0015 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-group-buy-order-reconciler-i3-001~012 가 모두 passed 이고(이 task 몫은 001·004·007·008·011·012), 1차 TC-group-buy-order-reconciler-001~012 와 2차 TC-group-buy-order-reconciler-i2-001~016 도 모두 passed 다(integration 층). |
| V2 | 1, 2, 3, 5 | unit | `npm --prefix apps/web test` 가 `order-tables.test.ts`(사람별 8행·합계 5행), `order-csv.test.ts`(기존 TC-004 바이트 단언 그대로 + `orderSheetXlsxFileName(new Date(2026, 10, 18))` = `공구주문표_20261118.xlsx`), `order-xlsx.test.ts`(시트 이름 순서·`t === 'n'`·`#,##0`·`0`), `faq.test.ts`(여섯 개·다섯째 질문)를 통과 | V2: 단위 시험이 기대값을 낸다(명령 `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 종료 코드 0). 1차 표본 주문표로 `orderSheetTables` 가 `context/TASK-2.md` E1 의 두 표(머리 포함 사람별 8행, 합계 5행)를 내고, `orderSheetCsv` 출력 바이트가 바꾸기 전 1차 시험의 기대 바이트와 같으며, `buildOrderWorkbook` 결과를 SheetJS 로 다시 읽으면 시트 이름이 차례로 「사람별 주문표」「상품별 합계」 이고 수량·금액·발주 수량 데이터 칸이 `t === 'n'`, 금액 칸 서식이 `#,##0`, 수량 칸 서식이 `0` 이다. `orderSheetXlsxFileName(new Date(2026, 10, 18))` 이 `공구주문표_20261118.xlsx` 다. `FAQ_ITEMS` 가 여섯이고 다섯째 질문이 「공구 주문서를 엑셀로 정리할 수 있나요?」 다. |
| V3 | 1, 2, 3, 4, 5 | static | 매 batch 끝에 `gate_verify.sh` 가 돌리는 `npm --prefix apps/web run lint`·`typecheck` 종료 코드 0 | V3: `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다. |
| V4 | 5 | static | batch 5 까지 끝난 뒤 메인이 `npm --prefix apps/web ci && npm --prefix apps/web run build` → `seo_static.py apps/web/out --base-url https://gonggu-jangbu.web.app` 0건, `grep -c` 로 FAQ 문구 1 이상, `grep -l "cdn.sheetjs.com" -r apps/web/out` 0줄 | V4: `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`) 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://gonggu-jangbu.web.app` 가 0건이다(FAQPage 포함, `page_title_duplicate`·`page_h1_not_one` 없음). 같은 빌드에서 `grep -c "공구 주문서를 엑셀로 정리할 수 있나요?" apps/web/out/index.html` 가 1 이상이고 `grep -l "cdn.sheetjs.com" -r apps/web/out` 가 0줄이다. |
| V5 | 4, 5 | static | batch 4·5 끝난 뒤 메인이 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 코드 0(위반 0건) | V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다(위반 0건). |
| V6 | 1, 2, 3, 5 | static | `grep -rnE "\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b" apps/web/lib/export apps/web/lib/sheet apps/web/lib/seo apps/web/lib/session` 0줄, `grep -rn "cdn.sheetjs.com" apps/web/app apps/web/components apps/web/lib` 0줄(주석 포함이라 batch 마다 본다) | V6: `grep -rnE "\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b" apps/web/lib/export apps/web/lib/sheet apps/web/lib/seo apps/web/lib/session` 가 0줄이고 `grep -rn "cdn.sheetjs.com" apps/web/app apps/web/components apps/web/lib` 가 0줄이다. |

**메인이 직접 돌릴 것(이 impl-worker 는 돌리지 않는다)**:

- V4·V5(batch 5 뒤 한 번, V5 는 batch 4 뒤에도 가능): 빌드가 오래 걸리고 `out/` 산출물을 읽는다.
- V1: batch 5 뒤 마지막에 한 번. 에뮬레이터가 필요하다. 못 돌리면 6절에 사유를 적고 PR 확인 표에 미확인으로 둔다.
- 화면 확인: batch 4 뒤 `web_shot.py` 로 375·1280 을 찍는다. 구독 안내 줄이 보이는 상태(xlsx 를 받은 뒤)와 보이지 않는 상태(CSV 만 받음)를 둘 다 찍어 PR 에 붙인다(ui-quality 5절).

**인수 시험 대조(읽기만, 고치지 않음)**:

- TC-001: 두 단추 모두 `order_section` 안, 단추 글자는 「주문표 엑셀(xlsx) 내려받기」「주문표 CSV 내려받기」, 파일 이름 `공구주문표_<오늘 YYYYMMDD>.xlsx`, 머리 칸 `t === 's'`, 숫자 열 데이터 칸 `t === 'n'`. 옵션이 없는 칸(감귤 3kg)은 `''` 글자 칸이면 `t === 's'` 라 숫자 열 단언(`numericColumns` 에 없음)과 어긋나지 않는다.
- TC-004: CSV 만 받은 뒤 `upsell_notice` 가 `toHaveCount(0)` 이라 닫힌 상태에서 DOM 에 아예 없어야 한다(숨김 처리 금지). 열린 뒤 `upsell_notice` 의 y 가 `download_button` 아래, `role="dialog"` 없음, 가격 안내 주소에 `from=sheet_upsell`.
- TC-008: CSV 뒤 `order_sheet_download` 한 번(`csv`)·`order_sheet_xlsx_download` 없음, xlsx 뒤 `order_sheet_download` 가 둘이고 둘째가 `xlsx`·`order_sheet_xlsx_download` 정확히 한 번.
- TC-011: 진입별 판정 이벤트(`upsell_pricing_view`·`upsell_preregister_submit`)는 `sheet_upsell` 에서만, `limit_*` 는 안 난다. 이메일이 dataLayer 에 없다.

## 5. 리스크·트레이드오프

- 리스크 R1. CSV 바이트가 바뀐다. 대응: `orderSheetCsv` 를 표 직렬화로 바꾸되 `textCell`·`row`·BOM·CRLF 를 건드리지 않고, 기존 `order-csv.test.ts` 단언을 한 글자도 안 바꾼 채 통과시킨다(V2). 1차 인수 시험(`ledger.spec.ts`)도 같은 바이트를 본다.
- 리스크 R2. SheetJS 가 첫 화면 청크에 들어간다. 대응: A10 의 정적 import 금지 규칙. `order-xlsx` 는 `loadWorkbookWriter()` 의 `import()` 에서만 부르고, 시험 파일(node)만 정적으로 부른다. batch 4 뒤 `grep` 으로 `order-xlsx` 를 값으로 가져오는 곳이 `load-sheet-modules.ts` 의 `import()` 와 시험뿐인지 본다. 최종 확인은 V4 빌드와 TC-007(엑셀 코드가 페이지 출처 `/_next/static/chunks/` 아래).
- 리스크 R3. 쓰기 청크를 미리 받기 전에 연결이 끊기면 xlsx 를 만들지 못한다(ADR Risks, task N절). 대응: J1(문구 없이 원래 글자로 돌림, 이벤트 안 냄, 캐시 비움). S6 배포 뒤 `order_sheet_download` 의 `format` 비율로 본다.
- 리스크 R4. 구독 안내 줄 표시 상태가 어긋난다(새 회차에 이전 회차의 표시가 남음). 대응: `NO_RECONCILE` 한 곳에 넣어 주문표를 새로 만드는 모든 경로(`applyOutcome` 의 세 갈래·`pressReset`)가 같이 끈다. `pressReset` 의 손으로 이은 입금 확인 단계(`resetArmed` 첫 누름)에서는 안 꺼지는 것이 맞고 시험 케이스에 넣는다. xlsx 만드는 중에 「파일 다시 넣기」 를 눌러 늦게 끝나는 경우에도 다음 새 주문표가 `false` 로 되돌려 다른 회차로 번지지 않는다.
- 리스크 R5. 만드는 중 표시(300ms)가 시험에 안 잡힌다. 대응: 타이머 한 줄뿐이라 구조를 단순하게 두고, batch 4 뒤 개발 도구 네트워크 제한으로 직접 본다(PR 확인 표에 적는다). 보조로 `XLSX_BUSY_DELAY_MS`(300)를 상수로만 쓴다.
- 리스크 R6. `lucide-react` 에 `Layers` 가 없을 수 있다. 대응: batch 4 typecheck 가 잡고, 없으면 `Layers2` 나 `Copy` 로 바꾼다(아이콘 하나라 결과가 안 갈린다).
- 리스크 R7. ui_lint 거짓 양성(「확인」 단독 버튼·`...`·영문 대문자 라벨). 대응: 3절 batch 4 설명의 ui_lint 주의 줄. `.tsx` 에 새로 쓰는 글자는 모두 한글 문구이거나 `CSV`·`xlsx` 가 한글에 섞인 글이다.
- 리스크 R8. 첫 화면 title 이 길어져 검색 결과에서 잘린다(J5). 대응: 새 검색어를 앞쪽에 둔다. 판정은 S6 배포 뒤 검색 노출로 본다.
- fan-in(공용 심볼 수정): graphify skip 사유: MCP 연결이 닫혀 호출 못 함. 대신 Grep 으로 셌다.
  - `ledger-state.ts` 는 `ledger-store.ts`·시험·`summary-bar`·`reminder-section`·`reconcile-section`·`link-picker`·`intake-section`·`bank-section`·`ledger-tool` 9개 파일이 가져온다(5 초과). 대응: 호환 전략 = 추가만 한다. 기존 export 의 이름·시그니처·처음값을 바꾸지 않고 `NO_RECONCILE` 에 키 하나(처음값과 같은 `false`)와 새 export 둘을 더한다.
  - `limits.ts` 는 `limit-notice.tsx`(`LIMIT_PRICING_HREF`·`overFreeLimit`)와 시험이 쓴다. 추가만 한다.
  - `orderSheetCsv`·`orderSheetFileName`·`downloadText` 호출자는 `order-section.tsx` 하나와 시험이다. 시그니처 불변.
  - `FAQ_ITEMS`·`faqJsonLd` 호출자는 `app/page.tsx` 하나다.
  - `prefetchWorkbookReader` 호출자는 `ledger-tool.tsx` 하나이고 batch 4 에서 같이 지운다.
  - `PreregisterForm`·`PricingViewTracker` 호출자는 `app/pricing/page.tsx` 하나이고 props 는 그대로다(`entry` 는 이미 선택).

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족(batch 1 몫) · unit apps/web/lib/export/order-tables.test.ts(사람별 머리 포함 8행·합계 머리 포함 5행), apps/web/lib/export/order-csv.test.ts(기존 TC-004 단언 그대로 통과 + `공구주문표_20261118.xlsx` + 0건 바이트)<br>V1 충족(unit 몫) · 같은 두 시험. integration 은 메인이 batch 5 뒤 돈다<br>V3 충족 · static `gate_verify.sh` 전체(lint·typecheck·test·build) GATE_VERIFY_RESULT=green<br>V6 충족 · static grep 두 줄 모두 0줄 | skip: 공용 심볼의 시그니처·이름이 안 바뀌었다(`orderSheetTables`·`orderSheetCsv`·`orderSheetXlsxFileName`·`downloadBytes` 는 TASK-0a 스텁이 이미 그 시그니처였고 몸만 채움). graphify MCP 는 연결이 닫혀 있기도 했다 | `orderSheetTables` 의 사람별 행에서 `quantity`·`amount` 순서를 바꾸는 변이 → 두 시험 파일에서 4건 red(order-tables 사람별 케이스 포함), 되돌리면 green | - 테스트: apps/web/lib/export/order-tables.test.ts ← V2 — 케이스 3개 / 경계값 0·단위 변환 2(사람별·합계 표의 수량·금액 숫자 칸)·판정 순서 0·null 빈값 1(0건 주문표. 옵션 없는 칸 `''` 은 사람별 케이스가 함께 봄)·화면 동작 0<br>- 테스트: apps/web/lib/export/order-csv.test.ts ← V2 — 새 케이스 2개(기존 5개는 그대로) / 경계값 0·단위 변환 1(날짜 글→파일 이름)·판정 순서 0·null 빈값 1(0건 주문표 바이트)·화면 동작 0<br>- 테스트 이름: 새로 쓴 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응. 시트 이름 상수만 되읽는 케이스는 자명해서 쓰지 않았다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족(batch 2 몫) · unit apps/web/lib/export/order-xlsx.test.ts(시트 이름 순서·`t === 'n'`·`#,##0`·`0`)<br>V1 충족(unit 몫) · 같은 시험과 apps/web/lib/sheet/load-sheet-modules.test.ts. integration 은 메인이 batch 5 뒤 돈다<br>V3 충족 · static `gate_verify.sh` 전체 GATE_VERIFY_RESULT=green<br>V6 충족 · static grep 두 줄 모두 0줄. `order-xlsx` 를 값으로 가져오는 곳은 `load-sheet-modules.ts` 의 `import()` 하나뿐이고 나머지는 시험 파일이다 | skip: 공용 심볼의 시그니처·이름이 안 바뀌었다(`buildOrderWorkbook`·`prefetchSheetModules`·`loadWorkbookWriter` 는 TASK-0a 스텁 그대로 몸만 채움, `prefetchWorkbookReader` 는 그대로 둠). graphify MCP 는 연결이 닫혀 있기도 했다 | 세 변이를 한 번에 넣음 — 미리 불러오기 대기 1000ms → 500ms, `loadWorkbookWriter` 거절 시 캐시 비우기 한 줄 삭제, 금액 서식 `#,##0` → `0`. 2개 파일에서 3건 red(999ms 케이스·다시 받기 케이스·금액 서식 케이스), 되돌리면 green | - 테스트: apps/web/lib/export/order-xlsx.test.ts ← V2 — 케이스 7개 / 경계값 0·단위 변환 4(머리 글자 칸·숫자 칸 타입·서식·수식 글자 그대로)·판정 순서 1(시트 이름 순서)·null 빈값 2(옵션 없는 칸, 0건 표)·화면 동작 0<br>- 테스트: apps/web/lib/sheet/load-sheet-modules.test.ts ← V1 — 케이스 3개 / 경계값 1(999·1000ms 쌍, 유휴 콜백 없는 쪽)·단위 변환 0·판정 순서 0·null 빈값 2(유휴 콜백 있는 쪽 분기, 거절 뒤 캐시가 빈 채로 다시 받기)·화면 동작 0<br>- 모킹: 읽기 모듈·쓰기 모듈 ← V1(미리 불러오기가 두 모듈을 부르는지 세는 유일한 관측점), 유휴 콜백 케이스만 requestIdleCallback 을 더 대체해 그 한 케이스에서 셋. 시간 원천(가짜 타이머·유휴 콜백)은 협력자로 세지 않는다는 impl 문서 3절 판단을 따랐다<br>- 테스트 이름: 제목 10개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족(unit 몫) · unit apps/web/lib/session/ledger-state.test.ts(구독 안내 표시 켜기·끄기, `xlsxDownloadEvents` 순서), apps/web/lib/limits.test.ts(진입 셋별 이벤트 목록). integration 은 메인이 batch 5 뒤 돈다<br>V3 충족 · static `gate_verify.sh` 전체 GATE_VERIFY_RESULT=green<br>V6 충족 · static grep 두 줄 모두 0줄 | skip: 기존 export 의 이름·시그니처·처음값을 바꾸지 않고 새 export 셋(`markXlsxDownloaded`·`xlsxDownloadEvents`·`pricingViewEvents`·`preregisterSubmitEvents`)과 비공개 상수 `NO_RECONCILE` 의 키 하나(처음값과 같은 `false`)만 더했다. graphify MCP 는 연결이 닫혀 호출하지 못했다. 대신 5절의 Grep fan-in(`ledger-state.ts` 9개 파일, `limits.ts` 2개 파일)을 따랐고 호환 전략은 추가만 한다 | `NO_RECONCILE` 에서 `xlsxDownloadedThisRound: false` 한 줄 삭제 + `preregisterSubmitEvents('sheet_upsell')` 의 배열 순서 뒤집기 → 두 파일에서 3건 red(새 주문표 케이스·파일 다시 넣기 케이스·사전 등록 구독 안내 케이스), 되돌리면 green | - 테스트: apps/web/lib/session/ledger-state.test.ts ← V1 — 새 케이스 6개(기존 케이스는 그대로) / 경계값 0·단위 변환 0·판정 순서 1(xlsx 이벤트 목록 순서)·null 빈값 0·화면 동작 5(표시 켜기 하나, 새 주문표·다시 넣기에서 꺼짐 둘, 거래내역 읽기·이은 입금 확인 문구에서 유지 둘)<br>- 테스트: apps/web/lib/limits.test.ts ← V1 — 새 케이스 6개(기존 2개는 그대로) / 경계값 0·단위 변환 0·판정 순서 6(진입 셋 곱하기 이벤트 두 판정, 각 목록의 순서와 구성)·null 빈값 0·화면 동작 0<br>- 케이스 판단: 시나리오 12개 = 케이스 12개. 이벤트 목록 케이스 7개는 test-conventions 「쓰지 않는 것」의 분석 이벤트 판정 항목과 부딪히나 impl 문서 4절이 V1(TC-008·011)의 단위 몫으로 배정해 그대로 따랐다. 메인이 그 규칙으로 지우라고 하면 limits.test.ts 의 진입 셋 케이스와 `xlsxDownloadEvents` 케이스가 대상이고 화면 동작 케이스 5개는 남는다<br>- 테스트 이름: 새로 쓴 제목 12개 대조, 걸린 것 없음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 미확인(integration 몫, 메인 대기) · 화면 연결(xlsx 단추·만드는 중·성공 뒤에만 표시 켜기와 이벤트·구독 안내 줄·진입별 가격 안내 이벤트)은 `i3-sheet.spec.ts`(TC-001·004)·`i3-analytics.spec.ts`(TC-008·011)·`i3-privacy.spec.ts`(TC-007·012)가 받는다. impl 문서 4절대로 batch 5 뒤 메인이 에뮬레이터로 돈다. 판정 자체는 batch 3 unit 이 이미 받았다<br>V3 충족 · static `gate_verify.sh` 전체(ci·lint·typecheck·test·build) GATE_VERIFY_RESULT=green sha=f6ac873<br>V5 미실행 · static `ui_lint.py` 는 메인 몫(impl 문서 4절). 새 문구에 `...`·끝 `→`·영문 대문자 단독 글·「확인」 단독 단추가 없는 것은 눈으로 봤다<br>V6 충족 · static grep 두 줄 모두 0줄(components·app 까지 넓혀 봐도 0줄). `order-xlsx` 를 값으로 가져오는 곳은 여전히 `load-sheet-modules.ts` 의 `import()` 하나와 시험 파일뿐이다 | skip: graphify MCP 연결이 닫혀 호출하지 못했다. 바뀐 export 는 `prefetchWorkbookReader` 삭제 하나이고 Grep 으로 센 호출자는 `ledger-tool.tsx` 하나(같은 batch 에서 `prefetchSheetModules` 로 바꿈), 삭제 뒤 남은 호출자 0. `OrderSection`·`PricingViewTracker`·`PreregisterForm` 의 props 는 그대로다(`OrderSection` 은 표시 상태를 props 대신 `useLedgerState()` 로 읽는다) | 안 돌림 — 이 batch 는 화면 파일만 바꿨고 `components/**` 에 닿는 단위 시험이 없어(A6, vitest node 환경) 되돌려도 빨개질 단위 시험이 없다. 판별자는 V1 인수 시험(TC-004 의 `toHaveCount(0)`·y 좌표, TC-008 의 이벤트 순서)이고 메인 몫이다 | - 테스트: 미작성 — 화면 동작 판정(구독 안내 줄 조건부 렌더, 성공 뒤에만 표시 켜기·이벤트)은 판정을 batch 3 의 `markXlsxDownloaded`·`xlsxDownloadEvents`·`pricingViewEvents`·`preregisterSubmitEvents` 로 뽑아 unit 으로 받았고, 남은 것은 누름 → 비동기 내려받기 → 상태 갱신 연결이다. `components/**` 에 jsdom 위젯 시험 환경이 없어(A6) widget 으로 받으려면 환경 추가가 batch 밖이라 V1 integration 으로 올렸다<br>- 테스트 이름: 새로 쓴 제목 0개<br>- 케이스 판단: 새 케이스 0개. 300ms 만드는 중 표시는 타이머 한 줄이라 단위·인수 시험 어느 쪽도 못 잡는다(R5). 메인이 web_shot·네트워크 제한으로 본다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 메인 확인(batch 4·5 뒤) | V1 충족 · integration CIC-0015 명령(`npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`) 40 passed(1차 TC-001~012 가운데 있는 것 전부, 2차 TC-i2-001~016, 3차 TC-i3-001~012), 리뷰 수정 뒤 다시 돌림<br>V3 충족 · `gate_verify.sh` 전체 GATE_VERIFY_RESULT=green(리뷰 수정 뒤 다시 돌림)<br>V4 충족 · 게이트 빌드 산출물로 `seo_static.py apps/web/out --base-url https://gonggu-jangbu.web.app` errors=0 warnings=0, `index.html` 에 질문 5 글 1건, `apps/web/out` 안 `cdn.sheetjs.com` 0건(같은 디렉토리에서 질문 5 글이 4개 파일에 잡혀 검색 범위가 맞음을 대조)<br>V5 충족 · `ui_lint.py apps/web` 종료 0, 출력 없음<br>V6 충족 · lib/{export,sheet,seo,session} 네트워크 API 0줄, app·components·lib 의 `cdn.sheetjs.com` 0줄<br>화면 · `web_shot.py` 로 `/`·`/pricing/` 375·1280·375 다크 6장 모두 통과(넘침·첫 로드 스크롤·콘솔 오류 없음). 구독 안내 줄이 보이는 상태와 300ms 만드는 중 표시는 파일 업로드가 필요해 이 래퍼로 못 찍어 미확인 | 해당 없음(메인 검증) | 리뷰 확인필요 1(만드는 사이 새 주문표가 생기면 늦게 끝난 xlsx 가 새 회차에 안내 줄을 켬)을 `order-section.tsx` 에서 `state.sheet === sheet` 일 때만 표시를 켜게 고쳤다. 경쟁 창이라 시험으로 재현하지 않았다 | - 테스트: 새 시험 없음. 리뷰 확인필요 2(만드는 중 표시·쓰기 청크 실패·두 번 누름에 시험 없음)는 인수 시험이 QA 소유라 이 task 가 더하지 못해 PR 본문에 남긴다 |
| 5 | V1 충족(unit 몫) · unit apps/web/lib/seo/faq.test.ts(질문 여섯·답 5·6 글자 그대로·JSON-LD 가 같은 배열). integration 은 메인이 돈다<br>V2 충족(batch 5 몫) · unit apps/web/lib/seo/faq.test.ts(`FAQ_ITEMS` 여섯, 다섯째 질문 「공구 주문서를 엑셀로 정리할 수 있나요?」)<br>V3 충족 · static `gate_verify.sh` 전체 GATE_VERIFY_RESULT=green<br>V6 충족 · static grep 두 줄 모두 0줄<br>V4 일부 확인(메인 몫 대기) · 위 전체 게이트의 빌드가 낸 `apps/web/out/index.html` 에서 `grep -c "공구 주문서를 엑셀로 정리할 수 있나요?"` 가 1. `seo_static.py` 와 `cdn.sheetjs.com` grep 은 돌리지 않았다<br>V5 미실행 · static `ui_lint.py` 는 메인 몫(batch 5 뒤)으로 impl 문서 4절이 정함 | skip: export 시그니처·이름 변경이 없다. `FAQ_ITEMS` 에 항목 둘을 더했고(호출자 `app/page.tsx` 하나) `metadata` 글과 `llms.txt` 본문만 바꿨다. graphify MCP 는 연결이 닫혀 있기도 했다 | 두 변이를 한 번에 넣음 — `FAQ_ITEMS` 다섯째 질문 어미 `나요` → `어요`, `page.tsx` description 의 `은행 ` 삭제. 두 파일에서 2건 red(질문 여섯 케이스·새 검색어 둘 케이스), 되돌리면 green | - 테스트: apps/web/lib/seo/faq.test.ts ← V1·V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1(질문 순서)·null 빈값 0·화면 동작 0 (나머지 2개는 답 글자 그대로와 구조화 데이터 일치로, 다섯 종류에는 안 들지만 V2 가 글자 그대로를 요구하고 검색 노출이 이 글에 달려 있어 남김)<br>- 테스트: apps/web/app/page-metadata.test.ts ← V1 — 새 케이스 1개(기존 2개는 그대로) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (검색어 둘이 제목·설명에 들어 있는지 보는 글자 포함 판정으로 다섯 종류에는 안 들지만 spec 5절 검색어 요구를 받는 유일한 단위 관측점)<br>- 테스트 이름: 새로 쓴 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개. 다섯 종류 밖 케이스 3개는 위에 사유를 적었다. 메인이 그 규칙으로 줄이라고 하면 faq.test.ts 의 JSON-LD 케이스가 가장 약하다<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 이 문서의 몸(batch 설명)은 워커가 시험을 먼저 쓰고 구현하는 순서를 막지 않는다. 다만 포함 파일 밖은 편집하지 않는다.
- `events.ts` 의 `orderSheetDownloadEvent` 는 CSV 전용으로 남는다(TASK-0a). xlsx 이벤트는 `xlsxDownloadEvents` 가 만든다(J4).
- 최종 글이 정해지면 batch 5 워커는 `page.tsx` title·description 의 최종 문구를 이 줄에 한 줄로 적는다.
- batch 5 최종 문구: title `공구 주문서 엑셀 정리·은행 거래내역 엑셀 입금 확인·카톡 주문 정리·미입금 안내 문구 | 공구장부`(「공구 입금 확인」 은 「은행 거래내역 엑셀 입금 확인」 으로 넓혔다). description 은 기존 글에 「공구 주문서 엑셀 정리용 xlsx 파일도 받아요.」 한 문장을 더하고 「거래내역 엑셀 입금 확인」 앞에 「은행 」 을 붙였다.
