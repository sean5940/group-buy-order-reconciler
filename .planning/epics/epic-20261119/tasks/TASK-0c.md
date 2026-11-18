<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261119
task-id: TASK-0c
deps: []
kind: scaffold
owner_function: infra
risk: low
decided-by: [ADR-0004]
input-docs:
  - .planning/epics/epic-20261119/brief.md
related:
  - .planning/epics/epic-20261119/context/TASK-0c.md
supersedes: null
superseded-by: null
---

# TASK-0c: CI job 이름을 ADR-0004 7절 체크(CIC-0016~0020)에 맞추기

## 1. 목적

CI 정의(`.github/workflows/ci.yml`)는 1~3차에서 이미 있고 명령도 ADR-0004 7절과 같다. 이 에픽의 CI 체크 CIC-0016~0020 이 job 이름 앞머리로 앵커되게(S4b `anchored-by`) job 이름만 ADR-0004 7절 꼴로 바꾼다.

- 연결되는 brief 능력: ADR-0004 7절
- 끝나면: 하네스가 job name 앞머리의 CIC-0016~0020 으로 이 job 정의를 읽어 로컬에서 돌리고, 필수 job 명령이 `ultra.config.json` 의 `gates` 와 같다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.github/workflows/ci.yml`
- job 이름: 새 ID 를 앞에, 옛 ID 를 괄호로 뒤에 둔다(ADR-0004 7절 머리말). `CIC-0016 (CIC-0011 CIC-0006 CIC-0001) lint`, `CIC-0017 (CIC-0012 CIC-0007 CIC-0002) typecheck`, `CIC-0018 (CIC-0013 CIC-0008 CIC-0003) test`, `CIC-0019 (CIC-0014 CIC-0009 CIC-0004) build`, `CIC-0020 (CIC-0015 CIC-0010 CIC-0005) acceptance`. job id(`lint`·`typecheck`·`test`·`build`·`acceptance`)는 그대로 둔다(ADR 7절 `job:` 칸이 `ci.yml#lint` 꼴이다).
- 명령은 ADR 7절 그대로이고 지금 파일과 같아 바꾸지 않는다: lint `npm --prefix apps/web run lint`, typecheck `npm --prefix apps/web run typecheck`, test `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json`, build `npm --prefix apps/web ci && npm --prefix apps/web run build`, acceptance `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"` 와 `if: always()` 리포트 업로드(artifact `ultra-acceptance-report`).
- 설치 단계도 그대로다: lint·typecheck·test·acceptance job 의 첫 `run:` 단계 `npm --prefix apps/web ci --prefer-offline`, build job 에는 준비 설치 단계가 없다.
- 머리 주석의 ADR·CIC 번호를 ADR-0004·CIC-0016~0020 으로 고친다. 트리거는 `workflow_dispatch` 하나뿐이다(GitHub Actions 로 돌리지 않는다).
- 명시적 제외: `ultra.config.json`(추적하지 않는 파일, 만들거나 고치지 않는다), 앱·시험 코드, `firebase.json`·`.tool-versions`(바꿀 것 없음. Java 21 은 이미 `.tool-versions` 에 있다).
- 건드리면 회귀 나는 것: 인수 시험 job 이 비필수인 것(job id 에 `acceptance` 가 든다), 업로드 단계의 `if: always()`, 필수 job 어디에도 `test:acceptance` 가 없는 것, `on:` 에 `pull_request`·`push` 가 없는 것.

## 3. 의존성

- 선행 task: 없음(파일 하나만 바꾸고 게이트가 도는 앱은 이미 있다)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: `grep -nE "name: CIC-00(16|17|18|19|20) \(CIC-001[1-5] CIC-00(06|07|08|09|10) CIC-000[1-5]\) (lint|typecheck|test|build|acceptance)$" .github/workflows/ci.yml` 가 다섯 줄을 내고, 다섯 줄이 2절에 적은 job 이름 다섯과 글자까지 같다.
- [ ] V2: 필수 job 의 테스트 명령이 ADR 7절과 `ultra.config.json` `gates` 와 같다: `grep -nF "npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json" .github/workflows/ci.yml ultra.config.json` 가 두 파일에서 각각 한 줄 이상을 내고, `grep -nF "npm --prefix apps/web ci && npm --prefix apps/web run build" .github/workflows/ci.yml` 가 한 줄을 낸다. `grep -n "test:acceptance" .github/workflows/ci.yml` 가 acceptance job 안의 한 줄만 낸다(필수 job 은 인수 시험을 돌리지 않는다. vitest `test` 스크립트의 `--exclude "test/acceptance/**" --exclude "e2e/**"` 가 `--exclude-tags acceptance` 와 같은 제외다).
- [ ] V3: `grep -c "npm --prefix apps/web ci --prefer-offline" .github/workflows/ci.yml` 가 4 다(build job 에는 준비 설치 단계가 없다).
- [ ] V4: `grep -nE "pull_request|^  push:" .github/workflows/ci.yml` 가 0줄이고 `grep -n "workflow_dispatch" .github/workflows/ci.yml` 가 한 줄이며, `grep -n "if: always()" .github/workflows/ci.yml` 와 `grep -n "ultra-acceptance-report" .github/workflows/ci.yml` 가 각각 한 줄이다.

## N. Notes

- stack_references: ~/.ai-config/references/infra/firebase-gcp.md, ~/.ai-config/references/infra/integrations.md
- 정본 사본: `context/TASK-0c.md`(ADR-0004 7절 전문, N절 로컬 게이트 맞춤, 지금 job 이름).
- `ultra.config.json` 이 워커 worktree 에 없으면 V2 의 대조는 Source 루트의 같은 파일로 한다. 어긋나면 고치지 말고 PR 본문에 적는다.
