<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: epic-20261119
input-docs:
  - .planning/epics/epic-20261119/brief.md
related: []
supersedes: null
superseded-by: null
---

# epic-20261119 — Task Index

## 1. 개요

공구장부 화면 재디자인 증분(lite)을 구현한다. ADR-0001~0003 구조와 `lib/` 처리 코드·분석 이벤트는 그대로 두고 주 색과 면 구성(REQ-001), 폰 첫 화면(REQ-002), 고정 띠(REQ-003), 넓은 화면 구성(REQ-004), 가격 안내로 가는 길(REQ-005)만 바꾼다(REQ-006 은 나머지를 3차 그대로 둔다. UX-epic-20261119-01·02, ADR-0004, UXDR-0004). 진입 웨이브는 색 토큰·배치 상수·주 버튼 판정 스텁·이 에픽 Key(TASK-0a), CI job 이름 맞춤(TASK-0c), 인수 시험과 1~3차 시험 도우미 맞춤(TASK-0d)이고, 구현은 테마·머리줄·동의 띠(TASK-1)와 첫 화면·넓은 화면 격자·검색 노출 글·통합 흐름(TASK-2) 둘이다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261119     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261119   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 색 토큰·배치 상수·주 버튼 판정 스텁·이 에픽 Key 12개 | todo | _N/A_ | 4 |
| [TASK-0c](./TASK-0c.md) | CI job 이름을 ADR-0004 7절 체크(CIC-0016~0020)에 맞추기 | todo | _N/A_ | 4 |
| [TASK-0d](./TASK-0d.md) | 재디자인 인수 시험(TC-001~009)과 1~3차 인수 시험 도우미 맞춤 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 테마 변수와 면 구성을 DESIGN.md 값으로 바꾸고 머리줄·동의 띠를 다시 짓기 | todo | TASK-0m | 6 |
| [TASK-2](./TASK-2.md) | 첫 화면 머리와 주 버튼 자리·본문 그릇과 넓은 화면 격자·검색 노출 글(통합 흐름) | todo | TASK-1 | 6 |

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

- AC 커버리지(모두 must, 모두 integration TC): AC-001 은 TC-001(TASK-2 V1), AC-002 는 TC-002(TASK-1 V1), AC-003 은 TC-003(TASK-2 V1), AC-004 는 TC-004(TASK-1 V1), AC-005 는 TC-005(TASK-2 V1), AC-006 은 TC-006(TASK-1 V1), AC-007 은 TC-007(TASK-2 V1, TASK-1 V1 회귀), AC-008 은 TC-008·009(TASK-1 V1)다. TASK-2 V1 은 TC-001~009 전부를 다시 본다. 자동 TC 9개는 모두 TASK-0d 가 `authors` 로 쓴다(V1). EVT-01~04·06~09 는 TC-008, EVT-05 는 TC-009 의 `observes` 로 이어지고 두 TC 는 TASK-0d V1(작성)과 TASK-1 V1(판정)에 든다(plan-qa-06).
- REQ 커버리지: REQ-001·003·005 는 TASK-1, REQ-002·004 는 TASK-2, REQ-006 은 두 task 가 `implements` 로 잇는다. UX-01·02 는 두 task 다.
- lite 경로 상한: 게이트를 뺀 task 가 다섯(0a·0c·0d·1·2)이다. 웹 venture 기본 셋은 상한 때문에 따로 세우지 않았다. 지표 이벤트는 3차 그대로라 심을 것이 없고 동의 띠는 TASK-1 이 다시 짓는다(이벤트 TC-008·009 가 V1). SEO 글(제목·설명)은 TASK-2 다. 바닥 법적 링크(`/privacy`·`/operator`)는 1차에서 이미 배포돼 바꿀 것이 없고 TASK-2 V4 의 `seo_static` 0건이 `legal_link_missing` 없음을 함께 본다. `seo_static`·`ui_lint` 0건 확인과 운영 빌드 명령은 통합 흐름 task TASK-2 의 V4·V5 다.
- TASK-0m 다음 줄이 하나뿐이다. lite 의 구현 task 는 둘까지이고, 두 일이 같은 파일(`ledger-tool.tsx`·`consent-banner.tsx`·`site-header.tsx`·`pricing/page.tsx`·`ledger/*.tsx` 의 클래스)을 고쳐 나란히 둘 수 없다. 또 TC-001·003·005 가 TASK-1 의 테마 값·`brand`·동의 띠 Key 와 TASK-2 의 주 버튼 자리·격자를 함께 요구해 나란히 두면 어느 task 하나로 green 이 되지 않는다(plan-qa-07). 그래서 TASK-2 를 통합 흐름 task 로 두고 TASK-1 에 기대게 했다. 사슬은 TASK-0m → TASK-1 → TASK-2 로 둘이다.
- TC 배정을 테스트 계획 N절 「TC 와 구현 task」 줄과 다르게 가른 곳: TC-001(테마 변수)은 처음 상태의 「대화 파일 고르기」 가 주 버튼 모양이어야 primary 바탕을 읽을 수 있어 주 버튼 자리를 짓는 TASK-2 에 두었다. TC-002 는 「입금 맞춰 보기」 가 3차에서도 주 버튼 모양이라 TASK-1(테마·동의 띠) 하나로 green 이 된다.
- 진입 웨이브: TASK-0a 와 TASK-0c 는 서로 기대지 않고 나란히 돈다(TASK-0c 는 `ci.yml` 하나만 고친다). TASK-0d 는 TASK-0a 의 `THEME_TOKENS`·`contrastRatio`·새 Key 속성에 기댄다. lite 규칙은 TASK-0a 가 인수 시험을 함께 쓰라고 하지만 인수 시험 경로(`apps/web/e2e/`)가 QA 소유라 1~3차 에픽과 같이 QA task TASK-0d 가 `authors` 를 가진다(full 경로의 TASK-0b 몫). 그래서 lite 항목 `plan-infra-07`(TASK-0a V 의 인수 시험 제외 명령)은 TASK-0a V1 에 그대로 두었다. 테스트 계획이 integration 층을 배정해 TASK-0d 가 있고, 테스트 실행 환경 파일(`playwright.config.ts`·`.tool-versions`)은 1~3차에서 이미 갖춰져 바꿀 것이 없다.
- CI: 저장소에 CI 정의가 이미 있다. TASK-0c 는 이 에픽의 CIC-0016~0020 이 job 이름으로 앵커되게 이름만 바꾼다(3차 에픽과 같은 배치). 명령은 ADR-0004 7절과 지금 파일이 같다.
- Key 바꿔 달기를 TASK-0a 가 아니라 구현 task 에 둔 이유: 테스트 계획 1절은 TC-007 말고는 「이 에픽 Key 나 새 색·자리를 관측하므로 구현 전에는 red」 를 red-first 근거로 두었다. TASK-0a 가 화면에 새 Key 를 먼저 달면 TC-008·009 가 TASK-0d 시점에 green 이 되어 red-first 가 깨진다. TASK-0a 는 `UX_KEYS` 에 항목만 더하고 TASK-1 이 3차 여섯을, TASK-2 가 2차 `empty_guide` 를 화면에서 바꿔 달며 지운다.
- 1~3차 인수 시험 맞춤(테스트 계획 5절): 5절은 「그 요소를 바꾸는 task 가 같은 PR 에서 고친다」 고 적었지만 시험 경로가 QA 소유라 구현 PR 이 고칠 수 없다. TASK-0d 가 진입 웨이브에서 `support.ts` 의 `K` 여섯 항목을 먼저 바꾸고 TASK-1 이 머지되면 1~3차 시험이 다시 green 이 된다. 2026-11-19 에 `apps/web/e2e/` 를 찾아본 결과 다섯 갈래 가운데 걸리는 곳은 갈래 1(Key)뿐이고 시험 파일은 모두 `K` 를 거친다. 이 TC 들은 다른 에픽 TC 라 `authors`·`tested-by` 에 적지 않고 TASK-1·TASK-2 V1 회귀 확인에 둔다.
- 옛 색을 시험 파일에 적는 꼴: 테스트 계획과 ADR 2.1절은 옛 청록 넷·옛 바탕 둘을 `apps/web/e2e/` 시험 파일에만 적으라고 했다. `ui_lint` 는 `apps/web/e2e/**/*.ts` 도 훑어 DESIGN.md 에 없는 색 글자를 `design_color_drift` 로 낸다(훑지 않는 디렉토리는 `test`·`tests`·`__tests__` 뿐이다). 그래서 TASK-0d 는 그 여섯 값을 RGB 채널 숫자로 적고 hex 는 주석 줄에 남긴다. TASK-0a 의 단위 시험은 옛 값을 적지 않고 「색상각이 101~230도 구간 밖」(spec N절)으로 본다.
- 열린 점(상류, 워드마크): 3차 정리 도구의 워드마크는 누르면 넣은 내용을 모두 비우는 버튼(`pressWordmark`, 손으로 이은 입금이 있으면 확인 한 번)이었다. ADR-0004 2.2·6절은 워드마크를 서버 컴포넌트 `SiteHeader` 의 `/` 링크로 정했고 이 동작을 어떻게 할지는 적지 않았다. REQ-006 은 1~3차 동작을 그대로 두라고 한다. 1~3차 AC·TC 와 인수 시험에 이 동작을 보는 것이 없어 이 계획은 ADR 대로 링크로 짓고 `pressWordmark` 함수와 단위 시험은 남겼다(TASK-1 2절). 동작을 남겨야 하면 ADR 6절 `SiteHeader` 시그니처를 바꾸는 CR 이 먼저다.
- 열린 점(설정): `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다. 사람이 확인할 것: ADR-0004 N절대로 `gates` 가 7절 필수 네 명령과 같고(`build.command` 가 설치를 겸해 첫 줄) 인수 시험을 돌리지 않는지, `test_report` 칸이 `apps/web/test-report.json` 인지, `tc_runners` 가 인수 시험을 Firestore 에뮬레이터로 감싸는지(`wrap`, 등록부 3절), `allowlist` 가 `npx firebase-tools emulators:exec:*`·`seo_static.py`·`ui_lint.py`·`web_shot.py` 를 받는지. 3차 에픽이 같은 설정으로 끝까지 돌았다.
- 열린 점(설정): 테스트 계획 N절대로 Product `pipeline.yaml` 의 `trace.test_roots` 가 `["apps/web/e2e/", "apps/web/test/acceptance/"]` 여야 S4b 의 TC 앵커가 잡힌다(1~3차와 같은 요청). 이 세션은 Product 에 쓰지 못한다.
- 열린 점(release.json): `adr` 칸이 임시 ID `ADR-9001` 이다. 승인된 결정은 `ADR-0004` 다. S6 전에 맞춘다.
- DESIGN.md 사본: brief 4.4 는 DESIGN.md 를 본문부터 옮겨 YAML `colors` 블록이 없다. 색 값은 본문 「Colors — 색 역할」·「대조 상태」 표에 모두 있어 `context/TASK-0a.md` 2절이 그 표를 ADR 6절 `ThemeToken` 이름으로 풀어 적었다. TBD 로 남긴 값은 없다.
- 입력 questions.md 에 열린 질문이 없고 직전 반복 findings 가 없다(1회차).
