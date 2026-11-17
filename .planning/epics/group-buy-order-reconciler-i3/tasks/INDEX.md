<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
epic-key: group-buy-order-reconciler-i3
input-docs:
  - .planning/epics/group-buy-order-reconciler-i3/brief.md
related: []
supersedes: null
superseded-by: null
---

# group-buy-order-reconciler-i3 — Task Index

## 1. 개요

공구장부 3차 증분(lite)을 구현한다. 2차 구조(ADR-0001·0002)는 그대로 두고 주문표 xlsx 내려받기, 은행 꼴 알아보기와 열 미리 고르기, 거래내역 실패 이유 다섯, xlsx 뒤 구독 안내, 상품명 안 단위 숫자, 폼 주문 열 다시 고르기, 자주 묻는 질문 둘·검색어를 더한다(REQ-001~007, UX-i3-01·02, ADR-0003, UXDR-0003). 진입 웨이브는 Key 레지스트리·스텁·이벤트 계약·표본(TASK-0a), CI job 이름 맞춤(TASK-0c), 인수 시험과 1·2차 시험 맞춤(TASK-0d)이고, 구현은 입력 쪽(TASK-1)과 내려받기·구독 안내·통합 흐름(TASK-2) 둘이다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync group-buy-order-reconciler-i3     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify group-buy-order-reconciler-i3   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 3차 Key 레지스트리·인터페이스 스텁·이벤트 계약·상태 자리 옮기기·표본 파일 | todo | _N/A_ | 5 |
| [TASK-0c](./TASK-0c.md) | CI job 정의를 ADR-0003 7절 체크(CIC-0011~0015)에 맞추기 | todo | _N/A_ | 4 |
| [TASK-0d](./TASK-0d.md) | 3차 인수 시험(TC-001~012)과 1·2차 인수 시험 맞춤 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 3차 Key 바꿔 달기·은행 꼴 알아보기와 열 미리 고르기·거래내역 실패 이유·상품명 안 단위 숫자·폼 주문 열 다시 고르기 | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 주문표 xlsx 내려받기·xlsx 뒤 구독 안내·가격 안내 진입·FAQ·SEO(통합 흐름) | todo | TASK-1 | 6 |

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

- AC 커버리지(모두 integration TC): AC-001 은 TC-001·008(TASK-2 V1), AC-002 는 TC-002·009(TASK-1 V1), AC-003 은 TC-003·010(TASK-1 V1), AC-004(should) 는 TC-004·011(TASK-2 V1), AC-005 는 TC-005(TASK-1 V1), AC-006 은 TC-006(TASK-1 V1), AC-007 은 TC-007·012 와 TC-008~011(TASK-2 V1)이다. TASK-2 V1 은 TC-001~012 전부를 다시 본다. 자동 TC 12개는 모두 TASK-0d 가 `authors` 로 쓴다. EVT-01~14 는 모두 TC 의 `observes` 로 이어지고(EVT-01·02 는 TC-008, 03~06·08 은 TC-009, 06·07·09 는 TC-010, 10~14 는 TC-011) 그 TC 가 TASK-0d V1(작성)과 TASK-1·TASK-2 V1(판정)에 든다.
- REQ 커버리지: REQ-002·003·005·006 은 TASK-1, REQ-001·004 는 TASK-2, REQ-007 은 두 task(입력 쪽 매개변수는 TASK-1, xlsx 쓰기·구독 안내·통합 확인은 TASK-2)가 `implements` 로 잇는다. UX-i3-01·02 는 두 task 다(TASK-1 은 Key 바꿔 달기로 UX-i3-02 요소도 건드린다).
- lite 경로 상한: 게이트를 뺀 task 가 다섯(0a·0c·0d·1·2)이다. 웹 venture 기본 셋은 상한 때문에 따로 세우지 않는다. 지표 이벤트와 동의는 TASK-1(거래내역 쪽)·TASK-2(내려받기·가격 안내 쪽)에, SEO 파일(FAQ·메타·llms.txt)은 TASK-2 에 넣었다. 바닥 법적 링크(`/privacy`·`/operator`)는 1차에서 이미 배포돼 바꿀 것이 없다. `seo_static`·`ui_lint` 0건 확인과 운영 빌드 명령은 통합 흐름 task TASK-2 의 V4·V5 다.
- TASK-0m 다음 줄이 하나뿐이다. lite 의 구현 task 상한이 둘이고 TC-007(xlsx 내려받기 + 카카오뱅크 꼴 대조 + 암호 파일 + 구독 안내)·TC-012(같은 네 흐름의 동의 규칙)가 두 쪽 기능을 함께 요구해서 둘을 나란히 두면 어느 task 하나로 green 이 되지 않는다(plan-qa-07). 또 기존 요소 48개의 Key 바꿔 달기는 화면 파일 거의 전부를 건드려 두 task 가 나란히 돌면 같은 파일을 고친다. 그래서 TASK-2 를 통합 흐름 task 로 두고 TASK-1 에 기대게 했다. 사슬은 TASK-0m → TASK-1 → TASK-2 로 둘이다.
- Key 바꿔 달기를 TASK-0a 가 아니라 TASK-1 에 둔 이유: 테스트 계획 1절은 「모든 TC 가 이 증분의 Key 이름으로 요소를 찾으므로 구현이 Key 를 바꿔 달기 전에는 red 다」 를 red-first 근거로 두고 `baseline: green` 을 하나도 달지 않았다. TC-005 동작(상품명 안 단위 숫자)은 2차 `hasOptionMismatch` 에 이미 들어 있어 TASK-0a 가 Key 를 먼저 바꿔 달면 TASK-0d 시점에 green 이 되어 red-first 가 깨진다. TASK-0a 는 `UX_KEYS` 에 i3 항목만 더하고 TASK-1 이 화면 Key 를 바꿔 달며 대응 2차 항목 48개를 지운다.
- 진입 웨이브: TASK-0a 와 TASK-0c 는 서로 기대지 않고 나란히 돈다(TASK-0c 는 `ci.yml` 하나만 고친다). TASK-0d 는 TASK-0a 의 Key 속성·표본 15개·스텁에 기댄다. lite 규칙은 TASK-0a 가 인수 시험을 함께 쓰라고 하지만 인수 시험 경로(`apps/web/e2e/`)가 QA 소유라 1·2차 에픽과 같이 QA task TASK-0d 가 `authors` 를 가진다(full 경로의 TASK-0b 몫). 그래서 lite 항목 `plan-infra-07`(TASK-0a V 의 인수 시험 제외 명령)은 TASK-0a V1 에 그대로 두었다. 표본 파일과 `scripts/` 는 1·2차에서 엔지니어 task 가 썼던 자리라 TASK-0a 가 만든다.
- 1·2차 인수 시험 맞춤(테스트 계획 5절): Key 바꾸기·`reconcile_complete` 의 `bank_preset: 'kb'`·`bank_parse_failed` 의 `reason`·허용 표 바꾸기는 시험 경로가 QA 소유라 구현 PR 이 「같은 PR 에서」 고칠 수 없다. TASK-0d 가 진입 웨이브에서 먼저 고치고 TASK-1 이 머지되면 green 이 된다. 이 TC 들은 다른 에픽 TC 라 `authors`·`tested-by` 에 적지 않고 TASK-1·TASK-2 V1 회귀 확인에만 둔다.
- `lib/analytics/events.ts` 는 두 구현 task 가 함께 부르는 계약 파일이라 TASK-0a 가 ADR-0003 6절 그대로 완성한다. 구현 task 는 이 파일을 고치지 않는다.
- 열린 점(상류): ADR-0003 N절 「상류 확인 요청」(단가 열, 제안 표지 `[S2]`)에 답이 아직 없다(questions.md 비어 있음). 승인된 AC-001 은 「수량·단가·금액 칸」 이 숫자 칸이라고 적었지만 승인된 ADR 6절 머리와 테스트 계획 E1·TC-001 은 단가 열 없이 쓰였고 TC-001 은 「단가 열이 있으면」 으로 단언한다. 이 계획은 ADR 6절 지금 머리로 TASK-2 를 짰다. 답이 선택지 1·2 면 spec·ADR·테스트 계획을 고치는 CR 이 먼저다.
- 열린 점(설정): `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다. 사람이 확인할 것: ADR-0003 N절대로 `gates` 가 7절 다섯 명령과 같고 `test_report` 칸이 `apps/web/test-report.json` 인지, `tc_runners` 가 인수 시험을 Firestore 에뮬레이터로 감싸는지(`wrap`, 등록부 3절), `allowlist` 가 `npm --prefix apps/web run fixtures`·`npx firebase-tools emulators:exec:*`·`seo_static.py`·`ui_lint.py`·`web_shot.py` 를 받는지.
- 열린 점(설정): 테스트 계획 N절대로 Product `pipeline.yaml` 의 `trace.test_roots` 가 `["apps/web/e2e/", "apps/web/test/acceptance/"]` 여야 S4b 의 TC 앵커가 잡힌다(1·2차와 같은 요청). 이 세션은 Product 에 쓰지 못한다.
- 열린 점(release.json): `adr` 칸이 임시 ID `ADR-9001` 이다. 승인된 결정은 `ADR-0003` 이다. S6 전에 맞춘다.
- 테스트 계획 N절의 다른 확인 요청(읽기 실패 표본 바이트, 암호 표본이 합성 파일인 점, 거래금액 열 하나 꼴의 음수 행)은 TASK-0a 의 표본 스크립트 자가 확인과 TASK-1 V2 가 받는다. 음수 행 처리는 ADR 이 정하지 않아 범위에 넣지 않았다.
