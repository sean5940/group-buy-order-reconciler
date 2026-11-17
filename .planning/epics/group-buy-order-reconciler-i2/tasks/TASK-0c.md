<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: group-buy-order-reconciler-i2
task-id: TASK-0c
deps: []
kind: scaffold
owner_function: infra
risk: low
decided-by: [ADR-0002]
input-docs:
  - .planning/epics/group-buy-order-reconciler-i2/brief.md
related:
  - .planning/epics/group-buy-order-reconciler-i2/context/TASK-0c.md
supersedes: null
superseded-by: null
---

# TASK-0c: CI job 정의를 ADR-0002 7절 체크(CIC-0006~0010)에 맞추기

## 1. 목적

CI 정의(`.github/workflows/ci.yml`)는 1차에서 이미 있다. 이 에픽의 CI 체크 CIC-0006~0010 이 job 이름 앞머리로 앵커되게(S4b `anchored-by`) job 이름과 명령을 ADR-0002 7절에 맞춘다.

- 연결되는 brief 능력: ADR-0002 7절
- 끝나면: 하네스가 job name 앞머리의 CIC-0006~0010 으로 이 job 정의를 읽어 로컬에서 돌리고, 필수 job 명령이 `ultra.config.json` 의 `gates` 와 같다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.github/workflows/ci.yml`
- job 이름: 새 ID 를 앞에, 1차 ID 를 괄호로 뒤에 둔다. `lint` → `CIC-0006 (CIC-0001) lint`, `typecheck` → `CIC-0007 (CIC-0002) typecheck`, `test` → `CIC-0008 (CIC-0003) test`, `build` → `CIC-0009 (CIC-0004) build`, `acceptance` → `CIC-0010 (CIC-0005) acceptance`. job id 는 그대로 둔다(ADR 7절 `job:` 칸이 `ci.yml#lint` 꼴이다).
- 명령(ADR 7절 그대로, `run:` 단계): lint `npm --prefix apps/web run lint`, typecheck `npm --prefix apps/web run typecheck`, test `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json`, build `npm --prefix apps/web ci && npm --prefix apps/web run build`, acceptance `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 와 `if: always()` 리포트 업로드(artifact `ultra-acceptance-report`, `apps/web/acceptance-report.json`·`apps/web/playwright-report.json`).
- job 마다 첫 `run:` 단계는 설치 `npm --prefix apps/web ci --prefer-offline` 이다(ADR 7절 머리말). build job 은 명령 자체가 `npm ci` 를 담는다.
- 트리거는 `workflow_dispatch` 하나뿐이다(ADR-0049, GitHub Actions 로 돌리지 않는다). 머리 주석의 CIC 번호를 ADR-0002 로 고친다.
- 명시적 제외: `ultra.config.json`(추적하지 않는 파일, 고치지 않는다), 앱·시험 코드, `firebase.json`·`.tool-versions`(바꿀 것 없음).
- 건드리면 회귀 나는 것: 인수 시험 job 이 비필수인 것(job id 에 `acceptance` 가 든다), 업로드 단계의 `if: always()`.

## 3. 의존성

- 선행 task: 없음(파일 하나만 바꾸고 게이트가 도는 앱은 1차에서 이미 있다)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: `grep -nE "name: CIC-00(06|07|08|09|10) \(CIC-000[1-5]\) (lint|typecheck|test|build|acceptance)$" .github/workflows/ci.yml` 가 다섯 줄을 낸다.
- [ ] V2: 필수 job 의 테스트 명령이 ADR 7절과 `ultra.config.json` `gates` 와 같다: `grep -nF "npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json" .github/workflows/ci.yml ultra.config.json` 가 두 파일에서 각각 한 줄 이상을 내고, `grep -nF "npm --prefix apps/web ci && npm --prefix apps/web run build" .github/workflows/ci.yml` 가 한 줄을 낸다. 어느 필수 job 의 `run:` 에도 `test:acceptance` 가 없다(그 명령은 `acceptance` job 에만 있다).
- [ ] V3: `grep -nE "pull_request|^  push:" .github/workflows/ci.yml` 가 0줄이고 `grep -n "workflow_dispatch" .github/workflows/ci.yml` 가 한 줄이다.
- [ ] V4: `grep -n "if: always()" .github/workflows/ci.yml` 가 한 줄이고 `grep -n "ultra-acceptance-report" .github/workflows/ci.yml` 가 한 줄이다.

## N. Notes

- stack_references: ~/.ai-config/references/infra/firebase-gcp.md
- 정본 사본: `context/TASK-0c.md`(ADR-0002 7절과 N절 로컬 게이트 맞춤).
- `ultra.config.json` 이 워커 worktree 에 없으면 V2 의 대조는 Source 루트의 같은 파일로 한다. 어긋나면 고치지 말고 PR 본문에 적는다.
