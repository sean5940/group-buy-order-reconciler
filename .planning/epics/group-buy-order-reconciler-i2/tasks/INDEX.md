<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: active
epic-key: group-buy-order-reconciler-i2
input-docs:
  - .planning/epics/group-buy-order-reconciler-i2/brief.md
related: []
supersedes: null
superseded-by: null
---

# group-buy-order-reconciler-i2 — Task Index

## 1. 개요

공구장부 2차 증분(lite)을 구현한다. 1차 브라우저 안 정적 구조(ADR-0001)는 그대로 두고 대화 다섯 형식·폼 응답 CSV·은행 xls·xlsx 입력, 옵션 불일치와 0원 주문자 판정 수정, 유사 이름 제안, 미입금 안내 문구와 꼬리말, 30명 초과 안내, 자주 묻는 질문·검색어를 더한다(REQ-001~008, UX-i2-01·02, ADR-0002, UXDR-0002). 진입 웨이브는 새 Key·스텁·표본·엑셀 의존성(TASK-0a), CI job 이름 맞춤(TASK-0c), 인수 시험(TASK-0d)이고, 구현은 입력 쪽(TASK-1)과 대조·안내·통합 흐름(TASK-2) 둘이다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync group-buy-order-reconciler-i2     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify group-buy-order-reconciler-i2   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 2차 Key·인터페이스 스텁·표본 파일·엑셀 의존성·시험 서버 | todo | _N/A_ | 5 |
| [TASK-0c](./TASK-0c.md) | CI job 정의를 ADR-0002 7절 체크(CIC-0006~0010)에 맞추기 | todo | _N/A_ | 4 |
| [TASK-0d](./TASK-0d.md) | 2차 인수 시험(TC-001~016)과 시험 실행 환경, 1차 인수 시험 맞춤 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 주문 입력 넓히기(대화 다섯 형식·폼 응답 CSV)·옵션 불일치·30명 초과 안내 | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 거래내역 엑셀·금액 확인 필요·유사 이름 제안·미입금 안내 문구·가격 안내 진입·FAQ·SEO(통합 흐름) | todo | TASK-1 | 6 |

## 3. 실행 순서

```
TASK-0a  ‖  TASK-0c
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

- AC 커버리지(모두 integration TC): AC-001 은 TC-001·009, AC-002 는 TC-002·010, AC-006(should) 은 TC-006 으로 TASK-1 V1 이 덮는다. AC-003 은 TC-003·011, AC-004 는 TC-004·012, AC-005 는 TC-005·013·014, AC-007 은 TC-007, AC-008 은 TC-008·015·016(과 009~014)으로 TASK-2 V1 이 덮는다. TASK-2 V1 은 TC-001~016 전부를 다시 본다. 자동 TC 16개는 모두 TASK-0d 가 `authors` 로 쓴다. EVT-01~17 은 모두 TC 의 `observes` 로 이어지고 그 TC 가 TASK-0d V1(작성)과 TASK-1·TASK-2 V1(판정)에 든다.
- REQ 커버리지: REQ-001·002·006 은 TASK-1, REQ-003·004·005·008 은 TASK-2, REQ-007 은 두 task(옵션 불일치는 TASK-1, 0원 주문자는 TASK-2)가 `implements` 로 잇는다. UX-i2-01 은 두 task, UX-i2-02 는 TASK-2.
- lite 경로 상한: 게이트를 뺀 task 가 다섯(0a·0c·0d·1·2)이다. 웹 venture 기본 셋은 상한 때문에 따로 세우지 않는다. 지표 이벤트와 동의는 TASK-1(입력 쪽)·TASK-2(대조·가격 안내·꼬리말)에, SEO 파일(FAQ·메타·llms.txt)은 TASK-2 에 넣었다. 바닥 법적 링크(`/privacy`·`/operator`)는 1차에서 이미 배포돼 바꿀 것이 없다. `seo_static`·`ui_lint` 0건 확인과 운영 빌드 명령은 통합 흐름 task TASK-2 의 V4·V5 다.
- TASK-0m 다음 줄이 하나뿐이다. lite 의 구현 task 상한이 둘이고, TC-007(옵션 불일치 + 금액 확인 필요 + 안내 문구)·TC-008(대화·폼·엑셀·제안·안내 문구를 한 컨텍스트에서)·TC-015(30명 안내 + 가격 안내 진입 이벤트)·TC-016(폼 흐름 + 제안·안내 문구)이 두 쪽 기능을 함께 요구해서 둘을 나란히 두면 어느 task 하나로 green 이 되지 않는다(plan-qa-07). 그래서 TASK-2 를 통합 흐름 task 로 두고 TASK-1 에 기대게 했다. 사슬은 TASK-0m → TASK-1 → TASK-2 로 둘이다.
- 진입 웨이브: TASK-0a 와 TASK-0c 는 서로 기대지 않고 나란히 돈다(TASK-0c 는 `ci.yml` 하나만 고치고 앱은 1차에 있다). TASK-0d 는 TASK-0a 의 새 Key 속성·표본 16개·`scripts/serve-static.mjs`·스텁에 기댄다. lite 규칙은 TASK-0a 가 인수 시험을 함께 쓰라고 하지만 인수 시험 경로(`apps/web/e2e/`·`playwright.config.ts`)가 QA 소유라 1차 에픽과 같이 QA task TASK-0d 가 `authors` 를 가진다(full 경로의 TASK-0b 몫). 표본 파일과 `scripts/` 는 1차에서 엔지니어 task 가 썼던 자리라 TASK-0a 가 만든다.
- 1차 인수 시험 맞춤(테스트 계획 5절): Key 바꾸기·TC-group-buy-order-reconciler-003 문구·TC-group-buy-order-reconciler-010 값은 시험 경로가 QA 소유라 구현 PR 이 「같은 PR 에서」 고칠 수 없다. TASK-0d 가 진입 웨이브에서 먼저 고치고 TASK-1(003)·TASK-2(010)가 머지되면 green 이 된다. 두 TC 는 다른 에픽 TC 라 `authors`·`tested-by` 에 적지 않고 V1 회귀 확인에만 둔다.
- `data-ux-key` 는 TASK-0a 가 화면 코드 전부를 이 에픽 Key 로 바꾼다. 1차 Key 51개 항목은 1차 시험 도우미가 TASK-0d 머지 전까지 import 하므로 남겨 두고 TASK-2 가 지운다(TASK-2 V6).
- `lib/analytics/events.ts` 는 두 구현 task 가 함께 부르는 계약 파일이라 TASK-0a 가 ADR-0002 6절 그대로 완성한다. 구현 task 는 이 파일을 고치지 않는다.
- 테스트 계획 N절 가정 A1(상품명 안의 단위 숫자는 옵션 대조에서 뺀다)은 ADR-0002 2.2 에 아직 없다. A1 없이는 1차 표본이 `option_mismatch` 가 되어 1차 TC 넷과 TC-001 이 깨진다. TASK-1 이 A1 대로 구현한다. 열린 점: ADR-0002 2.2 에 같은 문장을 더할지 사람이 정한다. 표지 `[S3]`.
- 열린 점(설정): `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다. ADR-0002 N절은 그 파일 `test_report` 칸을 `apps/web/test-report.json` 으로 채우라고 했다. 같은 파일의 `tc_runners` 가 인수 시험을 Firestore 에뮬레이터로 감싸는지(`wrap`, 등록부 3절), `allowlist` 가 `npm --prefix apps/web install`(TASK-0a 의 SheetJS tarball 설치)·`npm --prefix apps/web run fixtures`·`npx firebase-tools emulators:exec:*`·`seo_static.py`·`ui_lint.py`·`web_shot.py` 를 받는지 사람이 확인한다. 이 세션은 쓰기 범위 밖이다.
- 열린 점(설정): 테스트 계획 N절대로 Product `pipeline.yaml` 의 `trace.test_roots` 가 `["apps/web/e2e/", "apps/web/test/acceptance/"]` 여야 S4b 의 TC 앵커가 잡힌다(1차와 같은 요청). 이 세션은 Product 에 쓰지 못한다.
- 열린 점(release.json): `adr` 칸이 임시 ID `ADR-9001` 이다. 승인된 결정은 `ADR-0002` 다. S6 전에 맞춘다.
- `product/epics/group-buy-order-reconciler-i2/questions.md` 에 열린 질문이 없다.
