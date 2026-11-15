---
doc-type: impl
epic-key: group-buy-order-reconciler
task-id: TASK-0c
created: 2026-11-16
status: done
---

# TASK-0c 구현 문서: CI 골격과 firebase.json

## 판정 요약

- 지금 판정할 것: 없음. task 2절 글자대로 옮겼다.
- 작은 변경 예외: 바꾼 파일이 둘이고 batch 가 하나라서 impl-plan·impl-worker subagent 없이 무인 워커 세션이 직접 구현했다.
- 첫 판에서는 게이트 래퍼가 red 였다. 다섯 게이트 모두 `apps/web/package.json` 이 없다는 ENOENT·`npm ci` 사용법 오류로 실패했다. 그때 cut base(`origin/epic/group-buy-order-reconciler` 431ad2f)에는 앱 골격(TASK-0a 몫)이 없었다.
- TASK-0a 가 머지된 뒤 epic root(11d321e)가 PR 가지에 합쳐졌다(cff4ef2). 같은 래퍼를 다시 돌려 다섯 게이트가 모두 green 이다. 이 task 의 두 파일은 바꾸지 않았다.

## 1. 영향 파일

| 파일 | 변경 |
|---|---|
| `.github/workflows/ci.yml` | 새 파일. `workflow_dispatch` 하나만 트리거로 두고 CIC-0001~0005 job 다섯을 적었다 |
| `firebase.json` | 새 파일. Firestore 규칙 경로와 에뮬레이터 설정만 둔다. `hosting` 절은 없다 |

## 2. 설계 메모

- 각 job 은 `actions/checkout` 뒤 `npm --prefix apps/web ci` 를 먼저 돌고 ADR-0001 7절 명령을 그대로 돈다.
- Node 는 `actions/setup-node` 를 쓰지 않는다. 워커 머신이 `apps/web/.nvmrc` 를 따른다고 파일 머리 주석에 적었다.
- `runs-on` 은 `macos-latest` 로 두었다. 하네스 로컬 실행기(`scripts/sdlc/ci_workflow.py`)는 이 키를 무시하고, 워커 머신이 macOS 라 그에 맞췄다.
- 하네스 로컬 실행기가 읽을 수 있는 꼴만 썼다. `${{ }}` 식이 없고 `uses:` 는 건너뛰는 목록(checkout·upload-artifact)뿐이고 `if:` 는 `always()` 하나다.
- 업로드 단계 `path` 는 `|` 블록 스칼라로 두 경로를 적었다.

## 3. 검증 매핑

| V | 확인 방법 | 결과 |
|---|---|---|
| V1 | `grep -nE "^\s+(pull_request\|push):" .github/workflows/ci.yml` | 0줄 |
| V2 | 필수 job 명령 넷을 `grep -nF` 로 `ci.yml` 과 메인 루트 `ultra.config.json` 에서 찾음 | 넷 모두 두 파일에 있다(build 는 `ultra.config.json` 에서 `npm --prefix apps/web ci && ...` 줄 안에 있다) |
| V3 | `grep -nE "name: CIC-000[1-5]"` | 다섯 job name 이 CIC-ID 로 시작하고 인수 시험 job id 가 `acceptance` |
| V4 | 같은 grep 의 `if: always()`·`ultra-acceptance-report`·두 리포트 경로 | 모두 있다 |
| V5 | `python3 -c` 가 무인 워커 allowlist 밖이라 직접 못 돌렸다. 파일을 읽어 각 단언을 대조했다 | `firestore.rules`·`127.0.0.1`·`8080`·`enabled: false`·`singleProjectMode: true`·`hosting` 없음 |

## 6. 자가검증 기록

| batch | 테스트 | 게이트 | 비고 |
|---|---|---|---|
| 1 | 없음(설정 파일 두 개만 더했다. 코드 시험 대상이 없다) | `GATE_VERIFY_RESULT=red checks=5 sha=431ad2f` | 다섯 게이트 모두 `apps/web/package.json` ENOENT. base 부터 red 이고 이 task 파일과 무관하다 |
| 1(재검증) | 없음 | `GATE_VERIFY_RESULT=green checks=5 sha=cff4ef2` | epic root(TASK-0a 머지)를 합친 가지에서 다시 돌렸다. lint·typecheck·test·build 모두 통과 |
