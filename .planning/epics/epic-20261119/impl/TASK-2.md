<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: epic-20261119
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-2.md
related:
  - .planning/epics/epic-20261119/context/TASK-2.md
supersedes: null
superseded-by: null
---

# Impl: TASK-2 첫 화면 머리와 주 버튼 자리·본문 그릇과 넓은 화면 격자·검색 노출 글

## 판정 요약

- 만드는 것: `primaryAction`·`hasOrderInput` 의 몸, 얻는 것 문장(`value_line`), 머리줄·`main`·바닥·동의 띠가 같이 쓰는 그릇 클래스, 폭 1024 이상 12칸 격자(주문표 없음 5:7, 있음 1:1, 가격 안내 7:5), 대조 뒤 스크롤을 좁은 화면에서만 하기, 첫 화면 `title`·`description` 교체.
- 지금 판정할 것: task V·brief·청사진과 다르게 가는 결정은 없다. 승인자가 훑을 선택은 셋이다. (a) `LedgerTool` 이 `main` 대신 격자 `div` 를 그리고 `main` 은 `app/page.tsx` 가 `page_body` Key 로 그린다. 자주 묻는 질문이 서버에서 그려져야 해서 `faq` props 는 남겼다(ADR 6절은 props 없음). (b) 주문표가 만들어지면 페이지 제목·얻는 것 문장·개인정보 안내를 함께 숨긴다(화면 명세 empty 상태). 3차는 제목을 늘 보였다. (c) 하이드레이션 전에 막힌 주 버튼(`chat_file`·가격 안내 `submit_button`)이 회색으로 번뜩이지 않게 `disabled:` 색을 주 색으로 덮는다. TC-001 이 전환 도중 색을 읽어 실패해서 넣었다.
- 남은 위험: 주문표가 없는 넓은 화면(5:7)은 인수 시험이 재지 않는다. 화면 검토가 본다. 주문 0건으로 넣기 단계에 남은 확인 필요 전표는 넣기 전표 아래 같은 단에 뒀다(설계가 자리를 정하지 않았다).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | — | — |

## 1. 가정·전제

- A1: 이 task 는 새 화면·모달을 만들지 않는다.
- A2: 격자 자리는 섹션 파일마다 클래스를 달지 않고 `LedgerTool` 이 묶음 `div`(주문표 영역·입금 대조 영역)로 감싸 준다. 문서 순서와 Tab 순서는 3차와 같다. 섹션 컴포넌트의 props·Key 는 그대로다.
- A3: 「주문표가 있다」 는 `stage === 'result'` 다. 「거래내역을 읽었다」 는 `bank.read !== null`, 「대조가 끝났다」 는 `reconciled !== null` 이다.
- A4: `hasOrderInput` 의 폼 응답 파일은 `form.table !== null`(읽은 표)로 본다. 붙여 넣은 대화는 공백만이면 입력으로 치지 않는다(`canProcess` 와 같은 규칙).
- A5: 폰 첫 화면 간격은 페이지 제목 24·얻는 것 문장 16·개인정보 안내 14, 위아래 여백 16 으로 정했다. 375×667 에서 「대화 파일 고르기」 아래 끝이 약 466 이라 동의 띠(571 이하) 위에 온전히 보인다.

## 2. 영향 파일

- `apps/web/lib/session/ledger-state.ts`·`ledger-state.test.ts`: `hasOrderInput`·`primaryAction` 몸과 단위 시험.
- `apps/web/lib/ux-keys.ts`·`ux-keys.test.ts`: 2차 `empty_guide` 를 빼 2차 27개·전체 87개.
- `apps/web/components/page-container.ts`(새): 그릇 클래스 상수.
- `apps/web/components/site-header.tsx`·`site-footer.tsx`·`consent-banner.tsx`: 그릇 클래스 적용.
- `apps/web/components/ledger-tool.tsx`: `value_line`, 두 격자, 주문표 유무에 따른 자리.
- `apps/web/components/ledger/intake-section.tsx`·`bank-section.tsx`: `primaryAction` 에 따른 버튼 모양.
- `apps/web/components/ledger/reconcile-section.tsx`: 대조 뒤 스크롤을 `isWideViewport()` 거짓일 때만.
- `apps/web/components/preregister-form.tsx`: 하이드레이션 전 주 색 유지(c).
- `apps/web/app/page.tsx`·`page-metadata.test.ts`: `main`+`page_body`, `title.absolute`·`description`.
- `apps/web/app/pricing/page.tsx`: `lg` 7:5 두 단.
- 바꾸지 않은 것: `lib/layout.ts`·`lib/theme/tokens.ts`·`lib/analytics/**`·`lib/preregister/**`·`e2e/**`·`FaqSection`(격자 자리는 감싸는 `div` 가 맡는다).

## 3. Commit 로드맵

- batch 1: `primaryAction`·`hasOrderInput`, 시험, `ux-keys`.
- batch 2: 그릇 클래스와 머리줄·바닥·동의 띠.
- batch 3: `LedgerTool` 격자·`value_line`, `main`+`page_body`, 버튼 모양, 대조 뒤 스크롤.
- batch 4: 검색 노출 글과 시험, 가격 안내 두 단, 하이드레이션 색.

(작은 변경 예외는 쓰지 못했다. 파일이 열다섯 개라서다. 이미 읽은 맥락을 살리려고 impl-plan·impl-worker subagent 없이 이 세션이 직접 구현했고 PR 본문 가정 절에 적는다.)

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~4 | integration | CIC-0020 명령으로 TC-epic-20261119-001~009 와 1~3차 TC 를 돌린다 | 없음 |
| V2 | 1·4 | unit | `ledger-state.test.ts` primaryAction 7케이스, `page-metadata.test.ts` 글자 단언·OG 단언, `ux-keys.test.ts` 27·87 | 없음 |
| V3 | 1~4 | static | 게이트 래퍼의 lint·typecheck | 없음 |
| V4 | 4 | static | 빌드 뒤 `seo_static.py` 와 `out/*.html` 글자 확인 | 없음 |
| V5 | 4 | static | `ui_lint.py apps/web` | 없음 |
| V6 | 3 | static | Grep 으로 붙이기·순서 바꾸기·양수 tabindex 0줄, `I201EmptyGuide` 0, `page_body` Key 가 `out/index.html` 에 있음 | 없음 |

## 5. 리스크·트레이드오프

- 리스크 1 (격자 자리): 주문표 유무에 따라 `LedgerTool` 이 두 격자를 갈아 낀다. 트리가 갈리면 자주 묻는 질문 묶음이 다시 그려져 열어 둔 질문이 닫힐 수 있다. 대응: 두 트리의 FAQ 묶음에 같은 `key="faq"` 를 달아 같은 노드로 매칭한다(독립 리뷰 제안).
- 리스크 2 (행 높이): 주문표 없음 격자는 넣기 전표가 2행을 차지해 행 높이가 늘면 FAQ 와 머리 글 사이가 벌어진다. 대응: `lg:grid-rows-[auto_1fr]` 로 남는 높이를 2행에 몰고 `items-start` 로 위 끝을 맞춘다. 1280×800 캡처로 확인했다.
- 리스크 3 (공용 컴포넌트 fan-in): `UX_KEYS` 에서 속성 하나(`I201EmptyGuide`)를 빼므로 사용처를 Grep 으로 셌다. `ledger-tool.tsx` 한 곳이었고 typecheck green 이 남은 참조 0 을 확인했다. graphify 는 MCP 연결이 끊겨 쓰지 못했다.
- 리스크 4 (하이드레이션 색): `disabled:bg-primary` 가 base 의 `disabled:bg-border` 를 `twMerge` 로 이긴다. 빌드한 인수 시험 TC-001 이 라이트·다크 두 화면의 주 버튼 색을 재서 확인한다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1~4 | V1 충족 · integration. 저장소 루트에서 CIC-0020 명령을 로컬에서 돌렸다. 49개 모두 passed(TC-epic-20261119-001~009 와 1~3차 TC). 첫 실행에서 TC-001 이 가격 안내 `submit_button` 색(`#C3B2D1`, 못 누르는 회색에서 주 색으로 넘어가는 도중)으로 red 였고 하이드레이션 전 색 유지를 넣어 passed 가 됐다.<br>V2 충족 · unit 게이트 `npm --prefix apps/web test` green. `ledger-state.test.ts` 의 주 버튼 자리 케이스 7개, `page-metadata.test.ts` 4개, `ux-keys.test.ts` 7개.<br>V3 충족 · static 게이트 lint·typecheck green.<br>V4 충족 · `seo_static.py apps/web/out --base-url https://gonggu-jangbu.web.app` 이 `errors=0 warnings=0`. `out/index.html` 에 얻는 것 문장·`<title>공구장부 \| 공구 주문서 엑셀 정리와 입금 확인</title>`·`page_body` Key 가 각각 있고 `out/pricing/index.html` 에 「구독 출시 알림 받을 이메일」 이 있다(Grep 개수).<br>V5 충족 · `ui_lint.py apps/web` 출력 0줄.<br>V6 충족 · Grep 으로 붙이기·순서 바꾸기·양수 tabindex 가 `apps/web/components`·`apps/web/app` 에 0줄(처음에 주석 글자 하나가 걸려 고쳤다), `I201EmptyGuide` 0.<br>화면: `web_shot.py` 375·1280·375 다크 모두 통과(가로 넘침 없음, 첫 로드 스크롤 0, 콘솔 0).<br>게이트: `GATE_VERIFY_RESULT=green checks=4 sha=f00c3ec tree=995533dc8add9be8fe95f85bc5faaa463581df7f tests=unset`(마지막 코드 트리. 리뷰 제안으로 FAQ `key` 를 단 뒤 이 트리에서 인수 시험 49개 passed 를 다시 확인했다) | skip: graphify MCP 연결이 끊겼다. 바뀐 공용 이름은 `UX_KEYS` 의 속성 하나(`I201EmptyGuide`)이고 Grep 으로 사용처가 `ledger-tool.tsx` 하나뿐임을 확인했다. `primaryAction`·`hasOrderInput` 은 TASK-0a 가 시그니처만 만든 스텁이라 호출자가 없었고 `intake-section.tsx`·`bank-section.tsx` 가 새 호출자다 | 판별자: `ledger-state.test.ts` 주 버튼 자리.<br>(1) 결과 단계 분기의 `'reconcile'` 반환을 `null` 로 바꾸자 「거래내역을 읽었으면 입금 맞춰 보기가 주 버튼이다」 한 케이스가 red(`expected null to be 'reconcile'`, 1 failed 93 passed)였다. Edit 로 되돌렸다.<br>TC-001 은 고치기 전 `#C3B2D1` 로 red, 고친 뒤 passed 로 바뀐 것을 두 번의 실제 실행으로 확인했다 | 테스트: `apps/web/lib/session/ledger-state.test.ts` ← V2 — 케이스 7개 / 경계값 1·단위 변환 0·판정 순서 4·null 빈값 2·화면 동작 0<br>테스트: `apps/web/app/page-metadata.test.ts` ← V2 — 케이스 4개 / 글자 단언 3·OG 1<br>테스트: `apps/web/lib/ux-keys.test.ts` ← V2 — 바꾼 케이스 2개(개수와 기대 목록)<br>테스트 이름: 제목 13개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 = 케이스. 주 버튼 자리는 V2 가 든 여덟 상태를 일곱 케이스로 묶었다(대화 파일·붙여 넣기·폼 응답 파일은 같은 `process` 결과라 한 케이스)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- stack_references 는 읽지 않았다. 색·그릇 값은 `brief.md` 4.4 와 `context/TASK-2.md` 로 확인했다.
- 구현 중 인수 시험 `e2e/**` 는 고치지 않았다(QA 소유).
