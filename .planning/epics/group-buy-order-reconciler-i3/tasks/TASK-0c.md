<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: group-buy-order-reconciler-i3
task-id: TASK-0c
deps: []
kind: scaffold
owner_function: infra
risk: low
decided-by: [ADR-0003]
input-docs:
  - .planning/epics/group-buy-order-reconciler-i3/brief.md
related:
  - .planning/epics/group-buy-order-reconciler-i3/context/TASK-0c.md
supersedes: null
superseded-by: null
---

# TASK-0c: CI job 정의를 ADR-0003 7절 체크(CIC-0011~0015)에 맞추기

## 1. 목적

CI 정의(`.github/workflows/ci.yml`)는 1·2차에서 이미 있다. 이 에픽의 CI 체크 CIC-0011~0015 가 job 이름 앞머리로 앵커되게(S4b `anchored-by`) job 이름을 ADR-0003 7절 꼴로 바꾸고, 2차 발견(TASK-0c PR #12)인 build job 의 설치 중복을 없앤다.

- 연결되는 brief 능력: ADR-0003 2.9(CI build job 설치 중복)·7절
- 끝나면: 하네스가 job name 앞머리의 CIC-0011~0015 로 이 job 정의를 읽어 로컬에서 돌리고, 필수 job 명령이 `ultra.config.json` 의 `gates` 와 같다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.github/workflows/ci.yml`
- job 이름: 새 ID 를 앞에, 옛 ID 를 괄호로 뒤에 둔다(ADR-0003 7절 머리말). `CIC-0011 (CIC-0006 CIC-0001) lint`, `CIC-0012 (CIC-0007 CIC-0002) typecheck`, `CIC-0013 (CIC-0008 CIC-0003) test`, `CIC-0014 (CIC-0009 CIC-0004) build`, `CIC-0015 (CIC-0010 CIC-0005) acceptance`. job id(`lint`·`typecheck`·`test`·`build`·`acceptance`)는 그대로 둔다(ADR 7절 `job:` 칸이 `ci.yml#lint` 꼴이다).
- 명령은 ADR 7절 그대로이고 지금 파일과 같다: lint `npm --prefix apps/web run lint`, typecheck `npm --prefix apps/web run typecheck`, test `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json`, build `npm --prefix apps/web ci && npm --prefix apps/web run build`, acceptance `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 와 `if: always()` 리포트 업로드(artifact `ultra-acceptance-report`).
- 설치 단계: lint·typecheck·test·acceptance job 은 첫 `run:` 단계 `npm --prefix apps/web ci --prefer-offline` 을 그대로 둔다. build job 은 그 준비 단계를 지운다(게이트 명령이 설치를 품는다, ADR-0003 2.9).
- 머리 주석의 ADR·CIC 번호를 ADR-0003·CIC-0011~0015 로 고친다. 트리거는 `workflow_dispatch` 하나뿐이다(ADR-0049).
- 명시적 제외: `ultra.config.json`(추적하지 않는 파일, 고치지 않는다), 앱·시험 코드, `firebase.json`·`.tool-versions`(바꿀 것 없음).
- 건드리면 회귀 나는 것: 인수 시험 job 이 비필수인 것(job id 에 `acceptance` 가 든다), 업로드 단계의 `if: always()`, 필수 job 어디에도 `test:acceptance` 가 없는 것.

## 3. 의존성

- 선행 task: 없음(파일 하나만 바꾸고 게이트가 도는 앱은 이미 있다)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: `grep -nE "name: CIC-001[1-5] \(CIC-00(06|07|08|09|10) CIC-000[1-5]\) (lint|typecheck|test|build|acceptance)$" .github/workflows/ci.yml` 가 다섯 줄을 낸다.
- [ ] V2: 필수 job 의 테스트 명령이 ADR 7절과 `ultra.config.json` `gates` 와 같다: `grep -nF "npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json" .github/workflows/ci.yml ultra.config.json` 가 두 파일에서 각각 한 줄 이상을 내고, `grep -nF "npm --prefix apps/web ci && npm --prefix apps/web run build" .github/workflows/ci.yml` 가 한 줄을 낸다. `grep -n "test:acceptance" .github/workflows/ci.yml` 가 acceptance job 안의 한 줄만 낸다.
- [ ] V3: `grep -c "npm --prefix apps/web ci --prefer-offline" .github/workflows/ci.yml` 가 4 다(build job 에는 준비 설치 단계가 없다).
- [ ] V4: `grep -nE "pull_request|^  push:" .github/workflows/ci.yml` 가 0줄이고 `grep -n "workflow_dispatch" .github/workflows/ci.yml` 가 한 줄이며, `grep -n "if: always()" .github/workflows/ci.yml` 와 `grep -n "ultra-acceptance-report" .github/workflows/ci.yml` 가 각각 한 줄이다.

## N. Notes

- stack_references: ~/.ai-config/references/infra/firebase-gcp.md
- 정본 사본: `context/TASK-0c.md`(ADR-0003 2.9 첫 항목, 7절, N절 로컬 게이트 맞춤).
- `ultra.config.json` 이 워커 worktree 에 없으면 V2 의 대조는 Source 루트의 같은 파일로 한다. 어긋나면 고치지 말고 PR 본문에 적는다.
