<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: group-buy-order-reconciler
task-id: TASK-0d
deps: []
kind: scaffold
owner_function: qa
risk: low
input-docs:
  - .planning/epics/group-buy-order-reconciler/brief.md
related:
  - .planning/epics/group-buy-order-reconciler/context/TASK-0d.md
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 시험 실행 환경(Java 21·무시 목록)

## 1. 목적

인수 시험(모두 Playwright integration TC)이 Firestore 에뮬레이터 안에서 돌 수 있게 저장소 루트의 런타임 판과 무시 목록을 먼저 깐다. 인수 시험을 쓰는 TASK-0a 가 이 task 에 기댄다. 에뮬레이터 설정 `firebase.json` 은 인프라 소유라 TASK-0c 가 만든다.

- 연결되는 brief 능력: 테스트 계획 4절 실행 환경, ADR-0001 7절 CIC-0005, 연동 등록부 3절 「Firestore 에뮬레이터」
- 끝나면: 저장소 루트에서 asdf 가 Java 21 을 고르고, 에뮬레이터·시험이 남기는 파일이 `git status` 에 나오지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 저장소 루트 `.tool-versions`, `.gitignore`
- `.tool-versions`: `java zulu-21.54.109` 한 줄(asdf 에 설치돼 있다. 워커 머신 기본 Java 는 17 이라 firebase-tools 15 가 돌지 않는다).
- `.gitignore`: `node_modules/`, `apps/web/.next/`, `apps/web/out/`, `firestore-debug.log`, `*-debug.log`, `apps/web/test-report.json`, `apps/web/acceptance-report.json`, `apps/web/playwright-report.json`, `apps/web/test-results/`, `apps/web/playwright-report/`. `firestore-debug.log` 가 빠지면 검증 worktree 에 추적 안 된 파일이 남는다(등록부 3절).
- 명시적 제외: `firebase.json`(인프라 소유, TASK-0c), `apps/web/` 아래 파일(앱·시험·Playwright 설정은 TASK-0a), CI workflow(TASK-0c), `ultra.config.json`(S4a 가 이미 썼다. 고치지 않는다).
- 건드리면 회귀 나는 것: 없음(새 저장소).

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: asdf 의 `java zulu-21.54.109`

## 4. 검증 기준

- [ ] V1: 저장소 루트에서 `java -version` 출력에 `21.` 이 든다(`.tool-versions` 가 asdf 로 Java 21 을 고른다).
- [ ] V2: `grep -nx "java zulu-21.54.109" .tool-versions` 가 한 줄을 낸다.
- [ ] V3: `grep -nxE "firestore-debug.log|apps/web/out/|apps/web/playwright-report.json|apps/web/acceptance-report.json|apps/web/test-report.json|node_modules/" .gitignore` 가 여섯 줄을 낸다.

## N. Notes

- stack_references: ~/.ai-config/references/infra/firebase-gcp.md, ~/.ai-config/references/infra/integrations.md
- 정본 사본: `context/TASK-0d.md`(테스트 계획 4절, ADR-0001 7절 CIC-0005, 등록부 3절).
- 에뮬레이터가 실제로 Java 21 로 뜨고 `firestore-debug.log` 가 무시되는지는 `firebase.json`(TASK-0c)과 앱(TASK-0a)이 모두 있어야 돌릴 수 있어 TASK-0a 의 V3·V7 이 확인한다.
- lite 에서 TASK-0a 가 인수 시험을 쓰므로 full 경로의 TASK-0b 처럼 TASK-0a 가 이 task 에 기댄다.
