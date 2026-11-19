<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261119
task-id: TASK-2
deps: [TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261119-002, REQ-epic-20261119-004, REQ-epic-20261119-006, UX-epic-20261119-01, UX-epic-20261119-02]
decided-by: [ADR-0004, UXDR-0004]
tested-by: [TC-epic-20261119-001, TC-epic-20261119-003, TC-epic-20261119-005, TC-epic-20261119-007]
input-docs:
  - .planning/epics/epic-20261119/brief.md
related:
  - .planning/epics/epic-20261119/context/TASK-2.md
supersedes: null
superseded-by: null
---

# TASK-2: 첫 화면 머리와 주 버튼 자리·본문 그릇과 넓은 화면 격자·검색 노출 글(통합 흐름)

## 1. 목적

폰 첫 화면에 서비스 이름·얻는 것 문장·주 버튼 「대화 파일 고르기」 가 스크롤 없이 보이게 하고, 폭 1024 이상에서 머리줄과 본문을 폭 1120 그릇에 펴 주문표와 입금 대조를 나란히 둔다. 문서 순서는 그대로 두고 격자 자리로만 옮긴다. 페이지 제목·설명 글을 ADR 값으로 바꾸고 이 에픽의 통합 흐름과 S6 사전 검사를 닫는다. 웹 venture 기본 셋 가운데 「SEO 파일」 몫이 이 task 다(바닥 법적 링크는 1차에서 이미 있다).

- 연결되는 brief 능력: REQ-002·004·006, spec 5절 SEO, UX-01(empty·widefirst·wide·default), UX-02(두 단), ADR-0004 2.4·2.5·2.6·2.8, UXDR-0004 첫 화면·넓은 화면
- 끝나면: 주최자가 폰으로 처음 열면 무엇을 얻는지와 첫 버튼을 바로 보고, PC 에서는 주문표와 대조 결과를 오르내리지 않고 견준다. 1~3차 흐름의 결과와 이벤트는 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 순수 함수와 단위 시험: `apps/web/lib/session/ledger-state.ts`·`ledger-state.test.ts`(`hasOrderInput`·`primaryAction` 의 몸)
  - 화면: `apps/web/components/ledger-tool.tsx`(얻는 것 문장, 격자 자리), `apps/web/components/ledger/intake-section.tsx`·`bank-section.tsx`(`primaryAction` 에 따른 버튼 모양), `apps/web/components/ledger/reconcile-section.tsx`(대조 뒤 스크롤 조건), `apps/web/components/ledger/order-section.tsx`·`summary-bar.tsx`·`needs-check-section.tsx`·`limit-notice.tsx`·`reminder-section.tsx`(격자 자리 클래스), `apps/web/components/faq-section.tsx`, `apps/web/components/site-header.tsx`·`site-footer.tsx`·`consent-banner.tsx`(그릇 클래스의 `lg` 폭), `apps/web/app/page.tsx`(`main` 과 `page_body` Key, `metadata`), `apps/web/app/pricing/page.tsx`(`lg` 두 단), `apps/web/app/page-metadata.test.ts`
  - Key: `apps/web/lib/ux-keys.ts`·`ux-keys.test.ts`(2차 `empty_guide` 빼기)
- 규칙의 정본은 `context/TASK-2.md` 2절(ADR-0004 사본)이다. 요점만 적는다.
  - `primaryAction`: 주문 입력이 없고 주문표도 없으면 `pick_order_file`, 주문 입력이 있고 주문표가 없으면 `process`, 주문표가 있고 거래내역을 읽었고 그 주문표에서 대조가 아직 끝나지 않았으면 `reconcile`, 그 밖은 `null`. `hasOrderInput` 은 대화 파일·붙여 넣은 대화·폼 응답 파일 가운데 하나가 있으면 참이다. 「주문표가 있다」 는 3차 화면이 결과 단계를 그리는 조건(`stage === 'result'`)이다. 주문 0건이라 넣기 단계에 남은 상태는 주문표가 없는 것으로 본다.
  - 버튼 모양: `pick_order_file` 이면 고른 받은 곳의 파일 고르기 버튼(「대화 파일 고르기」 또는 「폼 응답 CSV 고르기」)이 주 버튼 모양이고 「주문표 만들기」 는 못 누르는 모양이다. `process` 면 파일 고르기 버튼은 보조 모양, 「주문표 만들기」 가 주 버튼 모양이다(상품표가 없어 못 누를 때는 못 누르는 모양). `reconcile` 이면 「입금 맞춰 보기」 가 주 버튼 모양이다(3차와 같다). 버튼의 Key·글자·누를 수 있는 조건·누르면 하는 일은 바꾸지 않는다.
  - 얻는 것 문장: 2차 처음 안내 문단 자리에 `value_line` Key 와 「카톡 대화나 폼 응답을 넣으면 사람별 주문표를 만들고 입금까지 맞춰 봐요.」 를 둔다. 보이는 조건은 화면 명세 empty 상태대로다(주문표가 만들어지면 페이지 제목·개인정보 안내와 함께 사라진다. TC-003 이 「1차 표본 주문표를 만든 뒤에는 페이지에 없다」 를 본다). `UX_KEYS` 에서 2차 `empty_guide` 를 지우고 `ux-keys.test.ts` 를 2차 27개(01 이 26)·전체 87개로 고친다.
  - 그릇: 머리줄 안쪽·`main`·바닥 링크·동의 띠 안쪽이 같은 클래스(`mx-auto w-full max-w-[640px] px-4 lg:max-w-[1120px] lg:px-8`)를 쓴다. 정리 도구의 `main` 에 `page_body` Key 를 단다. 워드마크와 `main` 의 첫 보이는 자식의 왼쪽 끝이 같다.
  - 격자(폭 1024 이상): 주문표가 없을 때 12칸·사이 32 에 머리 글 1~5칸 1행, 넣기 전표 6~12칸 1~2행, 자주 묻는 질문 1~5칸 2행. 주문표가 있을 때 요약 줄 전체 폭 1행, 주문표 영역(`order_section` 과 확인 필요) 왼쪽 반 2행, 입금 대조 영역(`bank_section` 과 대조 결과) 오른쪽 반 2행, 자주 묻는 질문 전체 폭 3행, 두 영역은 위 끝을 맞춘다. 가격 안내는 제목·머리 문장·기능 목록 전표 1~7칸, 출시 알림 전표 8~12칸. `grid-column`·`grid-row` 로만 옮기고 `order`·양수 `tabindex`·`position: sticky` 를 쓰지 않는다. 폭 1024 미만은 3차와 같은 한 단이다.
  - 대조 뒤 결과 전표로 스크롤하는 동작은 `isWideViewport()` 가 거짓일 때만 한다.
  - 폰 첫 화면(375×667, 동의 띠가 떠 있는 처음 방문): 머리줄 52 → 페이지 제목 → 얻는 것 문장 → 개인정보 안내 → 넣기 전표의 받은 곳 고르기와 「대화 파일 고르기」 가 동의 띠 위(아래 끝이 571 이하)에 온전히 보이게 위쪽 여백과 글자 단계를 DESIGN.md 「Layout」·「Typography」 값 안에서 맞춘다(brief 4.4).
  - 검색 노출: `app/page.tsx` `metadata` 의 `title.absolute` 는 `공구장부 | 공구 주문서 엑셀 정리와 입금 확인`, `description` 은 `공구장부는 카톡 대화나 폼 응답을 넣으면 사람별 주문표를 만들고 입금까지 맞춰 보는 도구예요. 공구 주문서 엑셀 정리, 은행 거래내역 엑셀 입금 확인을 브라우저 안에서 끝내요.` 이고 Open Graph 제목·설명도 같은 글이다. 화면 제목(h1)과 `FAQ_ITEMS`·sitemap·robots·llms.txt 는 바꾸지 않는다. 가격 안내 제목은 `가격 안내 | 공구장부`(3차 그대로, layout 의 title 틀이 붙인다)다. `app/page-metadata.test.ts` 는 새 글에 맞춰 고친다(3차 시험은 title 에 검색어 둘이 모두 든다고 단언한다. 새 title 에는 「은행 거래내역 엑셀 입금 확인」 이 없고 description 에 있다).
- S6 사전 검사(웹 venture 통합 흐름 task): `release.json` `build.command` 로 운영 빌드를 돌리고 `seo_static.py`·`ui_lint.py` 가 0건인지 본다. 페이지마다 title·description 이 다르고 `<h1>` 이 하나다.
- 명시적 제외: 테마 변수 값·머리줄과 동의 띠의 구조와 Key(TASK-1), `lib/theme/tokens.ts`·`lib/layout.ts`(읽기만 한다), `lib/analytics/**`·`lib/preregister/**`(바꾸지 않는다), 인수 시험과 `e2e/**`(QA 소유), CI workflow, `ultra.config.json`, `firestore.rules`, 가격 안내 화면 문구(3차 그대로).
- 건드리면 회귀 나는 것: 1~3차 처리 결과·문구·이벤트 전부, 문서 순서와 Tab 순서(넣기 → 주문표 → 입금 대조 → 자주 묻는 질문), 자주 묻는 질문이 서버에서 그려져 `out/index.html` 에 들어가는 것과 FAQPage JSON-LD, 폭 390 기본 뷰포트에서 도는 1~3차 인수 시험의 대조 뒤 스크롤, `title` 에 서비스 이름이 드는 것(`title_missing_service_name`), TASK-1 의 색·머리줄·동의 띠.

## 3. 의존성

- 선행 task: TASK-1(TC-005 가 TASK-1 이 바꿔 단 `consent_reject` 로 동의 띠를 닫고 `brand` 의 왼쪽 끝을 재며, TC-003 이 TASK-1 의 `brand`·동의 띠 높이 위에서 겹침을 재고, TC-001 이 TASK-1 의 테마 변수 값을 읽는다. 통합 흐름 task 라 나머지 구현 task 에 기댄다)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: 저장소 루트에서 CIC-0020 명령 `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 를 돌린 뒤 `apps/web/playwright-report.json` 에서 TC-epic-20261119-001~009 가 모두 passed 이고(이 task 몫은 001·003·005·007. integration 층), 1차 TC-group-buy-order-reconciler-001~012, 2차 TC-group-buy-order-reconciler-i2-001~016, 3차 TC-group-buy-order-reconciler-i3-001~012 도 모두 passed 다.
- [ ] V2: 단위 시험이 기대값을 낸다(명령 `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json` 종료 코드 0). `primaryAction(INITIAL_LEDGER_STATE)` 가 `pick_order_file`, 받은 곳을 폼으로 바꾼 처음 상태도 `pick_order_file`, 대화 파일을 고른 상태·대화를 붙여 넣은 상태·폼 응답 파일을 읽은 상태가 각각 `process`, 주문표가 있고 거래내역이 없는 상태가 `null`, 주문표가 있고 거래내역을 읽은 상태가 `reconcile`, 대조를 끝낸 상태가 `null` 이다. `hasOrderInput` 이 같은 상태들에서 차례로 거짓·거짓·참·참·참이다. `app/page-metadata.test.ts` 가 `title.absolute` 와 `description` 을 2절의 글과 글자까지 같다고 단언하고 Open Graph 제목·설명이 같은 글이라고 단언한다. `lib/ux-keys.test.ts` 가 2차 27개·전체 87개를 단언한다.
- [ ] V3: `npm --prefix apps/web run lint` 와 `npm --prefix apps/web run typecheck` 가 종료 코드 0 이다.
- [ ] V4: `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`) 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://gonggu-jangbu.web.app` 가 0건이다(FAQPage 포함, `legal_link_missing`·`page_title_duplicate`·`page_h1_not_one` 없음). 같은 빌드에서 `grep -c "카톡 대화나 폼 응답을 넣으면 사람별 주문표를 만들고 입금까지 맞춰 봐요." apps/web/out/index.html` 과 `grep -c "구독 출시 알림 받을 이메일" apps/web/out/pricing/index.html` 이 각각 1 이상이고(release.json 스모크 문구), `grep -c "<title>공구장부 | 공구 주문서 엑셀 정리와 입금 확인</title>" apps/web/out/index.html` 이 1 이다.
- [ ] V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다(위반 0건).
- [ ] V6: `grep -rnE "\bsticky\b|[\"' :]order-(first|last|[0-9])|tabIndex=\{[1-9]" apps/web/components apps/web/app` 가 0줄이고(단을 붙이거나 순서를 바꾸지 않았다), `grep -c "I201EmptyGuide" apps/web/lib/ux-keys.ts` 가 0 이며, `grep -rn "ux.epic_20261119.01.page_body" apps/web/out/index.html` 이 한 줄 이상이다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/firebase-gcp.md
- 정본 사본: `context/TASK-2.md`(이 task 의 TC 원문, ADR-0004 2.4·2.5·2.6·2.8·6절 해당 시그니처·7절 CIC-0019·0020, release.json, spec 5절). 화면 배치·문구·Key 는 `brief.md` 4.1(empty·default·widefirst·wide·보이는 문구)·4.2·4.3, 단계 토큰은 `brief.md` 4.4(DESIGN.md 「Layout」)다.
- `--base-url` 값 `https://gonggu-jangbu.web.app` 은 release.json 의 사이트 ID `gonggu-jangbu` 의 Firebase Hosting 기본 주소다(3차 TASK-2 V4 와 같은 값). 빌드가 `SDLC_SITE_URL` 없이 내는 sitemap 주소와 어긋나 `sitemap_base_mismatch` 가 나면 값을 지어내지 말고 `apps/web/lib/site-url.ts` 의 기본 주소로 `--base-url` 을 맞추고 PR 에 적는다.
- TC-007(`baseline: green`)은 작성 때부터 green 이고 이 task 는 그것이 넓은 뷰포트(1280×800)의 두 단 배치에서도 green 으로 남는지를 판정한다.
- 3차 `LedgerTool` 은 머리 글과 `main` 을 안에 품고 `faq` 를 props 로 받는다. ADR 6절은 `main` 을 `app/page.tsx` 에 두고 props 를 적지 않았다. 자주 묻는 질문이 서버에서 그려져 정적 HTML 에 드는 조건을 지키는 쪽으로 짓고 고른 꼴을 PR 에 적는다(`context/TASK-2.md` 3절).
- 이 task 를 끝낼 때 ui-quality 5절 출시 전 확인을 `web_shot.py` 로 찍어 PR 에 붙인다(375×667 처음 방문 화면, 1280×800 처음 화면과 대조를 끝낸 화면, 다크 한 번). 시안과 견줄 구획은 brief 4.1 의 empty·widefirst·wide 상태 명세다.
- 남은 위험: 격자 자리 지정이 주문표 유무 전환 때 어긋나면 넓은 화면에서 두 영역이 겹치거나 빈 단이 남는다(ADR Risks). TC-005 는 주문표가 있는 상태만 잰다. 주문표가 없는 넓은 화면(5:7)은 S5 화면 검토가 본다. 주문 0건으로 넣기 단계에 남은 상태의 확인 필요 전표 자리는 설계가 정하지 않아 넣기 전표 아래(같은 단)에 둔다.
