---
doc-type: impl
epic-key: group-buy-order-reconciler-i2
task-id: TASK-0c
created: 2026-11-17
status: done
---

# TASK-0c 구현 문서: CI job 이름과 명령을 ADR-0002 7절에 맞추기

## 판정 요약

- 지금 판정할 것: 없음. task 2절과 `context/TASK-0c.md` 의 ADR-0002 7절 원문대로 옮겼다.
- 작은 변경 예외: 바꾼 파일이 하나고 batch 가 하나라서 impl-plan·impl-worker subagent 없이 무인 워커 세션이 직접 구현했다.
- build job 에도 설치 단계(`npm --prefix apps/web ci --prefer-offline`)를 남겼다. ADR 7절 머리말이 "job 마다 첫 단계에서 설치" 라고 적었고 task 2절은 build 명령이 `npm ci` 를 함께 담는다고만 했다. 설치를 한 번 더 도는 것 말고는 결과가 같다.
- ADR-0002 N절은 Source `ultra.config.json` 의 `test_report` 칸을 `apps/web/test-report.json` 으로 채우라고 적었다. task 2절이 `ultra.config.json` 을 범위에서 뺐으므로 고치지 않았다. 게이트 래퍼도 `tests=unset` 으로 테스트 수를 세지 않았다.

## 1. 영향 파일

| 파일 | 변경 |
|---|---|
| `.github/workflows/ci.yml` | job name 다섯을 `CIC-0006 (CIC-0001) lint` 꼴로 바꿨다. 설치 단계를 `npm --prefix apps/web ci --prefer-offline` 으로, build 단계를 `npm --prefix apps/web ci && npm --prefix apps/web run build` 로 바꿨다. 머리 주석의 ADR·CIC 번호를 ADR-0002 로 고쳤다 |

## 2. 설계 메모

- job id(`lint`·`typecheck`·`test`·`build`·`acceptance`)는 그대로 두었다. ADR 7절 `job:` 칸이 `ci.yml#lint` 꼴이다.
- 트리거는 `workflow_dispatch` 하나 그대로다. 인수 시험 job 의 `if: always()` 업로드 단계와 artifact 이름 `ultra-acceptance-report` 도 그대로다.
- typecheck 단계 이름만 `next typegen && tsc --noEmit` 로 바꿨다. 명령은 `npm --prefix apps/web run typecheck` 그대로다.

## 3. 검증 매핑

| V | 확인 방법 | 결과 |
|---|---|---|
| V1 | `name: CIC-00(06\|07\|08\|09\|10) \(CIC-000[1-5]\) (lint\|typecheck\|test\|build\|acceptance)$` 를 ci.yml 에서 찾음 | 다섯 줄(14·24·34·44·55행) |
| V2 | 테스트 명령을 ci.yml·Source 루트 `ultra.config.json` 에서, build 명령을 ci.yml 에서 찾음 | ci.yml 41행·`ultra.config.json` 13행, build 는 ci.yml 51행. `test:acceptance` 는 acceptance job(62행)에만 있다 |
| V3 | `pull_request\|^  push:` 와 `workflow_dispatch` | 0줄, 한 줄(10행) |
| V4 | `if: always()` 와 `ultra-acceptance-report` | 각 한 줄(64행·67행) |

`ultra.config.json` 은 워커 worktree 에 없어서 V2 대조는 Source 루트 파일로 했다(task Notes).

## 6. 자가검증 기록

| batch | 테스트 | 게이트 | 비고 |
|---|---|---|---|
| 1 | 없음(CI 정의 파일 하나만 바꿨다. 코드 시험 대상이 없다) | `GATE_VERIFY_RESULT=green checks=5 sha=1cbf73a` | 설치·lint·typecheck·test·build 모두 통과. `tests=unset`(설정에 `test_report` 키가 없다) |
