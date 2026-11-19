<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261119
task-id: TASK-0m
deps: [TASK-0a, TASK-0c, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/epic-20261119/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0m: 진입 웨이브 머지 게이트

## 1. 목적

진입 웨이브(TASK-0a·TASK-0c·TASK-0d)의 PR 이 모두 에픽 루트에 머지된 뒤에만 구현 웨이브가 시작되게 한다. 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다.

- 연결되는 brief 능력: 해당 없음(진행 관문)
- 끝나면: 구현 task 가 머지된 토큰·상수·인수 시험·CI 정의 위에서 돈다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음
- 명시적 제외: 코드·문서 변경 전부
- 건드리면 회귀 나는 것: 없음

## 3. 의존성

- 선행 task: TASK-0a, TASK-0c, TASK-0d
- 외부 자원·결정: 진입 웨이브 PR 머지(자동 머지 기본)

## 4. 검증 기준

- [ ] V1: TASK-0a·TASK-0c·TASK-0d 의 PR 이 모두 `epic/epic-20261119` 에 머지돼 있다(L0 가 머지 기록으로 확인한다).
- [ ] V2: 머지된 에픽 루트에서 테스트 실행 환경 잠금 기록이 만들어져 TC-epic-20261119-001~009 의 TC 별 시험 수가 얼려져 있다.

## N. Notes

_N/A_
