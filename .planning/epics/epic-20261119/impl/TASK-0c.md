---
doc-type: impl
epic-key: epic-20261119
task-id: TASK-0c
created: 2026-11-19
status: done
---

# TASK-0c 구현 문서: CI job 이름을 ADR-0004 7절 꼴(CIC-0016~0020)로 바꾸기

## 판정 요약

- 지금 판정할 것: 없음. task 2절과 `context/TASK-0c.md` 의 ADR-0004 7절 원문대로 옮겼다.
- 미결 사안: 없음.
- 작은 변경 예외: 바꾼 파일이 하나고 batch 가 하나라서 impl-plan·impl-worker subagent 없이 무인 워커 세션이 직접 구현했다.
- ADR-0004 N절은 Source `ultra.config.json` 의 `test_report` 칸이 비어 있으면 `apps/web/test-report.json` 으로 채우라고 적었다. task 2절이 `ultra.config.json` 을 범위에서 뺐으므로 고치지 않았다. 지금 그 파일에는 `test_report` 키가 없다.

## 1. 영향 파일

| 파일 | 변경 |
|---|---|
| `.github/workflows/ci.yml` | job name 다섯을 `CIC-0016 (CIC-0011 CIC-0006 CIC-0001) lint` 꼴로 바꿨다. 머리 주석의 ADR·CIC 번호를 ADR-0004·CIC-0016~0020 으로 고치고 3차 ID 를 옛 ID 목록에 더했다 |

## 2. 설계 메모

- job id(`lint`·`typecheck`·`test`·`build`·`acceptance`)는 그대로 두었다. ADR 7절 `job:` 칸이 `ci.yml#lint` 꼴이다.
- 명령과 설치 단계는 하나도 바꾸지 않았다. 지금 파일이 이미 ADR-0004 7절 명령과 같았다.
- build job 의 "게이트 명령이 npm ci 를 품는다(ADR-0003 2.9)" 주석은 그대로 두었다. ADR-0004 7절도 같은 근거로 ADR-0003 2.9절을 가리킨다.
- 트리거는 `workflow_dispatch` 하나 그대로다. 인수 시험 job 의 `if: always()` 업로드 단계와 artifact 이름 `ultra-acceptance-report` 도 그대로다.

## 3. 검증 매핑

| V | 확인 방법 | 결과 |
|---|---|---|
| V1 | `name: CIC-00(16\|17\|18\|19\|20) \(CIC-001[1-5] CIC-00(06\|07\|08\|09\|10) CIC-000[1-5]\) (lint\|typecheck\|test\|build\|acceptance)$` 를 ci.yml 에서 찾음 | 다섯 줄(15·25·35·45·55행). task 2절 이름 다섯과 글자까지 같다 |
| V2 | 테스트 명령을 ci.yml·Source 루트 `ultra.config.json` 에서, build 명령과 `test:acceptance` 를 ci.yml 에서 찾음 | ci.yml 42행·`ultra.config.json` 14행. build 는 ci.yml 51행 한 줄. `test:acceptance` 는 acceptance job 62행 한 줄 |
| V3 | `npm --prefix apps/web ci --prefer-offline` 개수 | 4(20·30·40·60행. build job 에는 없다) |
| V4 | `pull_request\|^  push:`, `workflow_dispatch`, `if: always()`, `ultra-acceptance-report` | 0줄, 한 줄(11행), 한 줄(64행), 한 줄(67행) |

`ultra.config.json` 은 추적하지 않는 파일이라 워커 worktree 에 없다. V2 대조는 Source 루트 파일로 했다(task Notes). 게이트 네 줄(10~14행)이 ADR-0004 N절이 적은 명령 넷과 같다.

## 6. 자가검증 기록

| batch | 테스트 | 게이트 | 비고 |
|---|---|---|---|
| 1 | 없음(CI 정의 파일 하나만 바꿨다. 코드 시험 대상이 없다) | `GATE_VERIFY_RESULT=green checks=4` | build(설치 포함)·lint·typecheck·test 모두 통과. `tests=unset`(설정에 `test_report` 키가 없다) |
