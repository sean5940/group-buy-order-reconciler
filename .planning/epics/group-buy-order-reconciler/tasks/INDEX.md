<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: active
epic-key: group-buy-order-reconciler
input-docs:
  - .planning/epics/group-buy-order-reconciler/brief.md
related: []
supersedes: null
superseded-by: null
---

# group-buy-order-reconciler — Task Index

## 1. 개요

공구장부 첫 증분(lite)을 구현한다. 브라우저 안에서만 카톡 대화 txt 와 상품표로 사람별 주문표를 만들어 CSV 로 내려주고, 은행 거래내역으로 입금을 네 갈래로 나누며, 가격 안내에서 구독 출시 알림 이메일을 받는다(REQ-001~006, UX-01·02, ADR-0001, UXDR-0001). 진입 웨이브는 앱 뼈대와 스텁(TASK-0a)·CI 정의와 Firebase 설정(TASK-0c)·인수 시험과 실행 환경(TASK-0d)이고 구현은 정리 도구(TASK-1)와 가격 안내·SEO·통합 흐름(TASK-2) 둘이다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync group-buy-order-reconciler     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify group-buy-order-reconciler   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 앱 뼈대와 인터페이스 스텁 | todo | _N/A_ | 4 |
| [TASK-0c](./TASK-0c.md) | CI 골격(.github/workflows/ci.yml)과 Firebase 설정(firebase.json) | blocked | TASK-0a | 5 |
| [TASK-0d](./TASK-0d.md) | 인수 시험(TC-001~012)과 실행 환경(Java 21·무시 목록) | blocked | TASK-0a, TASK-0c | 6 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0d, TASK-0a, TASK-0c | 2 |
| [TASK-1](./TASK-1.md) | 정리 도구 화면(주문표·확인 필요·CSV·입금 대조·손으로 잇기)과 분석·동의 | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 가격 안내·사전 등록·Firestore 규칙·SEO 파일·바닥 법적 링크(통합 흐름) | todo | TASK-1 | 7 |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0c
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1
  ↓
TASK-2
```

## N. Notes

- AC 커버리지: AC-001~006 은 TC-001~006 으로 TASK-1 V1 이, AC-007 은 TC-007·009·010·012 로 TASK-1 V1(정적 경계는 V4)과 TC-011 로 TASK-2 V1 이, AC-008(should)은 TC-008·011 로 TASK-2 V1 이 덮는다. 자동 TC 12개는 모두 TASK-0d 가 `authors` 로 쓴다.
- lite 경로라 게이트를 뺀 task 가 다섯(0a·0c·0d·1·2)이고 상한 다섯 안이다. CI 가 없어 TASK-0c 를, 테스트 계획이 integration 층만 써서 TASK-0d 를 둔다. 웹 venture 기본 셋(SEO 파일·지표 이벤트와 동의 배너·바닥 법적 링크)은 상한 때문에 따로 세우지 않고 지표·동의는 TASK-1 에, SEO·법적 링크·`pricing_view`·`preregister_submit` 은 TASK-2 에 넣었다.
- TASK-0m 다음 줄이 하나뿐이다. lite 의 구현 task 가 둘이고 TC-011 이 TASK-1 의 `track`·동의 배너·`pricing_link` 와 TASK-2 의 가격 안내·사전 등록을 함께 요구해서 TASK-2 가 TASK-1 에 기댄다(plan-qa-07: 한 TC 를 한 task 로 green 이 되게). TASK-2 는 통합 흐름 task 라 나머지 전부에 기대도 된다.
- 진입 웨이브 순서는 TASK-0a → TASK-0c → TASK-0d → TASK-0m 이다. lite 규칙대로 TASK-0a 는 deps 가 없고 `authors` 도 갖지 않는다(앱 뼈대와 스텁만). 인수 시험을 쓰는 `authors`(TC-001~012)는 TASK-0d 가 가진다. 이유가 둘이다. (1) 게이트 다섯 줄이 모두 `npm --prefix apps/web ...` 라 앱을 만드는 TASK-0a 가 먼저 머지돼야 TASK-0c·TASK-0d PR 이 게이트 green 이 된다. 지난 실행은 TASK-0a 가 뒤라 두 PR 이 게이트 red 로 막혔다. (2) 인수 시험의 red-first 확인이 에뮬레이터로 감싸여 TASK-0c 의 `firebase.json` 과 TASK-0d 의 Java 21 위에서만 돈다. 그래서 인수 시험 작성 task(TASK-0d, full 경로의 TASK-0b 몫)가 TASK-0a·TASK-0c 에 기댄다. `firebase.json` 은 인프라 소유라 TASK-0a(엔지니어)로 합칠 수 없다. TASK-0c 는 TASK-0a 만 기대고 TASK-0d 는 TASK-0a·TASK-0c 에 기댄다.
- 열린 점(FAQ): ADR-0001 N절 「상류 확인 요청」(FAQPage JSON-LD 를 둘지)이 답 없이 S3 승인 묶음에 들었다. 승인된 화면에 FAQ 묶음이 없어 이 계획은 FAQ 를 만들지 않고 TASK-2 의 SEO 검사를 `--no-faq` 로 돌린다. Product `pipeline.yaml` 의 `release.seo_faq` 가 기본값(true)이면 S6 에서 `faq_missing` 한 건으로 선다. 사람이 (가) S3 에 FAQ 묶음 추가 또는 (나) `release.seo_faq: false` 가운데 하나를 정해야 한다. 표지 `[S3]`.
- 열린 점(설정): 테스트 계획 N절대로 Product `pipeline.yaml` 의 `trace.test_roots` 를 `["apps/web/e2e/", "apps/web/test/acceptance/"]` 로 바꿔야 S4b 의 TC 앵커가 잡힌다. 이 세션은 Product 에 쓰지 못한다.
- 열린 점(release.json): `release.json` 의 `adr` 칸이 임시 ID `ADR-9001` 이다. 승인된 ADR 은 `ADR-0001` 이다. S6 전에 맞춘다.
- `ultra.config.json`: 지난 실행의 S4a 세션이 썼고 지금은 Source 루트 정본으로 이어진 심볼릭 링크다. 이 실행은 고치지 않았다(sdlc-plan 처리 절차 3). 쓸 때의 판단은 아래와 같다. `test_report` 는 Flutter 전용이라 뺐고 `tc_runners` 의 키 꼴(`name`·`cwd`·`prepare`·`command`·`wrap`·`report`)은 `task_checks.py` 를 읽지 못해 skill 예시로 적었다. `ultra_config_check` 가 다른 꼴을 요구하면 그 꼴로 고친다. `allowlist` 에 `npm --prefix apps/web install` 을 열었다. TASK-0a 가 `package-lock.json` 을 만들려면 설치가 필요한데 위험 명령 훅이 패키지 추가를 막으면 TASK-0a 가 멈춘다.
- 소유 경로(반복 2): 반복 1 의 `task_owns_check` 지적 셋을 고쳤다. `firebase.json`(인프라 소유)은 TASK-0d·TASK-2 에서 빼고 TASK-0c 가 에뮬레이터 절과 `firestore.rules` 키를 한 번에 만든다. `firestore.rules` 는 TASK-0a 가 모두 거부하는 스텁으로 만들고 TASK-2 가 실제 규칙으로 채운다. TASK-2 의 규칙 시험은 QA 소유 `apps/web/test/acceptance/` 대신 `apps/web/lib/preregister/rules-check.mjs`(맨 node 스크립트, `test:rules`)로 옮겼다. TASK-0a 도 `apps/web/test/acceptance/` 에 자리 파일을 두지 않는다. TASK-0d(QA)는 `.tool-versions`·`.gitignore` 와 인수 시험(`apps/web/e2e/`)·`apps/web/playwright.config.ts` 를 쓴다(반복 3 에서 TASK-0a 에서 옮겼다).
- 테스트 계획 N절 가정(옵션이 빈 상품표 행은 「옵션만으로 상품 찾기」 에 쓰지 않는다)은 ADR-0001 해석 규칙에 아직 없다. TASK-1 이 이 가정대로 구현하고 시험 기대값도 이 가정 위에 있다.
