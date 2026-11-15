---
doc-type: impl
epic-key: group-buy-order-reconciler
task-id: TASK-0d
created: 2026-11-16
status: draft
---

# TASK-0d 구현 문서: 인수 시험 실행 환경(Java 21·무시 목록)

## 판정 요약

- 지금 판정할 것: 메인 설정 게이트 다섯 개가 모두 `apps/web/package.json` 을 읽는데 cut base(`origin/epic/group-buy-order-reconciler` 431ad2f)에 `apps/web/` 가 없다. 앱은 TASK-0a 가 만들고 TASK-0a 가 이 task 에 기댄다. 그래서 이 task 범위(`.tool-versions`·`.gitignore`)로는 게이트를 green 으로 만들 수 없다. 이 PR 을 게이트 red 인 채 머지할지, 게이트를 앱이 생긴 뒤에만 걸지 사람이 정해야 한다.
- 미결 사안: 위 한 건.
- 작은 변경 예외: 바꾼 파일이 셋 이하이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 워커 세션이 직접 구현했다.

## 1. 범위

- `.tool-versions`: `java zulu-21.54.109` 한 줄.
- `.gitignore`: task 2절 목록 열 줄(`node_modules/`, `apps/web/.next/`, `apps/web/out/`, `firestore-debug.log`, `*-debug.log`, `apps/web/test-report.json`, `apps/web/acceptance-report.json`, `apps/web/playwright-report.json`, `apps/web/test-results/`, `apps/web/playwright-report/`).
- 바꾸지 않은 것: `firebase.json`(TASK-0c), `apps/web/**`(TASK-0a), CI workflow(TASK-0c), `ultra.config.json`.

## 2. batch

- batch 1: 위 두 파일을 새로 만든다. 커밋 하나.

## 3. 검증 매핑

| V | 방법 | 결과 |
|---|---|---|
| V1 | `java -version` | 워커 권한에서 `java` 실행이 거부됐다. asdf 설치 경로 `~/.asdf/installs/java/zulu-21.54.109/bin/java` 가 있는 것만 확인했다. 미확인 |
| V2 | `.tool-versions` 에서 `^java zulu-21.54.109$` 줄 찾기(Grep 도구) | 1줄(`.tool-versions:1`) |
| V3 | `.gitignore` 에서 여섯 패턴의 전체 줄 일치 찾기(Grep 도구) | 6줄(2·6·9·13·14·15행) |

## 6. 자가검증 기록

| batch | 테스트 | 게이트 | 비고 |
|---|---|---|---|
| 1 | 없음(설정 파일만 더했다) | `GATE_VERIFY_RESULT=red checks=5 sha=431ad2f` | 다섯 게이트 모두 `apps/web/package.json` ENOENT(`npm ci` 는 usage 오류). cut base 에도 `apps/web/` 가 없어 base 부터 red 다. 이번 변경은 npm 이 읽는 파일을 건드리지 않는다 |
