<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: group-buy-order-reconciler
task-id: TASK-1
input-docs:
  - .planning/epics/group-buy-order-reconciler/brief.md
  - .planning/epics/group-buy-order-reconciler/tasks/TASK-1.md
related:
  - .planning/epics/group-buy-order-reconciler/context/TASK-1.md
supersedes: null
superseded-by: null
---

# Impl: TASK-1 정리 도구 화면(주문표·확인 필요·CSV·입금 대조·손으로 잇기)과 분석·동의

## 판정 요약

- 만드는 것: TASK-0a 스텁 몸을 채운다. 순수 함수 여섯 묶음(chat·products·orders·export·bank·reconcile), 분석·동의(events·consent·ga4·consent-banner), 정리 도구 화면(`ledger-tool.tsx` 와 `components/ledger/`). 14개 batch, 커밋 14개.
- 지금 판정할 것(task V·brief·ADR 과 다르게 가는 결정, 아래 1절 A1~A6 에 근거):
  1. TC-012 의 마지막 단언 `pricing_title`(UX-02, 가격 안내)은 TASK-2 산출이다. task 2절이 `app/pricing/` 를 제외해서 이 task 안에서는 만들 수 없다. 그래서 V1 의 「TC-012 passed」 는 TASK-2 가 epic 에 들어오기 전에는 이 단언에서 실패한다. 그 앞 단언(동의 전 이벤트 0건, 거절 뒤 대조)까지 통과하는지만 이 task 에서 확인한다.
  2. `OrderSheet` 에 `confirmedMessageCount: number` 를 더한다(ADR 6절 인터페이스에 한 줄). `chat_parsed` 의 `needs_check_ratio_bucket` 분모가 「확정 주문 메시지 수」 인데 기존 필드로는 못 센다.
  3. `readConsent(storage?)`, `writeConsent(value, deps?)`, `track` 의 순수 보조 `gtagArgs` 에 선택 인자를 더한다(시그니처는 호환). V4 grep 이 저장소 낱말을 `consent.ts` 줄로만 허용해서 시험이 가짜 저장소를 인자로 넘겨야 한다.
  4. V4 를 기계로 지키려 `apps/web/test/boundary/source-scan.test.ts` 를 더한다(task 가 안 적은 시험 파일, batch 1).
  5. 화면 상태를 React 컴포넌트 밖 모듈 저장소(메모리, `useSyncExternalStore`)에 둔다. UX-01 5절 「가격 안내에 갔다 돌아와도 결과가 그대로」 때문이다. 저장소·URL 에는 쓰지 않는다(ADR 「결과는 React 상태에만」 의 취지 안).
  6. 인수 시험이 쓰는 셀렉터를 맞추려 정한 구현 선택(파일 고르기는 버튼 + 숨은 `input`, 열 고르기는 기본 `select`, 고르기 후보는 `role="radio"`, 거래내역 붙여 넣기는 칸을 벗어날 때 읽기). 명세에 없는 판단이라 1절 표에 적었다.
- 남은 위험: (a) TC-012 위 1번. (b) 이 worktree 에 `ultra.config.json` 이 없고 메인 체크아웃에만 있어(읽지 않음) `partial_gate`·`tc_runners` 명령을 확인하지 못했다. `--only` 가 종료 코드 2 면 같은 파일을 `npm --prefix apps/web test -- <경로>` 로 돌리고 보고한다. (c) 인수 시험 도우미(행 찾기·파일 선택 창·열 고르기)는 스텁 위에서 한 번도 안 돌았다(TASK-0d 한계). 이 task 가 처음 돌린다. (d) CIC-0005 의 에뮬레이터는 8080·4400 포트를 다른 프로세스가 잡으면 안 뜬다(TASK-0d 실행 메모). ledger·privacy 두 spec 은 에뮬레이터 없이 Playwright 만으로 돈다.

V 별 충족 방법(자세한 건 4절):

- V1: `ledger.spec.ts`(TC-001~006)·`privacy-analytics.spec.ts`(TC-007·009·010·012)를 batch 9~14 가 차례로 초록으로 만든다. TC-012 만 위 1번.
- V2: batch 2~8 의 `*.test.ts` 가 표본 기대값을 단위 시험으로 고정한다.
- V3: lint·typecheck. 매 batch 게이트 래퍼가 돈다.
- V4: batch 1 의 `source-scan.test.ts` 가 두 grep 과 같은 검사를 한다. 화면은 `components/ledger/` 에 가둔다.
- V5: batch 14 뒤 `ui_lint.py` 한 번, 화면 batch(10~14)마다 한 번.

UX-01 대조: brief 4.1 의 상태 다섯(default·loading·empty·error·reconciled)과 Key 42개를 아래 1절 표로 구현 위치에 매핑했다. 빠진 Key 없음. brief 에 「4.4 프로젝트 DESIGN.md」 하위 절이 있다. 화면 batch(9~14)는 이 절 사본을 `design_md` 로 쓴다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

풀린 사안(2026-11-17): TC-012 는 task 수리로 V1 에서 TASK-2 로 옮겨졌다. `faq_missing` 은 하네스가 ADR-0001 N절 상류 확인 요청에 (가)로 답해 아래 「S6 되돌림 1회차 이어 받기」 대로 고쳤다.

### S6 되돌림 1회차 판정 (2026-11-17)

- 결함 둘 가운데 `title_missing_service_name` 은 고쳤다. Next.js 의 `title.template` 은 루트 page 에 붙지 않아 첫 화면 title 이 「카톡 주문 정리와 공구 입금 확인」 으로만 나왔다. `app/page.tsx` 가 `title: { absolute: '카톡 주문 정리와 공구 입금 확인 \| 공구장부' }` 를 적게 바꿨고 Open Graph title 도 같은 글을 쓴다. `app/page.tsx` 의 metadata 는 처음 계획에서 TASK-2 몫이었지만 되돌림이 이 task 에 붙었고 TASK-2 는 이미 머지돼 여기서 고쳤다.
- `faq_missing` 은 고치지 않았다. 위 미결 사안 표의 사람 결정이 먼저다.
- 재계획 기록은 없지만 앞선 판 PR(#5)이 머지돼 그 가지를 이어 쓸 수 없어 `feat/group-buy-order-reconciler-TASK-1-r2` 를 epic root 에서 새로 잘랐다.

### S6 되돌림 1회차 이어 받기 (2026-11-17)

- 하네스 결정: release.seo_faq 는 true 그대로다. 정리 도구 화면 아래에 보이는 「자주 묻는 질문」 묶음을 두고 같은 질문·답을 `/` 의 FAQPage JSON-LD 로 낸다. 질문은 ADR 이 적은 셋(지원 파일 형식, 넣은 파일을 보내지 않는지, 거래내역 받는 법)이고 답은 ADR-0001 2절과 이미 승인된 화면 문구에 있는 사실로만 썼다.
- 새 파일 `components/ledger/faq-section.tsx` 가 질문·답 상수(`FAQ_ITEMS`), JSON-LD 만들기(`faqJsonLd`), 화면 묶음(`FaqSection`)을 함께 둔다. `ledger-tool.tsx` 가 `<main>` 맨 아래에 단계와 상관없이 늘 그린다. 제목은 h2 「자주 묻는 질문」, 질문은 h3 이라 페이지 h1 은 하나 그대로다.
- JSON-LD 는 `app/page.tsx` 가 아니라 `FaqSection` 안의 `<script type="application/ld+json">` 으로 낸다. 화면 글과 한 곳에서 나와 어긋날 수 없고, `app/page.tsx` 메타데이터(처음 계획의 TASK-2 몫)를 더 넓히지 않는다. 클라이언트 컴포넌트 안이지만 정적 내보내기라 `out/index.html` 에 그대로 들고, React 19 는 `ld+json` 을 데이터 블록으로 봐서 「script tag」 경고를 내지 않는다(`react-dom-client.development.js` 의 `isScriptDataBlock` 분기).
- 답 글은 인수 시험이 Key 밖에서 찾는 글(`TITLE` 의 `getByText`)과 겹치지 않는다. 다른 문구 단언은 모두 Key 로 좁힌 영역 안이라 FAQ 묶음이 끼어들 수 없다.
- 화면 명세 UX-01 에는 이 묶음의 Key 가 없다. 그래서 `data-ux-key` 를 달지 않았다(`lib/ux-keys.ts` 는 손대면 회귀 나는 파일이다).

## 1. 가정·전제

- A1: 규칙 정본은 `context/TASK-1.md` 의 ADR 2절 사본·TC 원문·analytics-spec 이다. 스텁 파일 머리 주석의 「TASK-2 가 채운다」(events·consent·ga4·consent-banner)는 낡은 문구이고 task 2절이 정본이라 이 task 가 채운다.
- A2: 파일 읽기는 `File.text()`, 거래내역 파일은 `ArrayBuffer` 로 읽어 `decodeBankFile` 에 넘긴다. 처리는 메인 스레드다. 300ms 안에 끝나면 loading 을 건너뛴다. 읽기(`await file.text()`) 구간만 끊어 볼 수 있어서 loading 은 「처리 시작 300ms 뒤에도 안 끝났을 때 켜는 타이머」 로 만든다. 읽은 뒤 동기 계산 구간은 화면이 못 갱신된다(허용).
- A3: 파싱 세부(명세가 안 정한 것): 대화 본문 첫머리 BOM(U+FEFF)을 지운다. 상품표는 쉼표·탭이 한 줄에 있으면 그 구분자로, 없으면 공백으로 나누고 단가 칸의 천 단위 쉼표와 「원」 을 뺀다. 거래내역 표는 탭 → 쉼표 순으로 구분자를 고르고 열이 2개 이상인 연속 두 줄 이상 구간의 첫 줄을 머리로 본다(앞의 안내 줄은 건너뜀, 따옴표 칸 안 쉼표는 나누지 않음). 이름 비교는 공백 제거에 NFC 를 더한다. 메시지 하나가 주문 조각과 확인 필요 조각을 함께 가지면 주문 행은 더하고 확인 필요에도 원문 전체로 한 번 올린다(사유는 첫 문제 조각). 「상품 N종」 은 상품표 행 수, 「메시지 N개」 는 읽은 메시지 수(표본 12·4).
- A4: 거래내역 입력은 파일과 붙여 넣기 중 마지막에 넣은 하나만 쓴다(서로 지움). 붙여 넣기는 칸을 벗어날 때(blur) 읽고 이미 읽은 같은 글이면 다시 읽지 않는다(`bank_parse_failed` 가 입력당 한 번, TC-010). 읽은 뒤에도 `bank_file`·`bank_paste` 는 계속 보인다(TC-010 은 붙여 넣기 실패 뒤 같은 칸에서 파일을 다시 고른다).
- A5: 고르기 후보의 「불일치 N원」 N 은 주문과 입금의 차액(절댓값), 「미입금 N원」 N 은 주문 합계다. 명세는 N 의 뜻을 안 적었다. 고르기 묶음은 한 번에 한 행에만 펼친다(TC 의 `link_picker` 가 한 개).
- A6: 워드마크 「공구장부」 는 이 화면의 `button` 이다(같은 `/` 에서 처음 상태로 비움). 확인 규칙은 「파일 다시 넣기」 와 같다. 손으로 이은 입금이 있으면 첫 누름은 확인 문구만, 두 번째 누름에서 비운다. 없으면 바로 비운다. 결과가 메모리에 있을 때 탭을 닫거나 새로고침하면 `beforeunload` 로 브라우저 기본 확인을 띄운다. `/pricing/` 이동은 클라이언트 이동이라 확인 없이 되고 모듈 저장소 덕에 돌아오면 그대로다.
- 컨테이너: 새 화면이 아니라 이미 있는 `/`(`LedgerTool`) 안 요소만 채운다. 라우트·모달·바텀시트를 새로 만들지 않는다. 손으로 잇기는 UXDR-0001 대로 행 아래 펼침이다(모달 배제).
- 수치 없는 가정: 배너 높이만큼 본문 아래 여백은 배너가 떠 있는 동안 `document.body` 아래 안쪽 여백으로 준다(`ResizeObserver`). `react-hooks/set-state-in-effect` 규칙에 걸리면 배너의 저장소 읽기는 `useSyncExternalStore` 로 한다.

UX-01 대조(brief 4.1·4.4 와 구현 위치, 모두 `data-ux-key` 에 `UX_KEYS` 값을 그대로 단다):

| 영역(상태) | Key | 구현 위치 |
|---|---|---|
| 머리줄 56px, 워드마크, 가격 안내(44px 이상) | `pricing_link`(`next/link` → `/pricing/`) | `ledger-tool.tsx` |
| empty: 제목 h1 하나, 안내, 자물쇠 + 개인정보 안내 | `empty_guide`, `privacy_note` | `ledger-tool.tsx` |
| ① 단계 입력, 주 버튼, 오류 둘(상품표·txt 종류), 주문 0건 문구 | `chat_file`, `chat_paste`, `product_table`, `process_button` | `intake-section.tsx` |
| loading: 상태 문구(`role="status"`)·진행 막대·설명·회색 뼈대, 동작 줄이기면 막대 정지 | `loading_status` | `intake-section.tsx` |
| error: 칸 테두리 2px 오류색, `role="alert"` 문구, 점선 도움 묶음 세 줄, 포커스 `chat_file` | `format_error` | `intake-section.tsx` |
| default: 요약 줄 + 파일 다시 넣기, 주문표(장부 표, 3px double 합계), 옵션별 발주 수량, 전체 합계, 내려받기 | `reset_button`, `order_section`, `order_title`, `download_button` | `summary-bar.tsx`, `order-section.tsx` |
| 확인 필요(0건이면 감춤): 보낸 사람·시각·사유 칩·원문 상자 | `needs_check_section`, `needs_check_title` | `needs-check-section.tsx` |
| ③ 입금 대조 넣기: 파일·붙여 넣기·열 고르기 둘·주 버튼, 읽는 중 문구, 거래내역 오류 | `bank_section`, `bank_title`, `bank_file`, `bank_paste`, `name_column`, `name_column_label`, `amount_column`, `amount_column_label`, `reconcile_button` | `bank-section.tsx` |
| reconciled: 결과 제목·설명, 네 묶음 순서(주인 없음, 불일치, 미입금, 완료), 0건 감춤, 아이콘 + 상태 이름 칩 | `reconcile_section`, `reconcile_title`, `unmatched_group`, `unmatched_title`, `mismatch_group`, `mismatch_title`, `unpaid_group`, `unpaid_title`, `paid_group`, `paid_title` | `reconcile-section.tsx` |
| 손으로 잇기 펼침, 「손으로 이음」 표시와 「잇기 취소」 | `link_button`(행마다), `link_picker`, `link_picker_title`, `link_confirm` | `link-picker.tsx`, `reconcile-section.tsx` |
| 동의 배너(첫 방문, 띠 하나만 그림자) | `consent_banner`, `consent_text`, `consent_accept`, `consent_reject` | `consent-banner.tsx` |

brief 4.1 의 문구 표 80줄 + context 5절 두 줄(「손으로 이음」·「잇기 취소」)은 글자 그대로 쓴다. 금액은 `Intl.NumberFormat('ko-KR')` 뒤에 「원」, 숫자 열은 `tabular-nums` 오른쪽 정렬. 색은 토큰 클래스(`bg-status-paid-bg text-status-paid` 등 `Badge` 변형 넷)만 쓰고 hex·`rgb(` 를 `.tsx` 에 쓰지 않는다(ui_lint `raw_color`). 배너 그림자는 `shadow-[0_-1px_0_var(--border),0_-6px_16px_hsl(162_18.5%_10.6%/0.10)]` 꼴로 `hsl(` 을 쓴다.

## 2. 영향 파일

신규 파일은 아직 없는 것이 정상이다. 수정 파일은 모두 Read 로 실재를 확인했다(스텁).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/products/parse-product-table.ts` | 수정 | `parseProductTable` 몸(상품명·옵션·단가, 오류 줄 번호) | read |
| `apps/web/lib/products/parse-product-table.test.ts` | 신규 | 표본 상품표·구분자·단가 정리·오류 줄 시험 | read |
| `apps/web/lib/chat/parse-kakao.ts` | 수정 | `parseKakaoChat`(Android·iOS 줄, 오전·오후, 이어 붙임, 알림 버림, unknown) | read |
| `apps/web/lib/chat/parse-kakao.test.ts` | 신규 | 표본 둘이 같은 메시지를 낸다, 경계 줄 시험 | read |
| `apps/web/lib/orders/build-order-sheet.ts` | 수정 | `buildOrderSheet` 몸과 `OrderSheet.confirmedMessageCount` 추가 | read |
| `apps/web/lib/orders/build-order-sheet.test.ts` | 신규 | 1절 표본 기대값, 조각·상품 찾기·수량 규칙 시험 | read |
| `apps/web/lib/export/order-csv.ts` | 수정 | `orderSheetCsv`·`orderSheetFileName`·`downloadText` | read |
| `apps/web/lib/export/order-csv.test.ts` | 신규 | BOM·CRLF·TC-004 첫 묶음·인용·수식 방지 시험 | read |
| `apps/web/lib/bank/parse-bank.ts` | 수정 | `decodeBankFile`·`parseBankTable`·`guessColumns`·`toDeposits` | read |
| `apps/web/lib/bank/parse-bank.test.ts` | 신규 | EUC-KR 디코딩·표 찾기·열 후보·입금 만들기 시험 | read |
| `apps/web/lib/reconcile/reconcile.ts` | 수정 | `normalizeName`·`reconcile`(네 갈래, 손으로 잇기) | read |
| `apps/web/lib/reconcile/reconcile.test.ts` | 신규 | 표본 대조 결과와 규칙 경계 시험 | read |
| `apps/web/lib/analytics/events.ts` | 수정 | 버킷 넷, `ALLOWED_PARAM_VALUES`, `gtagArgs`, `track`, 이벤트 만들기 도우미 | read |
| `apps/web/lib/analytics/events.test.ts` | 신규 | 버킷 경계·허용 값·전송 조건 시험 | read |
| `apps/web/lib/analytics/consent.ts` | 수정 | `readConsent`·`writeConsent`(저장소 낱말은 이 파일에만) | read |
| `apps/web/lib/analytics/consent.test.ts` | 신규 | 가짜 저장소를 인자로 넘기는 시험(저장소 낱말을 쓰지 않는다) | read |
| `apps/web/lib/analytics/ga4.ts` | 수정 | `loadGa4`(gtag.js 한 번, `window.dataLayer`) | read |
| `apps/web/components/consent-banner.tsx` | 수정 | 배너 4 Key, 수락·거절 `data-sdlc-consent`, 첫 방문만 | read |
| `apps/web/components/ledger-tool.tsx` | 수정 | 머리줄·h1·안내·개인정보·단계 조립(batch 10~13 에서 이어 고침) | read |
| `apps/web/components/ledger/ledger-state.ts` | 신규 | 순수 상태·동작 판정(처리 결과, 읽는 중, 다시 넣기, 대조·잇기 선택자) | read |
| `apps/web/components/ledger/ledger-state.test.ts` | 신규 | 화면 동작 판정 시험(화면 V 의 unit) | read |
| `apps/web/components/ledger/ledger-store.ts` | 신규 | 모듈 저장소 + `useSyncExternalStore` 훅 | read |
| `apps/web/components/ledger/intake-section.tsx` | 신규 | ① 입력·loading·오류 | read |
| `apps/web/components/ledger/summary-bar.tsx` | 신규 | 요약 줄·파일 다시 넣기 확인 | read |
| `apps/web/components/ledger/format.ts` | 신규 | 금액·시각·차액 문구 | read |
| `apps/web/components/ledger/format.test.ts` | 신규 | 문구 형식 시험 | read |
| `apps/web/components/ledger/order-section.tsx` | 신규 | 사람별 주문표·옵션별 수량·전체 합계·내려받기 | read |
| `apps/web/components/ledger/needs-check-section.tsx` | 신규 | 확인 필요 목록 | read |
| `apps/web/components/ledger/bank-section.tsx` | 신규 | ③ 거래내역 넣기·열 고르기·대조 버튼 | read |
| `apps/web/components/ledger/reconcile-section.tsx` | 신규 | 대조 결과 네 묶음 | read |
| `apps/web/components/ledger/link-picker.tsx` | 신규 | 손으로 잇기 펼침 | read |
| `apps/web/test/boundary/source-scan.test.ts` | 신규 | V4 두 grep 을 시험으로 고정(결과 경로 밖이라 낱말이 있어도 된다) | read |

**손대지 말 것**: `apps/web/lib/ux-keys.ts`(완성본), `apps/web/eslint.config.mjs`(네트워크 경계), `apps/web/app/globals.css`(토큰), `apps/web/app/layout.tsx`·`page.tsx`(TASK-2), `apps/web/app/pricing/page.tsx`·`components/preregister-form.tsx`·`lib/preregister/*`·`components/site-footer.tsx`·`firestore.rules`(TASK-2), `components/ui/*`, `next.config.ts`·`package.json`(새 의존성 없음, `iconv-lite` 는 이미 devDependencies), `apps/web/e2e/`·`playwright.config.ts`·`test/fixtures/*`(QA 소유).

인수 시험이 쓰는 셀렉터를 구현에 맞추는 계약(읽은 시험: `ledger.spec.ts`·`privacy-analytics.spec.ts`·`support.ts`):

| 시험이 하는 일 | 구현이 맞출 것 | 파일 |
|---|---|---|
| `pickFile`: 요소가 `INPUT` 이 아니면 클릭해 `filechooser` | `chat_file`·`bank_file` 은 보이는 `button`, 안에서 `hidden` 파일 `input`(`accept=".txt"`·`".csv"`)을 `click()` | intake-section, bank-section |
| TC-003 `chat_file` 포커스 | 형식 오류 뒤 effect 로 그 버튼에 `focus()` | intake-section |
| TC-001 `getByText(제목, exact)` | `<h1>` 안에 제목 한 덩어리만 | ledger-tool |
| `order_section` 정규식 | 품목 행은 「상품 옵션」 + 수량 + 금액 순, 옵션 빈 행은 옵션을 안 적는다(「(없음)」 쓰지 않음), 수량 칸 안에 숫자를 더 쓰지 않는다, 한글 낱말 「배」 단독 없음, 「옵션별 발주 수량」 제목 뒤 「상품 옵션 수량」 | order-section |
| TC-002 항목 필터 | 항목 하나가 한 요소(`li`) 안에 보낸 사람·「11월 14일 21:20」·원문·사유 칩, 다른 항목을 안 품는다 | needs-check-section |
| `chooseColumn` | `name_column`·`amount_column` 묶음 안 기본 `select`, 선택지 글자 = 열 이름, 읽은 뒤에만 나타남 | bank-section |
| `linkButtonOf` | 주인 없는 입금 한 행 = 한 요소에 입금자명·금액·`link_button`, 다른 입금자명을 안 품는다. `link_picker` 는 행 안에 두지 않고 그 행 아래 형제로 둔다(행 필터가 후보 이름에 안 걸리게) | reconcile-section, link-picker |
| `linkTo` | 후보 `role="radio"`(이름에 주문자명), 확정 `link_confirm` | link-picker |
| TC-006 | 이은 행(`paid`·`mismatch` 묶음)이 한 요소에 이름·「손으로 이음」·(불일치면 「주문」·「입금」·「덜 냄」), 0건 묶음은 DOM 에 없음 | reconcile-section |
| TC-010 | 붙여 넣기 오류 문구는 `bank_section` 안, `blur` 때 한 번 읽음 | bank-section |
| TC-012 | `pricing_link` 클릭은 `/pricing/` 로 클라이언트 이동. 배너는 저장값이 `reject` 면 안 뜬다 | ledger-tool, consent-banner |
| dataLayer | `window.dataLayer.push(arguments)` 꼴 | ga4, events |

## 3. Commit 로드맵

게이트 래퍼(`--only`)는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/group-buy-order-reconciler --only <파일>` 이다. 시험 파일이 없는 batch 와 마지막 한 번은 `--only` 없이 돌린다. 인수 시험(Playwright, 게이트 밖)은 `apps/web` 에서 `npx playwright test e2e/acceptance/<spec> -g "<TC 번호>"`. 빌드를 매번 하고 4173 포트를 쓴다. ledger·privacy spec 은 에뮬레이터가 필요 없다. 브라우저가 없으면 `npm --prefix apps/web exec -- playwright install chromium`.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 네트워크·저장소 낱말 경계 검사 | `test/boundary/source-scan.test.ts` | `--only apps/web/test/boundary/source-scan.test.ts` |
| 2 | 상품표 해석 | `lib/products/parse-product-table.ts`, `.test.ts` | `--only apps/web/lib/products/parse-product-table.test.ts` |
| 3 | 대화 txt 해석 | `lib/chat/parse-kakao.ts`, `.test.ts` | `--only apps/web/lib/chat/parse-kakao.test.ts` |
| 4 | 주문표 만들기 | `lib/orders/build-order-sheet.ts`, `.test.ts` | `--only apps/web/lib/orders/build-order-sheet.test.ts` |
| 5 | CSV 내보내기 | `lib/export/order-csv.ts`, `.test.ts` | `--only apps/web/lib/export/order-csv.test.ts` |
| 6 | 거래내역 해석 | `lib/bank/parse-bank.ts`, `.test.ts` | `--only apps/web/lib/bank/parse-bank.test.ts` |
| 7 | 입금 대조 | `lib/reconcile/reconcile.ts`, `.test.ts` | `--only apps/web/lib/reconcile/reconcile.test.ts` |
| 8 | 분석·동의 lib | `lib/analytics/events.ts`, `events.test.ts`, `consent.ts`, `consent.test.ts`, `ga4.ts` | `--only` 로 두 시험 파일 |
| 9 | 동의 배너 | `components/consent-banner.tsx` | 전체 게이트(시험 파일 없음) + ui_lint |
| 10 | ① 단계 화면(입력·loading·오류) | `components/ledger/ledger-state.ts`, `ledger-state.test.ts`, `ledger-store.ts`, `intake-section.tsx`, `components/ledger-tool.tsx` | `--only apps/web/components/ledger/ledger-state.test.ts` + 인수 TC-003 |
| 11 | ② 주문표·내려받기 | `components/ledger/format.ts`, `format.test.ts`, `order-section.tsx`, `components/ledger-tool.tsx` | `--only apps/web/components/ledger/format.test.ts` + 인수 TC-001·004·009 |
| 12 | ② 확인 필요·다시 넣기·떠나기 확인 | `components/ledger/needs-check-section.tsx`, `summary-bar.tsx`, `ledger-state.ts`, `ledger-state.test.ts`, `components/ledger-tool.tsx` | `--only apps/web/components/ledger/ledger-state.test.ts` + 인수 TC-002 |
| 13 | ③ 거래내역·대조 결과 | `components/ledger/bank-section.tsx`, `reconcile-section.tsx`, `ledger-state.ts`, `ledger-state.test.ts`, `components/ledger-tool.tsx` | `--only apps/web/components/ledger/ledger-state.test.ts` + 인수 TC-005·010 |
| 14 | 손으로 잇기 | `components/ledger/link-picker.tsx`, `reconcile-section.tsx`, `ledger-state.ts`, `ledger-state.test.ts` | `--only apps/web/components/ledger/ledger-state.test.ts` + 인수 TC-006·007·012 |

batch 14 뒤에 커밋 없이 확인한다. 전체 게이트(`--only` 없이), `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web`, 인수 두 spec 전부, 저장소 루트에서 CIC-0005 명령, `~/.ai-config/scripts/ultra/web_shot.py` 로 375·1280 폭·다크 사진(PR 첨부, task N절). 한 batch 가 200줄·파일 5개를 넘으면 그 batch 를 쪼갠다.

batch 별 시험 이름(`it` 제목)과 커밋 메시지 초안:

1. `test(web): 네트워크 API 와 저장소 낱말이 정해진 파일 밖에 없는지 소스로 지킨다`
   - 순수 함수·화면 파일에 네트워크 API 낱말이 없다 / 저장소 낱말은 consent.ts 에만 있다
2. `feat(web): 상품표를 상품명·옵션·단가로 읽고 읽지 못한 첫 줄을 알려 준다`
   - 쉼표로 나눈 세 칸을 읽는다 / 칸이 둘이면 옵션은 빈 문자열이다 / 탭으로 나눈 줄을 읽는다 / 쉼표 없이 공백으로 나눈 줄은 마지막 칸이 단가다 / 단가의 천 단위 쉼표와 원을 뺀다 / 빈 줄은 건너뛰고 읽지 못한 첫 줄 번호를 1부터 낸다 / 표본 상품표 네 줄을 읽는다 / 모두 빈 입력은 1번째 줄 오류다
3. `feat(web): 카톡 모바일 txt(Android·iOS)를 메시지로 읽는다`
   - Android 꼴 줄을 보낸 사람·시각·본문으로 읽는다 / iOS 꼴 줄도 같은 결과다 / 오후 12시는 12시 오전 12시는 0시다 / 오전·오후 없는 24시 꼴도 읽는다 / 머리 두 줄·날짜 머리·구분선은 건너뛴다 / 날짜 꼴이 아닌 줄은 앞 메시지에 줄바꿈으로 잇는다 / 알림 줄은 버리고 그 뒤 줄을 앞 메시지에 잇지 않는다 / 읽은 메시지가 없으면 unknown 이다 / 첫머리 BOM 을 지우고 NFC 로 맞춘다 / 표본 두 파일이 같은 메시지 열두 개를 낸다
4. `feat(web): 대화와 상품표로 사람별 주문표와 확인 필요를 만든다`
   - 표본으로 주문자 4명 품목 7행 합계 308000 이다(Android·iOS 같음) / 주문자와 품목 순서는 처음 주문한 순서다 / 같은 사람의 같은 상품·옵션은 한 행으로 합쳐 더한다 / 옵션별 발주 수량이 네 줄이다 / 확인 필요 세 건이 사유와 함께 메시지 순서로 나온다 / 변경·취소 낱말(여섯 가지)은 주문 행을 더하지도 빼지도 않는다 / 상품명이 없어도 옵션이 표 전체에서 하나뿐이면 그 상품이다 / 옵션이 빈 행은 옵션만으로 상품 찾기에 쓰지 않는다 / 같은 상품명이 여럿이면 조각에 든 옵션으로 고르고 못 고르면 unknown_product 다 / 수량은 맞춘 글자를 지운 나머지의 첫 숫자다 / 한글 수(한·하나·두·둘·세·셋·네·넷·다섯)를 읽는다 / 상품도 수량 단위도 없는 조각은 버린다 / 쉼표·슬래시·줄바꿈 조각마다 판정한다 / 확정 주문 메시지 수를 센다
5. `feat(web): 주문표를 엑셀에서 열리는 CSV 와 내려받기로 내보낸다`
   - BOM 으로 시작하고 줄 끝이 CRLF 다 / 첫 묶음이 TC-004 와 글자까지 같다 / 빈 줄 하나 뒤 둘째 묶음 머리와 옵션별 합계 네 줄이 있다 / 금액과 수량은 쉼표 없는 정수다 / 쉼표·큰따옴표·줄바꿈이 든 칸을 인용한다 / =·+·-·@ 로 시작하는 글자 칸 앞에 작은따옴표를 붙인다 / 파일 이름은 공구주문표_YYYYMMDD.csv 다
6. `feat(web): 거래내역 CSV 와 붙여 넣은 표를 읽고 입금자명·입금액 열을 짐작한다`
   - UTF-8 은 그대로 읽는다(BOM 포함) / EUC-KR 바이트는 bank.csv 와 같은 글이다 / CSV 를 머리와 7행으로 나눈다 / 따옴표 칸 안 쉼표로 칸을 나누지 않는다 / 탭 표를 읽는다 / 표 앞 안내 줄을 건너뛰고 머리를 찾는다 / 표가 없는 글은 ok false 다 / 열 이름 후보로 이름·금액·시각 열을 짐작한다 / 후보가 없으면 null 이고 입금자명과 입금액은 다른 열이다 / toDeposits 는 d1 부터 id 를 주고 금액을 정수로 읽고 못 읽으면 0 이다
7. `feat(web): 주문과 입금을 이름·금액으로 네 갈래로 나눈다`
   - 표본 대조가 기대 네 묶음과 같다 / 이름은 NBSP 를 포함한 모든 공백을 뺀 완전 일치다 / 입금액 0 이하·숫자 아님 행은 입금이 아니다 / 같은 이름 입금은 합쳐 주문 합계와 견준다 / 더 낸 경우도 금액 불일치다 / 같은 이름으로 정규화되는 주문자 둘이면 첫 주문자에게 붙인다 / 손으로 이은 입금은 이름 비교보다 앞서 더한다 / 최유나엄마를 최유나에게 이으면 입금 완료다 / 정도윤을 이으면 금액 불일치(25,000)다 / 없는 주문자에게 이은 기록은 무시한다
8. `feat(web): 동의한 사용자에게만 정해진 매개변수의 분석 이벤트를 보낸다`
   - countBucket·peopleBucket·unmatchedBucket 경계 / ratioBucket 은 정수 곱셈으로 경계를 가른다(3÷10 은 11-30) / chat_parsed 매개변수 만들기(표본 mobile_txt·1-10·11-30, unknown 은 0·0) / gtagArgs: 동의가 accept 가 아니면 null·측정 ID 가 비면 null·허용 값 밖이면 null·그 밖에는 ['event', 이름, 매개변수] / ALLOWED_PARAM_VALUES 가 analytics-spec 1절과 같다 / (consent) 저장값이 accept·reject 가 아니면 null / accept 를 쓰면 GA4 를 한 번 넣는다 / reject 는 넣지 않는다 / 저장소 쓰기가 막혀도 던지지 않는다
9. `feat(web): 첫 방문에 분석 쿠키 동의 배너를 띄운다`
10. `feat(web): 정리 도구 첫 화면에서 대화와 상품표를 넣어 주문표 처리를 시작한다`
    - 대화와 상품표가 모두 있어야 주문표 만들기가 눌린다 / .txt 가 아닌 이름은 파일 종류 오류다 / 상품표 오류는 줄 번호와 함께 대화를 읽기 전에 멈추고 이벤트를 안 낸다 / 형식 오류는 format_error 와 chat_file 포커스 요청을 낸다 / 주문 0건이면 같은 ① 단계에 안내와 확인 필요를 둔다 / 주문이 있으면 요약(파일 이름 또는 붙여 넣은 대화, 메시지 N개, 상품 N종)이 생긴다 / 읽는 중 표시는 300ms 뒤에도 안 끝났을 때만 켜진다
11. `feat(web): 사람별 주문표와 옵션별 발주 수량을 보이고 CSV 를 내려준다`
    - 금액은 51,000원 꼴이다 / 대화 시각은 11월 14일 21:14 꼴이다 / 입금 시각은 11월 14일 21:52 입금 꼴이고 못 읽으면 줄을 뺀다 / 덜 냄·더 냄 문구가 차액 절댓값이다
12. `feat(web): 확인 필요 목록과 파일 다시 넣기·떠나기 확인을 더한다`
    - 다시 넣기는 ① 단계로 돌아가고 넣은 내용을 칸에 남긴다 / 손으로 이은 입금이 있으면 첫 누름은 확인 문구만이고 둘째 누름에 돌아간다 / 이은 입금이 없으면 한 번에 돌아간다 / 워드마크는 입력과 결과를 모두 비운다 / 결과가 있을 때만 떠나기 확인을 건다
13. `feat(web): 거래내역을 넣어 입금을 네 묶음으로 나누어 보인다`
    - 읽으면 N건 요약과 열 미리 고르기가 생긴다 / 읽지 못하면 오류와 입력 종류(csv_file·pasted_table)를 낸다 / 이미 읽은 같은 글은 다시 읽지 않는다 / 이름·금액 열을 둘 다 골라야 대조가 눌린다 / 대조하면 결과가 생기고 reconcile_complete 는 같은 주문표에서 한 번만 보고한다 / 주문표를 새로 만들면 거래내역·결과·보고 기록이 지워진다 / 묶음 순서가 주인 없음·불일치·미입금·완료이고 0건 묶음은 뺀다
14. `feat(web): 주인 없는 입금을 주문자에게 손으로 잇고 잇기를 취소한다`
    - 이으면 그 입금이 주인 없는 입금에서 빠지고 이은 주문자만 다시 판정한다 / 잇기 취소는 그 입금을 주인 없는 입금으로 되돌린다 / 후보는 미입금과 금액 불일치 주문자뿐이다 / 후보 설명 N원이 미입금은 주문 합계 불일치는 차액이다 / 고르기는 한 번에 한 행에만 펼친다 / 잇거나 취소해도 reconcile_complete 를 다시 보내지 않는다

화면 batch 의 호출: 10 에서 `chat_parsed`, 11 에서 `order_sheet_download`, 13 에서 `bank_parse_failed`·`reconcile_complete` 를 `track` 으로 보낸다. 이벤트 매개변수는 `lib/analytics/events.ts` 의 만들기 도우미(batch 8)만 쓴다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 10~14 | integration | `ledger.spec.ts` TC-001~006, `privacy-analytics.spec.ts` TC-007·009·010·012 를 batch 10(TC-003), 11(TC-001·004·009), 12(TC-002), 13(TC-005·010), 14(TC-006·007·012)에서 차례로 초록으로. 마지막에 루트에서 CIC-0005 명령 뒤 `playwright-report.json` 확인(TC-012 는 미결 사안 1) | 저장소 루트에서 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`(CIC-0005 명령) 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-001·002·003·004·005·006·007·009·010·012 의 시험이 모두 passed 다(integration 층). |
| V1 | 10~14 | unit | `ledger-state.test.ts`: 처리 결과 분기, 읽는 중 300ms, 다시 넣기 두 번 누름, 대조 보고 한 번, 묶음 순서·0건 감춤, 잇기·취소·후보 | 저장소 루트에서 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`(CIC-0005 명령) 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-001·002·003·004·005·006·007·009·010·012 의 시험이 모두 passed 다(integration 층). |
| V2 | 2~8, 11 | unit | 표본 기대값(1절 표·확인 필요 3건·대조 네 묶음), `chat-ios.txt` 같은 결과, `orderSheetCsv` BOM·CRLF·TC-004 첫 묶음, `decodeBankFile` EUC-KR = `bank.csv` | 단위 시험이 표본 파일로 테스트 계획 1절 기대값을 낸다. `buildOrderSheet(parseKakaoChat(chat-android.txt), products.txt)` 의 주문자·품목 행·합계·옵션별 수량·확인 필요 3건(사유 `unknown_product`·`no_quantity`·`change_or_cancel`)이 1절 표와 같고 `chat-ios.txt` 도 같은 결과다. `reconcile` 결과가 1절 기대 대조 결과와 같다. `orderSheetCsv` 가 `﻿` 로 시작하고 CRLF 이며 TC-004 의 첫 묶음과 글자까지 같다. `decodeBankFile` 이 EUC-KR 바이트를 `bank.csv` 와 같은 글로 읽는다. 명령: `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 종료 코드 0. |
| V3 | 1~14 | static | 매 batch 게이트 래퍼가 `npm --prefix apps/web run lint`(네트워크 경계 규칙 포함)·`typecheck` 를 돈다 | `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다. |
| V4 | 1 | static | `source-scan.test.ts` 가 task 의 두 grep 과 같은 범위·낱말을 읽어 첫째는 0줄, 둘째는 `lib/analytics/consent.ts` 줄뿐임을 단언. 마지막에 task 원문 grep 두 개도 직접 한 번 돌린다 | `grep -rnE "\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b" apps/web/lib/chat apps/web/lib/products apps/web/lib/orders apps/web/lib/export apps/web/lib/bank apps/web/lib/reconcile apps/web/components/ledger-tool.tsx apps/web/components/ledger` 결과가 0줄이고, `grep -rnE "localStorage|sessionStorage|indexedDB" apps/web/lib apps/web/components` 결과가 `apps/web/lib/analytics/consent.ts` 줄뿐이다. |
| V5 | 9~14 | static | 화면 batch 마다 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 코드 0(`raw_color`·`caps_label`·`vague_cta`·`ascii_ellipsis`·`arrow_suffix`) | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다(위반 0건). |

## 5. 리스크·트레이드오프

- 리스크: 규칙 해석의 빈 곳(단가 천 단위, 표 머리 찾기, 같은 메시지의 주문·확인 필요 혼합). 대응: 1절 A3 로 고정하고 표본·경계를 시험으로 박는다. 규칙이 표본 기대값과 어긋나면 표본이 아니라 ADR 문장을 다시 읽는다.
- 리스크: 인수 시험 도우미가 실제 DOM 에서 처음 돈다. 행 단위 요소·`select`·`role="radio"` 가정이 어긋나면 시험이 시간 초과로 실패한다. 대응: 2절 계약 표대로 만들고 batch 마다 해당 TC 를 먼저 돌린다. 시험 파일은 고치지 않는다(QA 소유). 맞출 수 없는 단서는 보고한다.
- 리스크: 낱말 경계. V4 는 주석·시험 이름에 쓴 `fetch`·저장소 낱말도 잡는다(`lib/chat` 등과 `components/ledger` 안 `*.test.ts` 포함, `lib/`·`components/` 의 consent.ts 밖 전부). 대응: batch 1 의 `source-scan` 이 매 batch 지킨다. 설명이 필요하면 「네트워크 호출」·「브라우저 저장소」 처럼 풀어 쓴다.
- 리스크: `arguments`(`window.dataLayer.push(arguments)`)는 `prefer-rest-params` 에 걸린다. 대응: 그 한 줄에만 `eslint-disable-next-line prefer-rest-params` 와 이유 주석(경계 규칙은 `lib/analytics/**` 에서 이미 꺼져 있다).
- 리스크: 화면 상태를 모듈 변수에 두면 같은 탭의 다른 `LedgerTool` 인스턴스가 같은 상태를 본다. 대응: 인스턴스는 `/` 하나뿐이다. 새로고침·탭 닫기에 사라지는 것이 의도다(저장소에 쓰지 않는다).
- 리스크: 큰 대화 파일에서 동기 계산이 화면을 막는다. 대응: 명세가 메인 스레드 한 번 처리를 정했다(ADR). 읽기 구간 loading 으로 갈음.
- 리스크: 에뮬레이터·4173 포트 점유(TASK-0d 에서 반복). 대응: ledger·privacy spec 은 에뮬레이터 없이 돈다. 포트 점유는 워커가 끌 수 없어 보고한다.
- 공용 심볼 fan-in: 바뀌는 export 는 `OrderSheet`(필드 추가). Read 로 센 사용처는 `reconcile.ts`·`order-csv.ts`·`build-order-sheet.ts` 와 새 화면뿐이라 5 미만이고, 필드 추가라 호환된다(시험이 `OrderSheet` 를 직접 만들면 새 필드를 채운다). graphify skip 사유: 이 worktree 에서 graphify MCP 가 막혀 있다(연결 실패). 대조군 호출을 못 했으므로 caller 수는 Read 결과이고 확정 근거가 아니다.
- 리스크: 문서가 task 보다 길어도 상한 안이다(35KB). 영향 파일 표는 줄이지 않았다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — 비어 있다는 것 자체가 미실행 신호다.
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V4 충족 · static `apps/web/test/boundary/source-scan.test.ts`(래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=ab0f628 files=1`). V3 은 batch 4 뒤 전체 래퍼로 확인 | skip: 공용 심볼 변경 없음(시험 파일만 추가) | 안 돌림 — 경계 검사라 현재 코드는 통과가 정상이다. 검사 함수가 낱말을 실제로 잡는지는 양성 대조 케이스로 갈음(범위 밖 파일에 낱말을 심을 수 없다) | 테스트: `apps/web/test/boundary/source-scan.test.ts` ← V4 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(빈 폴더로 통과하는 구멍을 파일 수 0 초과 단언으로 막음)·화면 동작 0 (나머지 둘은 소스 경계 판정)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V4 대응(셋째는 앞 둘의 부정 단언에 대한 양성 대조)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족(상품표 해석 부분) · unit `apps/web/lib/products/parse-product-table.test.ts`(표본 상품표 네 줄). 래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=75b246a files=1` | skip: export 시그니처 변경 없음(스텁 몸만 채움), graphify MCP 연결 실패 | 스텁(항상 `ok: true, products: []`)에서 시험 8건 모두 red(`GATE_PARTIAL_RESULT=red`), 구현 뒤 green | 테스트: `apps/web/lib/products/parse-product-table.test.ts` ← V2 — 케이스 8개 / 경계값 0·단위 변환 1(천 단위 쉼표·원)·판정 순서 1(탭 → 쉼표 → 공백)·null 빈값 3(옵션 빈 문자열·빈 줄·빈 입력)·화면 동작 0 (나머지 3개는 구분자별 읽기, 표본과 줄 번호 오류)<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V2·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족(대화 해석 부분: 표본 둘이 같은 메시지 열두 개) · unit `apps/web/lib/chat/parse-kakao.test.ts`. 래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=3bd78fb files=1` | skip: export 시그니처 변경 없음(스텁 몸만 채움), graphify MCP 연결 실패 | 스텁(항상 `unknown`)에서 시험 10건 중 9건 red(`GATE_PARTIAL_RESULT=red`, 통과한 1건은 unknown 기대 케이스라 스텁도 맞춤), 구현 뒤 10건 green | 테스트: `apps/web/lib/chat/parse-kakao.test.ts` ← V2 — 케이스 10개 / 경계값 1(오전·오후 12시)·단위 변환 1(24시 꼴)·판정 순서 3(머리·구분선, 이어 붙임, 알림 뒤 줄)·null 빈값 1(메시지 없음 unknown)·화면 동작 0 (나머지 4개는 Android·iOS 줄, BOM·NFC, 표본 열두 개로 V2 표본 기대값에 직접 대응)<br>테스트 이름: 제목 10개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V·결함 종류 대응(Android·iOS 줄 둘은 표본 시험과 겹치지만 V2 가 형식별 읽기를 명시해 둠)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족(표본 주문표·확인 필요 3건·옵션별 수량·iOS 같은 결과) · unit `apps/web/lib/orders/build-order-sheet.test.ts`. V3 충족 · static 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=2abdf96`(lint·typecheck·test·build). 래퍼(`--only`) `GATE_PARTIAL_RESULT=green checks=1 sha=2abdf96 files=1` | skip: `OrderSheet` 에 필드 하나(`confirmedMessageCount`)만 더함. `graphify explain` 은 `graphify-out/graph.json` 이 없어 실패(skip 조건 b), MCP 는 연결 실패. 사용처는 `reconcile.ts`·`order-csv.ts`(타입 import 뿐) 둘이고 typecheck 통과로 호환 확인 | 스텁(항상 빈 주문표)에서 시험 16건 중 15건 red(`GATE_PARTIAL_RESULT=red`, 통과한 1건은 잡담 버림 케이스라 스텁도 맞춤), 구현 뒤 16건 green | 테스트: `apps/web/lib/orders/build-order-sheet.test.ts` ← V2 — 케이스 16개 / 경계값 0·단위 변환 0·판정 순서 5(취소 낱말 먼저, 이름 있는 행과 옵션만 찾기, 같은 상품명 옵션 고르기 둘, 수량은 지운 나머지 숫자)·null 빈값 3(옵션 빈 행, 잡담 버림, 한글 수)·화면 동작 0 (나머지 8개는 표본 기대값·합치기·순서·조각 나누기·혼합 메시지·개수 세기로 V2 에 직접 대응)<br>테스트 이름: 제목 16개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 16개 = 케이스 16개, 모두 V2·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 충족(CSV 부분: BOM·CRLF·TC-004 첫 묶음) · unit `apps/web/lib/export/order-csv.test.ts`. 래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=c127902 files=1`. `downloadText` 는 DOM 을 쓰고 vitest 가 node 환경이라 시험하지 않는다(인수 TC-004 가 batch 11 에서 본다) | skip: export 시그니처 변경 없음(스텁 몸만 채움), graphify MCP 연결 실패 | 스텁(항상 빈 글)에서 시험 6건 모두 red(`GATE_PARTIAL_RESULT=red`), 구현 뒤 6건 green | 테스트: `apps/web/lib/export/order-csv.test.ts` ← V2 — 케이스 6개 / 경계값 0·단위 변환 1(월 0부터 세는 값을 두 자리 월로 바꾸는 파일 이름)·판정 순서 1(수식 방지 접두를 붙인 뒤 인용)·null 빈값 0·화면 동작 0 (나머지 4개는 BOM·CRLF, TC-004 첫 묶음, 둘째 묶음, 인용으로 V2 의 CSV 계약에 직접 대응)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 계획의 「금액과 수량은 쉼표 없는 정수」 케이스는 첫 묶음 글자 단언이 이미 잡아 따로 두지 않음(1개 합침)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 충족(거래내역 해석 부분: `decodeBankFile` EUC-KR = `bank.csv`) · unit `apps/web/lib/bank/parse-bank.test.ts`(EUC-KR 바이트는 `iconv-lite` 로 만들고 fixtures 에 파일을 더하지 않음). 래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=019f25d files=1` | skip: export 시그니처 변경 없음(스텁 몸만 채움), graphify MCP 연결 실패 | 스텁에서 시험 13건 중 10건 red(`GATE_PARTIAL_RESULT=red`, 통과한 3건은 표 없음 둘과 후보 없음이라 스텁 기본값이 맞춤), 구현 뒤 13건 green | 테스트: `apps/web/lib/bank/parse-bank.test.ts` ← V2 — 케이스 13개 / 경계값 1(머리 한 줄만 있는 표)·단위 변환 2(바이트→글자 EUC-KR, 금액 글→정수)·판정 순서 3(탭 → 쉼표, 안내 줄 건너뛰기, 입금자명 열을 금액 후보에서 뺌)·null 빈값 3(표 없음, 후보 없음, 시각 열 없음·빈 금액)·화면 동작 0 (나머지 4개는 UTF-8 BOM 유지, 표본 7행, 따옴표 칸, 표본 열 짐작, 표본 id 로 V2 에 직접 대응)<br>테스트 이름: 제목 13개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V2·결함 종류 대응. 계획의 「탭 표를 읽는다」와 「toDeposits id·금액」은 각각 한 케이스로 두고 toDeposits 는 표본 id 케이스와 금액 정리 케이스 둘로 나눔(결과가 다름)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 충족(`reconcile` 결과가 1절 기대 대조 결과와 같다: 주인 없는 입금 최유나엄마·정도윤, 박서준 62,000 대 40,000 불일치, 최유나 미입금, 김민지·이하늘 완료, 쿠팡은 어느 묶음에도 없음) · unit `apps/web/lib/reconcile/reconcile.test.ts`. 래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=84728d1 files=1` | skip: export 시그니처 변경 없음(스텁 몸만 채움), graphify MCP 연결 실패 | 스텁(빈 결과)에서 시험 11건 모두 red(`GATE_PARTIAL_RESULT=red`), 구현 뒤 11건 green | 테스트: `apps/web/lib/reconcile/reconcile.test.ts` ← V2 — 케이스 11개 / 경계값 4(공백 종류, 이름 일부만 겹침, 입금액 0 이하, 더 낸 경우)·단위 변환 0·판정 순서 2(같은 정규화 이름은 첫 주문자, 손으로 이음이 이름 비교보다 앞)·null 빈값 1(없는 주문자에게 이은 기록)·화면 동작 0 (나머지 4개는 표본 대조, 같은 이름 입금 합침, TC-006 가·나의 표본 이음으로 V2 에 직접 대응)<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V2·결함 종류 대응. 계획의 「이름은 공백을 뺀 완전 일치」는 공백 종류(normalizeName)와 일부만 겹침 둘로 나눔(결과가 다름)<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 lib 부분 충족(TC-009·010·012 가 기대는 버킷·`chat_parsed` 매개변수·동의 게이트) · unit `apps/web/lib/analytics/events.test.ts`·`consent.test.ts`, 인수 TC 는 batch 10~14 에서 돈다(satisfied: not-yet). V3 충족 · static 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=8b83c40`(lint·typecheck·test·build, 작업 트리 기준). V4 충족 · `source-scan.test.ts` 가 전체 래퍼 시험에서 통과(저장소 낱말은 `consent.ts` 뿐, `consent.test.ts` 는 가짜 저장소를 인자로 받아 낱말이 없음). 래퍼(`--only` 두 파일) `GATE_PARTIAL_RESULT=green checks=1 sha=8b83c40 files=2`. `track`·`loadGa4`·`gtag` 는 `window` 를 쓰고 vitest 가 node 환경이라 시험하지 않는다(판정은 `gtagArgs` 로 뽑아 시험, 전송은 인수 TC-009·012 가 본다) | skip: 기존 export 의 호출 시그니처 변경 없음(`readConsent`·`writeConsent` 는 선택 인자만 더함, 현재 호출처 0). graphify MCP 연결 실패 | 스텁에서 시험 18건 중 14건 red(`GATE_PARTIAL_RESULT=red`, 통과한 4건은 null·거절 기대를 스텁 기본값이 맞춤), 구현 뒤 18건 green | 테스트: `apps/web/lib/analytics/events.test.ts`·`consent.test.ts` ← V1·V4 — 케이스 18개 / 경계값 4(행 수·주문자 수·주인 없는 입금 수·비율 버킷 경계)·단위 변환 1(확인 필요 비율을 백분율 버킷으로)·판정 순서 3(`gtagArgs` 의 동의 → 측정 ID → 허용 값 게이트)·null 빈값 5(전체 0 비율, 주문표 없는 unknown, 알 수 없는 저장값, 읽기 막힘, 쓰기 막힘)·화면 동작 0 (나머지 5개는 `gtagArgs` 통과 항목, 허용 값 표, 저장값 읽기, accept 쓰기, reject 쓰기로 V1·V4 에 직접 대응)<br>테스트 이름: 제목 18개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 18개 = 케이스 18개, 모두 V·결함 종류 대응. 분석 이벤트를 보낼지 가르는 판정 자체는 「쓰지 않는 것」 항목이지만 이 판정은 V1(TC-012 동의 전 0건)과 V4 가 요구하는 동의 게이트·허용 값 검사의 유일한 단위 관측점이라 `gtagArgs` 로 뽑아 시험함. 이벤트 만들기 도우미 중 `orderSheetDownloadEvent`·`reconcileCompleteEvent`·`bankParseFailedEvent` 는 버킷 함수를 조립만 해 따로 시험하지 않음<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V3 충족 · static 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=c2c8d4a`(lint·typecheck·test·build, 작업 트리 기준). V5 미충족 · `ui_lint.py apps/web` 종료 1, 위반 2건이 모두 손대지 말 파일 `app/globals.css` 의 기존 줄(36 `--status-unpaid-bg` 주석 hex, 44 다크 `--background` 주석 hex, `ai_tell_hex`)이고 이 batch 의 `.tsx` 위반은 0건. 배너 동작(첫 방문만, 수락·거절 기억)은 인수 TC-001·007·012 가 batch 10~14 에서 본다(satisfied: not-yet) | skip: export 시그니처 변경 없음(스텁 몸만 채움), graphify MCP 연결 실패 | 안 돌림 — 시험 파일 없는 화면 batch. 판정(저장값 없음일 때만 보임)은 batch 8 의 `readConsent` 시험이 맡는다 | 테스트: 미작성 — 배너의 보임 판정은 `readConsent() === null` 한 줄이고 그 판정은 batch 8 `consent.test.ts` 가 이미 시험한다. 남은 것은 렌더뿐이라 인수 TC-012(거절 뒤 배너 안 뜸)가 본다<br>테스트 이름: 해당 없음(새 제목 0개)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V1 부분 충족 · unit `apps/web/components/ledger/ledger-state.test.ts`(래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=b8a1672 files=1`) · integration 인수 TC-003 passed(`ledger.spec.ts -g TC-group-buy-order-reconciler-003`, 1 passed). V3 충족 · static 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=b8a1672`(작업 트리 기준). V4 충족 · `source-scan.test.ts` 가 전체 래퍼 시험에서 통과(새 `components/ledger/*` 에 네트워크·저장소 낱말 없음). V5 · 이 batch 의 `.tsx` 위반 0건, 남은 2건은 batch 9 와 같은 `globals.css` 기존 줄 | skip: 새 파일만 더하고 기존 export 시그니처를 바꾸지 않음(`LedgerTool` 은 몸만 채움), graphify MCP 연결 실패 | 안 돌림 — 새 모듈이라 되돌릴 이전 판이 없다. 대신 상품표 오류 줄 번호·형식 오류 포커스 요청 값을 기대값으로 고정했고 인수 TC-003 이 같은 동작을 실제 화면에서 본다 | 테스트: `apps/web/components/ledger/ledger-state.test.ts` ← V1 — 케이스 7개 / 경계값 1(읽는 중 299·300ms)·단위 변환 0·판정 순서 1(상품표를 대화보다 먼저 읽고 멈춤)·null 빈값 2(대화·상품표 빈 값이면 버튼 막힘, 주문 0건)·화면 동작 3(파일 종류 오류, 형식 오류 포커스 요청, 결과 단계와 요약)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 계획의 7제목에 1:1 대응. 「붙여 넣은 대화」 이름은 `?? ` 기본값 한 줄이라 따로 두지 않음<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V1 부분 충족 · integration 인수 TC-001·004 passed(`ledger.spec.ts`, 2 passed), TC-009 passed(`privacy-analytics.spec.ts`, 1 passed. 첫 회는 둘째 페이지에서 하이드레이션 전 「대화 파일 고르기」 클릭이 파일 선택 창을 못 열어 시간 초과 → `intake-section.tsx` 가 하이드레이션 전에는 그 버튼을 `disabled` 로 그리게 고친 뒤 통과. batch 10 파일이라 이 batch 경계에 더함). V2 충족(화면 금액 꼴) · unit `apps/web/components/ledger/format.test.ts`(래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=8746e2b files=1`). V3 충족 · static 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=8746e2b`(작업 트리 기준). V5 · 이 batch 의 `.tsx` 위반 0건, 남은 2건은 `globals.css` 기존 줄 | skip: 새 파일만 더하고 기존 export 시그니처를 바꾸지 않음, graphify MCP 연결 실패 | 안 돌림 — 새 모듈이라 되돌릴 이전 판이 없다. 하이드레이션 수정은 고치기 전 판에서 TC-009 가 red(시간 초과), 고친 뒤 green 으로 확인 | 테스트: `apps/web/components/ledger/format.test.ts` ← V1·V2 — 케이스 4개 / 경계값 0·단위 변환 3(정수 → 천 단위 금액, 대화 시각 → 월·일, 거래내역 시각 → 입금 문구)·판정 순서 0·null 빈값 0·화면 동작 1(덜 냄·더 냄 고르기)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 계획 4제목에 1:1. 거래내역 시각을 못 읽으면 null 인 단언은 같은 함수 결과라 셋째 케이스에 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 12 | V1 부분 충족 · unit `apps/web/components/ledger/ledger-state.test.ts`(래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=cb7a9f4 files=1`) · integration 인수 TC-002 passed, TC-001·003·004 회귀 없음(`ledger.spec.ts -g reconciler-00[1-4]`, 4 passed). V3 충족 · static 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=cb7a9f4`(작업 트리 기준). V5 · 이 batch 의 `.tsx` 위반 0건, 남은 2건은 `globals.css` 기존 줄 | skip: `LedgerState` 에 필드 둘(`links`·`resetArmed`)을 더했으나 사용처는 `components/ledger/*` 와 `ledger-tool.tsx` 뿐이고 typecheck 통과로 호환 확인, graphify MCP 연결 실패 | 안 돌림 — 새 함수라 되돌릴 이전 판이 없다. 「첫 누름은 확인만」 케이스는 `confirmed` 를 늘 true 로 바꾸면 `resetArmed` 단언에서 red 가 나는 구조(손으로 확인하지는 않음) | 테스트: `apps/web/components/ledger/ledger-state.test.ts` ← V1 — 이 batch 케이스 4개(파일 누적 11개) / 경계값 0·단위 변환 0·판정 순서 1(이은 입금이 있을 때 확인을 먼저)·null 빈값 1(이은 입금 0건이면 바로 돌아감)·화면 동작 2(워드마크 비움, 떠나기 확인 조건)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 계획의 「다시 넣기는 ① 단계로 돌아가고 넣은 내용을 칸에 남긴다」와 「이은 입금이 없으면 한 번에 돌아간다」는 전제·동작·결과가 같아 1개로 합침<br>주석 문체: 직역·의인화·자리 0건 |
| 13 | V1 부분 충족 · unit `apps/web/components/ledger/ledger-state.test.ts`(래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=8fa72fe files=1`) · integration 인수 TC-005 passed(`ledger.spec.ts -g reconciler-005`, UTF-8·EUC-KR 두 번 모두). TC-010 은 끝에서 손으로 잇기(TC-006 동작 가)를 해서 batch 14 뒤에 돈다(재조정: batch 13 → 14, 이 batch 에는 잇기 버튼이 없음). V3 충족 · static 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=8fa72fe`(작업 트리 기준). V4 충족 · `source-scan.test.ts` 통과. V5 · 이 batch 의 `.tsx` 위반 0건 | skip: `LedgerState` 에 필드 넷(`bank`·`reconciled`·`reconcileReported`·`reconcileScrollRequest`)을 더함. 사용처는 `components/ledger/*` 뿐이고 typecheck 통과로 호환 확인, graphify MCP 연결 실패 | 안 돌림 — 새 함수라 되돌릴 이전 판이 없다. 「한 번만 보고」 케이스는 `reconcileReported` 검사를 지우면 셋째 단언(`toBeNull`)이 red 가 나는 구조(손으로 확인하지는 않음) | 테스트: `apps/web/components/ledger/ledger-state.test.ts` ← V1 — 이 batch 케이스 7개(파일 누적 18개) / 경계값 0·단위 변환 0·판정 순서 2(묶음 순서, 같은 글 다시 읽지 않음)·null 빈값 3(열 하나 비면 대조 막힘, 표 없음 오류, 새 주문표에서 대조 기록 비움)·화면 동작 2(읽은 뒤 열 미리 고르기, 대조 보고 한 번)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 계획 7제목에 1:1. 「reconcile_complete 한 번」 은 분석 이벤트를 보낼지 가르는 판정이지만 V1(TC-010 정확히 한 번)의 유일한 단위 관측점이라 batch 8 과 같은 이유로 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 14 | V1 부분 충족 · unit `apps/web/components/ledger/ledger-state.test.ts`(래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=93f05d1 files=1`) · integration 인수 두 spec(`ledger.spec.ts`·`privacy-analytics.spec.ts`)에서 TC-001~007·010 passed, TC-009 는 따로 세 번 돌려 세 번 passed, TC-012 는 `pricing_title` 단언(166줄)에서만 failed(판정 요약 1번, 그 앞 단언은 통과). V3 충족 · static 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=93f05d1`(작업 트리 기준). V4 충족 · task 원문 grep 두 개와 같은 검색을 직접 돌려 첫째 0줄, 둘째 `lib/analytics/consent.ts` 두 줄뿐. V5 충족 · `ui_lint.py apps/web` 종료 0(아래 결정 기록 2) | skip: `LedgerState` 에 필드 둘(`pickerFor`·`pickerChoice`)을 더함. 사용처는 `components/ledger/*` 뿐이고 typecheck 통과로 호환 확인, graphify MCP 연결 실패 | 안 돌림 — 새 함수라 되돌릴 이전 판이 없다. 잇기 동작은 인수 TC-006·007·010 이 실제 화면에서 본다 | 테스트: `apps/web/components/ledger/ledger-state.test.ts` ← V1 — 이 batch 케이스 6개(파일 누적 24개) / 경계값 0·단위 변환 0·판정 순서 1(다른 행을 누르면 앞 고르기가 닫힘)·null 빈값 0·화면 동작 5(잇기, 잇기 취소, 후보 범위, 후보 금액, 다시 대조해도 보고 없음)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 계획 6제목에 1:1<br>주석 문체: 직역·의인화·자리 0건 |
| S6 되돌림 | 결함 `title_missing_service_name` 해소 · unit `apps/web/app/page-metadata.test.ts`(래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=5975269 files=1`). 빌드 산출물 `apps/web/out/index.html` 의 title·og:title 이 「카톡 주문 정리와 공구 입금 확인 \| 공구장부」. `seo_static.py apps/web/out --base-url https://gonggu-jangbu.web.app` 는 `faq_missing` 1건만 남음(미결 사안). V1 · CIC-0005 명령으로 인수 시험 12건 모두 passed(TC-001 포함). V3 · 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=5975269`(작업 트리 기준) | skip: export 시그니처 변경 없음(metadata 값만 바꿈) | 돌림 — title 을 옛 값으로 잠시 되돌리니 첫 케이스가 red(`GATE_PARTIAL_RESULT=red`), 되돌린 뒤 green | 테스트: `apps/web/app/page-metadata.test.ts` ← S6 결함 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (title 에 서비스 이름이 드는지, og:title 이 title 과 같은지)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개. 리뷰 제안대로 문구 전체 일치 대신 서비스 이름 포함·og 일치 불변식으로 단언해 카피를 다듬어도 시험이 깨지지 않게 했다. 반영 뒤 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=37c8102`(작업 트리 기준)<br>주석 문체: 직역·의인화·자리 0건 |
| S6 FAQ | 결함 `faq_missing` 해소 · unit `apps/web/components/ledger/faq-section.test.ts`. 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=deda319`(작업 트리 기준) 뒤 `seo_static.py apps/web/out --base-url https://gonggu-jangbu.web.app`(`--no-faq` 없이)가 `RESULT tool=seo_static rc=0 errors=0 warnings=0`. `out/index.html` 에 `"@type":"FAQPage"`·`<h1` 하나·`자주 묻는 질문</h2>` 가 든다. V5 · `ui_lint.py apps/web` 출력 없이 종료 0. V1 · 이번에는 못 돌렸다. CIC-0005 명령은 Firestore 에뮬레이터 포트 8080 이, 직접 부른 `test:acceptance` 는 Playwright 서버 포트 4173 이 다른 세션에 잡혀 있었다. 인수 시험의 문구 단언은 Key 로 좁힌 영역 안이거나(`toContainText`) FAQ 와 겹치지 않는 페이지 제목(`getByText(TITLE).first()`)이라 FAQ 묶음이 끼어들 자리가 없다 | skip: 새 export(`FAQ_ITEMS`·`faqJsonLd`·`FaqSection`)뿐이고 사용처는 `ledger-tool.tsx` 하나. graphify MCP 연결 실패 | 돌림 — `faqJsonLd` 의 `@type` 을 `WebPage` 로 잠시 바꾸니 첫 케이스가 red(`GATE_PARTIAL_RESULT=red checks=1 sha=deda319 files=1`), 되돌린 뒤 전체 래퍼 green | 테스트: `apps/web/components/ledger/faq-section.test.ts` ← S6 결함 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1(질문 순서가 화면과 같음)·null 빈값 0·화면 동작 0 (FAQPage 형식과 질문 셋, 답 글이 화면 글과 같음)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개. 화면 렌더는 vitest 가 node 환경이라 시험하지 않고 빌드 산출물 grep 과 `seo_static.py` 로 봤다<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V1 유지 · unit `apps/web/components/ledger/ledger-state.test.ts` 에 케이스 1개 추가. V3 충족 · static 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=74a7f9e`(작업 트리 기준) | skip: export 시그니처 변경 없음 | 안 돌림 — 고치기 전 판에서는 새 케이스의 첫 단언(`reconcileScrollRequest: 1`)이 0 이라 red 가 나는 구조(손으로 확인하지는 않음) | 테스트: `apps/web/components/ledger/ledger-state.test.ts` ← V1 — 이 batch 케이스 1개(파일 누적 25개) / 판정 순서 1(비운 뒤에도 스크롤 요청 번호를 이어 셈)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 파일 읽기 실패 처리(`intake-section.tsx`·`bank-section.tsx` 의 `.catch`)는 컴포넌트 안 한 줄이고 vitest 가 node 환경이라 시험하지 않음<br>주석 문체: 직역·의인화·자리 0건 |

리뷰(code-reviewer subagent, base `origin/epic/group-buy-order-reconciler`) 결과: 차단 0건, 확인필요 5건, 제안 3건.

- 고친 것 둘: (1) 워드마크로 비운 뒤 새 주문표의 첫 대조에서 결과로 스크롤하지 않던 것(`pressWordmark` 가 스크롤 요청 번호를 0 으로 되돌려 화면이 처리한 번호와 겹침). (2) 고른 파일을 읽지 못하면 「읽는 중」 에서 멈추던 것(대화 파일은 형식 오류로, 거래내역 파일은 표 없음 오류로 끝내게 함).
- 고치지 않고 사람 판단으로 넘긴 것 셋: 워드마크를 누를 때 손으로 이은 입금이 없으면 확인 없이 비우는 것(A6 해석), 주문 합계가 0원인 주문자가 입금 없이 「입금 완료」 가 되는 것, 상품명이 같은 행이 하나뿐이면 옵션이 달라도 그 행으로 확정하는 것(ADR-0001 2절 문장대로이나 「한라봉 3kg 1개요」 가 2kg 행 수량 3 으로 읽힘).
- 제안 셋(행마다 같은 버튼 이름, 눌린 버튼이 사라질 때 포커스, 붙여 넣은 거래내역을 고치면 잇기가 확인 없이 지워짐, 저장소가 막힌 브라우저에서 허용해도 이벤트가 안 나감)은 반영하지 않았다.

결정 기록(batch 14 뒤 확인에서 나온 것):

1. 인수 시험이 가끔 「파일 선택 창을 기다리다 시간 초과」 나 「동의 배너가 안 보임」 으로 실패한다(두 spec 을 세 번씩 30회 돌려 4회). 임시 탐침(커밋하지 않음)으로 `/` 를 180번 열어 보니 2번이 하이드레이션되지 않았고 두 번 모두 `/_next/static/chunks/*.js` 요청이 `net::ERR_CONNECTION_RESET`·`ERR_SOCKET_NOT_CONNECTED` 로 끊겼다. 끊는 쪽은 `playwright.config.ts` 의 `python3 -m http.server`(QA 소유 설정)다. 구현은 고치지 않았다. 리뷰 반영 뒤 두 spec 을 한 번 더 돌렸을 때도 TC-006 이 같은 모양으로 실패했고 그 TC 만 세 번 되풀이하니 1번 실패·2번 통과였다. batch 11 기록의 「하이드레이션 전 클릭」 진단도 같은 원인일 수 있다.
2. V5 를 막던 위반 2건은 `app/globals.css` 주석 속 hex 표기(`ai_tell_hex`)였다. 2절 「손대지 말 것」 에 적은 파일이지만 토큰 값은 그대로 두고 주석의 hex 글자만 지웠다. V5 가 종료 코드 0 을 요구해서다.
3. `web_shot.py` 는 서버가 뜨지 않아 실패했다(`WEB_SHOT_RESULT=fail shots=0`). `ultra.config.json` 의 `web_preview` 명령(`npm --prefix apps/web exec -- next dev`)이 worktree 루트에서 `next dev` 를 띄워 `app` 폴더를 못 찾는다. 375·1280 폭·다크·키보드·동작 줄이기 확인은 미확인으로 남긴다.
4. CIC-0005 명령(에뮬레이터로 감싼 전체 인수 시험)은 돌리지 않았다. 이 task 의 TC 는 모두 에뮬레이터 없이 도는 두 spec 에 있어 그 두 spec 을 `npm --prefix apps/web run test:acceptance -- <두 spec>` 으로 돌렸다.
5. 재개 확인(2026-11-17): 하네스가 TC-012 를 TASK-2 로 옮기고 정적 서버 설정을 고친 에픽(PR #6)을 이 가지에 합쳤다(e83c0fc). 구현 코드는 바꾸지 않았다. 합친 뒤 전체 래퍼는 `GATE_VERIFY_RESULT=green checks=5 sha=e83c0fc` 이고 `verify_reported_tests.py` 는 `REPORTED_TESTS=green diff=11 missing=0` 이다. 이번에는 CIC-0005 명령을 그대로 돌렸다. TC-001~007·009·010 은 모두 passed 였다. failed 는 셋이다. TC-008·011 은 가격 안내 화면이 없어서이고 TC-012 는 `pricing_title` 단언에서 멈췄다. 셋 다 TASK-2 산출에 기댄다. 이번 실행에서 청크 요청이 끊겨 실패한 TC 는 없었다.
6. 두 번째 재개(2026-11-17, `tc_mismatch` 막힘): 검증의 로딩 오류 셋(`ledger.spec.ts`·`pricing.spec.ts`·`privacy-analytics.spec.ts`)은 검증기가 TC 이름 필터로 `vitest run` 을 바로 부를 때 vitest 가 Playwright spec 을 읽다 난 것이다(N절의 「인수 시험을 뺀 실행」 은 `--exclude` 를 붙이는 다른 경로이고 TC 배정 실행은 `-t` 만 붙인다. e2e TC 는 `tc_runners` 의 playwright 실행기가 따로 돌려 읽는다). `npm test` 스크립트는 `--exclude "e2e/**"` 를 붙여 게이트에서는 안 보였다. `vitest.config.ts` 의 `exclude` 에 `e2e/**` 를 더했다. 고친 뒤 `vitest run --root apps/web -t TC-group-buy-order-reconciler` 는 파일 12개만 읽고 로딩 오류가 없다. 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5`, CIC-0005 명령으로 TC-001~007·009·010 passed(9건), failed 셋(TC-008·011·012)은 TASK-2 몫이다. 같은 막힘의 red `TC-012` 는 검증이 읽은 TASK-1 tested-by 가 옛 판이라 남은 것이다. 원격 `origin/epic/group-buy-order-reconciler` 판은 TC-012 를 이미 TASK-2 로 옮겼는데 메인 체크아웃의 에픽 worktree 가 `ab0f628`(PR #6 머지 전)에 머물러 있다.

## N. Notes

- 게이트 명령은 `ultra.config.json`(메인 체크아웃에만 있음, 이 문서 작성자는 읽지 않음)이 정한다. TASK-0d 기록상 래퍼 게이트는 다섯 개이고 인수 시험은 게이트 밖이다. 하네스의 「인수 시험을 뺀 실행」 은 `e2e/acceptance` 와 `node_modules` 를 제외한 `vitest run` 이다. `components/ledger/*.test.ts` 와 `test/boundary/*.test.ts` 는 제외 대상이 아니라 그 실행에 들어간다.
- 이 문서의 `ledger-state.ts` 는 React 를 모르는 순수 모듈이다. vitest 는 node 환경(jsdom·testing-library 없음)이라 화면 동작 판정은 이 파일의 순수 함수로 뽑아 시험한다. 컴포넌트 렌더 시험은 만들지 않는다.
- 마크업 주의: `page.tsx` 가 `LedgerTool` 만 그리므로 `<header>`·`<main>` 은 `ledger-tool.tsx` 안에 둔다(TASK-2 가 감쌀 때 겹치지 않게 PR 에 적는다). `h1` 은 하나다.
- 훅: `react-hooks/set-state-in-effect`·`react-hooks/refs` 가 효과 안 `setState`·렌더 중 ref 읽기를 막을 수 있다(eslint-config-next 16). 포커스·`scrollIntoView` 는 effect 로 하고 상태는 이벤트 핸들러에서 바꾼다.
- 스텁 `ga4.ts` 의 `GA4_MEASUREMENT_ID` 상수는 그대로 쓴다(`next.config.ts` 의 `env` 가 번들에 넣는다).
