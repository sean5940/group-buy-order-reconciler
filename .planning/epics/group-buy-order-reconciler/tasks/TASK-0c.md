<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: blocked
epic-key: group-buy-order-reconciler
task-id: TASK-0c
deps: [TASK-0a]
kind: scaffold
owner_function: infra
risk: low
decided-by: [ADR-0001]
input-docs:
  - .planning/epics/group-buy-order-reconciler/brief.md
related:
  - .planning/epics/group-buy-order-reconciler/context/TASK-0c.md
supersedes: null
superseded-by: null
---

# TASK-0c: CI 골격(.github/workflows/ci.yml)과 Firebase 설정(firebase.json)

## 1. 목적

대상 저장소에 CI 가 없다. ADR-0001 7절 CI 체크 다섯(CIC-0001~0005)을 job 으로 적은 workflow 파일 하나를 만든다. GitHub Actions 로 돌리지 않고 하네스가 필수 job 을 워커 머신에서 돌릴 때 읽는 job 정의다(ADR-0049). 인프라 소유 파일인 `firebase.json` 도 이 task 가 한 번에 만든다. 인수 시험(CIC-0005)의 Firestore 에뮬레이터와 보안 규칙 파일 위치가 이 파일에 있다.

- 연결되는 brief 능력: ADR-0001 2절(사전 등록·보안 규칙)·7절 CI 체크, 연동 등록부 3절 「Firestore 에뮬레이터」
- 끝나면: 하네스가 job name 앞머리의 CIC-ID 로 필수 체크 넷을 로컬에서 돌리고 인수 시험 job 은 비필수로 둔다. `emulators:exec --only firestore` 가 이 저장소에서 `firestore.rules` 를 읽어 에뮬레이터를 띄운다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.github/workflows/ci.yml`, 저장소 루트 `firebase.json`
- `ci.yml`:
  - `on:` 은 `workflow_dispatch` 만 둔다. `pull_request`·`push` 를 넣지 않는다.
  - job 다섯. job id 와 name 은 아래와 같다. 각 job 의 `run:` 은 저장소 루트에서 macOS 워커 머신이 그대로 돌릴 명령이고 먼저 `npm --prefix apps/web ci` 를 돈다. Node 판은 `uses: actions/setup-node` 대신 `apps/web/.nvmrc`(TASK-0a)를 따른다.
    - `lint`, name `CIC-0001 lint`: `npm --prefix apps/web run lint`
    - `typecheck`, name `CIC-0002 typecheck`: `npm --prefix apps/web run typecheck`
    - `test`, name `CIC-0003 test`: `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json`
    - `build`, name `CIC-0004 build`: `npm --prefix apps/web run build`
    - `acceptance`, name `CIC-0005 acceptance`(비필수): `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`. 다음 단계 `if: always()` 의 `actions/upload-artifact` 로 artifact `ultra-acceptance-report` 에 `apps/web/acceptance-report.json` 과 `apps/web/playwright-report.json` 을 함께 올린다(테스트 계획 4절·N절). Java 21 은 `.tool-versions` 가 준다(TASK-0d).
  - 시크릿·서명 키·`GA4_MEASUREMENT_ID` 를 workflow 에 넣지 않는다.
- `firebase.json`(이 task 뒤로 다른 task 는 고치지 않는다):
  - `"firestore": { "rules": "firestore.rules" }`. 규칙 파일 `firestore.rules` 는 TASK-0a 가 모두 막는 스텁으로 만들고 TASK-2 가 실제 규칙으로 채운다. 이 task 는 그 파일을 만들지 않는다.
  - `"emulators": { "firestore": { "host": "127.0.0.1", "port": 8080 }, "ui": { "enabled": false }, "singleProjectMode": true }`.
  - `hosting` 절은 넣지 않는다(S6 배포 몫).
- 명시적 제외: `ultra.config.json`(추적하지 않는 파일이고 S4a 가 이미 썼다. 고치지 않는다), `firestore.rules`, `apps/web/` 안 파일, `.tool-versions`·`.gitignore`(TASK-0d).
- 건드리면 회귀 나는 것: 없음(새 저장소). `apps/web/package.json` 의 scripts 는 TASK-0a 가 정한다. 이 task 의 job 명령은 ADR-0001 7절 글자를 그대로 옮긴다.

## 3. 의존성

- 선행 task: TASK-0a(앱 `apps/web` 이 있어야 게이트와 로컬 CI job 이 돈다. 게이트 다섯 줄과 job 의 `run:` 이 모두 `npm --prefix apps/web ...` 라서 앱이 없으면 이 task 의 PR 이 게이트 red 로 막힌다. job 명령이 실제로 도는지는 TASK-0a 의 V1·V2 가 본다. `firestore.rules` 스텁도 TASK-0a 가 만든다)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: `.github/workflows/ci.yml` 의 `on:` 아래 키가 `workflow_dispatch` 하나뿐이다(`grep -nE "^\s+(pull_request|push):" .github/workflows/ci.yml` 결과 0줄).
- [ ] V2: 필수 job 넷의 `run:` 명령이 ADR-0001 7절 CIC-0001~0004 명령과 글자까지 같고, 같은 명령이 저장소 루트 `ultra.config.json` 의 `gates` 에도 있다(`npm --prefix apps/web run lint`, `npm --prefix apps/web run typecheck`, `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json`, `npm --prefix apps/web run build`. 각 명령을 `grep -nF` 로 두 파일에서 찾는다. 줄 순서는 보지 않는다). 테스트 job 명령이 `test` 스크립트(`--exclude "test/acceptance/**" --exclude "e2e/**"`)를 거쳐 인수 시험을 돌리지 않는다.
- [ ] V3: job name 이 `CIC-0001 lint`·`CIC-0002 typecheck`·`CIC-0003 test`·`CIC-0004 build`·`CIC-0005 acceptance` 로 시작하고 인수 시험 job id 에 `acceptance` 가 든다(필수 체크에서 빠진다).
- [ ] V4: acceptance job 의 업로드 단계가 `if: always()` 이고 artifact 이름이 `ultra-acceptance-report`, 경로에 `apps/web/acceptance-report.json` 과 `apps/web/playwright-report.json` 이 모두 있다.
- [ ] V5: `python3 -c "import json; d=json.load(open('firebase.json')); assert d['firestore']=={'rules':'firestore.rules'}; e=d['emulators']; assert e['firestore']=={'host':'127.0.0.1','port':8080} and e['ui']['enabled'] is False and e['singleProjectMode'] is True; assert 'hosting' not in d"` 가 종료 코드 0 이다.

## N. Notes

- stack_references: ~/.ai-config/references/infra/firebase-gcp.md, ~/.ai-config/references/infra/integrations.md
- 정본 사본: `context/TASK-0c.md`(ADR-0001 7절 원문, ADR-0001 2절 사전 등록 줄, 테스트 계획 4절 리포트 줄, 등록부 3절).
- 인수 시험 job 명령은 ADR 그대로 에뮬레이터로 감싼다. 같은 감싸기를 `ultra.config.json` 의 `tc_runners.wrap` 이 쓴다.
- 지난 계획(반복 1)은 `firebase.json` 을 QA task TASK-0d 와 엔지니어 task TASK-2 에 나눠 맡겼다. Product `pipeline.yaml` 이 `firebase.json` 을 인프라 소유로 두어 S4a 게이트가 `task_path_foreign` 으로 막아서 이 task 로 모았다.

### blocked 사유 (2026-11-16)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #1 (https://github.com/sean5940/group-buy-order-reconciler/pull/1) · head eecea45 · 게이트: GATE_VERIFY_RESULT=red checks=5 sha=eecea45 tree=e50938752483b4e8c6346d6cf9c77cbc614327ba tests=unset · 실패: gate: npm --prefix apps/web ci --prefer-offline, gate: npm --prefix apps/web run lint, gate: npm --prefix apps/web run typecheck, gate: npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json, gate: npm --prefix apps/web ci && npm --prefix apps/web run bu… · 검증: ultra_verify (2026-11-16)
