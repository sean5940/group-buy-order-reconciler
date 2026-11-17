<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: group-buy-order-reconciler-i2
task-id: TASK-2
input-docs:
  - .planning/epics/group-buy-order-reconciler-i2/brief.md
  - .planning/epics/group-buy-order-reconciler-i2/tasks/TASK-2.md
  - .planning/epics/group-buy-order-reconciler-i2/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 거래내역 엑셀·금액 확인 필요·유사 이름 제안·미입금 안내 문구·가격 안내 진입·FAQ·SEO(통합 흐름)

## 판정 요약

- 만드는 것: 은행 xls·xlsx 읽기(SheetJS 별도 청크), 합계 0원 주문자의 「금액 확인 필요」 묶음, 주인 없는 입금의 유사 이름 제안, 고칠 수 있는 미입금 안내 문구 칸(꼬리말·복사), 가격 안내 진입 이벤트와 꼬리말 첫 방문 이벤트, FAQ 넷과 FAQPage JSON-LD, 검색 메타데이터·llms.txt, 1차 UX Key 51개 정리. 뼈대(스텁·타입)는 앞 task 가 이미 깔았고 이 task 가 몸을 채운다.
- 지금 판정할 것: 아래 여섯이다. 앞 셋은 task 범위 추정이나 기존 시험과 다르게 간다.
  1. `lib/analytics/events.ts` 의 함수 둘(`reconcileCompleteEvent`·`bankParseFailedEvent`)이 `BankInputKind` 대신 `BankFormat` 을 받게 바꾼다. task 는 events.ts 의 타입을 제외 범위로 두었지만 타입 리터럴은 그대로이고, 함수 안 주석이 「xls·xlsx 는 구현 task 가 화면에 붙일 때 더한다」 고 이 task 를 지목한다(batch 4).
  2. `lib/session/ledger-store.ts` 는 고치지 않는다. task 는 이 파일의 칸을 늘린다고 추정했지만 저장소는 `initialLedgerState` 만 읽고 칸은 `LedgerState`(components/ledger/ledger-state.ts)에 늘기 때문이다. TASK-1 리뷰가 남긴 「lib/session 이 components 를 import 하는 것」 은 task 범위가 ledger-state.ts 위치를 못 박고 있어 옮기지 않는다(후속 정리 후보).
  3. 1차 `decodeBankFile` 시험 「UTF-8 바이트는 앞의 BOM 까지 그대로 읽는다」 는 깨진다. ADR-0002 2.1 이 `decodeBankFile` 이 `decodeText` 를 부르게 하고 `decodeText` 는 BOM 을 떼기 때문이다. `parseBankTable` 도 BOM 을 떼므로 동작은 같고 시험 한 줄만 고친다(batch 1).
  4. 가격 안내의 진입(`nav`/`limit_30`)은 클라이언트에서 `location.search` 로 읽는다. `app/pricing/page.tsx` 는 정적 서버 컴포넌트라 쿼리를 prop 으로 받을 수 없다. `PreregisterForm` 의 `entry` prop 은 시험이 덮어쓰는 값으로 남긴다(batch 7).
  5. 「금액 확인 필요」 무채 색은 DESIGN.md 사본 값(#4C5A55/#EEF1F0, 다크 #A8B5B0/#26302D)을 `globals.css` 토큰과 `Badge` 변형으로 새로 더한다. 지금 상태 색 토큰은 넷뿐이다(batch 5).
  6. 안내 문구의 「다시 채움」 은 대조 결과로 만든 처음 글(`base`)이 달라질 때만 일어난다. 칸을 고친 적이 있으면 알림을 보이고, 처음 글이 그대로면 주최자가 고친 글을 지키며 알림도 없다. 꼬리말 체크 칸은 별도 상태 없이 「칸의 마지막 줄이 꼬리말 줄인가」 로 파생한다(batch 6).
- 남은 위험: V1 은 firebase 에뮬레이터와 playwright 라 워커 환경에서 못 돌 수 있다(미확인 가능, PR 확인 표에 남김). SheetJS 가 xls·xlsx 표시 글자(`raw:false`)를 어떤 꼴로 내는지는 실행해 봐야 닫힌다. 엑셀 청크를 미리 받기 전에 연결이 끊기면 엑셀을 못 읽는다(ADR 위험, S6 뒤 확인). 운영 빌드에 `SDLC_SITE_URL` 이 비면 꼬리말이 미리보기 주소를 단다(S6 확인).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 새 화면·라우트·모달은 없다. UXDR-0002 가 모든 새 기능을 정리 도구 한 화면 안 제자리(제안=주인 없는 입금 행 안, 금액 확인 필요=대조 결과 맨 아래, 안내 문구=대조 결과 바로 아래)와 기존 `/pricing/` 로 정했고 컨테이너 대안은 UXDR 에서 이미 닫혔다.
- A2: 거래내역 입력 종류는 `BankFormat`(`csv`·`xls`·`xlsx`·`paste`)로 통일한다. 상태의 `read.kind`·`reconciled.kind` 는 `format` 으로 이름을 바꾸고, `parseBankTable(text, kind)` 는 1차 `BankInputKind` 를 그대로 받는다(인자가 쓰이지 않는 값이라 호출부에서 `paste` 면 `pasted_table`, 아니면 `csv_file` 로 건넨다).
- A3: 엑셀 실패 이유는 `no_header`·`encrypted`·`unreadable` 이고 화면 오류 종류는 `no_header`·`encrypted`·`no_table`·`extension` 이다. `unreadable`·CSV/붙여 넣기의 표 없음은 모두 `no_table`(「거래내역 표 없음」 문구)이다. 청크를 받지 못해 `import()` 가 거절돼도 `unreadable` 로 처리하고 다음 시도가 다시 받게 캐시를 비운다.
- A4: 깨진 바이트 시험은 `bank-header.xlsx` 앞 일부만 자른 바이트(ZIP 서명은 있으나 잘림)로 만든다. SheetJS 는 서명 없는 임의 글을 표로 읽어 `no_header` 를 낼 수 있어 그 경우는 허용한다. HTML 로 내보낸 은행 `.xls` 도 SheetJS 가 읽는 대로 둔다(서명 검사로 막지 않는다).
- A5: 「남은 금액」 은 `remainingAmount` 뿐이다. 유사 이름 후보와 잇기 후보에 보이는 금액은 `Math.abs(remainingAmount)` 다(더 낸 금액 불일치는 음수라 절댓값으로 「불일치 N원」). 1차 `linkCandidates` 와 같은 값이다.
- A6: `reconcile_complete.unpaid_bucket` 과 `reminder_copy.unpaid_bucket` 은 `reminderTargets(result).length`(미입금 + 덜 낸 금액 불일치, 금액 확인 필요 제외)를 센다. 1차는 `unpaid` 만 셌다. `reminder_shown` 은 `reconcile_complete` 와 같은 순간 그 값이 `0` 이 아니면 함께 한 번이다.
- A7: `name_suggest_shown` 은 같은 주문표에서 제안 상자가 처음 보인 대조에서 한 번이다(`suggestReported` 플래그, 새 주문표를 만들면 초기화). brief 의 「대조마다 한 번」 과 analytics-spec 의 「처음 보였을 때 한 번」 이 어긋나 TC-012(다시 판정해도 한 번 그대로)와 analytics-spec 을 따랐다.
- A8: 거래내역 파일 오류는 「거래내역 파일 고르기」 로 포커스를 옮기고(`bankFocusRequest` 번호, 1차 `chatFocusRequest` 와 같은 꼴) 붙여 넣기 오류는 포커스를 옮기지 않는다.
- A9: 분석 이벤트를 보낼지 가르는 판정은 unit 시험 대상이 아니다(`test-conventions.md` 「쓰지 않는 것」). 이벤트는 인수 시험 TC-011~016 이 관측한다. 단 `unpaid_bucket` 의 센 대상은 데이터 계산이라 batch 5 에 시험 한 건을 둔다.
- A10: 이 worktree 의 인수 시험(`apps/web/e2e/**`)과 표본(`test/fixtures/**`), `test/boundary/source-scan.test.ts` 는 고치지 않는다. 스캔 시험이 안 덮는 `lib/reminder`·`lib/seo`·`lib/site.ts`·`lib/session` 의 네트워크 낱말은 V6 grep 으로 본다.

## 2. 영향 파일

존재 확인은 Glob·Read 로 마쳤다. `신규` 는 상위 폴더만 실재한다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/bank/bank-format.ts` | 수정 | 스텁 몸: `bankFormatOf(fileName)`(확장자 csv·xls·xlsx, null 은 paste, 그 밖은 unknown) | read |
| `apps/web/lib/bank/bank-format.test.ts` | 신규 | 확장자 판정 경계(대소문자·이중 확장자·null) | read |
| `apps/web/lib/bank/read-workbook.ts` | 수정 | `findHeaderRow`·`readBankWorkbook` 몸(SheetJS) | read |
| `apps/web/lib/bank/read-workbook.test.ts` | 신규 | 표본 xlsx·xls 5행 열 제목, `toDeposits` 가 CSV 와 같음, no_header·encrypted·깨진 바이트 | read |
| `apps/web/lib/bank/load-workbook-reader.ts` | 수정 | `prefetchWorkbookReader` 몸, 거절 시 캐시 비움 | read |
| `apps/web/lib/bank/parse-bank.ts` | 수정 | `decodeBankFile` 이 `decodeText` 를 부름 | read |
| `apps/web/lib/bank/parse-bank.test.ts` | 수정 | BOM 시험 한 줄(떼어진 글) | read |
| `apps/web/lib/reconcile/reconcile.ts` | 수정 | 합계 0원 `amount_check`, `reminderTargets` 몸 | read |
| `apps/web/lib/reconcile/reconcile.test.ts` | 수정 | E6 0원 케이스, `reminderTargets` 순서 | read |
| `apps/web/lib/reconcile/suggest.ts` | 수정 | `similarityKey`·`isSimilarName`·`suggestOrderers` 몸 | read |
| `apps/web/lib/reconcile/suggest.test.ts` | 신규 | E4 표, 금액 같은 후보 앞, 세 명 상한 | read |
| `apps/web/lib/reminder/reminder-text.ts` | 수정 | `formatWon`·`footerLine`·`buildReminderText`·`hasFooter`·`setFooter` 몸 | read |
| `apps/web/lib/reminder/reminder-text.test.ts` | 신규 | E5 일곱 줄, 꼬리말 붙이기·떼기 | read |
| `apps/web/lib/reminder/copy.ts` | 수정 | `copyText` 몸(클립보드만) | read |
| `apps/web/lib/reminder/copy.test.ts` | 신규 | 성공 true, 거부·클립보드 없음 false | read |
| `apps/web/lib/site.ts` | 수정 | `siteOrigin` 몸 | read |
| `apps/web/lib/site.test.ts` | 신규 | 끝 `/` 제거, 빈 값이면 `window.location.origin` | read |
| `apps/web/components/ledger/format.ts` | 수정 | `formatWon` 을 `lib/reminder/reminder-text` 에서 재수출(한 곳으로) | read |
| `apps/web/lib/analytics/events.ts` | 수정 | 헬퍼 둘이 `BankFormat` 을 받음, `bankFormatOfKind` 삭제(타입 리터럴은 그대로) | read |
| `apps/web/components/ledger/ledger-state.ts` | 수정 | 거래내역 형식·오류·포커스, `amount_check` 묶음, 제안 잇기, 안내 문구 상태 연결, `runReconcile` 이벤트 배열 | read |
| `apps/web/components/ledger/ledger-state.test.ts` | 수정 | 위 판정 시험 추가, 1차 `readBank` 호출부를 새 형식 값으로 | read |
| `apps/web/components/ledger/reminder-state.ts` | 신규 | `ReminderState` 와 만들기·다시 채우기·고치기·꼬리말·복사 결과 순수 전이 | read |
| `apps/web/components/ledger/reminder-state.test.ts` | 신규 | 다시 채움 판정(처음 글 비교, 고친 적 있으면 알림), 꼬리말 파생 | read |
| `apps/web/components/ledger/bank-section.tsx` | 수정 | 파일 버튼·설명·오류 문구 넷·파일 이름·포커스·엑셀 경로·`runReconcile` 호출 | read |
| `apps/web/components/ledger/reconcile-section.tsx` | 수정 | 제안 상자, 「금액 확인 필요」 묶음 | read |
| `apps/web/components/ledger/reminder-section.tsx` | 수정 | 스텁(null)을 안내 문구 묶음으로 | read |
| `apps/web/components/ui/badge.tsx` | 수정 | `amount_check` 변형 | read |
| `apps/web/app/globals.css` | 수정 | `--status-amount-check(-bg)` 토큰(라이트·다크 둘 다)과 `@theme` 연결 | read |
| `apps/web/lib/analytics/referral.ts` | 수정 | `footerFirstVisitPending` 몸 | read |
| `apps/web/components/consent-banner.tsx` | 수정 | 「허용」 뒤 `footer_first_visit` | read |
| `apps/web/components/pricing-view-tracker.tsx` | 수정 | `trigger` 읽기, `limit_30` 이면 `limit_pricing_view` | read |
| `apps/web/components/preregister-form.tsx` | 수정 | 성공 시 `limit_30` 진입이면 `limit_preregister_submit` 도 | read |
| `apps/web/lib/seo/faq.ts` | 수정 | `FAQ_ITEMS` 넷과 `faqJsonLd` 몸 | read |
| `apps/web/lib/seo/faq.test.ts` | 신규 | JSON-LD 가 보이는 질문·답과 글자까지 같음 | read |
| `apps/web/components/ledger-tool.tsx` | 수정 | 1차 `FaqSection` import 를 `faq` 슬롯(prop)으로, 끝에 렌더 | read |
| `apps/web/components/ledger/faq-section.tsx` | 삭제 | `components/faq-section.tsx` 로 옮김(1차 FAQ 셋 폐기) | read |
| `apps/web/components/ledger/faq-section.test.ts` | 삭제 | 위 파일 시험, `lib/seo/faq.test.ts` 로 대체 | read |
| `apps/web/app/page.tsx` | 수정 | `FaqSection` 슬롯 전달, FAQPage JSON-LD, 2차 검색어 메타데이터 | read |
| `apps/web/app/page-metadata.test.ts` | 수정 | description 에 2차 검색어 세 개 | read |
| `apps/web/app/llms.txt/route.ts` | 수정 | 지원 형식 설명을 2차 입력으로 | read |
| `apps/web/app/llms.txt/route.test.ts` | 신규 | 본문에 지원 형식(xlsx 등) | read |
| `apps/web/lib/ux-keys.ts` | 수정 | 1차 Key 51개와 머리 주석 정리 | read |
| `apps/web/lib/ux-keys.test.ts` | 수정 | 「1차 Key 51개 남음」 케이스를 「0개」 로 | read |

**손대지 말 것**: `lib/session/ledger-store.ts`(위 판정 2), `components/faq-section.tsx`(스텁이 이미 `<details>` 묶음이라 V4 가 실패할 때만), `app/pricing/page.tsx`(진입은 클라이언트가 읽음), `components/site-footer.tsx`·`/privacy`·`/operator`(1차 그대로), `lib/analytics/events.ts` 의 타입 리터럴, `firestore.rules`, CI workflow, `ultra.config.json`, `apps/web/e2e/**`, `test/fixtures/**`, `test/boundary/**`, TASK-1 입력 흐름(`intake-section.tsx` 등). 회귀 방어 대상: 1차 CSV·붙여 넣기 대조·손으로 잇기·잇기 취소, 1차 사전 등록, 첫 화면 FAQPage JSON-LD, 네트워크 경계 lint.

## 3. Commit 로드맵

게이트 래퍼는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/group-buy-order-reconciler-i2` 이고 batch 중간에는 `--only <시험 파일>` 을 붙이며 경로는 worktree 루트 기준(`apps/web/...`)이다. 커밋·PR 전 마지막 한 번은 `--only` 없이 돌린다. 화면 파일을 바꾸는 batch 는 4~8 이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 엑셀 읽기 순수 함수와 글자 풀기(화면 아님) | `lib/bank/bank-format.ts`, `bank-format.test.ts`, `read-workbook.ts`, `read-workbook.test.ts`, `load-workbook-reader.ts`, `parse-bank.ts`, `parse-bank.test.ts` | 래퍼 `--only` 새 시험 셋(`bank-format`·`read-workbook`·`parse-bank`) |
| 2 | 대조: 합계 0원·남은 금액 대상·유사 이름 제안(화면 아님) | `lib/reconcile/reconcile.ts`, `reconcile.test.ts`, `suggest.ts`, `suggest.test.ts` | 래퍼 `--only` `reconcile.test.ts`·`suggest.test.ts` |
| 3 | 안내 문구 글·복사·사이트 주소(화면 아님) | `lib/reminder/reminder-text.ts`, `reminder-text.test.ts`, `copy.ts`, `copy.test.ts`, `lib/site.ts`, `site.test.ts`, `components/ledger/format.ts` | 래퍼 `--only` 새 시험 셋 + `components/ledger/format.test.ts` |
| 4 | 거래내역 읽기 흐름: xls·xlsx·오류 넷·포커스(화면: bank-section) | `components/ledger/ledger-state.ts`, `ledger-state.test.ts`, `bank-section.tsx`, `lib/analytics/events.ts` | 래퍼 `--only` `ledger-state.test.ts`, 래퍼 전체(build 포함) |
| 5 | 금액 확인 필요 묶음·유사 이름 제안 상자(화면: reconcile-section, bank-section) | `ledger-state.ts`, `ledger-state.test.ts`, `reconcile-section.tsx`, `bank-section.tsx`, `ui/badge.tsx`, `app/globals.css` | 래퍼 `--only` `ledger-state.test.ts`, 래퍼 전체, ui_lint |
| 6 | 미입금 안내 문구 묶음(화면: reminder-section) | `components/ledger/reminder-state.ts`, `reminder-state.test.ts`, `ledger-state.ts`, `ledger-state.test.ts`, `reminder-section.tsx`, `bank-section.tsx` | 래퍼 `--only` 두 시험, 래퍼 전체, ui_lint |
| 7 | 가격 안내 진입·꼬리말 첫 방문 이벤트(화면: 배너·가격 안내 폼) | `lib/analytics/referral.ts`, `consent-banner.tsx`, `pricing-view-tracker.tsx`, `preregister-form.tsx` | 래퍼 전체, ui_lint |
| 8 | FAQ 넷과 FAQPage JSON-LD, 첫 화면 끝에 배치(화면: ledger-tool) | `lib/seo/faq.ts`, `faq.test.ts`, `components/ledger-tool.tsx`, `components/ledger/faq-section.tsx`(삭제), `faq-section.test.ts`(삭제), `app/page.tsx` | 래퍼 `--only` `lib/seo/faq.test.ts`, 래퍼 전체(build), seo_static |
| 9 | 검색 메타데이터·llms.txt(화면 아님) | `app/page.tsx`, `app/page-metadata.test.ts`, `app/llms.txt/route.ts`, `route.test.ts` | 래퍼 `--only` 두 시험, 래퍼 전체(build), seo_static |
| 10 | 1차 UX Key 정리(화면 아님) | `lib/ux-keys.ts`, `lib/ux-keys.test.ts` | 래퍼 `--only` `ux-keys.test.ts`, 래퍼 전체, V6 grep |

### batch 규칙

- batch 1: `bankFormatOf` 는 `.csv`·`.xls`·`.xlsx`(대소문자 무시, 마지막 확장자)를 그 이름으로, null 은 `paste`, 그 밖은 `unknown`. `findHeaderRow` 는 위쪽 30줄 안에서 공백 뺀 칸에 `HEADER_KEYWORDS` 가 든 칸이 둘 이상인 첫 줄의 0 기반 번호(없으면 null). `readBankWorkbook`: 앞 4바이트가 `D0 CF 11 E0` 이고 `EncryptionInfo`(UTF-16LE)를 담으면 `encrypted`. `read(bytes, {type:'array', cellDates:false})` 로 첫 시트만, `sheet_to_json(ws, {header:1, raw:false, defval:''})` 로 칸을 글자로 받아 칸마다 `String` 후 `trim`. 던진 오류 문장이 `/password|encrypt/i` 면 `encrypted`, 그 밖의 오류와 시트 없음은 `unreadable`, 열 제목 줄이 없으면 `no_header`. 성공이면 `{columns: 그 줄, rows: 아래 줄 중 한 칸이라도 비지 않은 줄}`. `prefetchWorkbookReader` 는 `requestIdleCallback`(없으면 `setTimeout` 1000)에서 `loadWorkbookReader().catch` 로 삼킨다. `loadWorkbookReader` 는 거절되면 `readerPromise` 를 비운다. `decodeBankFile` 은 `decodeText` 를 그대로 부른다. 시험: 표본 `i2/bank-header.xlsx`·`.xls` 의 `columns` 가 5행(`['거래일시','보낸분','입금액','출금액','잔액']`)이고 `guessColumns`+`toDeposits` 결과가 `bank.csv` 와 같다, `bank-noheader.xlsx` 는 `no_header`, CFB 서명+`EncryptionInfo` 바이트는 `encrypted`, 잘린 xlsx 바이트는 `unreadable`(A4).
- batch 2: `reconcile()` 은 `orderTotal === 0` 주문자를 `ownerOf`·`paid` 에 넣지 않고 `status: 'amount_check'`, `paidTotal: 0`, `manualDepositIds: []` 로 낸다(이름이 같은 입금과 손으로 이은 입금 모두 주인 없는 입금으로 남음). `reminderTargets` 는 `unpaid` 목록(주문표 순서) 다음 `mismatch` 중 `remainingAmount > 0`. `similarityKey` 는 NFC 뒤 `()[]{}（）` 괄호와 안의 글을 지우고 `\p{L}` 이 아닌 문자를 모두 지운다. `isSimilarName` 은 두 키가 비지 않고 같음 / 짧은 쪽이 두 글자 이상이면서 다른 쪽에 들어 있음 / 길이가 같고 한 자리만 다름. `suggestOrderers` 는 `unpaid`·`mismatch` 주문자만 후보로, 입금마다 남은 금액이 입금액과 같은 사람 먼저·그다음 주문표 순서로 `MAX_SUGGESTIONS` 까지, 후보 없는 입금은 키 없음. 시험: E4 표(`bank-suggest.csv` 를 `parseBankTable`·`guessColumns`·`toDeposits` 로 읽고 1차 표본 주문표에 대조) 다섯 입금의 후보와 `sameAmount`, 후보 넷일 때 세 명 상한과 금액 같은 후보가 앞, `similarityKey`(분해형 자모·전각 괄호·숫자·이모지), 한 글자 포함은 비슷하지 않음, E6 `이하늘 0원` 은 `amount_check` 이고 이름이 같은 입금 5,000원이 `unmatched` 에 남음, `reminderTargets` 가 E5 순서(미입금 둘 다음 불일치)이고 더 낸 불일치·`paid`·`amount_check` 를 뺀다.
- batch 3: `formatWon` 은 `Intl.NumberFormat('ko-KR')` 뒤 `원`. `footerLine(origin)` = `공구장부로 정리했어요 ${origin}/?utm_source=reminder_footer`. `buildReminderText(result, footer)` 는 대상이 없으면 `''`, 있으면 「공구 입금 안내드려요.」·「아래 분들은 아직 입금이 확인되지 않았어요.」·`<이름> 님 <formatWon(남은 금액)>`(`reminderTargets` 순서)·「입금하신 분은 말씀해 주세요.」·(footer 가 null 이 아니면) 꼬리말 줄을 `\n` 으로 잇는다. `hasFooter(text, footer)` 는 마지막 줄이 꼬리말과 같은지. `setFooter(text, footer, on)`: on 이면 이미 끝 줄이 꼬리말일 때 그대로, 글이 `\n` 으로 끝나면 바로 이어 붙이고, 그 밖에는 `\n` 과 함께 붙인다. off 면 끝 줄이 꼬리말일 때만 그 줄과 앞 `\n` 을 지운다(나머지 글은 그대로). `copyText(text, deps)` 는 `(deps?.clipboard ?? navigator.clipboard)?.writeText` 를 부르고 성공이면 `true`, 거부·클립보드 없음이면 `false`(던지지 않음). `siteOrigin()` 은 `SITE_URL` 끝 `/` 를 뗀 값, 비면 `window.location.origin`. `components/ledger/format.ts` 는 `export { formatWon } from '@/lib/reminder/reminder-text'` 한 줄로 바꾼다. 시험: E5 일곱 줄(`bank-reminder.csv` 대조 결과, `이하늘` 줄 없음), 대상 없으면 `''`, `setFooter` 가 마지막 줄만 붙이고 떼며 고친 나머지 글은 그대로(꼬리말과 같은 글이 중간에 있어도 안 뗌), `siteOrigin` 은 `vi.stubEnv`+`vi.resetModules`+동적 import 와 `vi.stubGlobal('window', ...)` 로 두 갈래, `copyText` 는 가짜 `writeText` 하나.
- batch 4: `BankState` 에 `fileName`, `error: {kind: 'no_table'|'no_header'|'encrypted'|'extension'; from: 'file'|'paste'} | null` 을 두고 `read.format`·`reconciled.format` 으로 바꾼다. `LedgerState` 에 `bankFocusRequest`(pressWordmark 가 이어 셈)를 더한다. 순수 함수: `readBank(state, text, format: 'csv'|'paste', fileName='')`(1차 동작, 실패면 `bank_parse_failed{format}`), `readWorkbook(state, result: WorkbookResult, format: 'xls'|'xlsx', fileName)`(성공이면 표·열 짐작, 실패 이유를 오류 종류로: `no_header`→`no_header`, `encrypted`→`encrypted`, `unreadable`→`no_table`, 이벤트 `bank_parse_failed{xls|xlsx}`), `rejectBankFile(state, fileName)`(`extension`, 이벤트 `bank_parse_failed{unknown}`). 파일에서 난 오류만 `bankFocusRequest` 를 올린다. `events.ts` 헬퍼는 `BankFormat` 을 받는다. 화면: 파일 버튼 「거래내역 파일 고르기」(`accept={BANK_FILE_ACCEPT}`, Key `bank_file`, 오류면 2px 오류 테두리), 설명 「은행 앱에서 받은 거래내역 파일(CSV, xls, xlsx)을 넣거나 거래내역 표를 복사해 붙여 넣으세요.」, 오류 문구 넷(context/TASK-2.md 5절 「거래내역 열 제목 오류·암호 오류·표 없음·확장자 오류」)을 `role="alert"` 와 Key `bank_error` 로 파일 버튼 아래(붙여 넣기 오류는 칸 아래), 넣은 파일 이름, 「입금 맞춰 보기」 는 대조 뒤 보조(outline) 버튼. 파일 읽기: 확장자가 `unknown` 이면 즉시 `rejectBankFile`, `csv` 면 `decodeBankFile`, 그 밖에는 `loadWorkbookReader()` 를 `await`(거절은 `unreadable`)한 뒤 `readBankWorkbook`. 300ms 뒤에도 안 끝나면 「거래내역을 읽는 중이에요」(기존 타이머). 시험(`ledger-state.test.ts`): 1차 `readBank` 케이스를 새 형식 값으로 고치고, 워크북 결과 세 실패가 각각 `no_header`·`encrypted`·`no_table` 오류와 `bank_parse_failed{xlsx}` 를 내며 파일 오류만 `bankFocusRequest` 를 올리고 붙여 넣기 오류는 올리지 않는다, 확장자 오류는 `unknown` 이벤트와 포커스 요청, 성공 워크북은 파일 이름과 열 짐작을 채운다.
- batch 5: `ResultGroup` 에 `{status:'amount_check'; orderers}` 를 더하고 `resultGroups` 순서를 주인 없는 입금 → 금액 불일치 → 미입금 → 입금 완료 → 금액 확인 필요로 한다. `acceptSuggestion(state, depositId, ordererName)` 는 `linkDeposit` 과 같이 잇고 `name_suggest_accept` 를 돌려준다. `LedgerState.suggestReported`(새 주문표면 초기화). `runReconcile` 은 `{state, events: AnalyticsEvent[]}` 를 돌려주고 처음 대조에서 `reconcile_complete`(`unpaid_bucket` 은 A6), 제안 상자가 하나 이상이고 `suggestReported` 가 거짓이면 `name_suggest_shown{suggest_bucket: suggestBucket(제안 있는 입금 수)}` 를 만든다. 화면: 주인 없는 입금 행(li) 안 바탕색 상자(Key `suggest_list`)에 「이름이 비슷한 주문자예요. 맞으면 눌러서 이어 주세요.」(`suggest_title`), 후보마다 이름(굵게)·「미입금 N원」 또는 「불일치 N원」(상태는 `result.orderers` 에서 찾음)·`sameAmount` 면 「, 금액 같음」·`suggest_accept` 「이 주문자에게 잇기」. 「주문자에게 잇기」 와 그 고르기는 그대로. 「금액 확인 필요」 묶음: 무채 `Badge`(돋보기 `Search` 아이콘 + 글자)와 「N명」, 설명 「주문 합계가 0원이라 입금 대조와 안내 문구에서 뺐어요. 상품표의 단가를 확인해 주세요.」, 행마다 이름·「0원」(Key `amount_check_group`·`amount_check_title`). `globals.css` 는 라이트·다크(클래스·미디어 둘 다)에 `--status-amount-check`·`-bg` 와 `@theme` 항목을 DESIGN.md 사본 hex 를 같은 파일의 hsl 꼴로 환산해(hex 주석 병기) 더한다. `startReconcile` 은 `events` 를 모두 `track` 한다. 시험(`ledger-state.test.ts`): `resultGroups` 다섯 묶음 순서와 0건 빠짐(0원 주문자가 있을 때 맨 아래), E4 표본에서 이하눌·서준 제안을 받아들이면 E4 뒷 상태(이하늘 금액 불일치, 박서준 입금 완료)와 `name_suggest_accept`, 제안을 보이기만 하면 상태가 안 바뀜, `unpaid_bucket` 이 미입금 둘+덜 낸 불일치 둘(합 4)에서 `4-10` 임(미입금만 세면 `1-3`, 경계), `suggestReported` 로 다시 대조해도 `name_suggest_shown` 은 한 번.
- batch 6: `reminder-state.ts` 순수 전이(React 모름, `lib` 만 import): `createReminder(result, footer)`(`text=base=buildReminderText(result, footer)`, 꼬리말 켜짐), `syncReminder(r, result)`(`next = buildReminderText(result, footerOn(r) ? r.footer : null)`; `next === r.base` 면 그대로, 아니면 `{base: next, text: next, refilled: r.text !== r.base, copy:'idle'}`), `editReminder(r, text)`(`refilled:false`, `copy:'idle'`), `toggleFooter(r, on)`(`text`·`base` 모두 `setFooter`, `copy:'idle'`), `finishCopy(r, ok)`(`copied|failed`), `footerOn(r) = hasFooter(r.text, r.footer)`. `LedgerState.reminder: ReminderState | null`(주문표를 새로 만들거나 거래내역을 새로 읽으면 null). `runReconcile(state, footer: string)` 가 `reminder` 가 없으면 만들고 있으면 `syncReminder`, 처음 대조에서 `unpaid_bucket !== '0'` 이면 `reminder_shown` 도 만든다. `linkDeposit`·`unlinkDeposits`·`acceptSuggestion` 은 끝에 `syncReminder` 를 건다. `finishReminderCopy(state, ok, copiedText)` 는 성공이면 `reminder_copy{footer: hasFooter(copiedText, footer) ? 'on' : 'off', unpaid_bucket}` 를 돌려준다(복사 실패는 이벤트 없음). 화면: 대상(`reminderTargets`)이 하나 이상이고 `reminder` 가 있을 때만 대조 결과 바로 아래에 그린다(Key `reminder_section`·`reminder_title`), 설명, 라벨 「안내 문구」+`Textarea`(Key `reminder_text`, 제어 입력), 칸 아래 `refilled` 알림 「대조가 바뀌어 안내 문구를 다시 채웠어요.」, 「꼬리말 붙이기」 체크(`<label>` 에 Key `reminder_footer`, `checked={footerOn(r)}`)와 도움말, 주 버튼 「안내 문구 복사하기」(Key `reminder_copy`)와 그 아래 `role="status"` 문구(Key `reminder_copied`, 성공 「복사했어요. 단톡방에 붙여 넣으세요.」, 실패 「복사하지 못했어요. 칸의 글을 길게 눌러 직접 복사해 주세요.」). 복사 실패면 칸에 `focus()`+`select()` 로 글 전체를 선택한다. `startReconcile` 은 `footerLine(siteOrigin())` 을 넘긴다. 시험: `reminder-state.test.ts` 는 처음 글이 그대로면 다시 채우지 않고 고친 글을 지킴, 처음 글이 달라지면 다시 채우되 고친 적이 있을 때만 `refilled`, 칸을 직접 고치면 `refilled`·복사 문구 해제, 꼬리말을 칸에서 손으로 지우면 `footerOn` 거짓이고 다시 채움도 꼬리말 없이. `ledger-state.test.ts` 는 E5 대조에서 `reminder.text` 가 일곱 줄, 최유나엄마를 최유나에게 이으면 사람 줄이 바뀌고 고친 적이 있으면 알림, 미입금이 없어지면 `reminderTargets` 가 비어 묶음 조건이 거짓.
- batch 7: `footerFirstVisitPending(search, consentAtLoad)` = `consentAtLoad === null` 이고 `new URLSearchParams(search).get('utm_source') === 'reminder_footer'`(저장소 낱말을 쓰지 않는다, 1차 규칙). 배너의 「허용」 은 `writeConsent('accept')` 뒤 렌더 때 읽은 `consent`(배너가 보이는 동안 `null`)와 `window.location.search` 로 판정해 맞으면 `track({name:'footer_first_visit'})`. 「허용 안 함」 은 보내지 않는다. `PricingViewTracker` 는 이펙트에서 `pricingTrigger(window.location.search)` 를 읽어 `pricing_view{trigger}` 를 보내고 `limit_30` 이면 `limit_pricing_view` 도(기존 `sent` ref 유지). `PreregisterForm` 은 성공 시 `entry = props.entry ?? pricingTrigger(window.location.search)` 로 `preregister_submit` 을 보내고 `limit_30` 이면 `limit_preregister_submit` 도. 이메일은 이벤트에 담지 않는다.
- batch 8: `FAQ_ITEMS` 는 context/TASK-2.md 5절의 질문 1~4·답 1~4 를 글자 그대로. `faqJsonLd(items)` 는 `FAQPage`(`mainEntity` 의 `Question`/`acceptedAnswer`). `ToolPage`(서버)가 `<LedgerTool faq={<FaqSection items={FAQ_ITEMS} />} />` 로 넘기고 `LedgerTool` 은 `main` 맨 끝(안내 문구 묶음 뒤)에 `props.faq` 를 렌더한다. `page.tsx` 는 기존 `WebApplication` 옆에 `FAQPage` JSON-LD `<script>` 를 더한다(`<` 이스케이프 그대로). 1차 FAQ 셋과 1차 `FAQ_ITEMS` 는 지운다. `<h1>` 은 하나 그대로(FAQ 제목은 `h2`).
- batch 9: `page.tsx` 의 `TITLE`·`DESCRIPTION` 에 「공구 미입금 안내 문구」「카톡 PC 대화 주문 정리」「거래내역 엑셀 입금 확인」 을 1차 검색어(공구 정산·공구 입금 확인·카톡 주문 정리)와 함께 넣는다. title 은 「공구장부」 를 담은 `absolute` 이고 Open Graph title·description 은 같은 값, 가격 안내 title(`가격 안내`)과 겹치지 않는다. `llms.txt` 는 지원 형식(카톡 모바일 txt·PC txt·PC csv 한국어·영어, 폼 응답 CSV, 거래내역 CSV·xls·xlsx·붙여 넣은 표)과 미입금 안내 문구 복사를 서술한다. 가격 안내 줄은 그대로.
- batch 10: `ux-keys.ts` 의 「1차 UX-01」「1차 UX-02」 블록 두 개(주석 줄 포함)와 머리 주석 4줄째를 지운다. 시험의 「1차 Key 51개」 케이스는 「1차 Key 가 하나도 남지 않고 전체가 76개」 로 바꾼다. 지운 뒤 `grep -rn "ux\.group_buy_order_reconciler\.0" apps/web/app apps/web/components apps/web/lib` 가 0줄이어야 한다(`ux-keys.test.ts` 의 접두 상수는 `.0` 이 없어 걸리지 않는다).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4, 5, 6, 7, 8, 10 | integration | 에뮬레이터로 감싼 `test:acceptance`(playwright). batch 4 가 TC-i2-003·011 의 거래내역 몫, batch 5 가 TC-i2-004·007·012, batch 6 이 TC-i2-005·013, batch 7 이 TC-i2-014·015·016, batch 8·10 은 1차 TC 001~012 회귀. TC-i2-008(네트워크 비유출)은 4~7 이 쌓일 때마다 걸림. 워커 환경에서 못 돌면 PR 확인 표에 미확인 | 저장소 루트에서 CIC-0010 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-group-buy-order-reconciler-i2-001~016 이 모두 passed 이고(이 task 몫은 003·004·005·007·008·011·012·013·014·015·016), 1차 TC-group-buy-order-reconciler-001~012 도 모두 passed 다(integration 층). |
| V2 | 1, 2, 3, 4, 5, 6 | unit | batch 1: 표본 xlsx·xls 5행 열 제목과 `toDeposits`==CSV, `no_header`·`encrypted`·`unreadable`. batch 2: `suggestOrderers`(E4, 금액 같은 후보 앞, 세 명 상한), E6 0원 `amount_check`, `reminderTargets` 순서. batch 3: E5 일곱 줄, `setFooter`. batch 4~6: `ledger-state.test.ts`·`reminder-state.test.ts`(오류 종류·포커스 번호, 묶음 순서, 제안 잇기 상태, 다시 채움). 명령은 래퍼(단위 시험 포함) | 단위 시험이 기대값을 낸다(명령 `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 종료 코드 0). `readBankWorkbook` 이 `i2/bank-header.xlsx`·`i2/bank-header.xls` 에서 5행을 열 제목으로 읽고 `toDeposits` 결과가 `test/fixtures/bank.csv` 와 같으며, `i2/bank-noheader.xlsx` 는 `no_header`, CFB 서명과 `EncryptionInfo` 를 담은 바이트는 `encrypted`, 깨진 바이트는 `unreadable` 이다. `suggestOrderers` 가 E4 표와 같고 금액 같은 후보가 앞이며 세 명에서 자른다. `reminderTargets`·`buildReminderText` 가 E5 일곱 줄을 내고 `setFooter` 가 마지막 줄만 붙이고 뗀다. 합계 0원 주문자는 `amount_check` 이고 이름이 같은 입금과 짝짓지 않는다(E6). |
| V3 | 1~10 | static | 매 batch 래퍼의 lint(`eslint .`)·typecheck(`next typegen && tsc --noEmit`) | `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다. |
| V4 | 8, 9 | static | 래퍼의 build 가 `npm --prefix apps/web ci && npm --prefix apps/web run build` 와 같은 결과를 내는지 확인한 뒤 워커 메인이 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://gonggu-jangbu.web.app` 를 돌린다(0건, `faq_missing`·`page_title_duplicate`·`page_h1_not_one` 없음) | `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`) 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://gonggu-jangbu.web.app` 가 0건이다(FAQPage 포함, `page_title_duplicate`·`page_h1_not_one` 없음). |
| V5 | 5, 6, 7, 8 | static | 화면 batch 마다 워커 메인이 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 를 돌려 0건 확인 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다(위반 0건). |
| V6 | 1, 2, 3, 6, 10 | static | 워커 메인이 batch 1·2·3·6 뒤 첫 grep 을, batch 10 뒤 둘째·셋째 grep 을 돌려 0줄 확인(`cdn.sheetjs.com` 은 `package.json` 에만 있어 대상 밖) | `grep -rnE "\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b" apps/web/lib/bank apps/web/lib/reconcile apps/web/lib/reminder apps/web/lib/seo apps/web/lib/site.ts apps/web/lib/session` 가 0줄이고 `grep -rn "cdn.sheetjs.com" apps/web/app apps/web/components apps/web/lib` 가 0줄이며, `grep -rn "ux\.group_buy_order_reconciler\.0" apps/web/app apps/web/components apps/web/lib` 가 0줄이다(1차 Key 정리). |

## 5. 리스크·트레이드오프

- 리스크(SheetJS 출력 꼴): `raw:false` 가 xls(biff8)의 숫자 칸을 「111,000」 로 낸다고 가정한다(표본 제작 스크립트가 `#,##0` 꼴을 줬다). 거래일시가 날짜 칸이면 `m/d/yy` 꼴이 나와 `formatDepositTime`(4자리 연도 요구)이 시각을 못 읽을 수 있다. 대응: batch 1 시험이 표본의 `toDeposits` 전체(이름·금액·시각)를 CSV 와 견주고, 어긋나면 시각 칸만 `at` 을 비우는 쪽(화면은 시각 줄을 뺌)으로 두고 판정 요약에 올린다.
- 리스크(엑셀 청크): `read-workbook.ts` 는 `import()` 로만 부른다. 정적 import 가 한 곳이라도 생기면 첫 화면 청크에 SheetJS 가 들어간다. 대응: `bank-section`·`ledger-state` 가 `read-workbook` 의 값을 import 하지 않고 타입만 `import type` 으로 쓴다. batch 4 뒤 build 결과의 첫 화면 청크 크기를 1차와 견준다.
- 리스크(상태 크기): `ledger-state.ts` 가 400줄대에서 늘어난다. 대응: 안내 문구 전이를 `reminder-state.ts` 로 뺐고, 이벤트 판정은 화면이 아닌 이 파일 함수가 돌려준다.
- 리스크(1차 회귀): `runReconcile` 반환 모양(`event` → `events`)과 `readBank` 인자 값이 바뀌어 1차 시험 호출부가 깨진다. 대응: 호출처는 `bank-section.tsx`·`ledger-state.test.ts` 둘뿐이라 같은 batch(4·5)에서 함께 고친다.
- 리스크(제안 상자와 인수 시험 선택자): `unmatchedRow` 는 「입금자명이 들고 다른 입금자명이 없고 `link_button` 을 품은 가장 바깥 요소」 를 고른다. 제안 상자는 입금 행 `li` 안에 두어 행이 입금자명 하나만 담게 한다(후보 이름이 다른 입금자명을 담지 않음은 E4 표로 확인). 고르기(`link_picker`)는 1차처럼 형제 `li` 로 둔다.
- 리스크(꼬리말 주소): `SDLC_SITE_URL` 이 빈 빌드(CI·인수 시험)는 `window.location.origin`, 운영은 S6 가 넣은 주소다. 운영 빌드에 값이 비면 미리보기 주소가 나간다(S6 배포 뒤 확인, task 남은 위험과 같다).
- fan-in(graphify skip 사유: MCP 연결 실패 CONNECTION_CLOSED, 대신 Grep): `runReconcile`·`readBank`·`resultGroups`·`reconcileCompleteEvent`·`bankParseFailedEvent`·`linkDeposit`·`linkCandidates` 를 쓰는 production 파일은 `ledger-state.ts`·`bank-section.tsx`·`reconcile-section.tsx`·`link-picker.tsx`·`events.ts` 다섯(시험 `ledger-state.test.ts` 별도)이라 caller 5 이하다. `reconcile`·`ReconcileStatus` 를 쓰는 production 파일은 `ledger-state.ts`·`reconcile-section.tsx`·`suggest.ts`·`reminder-text.ts` 네 곳이다. 모두 이 task 의 batch 안에서 함께 바꾸므로 호환 전략(옛 시그니처 유지)은 두지 않는다.
- 트레이드오프(재수출): `formatWon` 을 `lib/reminder` 한 곳으로 모아 1차 `format.ts` 에서 재수출한다. 같은 함수를 두 곳에 두면 금액 꼴이 갈릴 수 있고, 재수출은 호출부를 안 바꾼다.
- 트레이드오프(분석 이벤트 시험): 이벤트를 보낼지 가르는 판정은 unit 시험을 쓰지 않는다(A9). 이벤트 이름·매개변수는 인수 시험이 dataLayer 로 관측한다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다 — 비어 있다는 것 자체가 미실행 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족(batch 1 몫: 표본 xlsx·xls 5행 열 제목, toDeposits==bank.csv, no_header·encrypted·unreadable) · unit apps/web/lib/bank/read-workbook.test.ts·bank-format.test.ts·parse-bank.test.ts, 래퍼 `GATE_PARTIAL_RESULT=green checks=1 files=3`<br>V3 static 은 batch 3 끝 전체 게이트에서 확인<br>V6 첫 grep: 이 batch 의 lib/bank 파일에 fetch 류 낱말 없음(write 한 코드에서 직접 확인) | skip: `read-workbook.ts` 의 exports(findHeaderRow·readBankWorkbook·HEADER_KEYWORDS·타입)는 시그니처가 스텁과 같고 `bankFormatOf` 도 같다. `load-workbook-reader`·`decodeBankFile` 도 시그니처 변경 없음. graphify MCP 연결 실패(CONNECTION_CLOSED) | 판별자 셋을 Edit 로 되돌려 확인: `findHeaderRow` 의 `>= 2` 를 `>= 1` 로(열 제목 낱말 한 칸짜리 줄 시험 red), `readBankWorkbook` 의 `isEncrypted` 줄 삭제(encrypted 시험 red), `bankFormatOf` 의 점 없음 가드 삭제(점 없는 이름 시험 red). 래퍼 `GATE_PARTIAL_RESULT=red`(3개 실패) 후 되돌려 green | - 테스트: apps/web/lib/bank/bank-format.test.ts ← V2 — 케이스 4개 / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0<br>- 테스트: apps/web/lib/bank/read-workbook.test.ts ← V2 — 케이스 8개(표본 파일 xlsx·xls 를 each 로 돌린 둘 포함) / 경계값 3·단위 변환 2·판정 순서 1·null 빈값 2·화면 동작 0<br>- 테스트: apps/web/lib/bank/parse-bank.test.ts ← V2 — 기존 BOM 시험 1건의 기대값만 고침(decodeText 가 BOM 을 뗌), 새 케이스 없음<br>테스트 이름: 제목 12개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족(batch 2 몫: suggestOrderers E4 표·금액 같은 후보 앞·세 명 상한, E6 0원 amount_check, reminderTargets 순서) · unit apps/web/lib/reconcile/reconcile.test.ts·suggest.test.ts, 래퍼 `GATE_PARTIAL_RESULT=green checks=1 files=2`<br>V3 static 은 batch 3 끝 전체 게이트에서 확인<br>V6 첫 grep: lib/reconcile 에 fetch 류 낱말 0줄 | skip: export 시그니처(reconcile·reminderTargets·similarityKey·isSimilarName·suggestOrderers)가 스텁과 같고 몸만 채웠다. 단 `reconcile()` 이 합계 0원 주문자에게 `amount_check` 를 내는 것은 반환 값의 변화다. 계획 5절이 production caller 를 `ledger-state.ts`·`reconcile-section.tsx`·`suggest.ts`·`reminder-text.ts` 넷(5 이하)으로 Grep 확인했다. graphify MCP 연결 실패(CONNECTION_CLOSED) | 판별자 넷을 Edit 로 되돌려 확인: 금액 같은 후보 정렬 제거, `Math.abs` 제거, `remainingAmount(orderer) > 0` 제거, 0원 `continue` 제거. 래퍼 `GATE_PARTIAL_RESULT=red`(5개 실패) 후 되돌려 green | - 테스트: apps/web/lib/reconcile/reconcile.test.ts ← V2 — 케이스 4개 / 경계값 2·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 0<br>- 테스트: apps/web/lib/reconcile/suggest.test.ts ← V2 — 케이스 11개 / 경계값 5·단위 변환 3·판정 순서 2·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 15개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 15개 = 케이스 15개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족(batch 3 몫: E5 일곱 줄, 꼬리말 붙이기·떼기, siteOrigin 두 갈래, copyText 성공·거부·없음) · unit apps/web/lib/reminder/reminder-text.test.ts·copy.test.ts·lib/site.test.ts·components/ledger/format.test.ts(기존)<br>V3 충족 · static 래퍼 전체(lint·typecheck·test·build) `GATE_VERIFY_RESULT=green checks=5 sha=e0a4376 tree=adb3874cc39bd2b780c0caf206775804a467f237 tests=unset`<br>V6 첫 grep: lib/reminder·lib/site.ts 에 fetch 류 낱말 0줄(lib/bank·lib/reconcile 도 batch 1·2 에서 0줄, lib/seo·lib/session 은 이 task 에서 손대지 않음) | skip: `formatWon`(components/ledger/format.ts)의 이름·시그니처는 그대로이고 `lib/reminder/reminder-text.ts` 에서 재수출한다(호출부 불변). 그 밖의 export 도 스텁 시그니처를 채웠을 뿐이다. graphify MCP 연결 실패(CONNECTION_CLOSED) | 판별자 넷을 Edit 로 되돌려 확인: `setFooter` 끄기의 마지막 줄 검사 삭제, 켜기의 줄바꿈 끝 분기 삭제, `siteOrigin` 의 끝 슬래시 제거 삭제, `copyText` 의 try/catch 삭제. 래퍼 `GATE_PARTIAL_RESULT=red`(4개 실패) 후 되돌려 green | - 테스트: apps/web/lib/reminder/reminder-text.test.ts ← V2 — 케이스 9개 / 경계값 5·단위 변환 0·판정 순서 2·null 빈값 2·화면 동작 0<br>- 테스트: apps/web/lib/reminder/copy.test.ts ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 0<br>- 테스트: apps/web/lib/site.test.ts ← V2 — 케이스 2개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 14개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족(batch 4 몫: 엑셀 실패 이유별 오류 종류·포커스 번호·확장자 오류·엑셀 성공 시 파일 이름과 열 짐작) · unit apps/web/components/ledger/ledger-state.test.ts, 래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=d89c315 files=1`<br>V3 충족 · static 래퍼 전체(lint·typecheck·test·build) `GATE_VERIFY_RESULT=green checks=5 sha=d89c315 tree=e0acf894432bbfbcd21dbe7c10ba550a8739b199 tests=unset`<br>V1(TC-i2-003·011 거래내역 몫) 미실행 — 래퍼가 인수 시험을 돌리지 않고 워커는 playwright·에뮬레이터를 직접 부를 수 없다. 화면 Key(`bank_file`·`bank_error`)·문구 넷·`role="alert"`·포커스는 인수 시험 원문과 대조했다. PR 확인 표에 미확인으로 남긴다 | `reconcileCompleteEvent`·`bankParseFailedEvent` 인자 타입을 `BankInputKind` → `BankFormat` 으로 바꿨다. graphify MCP 연결 실패(CONNECTION_CLOSED)라 단일 파일 Grep 으로 대신 셌다: production caller 는 `ledger-state.ts` 하나(`events.test.ts` 는 두 함수를 부르지 않음). `readBank` 시그니처 변경 caller 는 `bank-section.tsx`·`ledger-state.test.ts` 로 같은 batch 에서 고쳤다 | 판별자 둘을 Edit 로 되돌려 확인: 붙여 넣기 오류에도 포커스 번호를 올리게 바꿈(붙여 넣기 포커스 시험 red), 깨진 엑셀을 열 제목 오류로 옮기게 바꿈(표 없음 케이스 red). 래퍼 `GATE_PARTIAL_RESULT=red`(2개 실패) 후 되돌려 green | - 테스트: apps/web/components/ledger/ledger-state.test.ts ← V2 — 케이스 6개(엑셀 실패 이유 셋을 each 로 돌린 셋 포함) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 5. 기존 붙여 넣기 실패 시험 1건은 오류 값 기대만 `{kind:'no_table', from:'paste'}` 로 고쳤다<br>테스트 이름: 제목 4개 대조, 「파일 오류는 포커스를 요청하고」 → 「파일에서 오류가 나면 포커스를 옮기고」<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응<br>주석 문체: bank-section.tsx 「주 버튼 자리를 다음 단계에 넘기고」 → 「보조 버튼 모양으로 바꾼다」, 그 밖 0건 |
| 5 | V2 충족(batch 5 몫: 금액 확인 필요 묶음이 맨 아래·0건 묶음 빠짐, 제안을 보이기만 하면 상태 그대로, 제안 둘을 받아들이면 E4 뒷 상태, `unpaid_bucket` 이 덜 낸 불일치까지 셈) · unit apps/web/components/ledger/ledger-state.test.ts, 래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=9f42fd4 files=1`<br>V3 충족 · static 래퍼 전체 `GATE_VERIFY_RESULT=green checks=5 sha=9f42fd4 tree=b68639ba344e0182bc84b05a8805215e0d214d35 tests=unset`<br>V5 충족 · static `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 0(처음 돌렸을 때 globals.css `#EEF1F0` 이 크림 `#F4F1EA` 근접색 `ai_tell_hex` 로 걸렸다. 채널 차 6·0·6 의 거짓 양성이라 값은 DESIGN.md 그대로 두고 hex 를 별도 주석 줄로 옮겼다)<br>V1(TC-i2-004·007·012) 미실행 — batch 4 와 같은 사유. `suggest_list`·`suggest_title`·`suggest_accept`·`amount_check_group`·`amount_check_title` Key 와 문구는 인수 시험 원문과 대조했다 | `runReconcile` 반환 `event` → `events`, `ResultGroup` 에 `amount_check`, `Badge` variant 에 `amount_check` 를 더했다. graphify MCP 연결 실패(CONNECTION_CLOSED)라 단일 파일 Grep 으로 셌다: `runReconcile` caller 는 `bank-section.tsx`(같은 batch 에서 고침)와 시험, `resultGroups` 는 `reconcile-section.tsx`, `Badge` 는 `reconcile-section.tsx`·`needs-check-section.tsx`(variant 추가라 호환) | 판별자 둘을 Edit 로 되돌려 확인: 금액 확인 필요를 묶음 맨 앞으로 옮김(묶음 순서 시험 red), `unpaid_bucket` 을 미입금만 세게 바꿈(4-10 시험 red). 래퍼 `GATE_PARTIAL_RESULT=red`(2개 실패) 후 되돌려 green | - 테스트: apps/web/components/ledger/ledger-state.test.ts ← V2 — 케이스 4개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 2. 1차 시험 2건은 `event` → `events` 반환 모양에 맞춰 기대만 고쳤다<br>- 테스트: 미작성 — 계획 batch 5 규칙의 「`suggestReported` 로 다시 대조해도 `name_suggest_shown` 은 한 번」 과 `name_suggest_accept` 반환 단언은 분석 이벤트를 보낼지 가르는 판정이라 `test-conventions.md` 「쓰지 않는 것」 대로 쓰지 않았다(인수 시험 TC-i2-012 가 관측)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 이 task 를 끝낼 때 `ui-quality` 5절 출시 전 확인을 `web_shot.py` 로 찍어 PR 에 붙인다(375·1280·375 다크, 제안 상자·금액 확인 필요·안내 문구 상태는 인수 시험이 만든 화면으로 확인).
- 후속 후보: `components/ledger/ledger-state.ts` 를 `lib/session/` 으로 옮기면 `lib/session` → `components` 역방향 import 가 사라진다. 이 task 범위 밖이다.
- V1 을 못 돌린 batch 는 PR 확인 표에 TC 번호와 함께 `미확인` 으로 남긴다. 그 경우 단위 시험·ui_lint·seo_static·grep 으로 닿는 만큼만 확인한 것이다.
