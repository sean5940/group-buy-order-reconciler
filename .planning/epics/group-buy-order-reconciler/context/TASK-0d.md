# TASK-0d 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0d 가 따르는 원문을 옮긴 사본이다. 사본마다 원본 경로와 입력 매니페스트의 해시를 적었다. 원문이 바뀌면 해시로 낡았는지 대조한다.

## 1. 테스트 계획 4절 실행 환경

- 원본: Product `epics/group-buy-order-reconciler/test-plan.md` 4절
- git_blob: 2f77dac998c804e400e57454bd68c37c32d7d82f

- 테스트 루트: Playwright 시험은 `apps/web/e2e/`, vitest 인수 시험은 `apps/web/test/acceptance/`, 표본 파일은 `apps/web/test/fixtures/` 다(ADR-0001 7절 CIC-0003·0005 의 제외 경로와 같다). 이 계획의 TC 는 모두 Playwright 라 `apps/web/e2e/*.spec.ts` 에 있고 테스트 이름 앞머리가 TC-ID 다. Product `pipeline.yaml` 의 `trace.test_roots` 는 지금 템플릿 기본값(`test/`·`integration_test/`)이라 `apps/web/e2e/`·`apps/web/test/acceptance/` 로 맞춰야 한다(N절).
- 실행: CIC-0005 명령(`npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`). `test:acceptance` 의 빌드는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 과 함께 `GA4_MEASUREMENT_ID=G-TESTTC0000`(시험용 가짜 값)을 넣는다. 측정 ID 가 비면 `track` 이 아무 일도 하지 않아 TC-007·009~012 의 이벤트를 관측할 수 없다. Playwright `webServer` 가 `apps/web/out/` 을 정적 서버로 띄운다(경로 `/`·`/pricing/`, `trailingSlash: true`).
- gtag 처리: TC 는 `https://www.googletagmanager.com/gtag/js*` 요청을 route 로 가로채 빈 스크립트를 돌려준다. 이벤트는 표준 gtag 큐 `window.dataLayer` 의 `['event', 이름, 매개변수]` 항목으로 관측한다. `track` 은 gtag 함수(`dataLayer.push(arguments)`)로 보내야 한다.
- 브라우저: Playwright Chromium 하나, 뷰포트 390×844. 시간대 `Asia/Seoul`, 로케일 `ko-KR`. 내려받기는 `acceptDownloads: true`.
- 도구 판: Node 는 `apps/web/.nvmrc`, Playwright·vitest 는 `apps/web/package-lock.json` 의 판, Java 는 `.tool-versions` 의 `zulu-21.54.109`(Firestore 에뮬레이터).
- 리포트: CIC-0005 가 vitest JSON 리포트를 artifact `ultra-acceptance-report` 로 올린다. Playwright 결과도 같은 artifact 에 JSON 리포터(`--reporter=json`)로 함께 올려야 골든·TC 판정이 Playwright TC 를 읽는다(N절).

## 2. ADR-0001 7절 CIC-0005

- 원본: Product `decisions/adr/0001-static-nextjs-ledger-on-firebase.md` 7절
- git_blob: 9c1024c9e09380965aa8d63e27324ae664f3e54a

### CIC-0005 acceptance 인수 시험
checks: AC-group-buy-order-reconciler-001, AC-group-buy-order-reconciler-002, AC-group-buy-order-reconciler-003, AC-group-buy-order-reconciler-004, AC-group-buy-order-reconciler-005, AC-group-buy-order-reconciler-006, AC-group-buy-order-reconciler-007, AC-group-buy-order-reconciler-008

- job: .github/workflows/ci.yml#acceptance
- 명령: `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`
- 필수: 아니오(job id 에 acceptance 가 들어 필수 체크에서 빠진다)
- 무엇을 보나: `test:acceptance` 는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 로 빌드한 뒤 `vitest run --dir test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 과 `playwright test` 를 차례로 돈다. 실패해도 `apps/web/acceptance-report.json` 을 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`, design-infra-10). Firestore 에뮬레이터는 Java 21 이 필요해 저장소 `.tool-versions` 에 `java zulu-21.54.109` 를 둔다(등록부 3절).

ADR-0001 N절 「로컬 게이트 맞춤」 줄(같은 blob):

> 인수 시험 실행기(`tc_runners`)는 CIC-0005 명령처럼 `firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu` 로 감싼다(등록부 3절 「Firestore 에뮬레이터」). `firestore-debug.log` 는 `.gitignore` 에 넣는다.

## 3. 연동 등록부 3절 「Firestore 에뮬레이터」

- 원본: ai-config `references/infra/integrations.md` 3절
- sha256: 88d3fb1684073b7fc83dc369fdc3e9e7aa122acd33a0e7d9b64066e20479fe33

- `firebase-tools` 15 는 Java 21 이상을 요구한다. 워커 머신 기본 Java 는 17 이라 저장소 `.tool-versions` 에 `java zulu-21.54.109` 를 적는다(asdf 에 설치돼 있다).
- 에뮬레이터를 읽는 인수 테스트는 시험 명령을 `firebase-tools emulators:exec --only firestore --project demo-<이름>` 으로 감싸야 돈다. task 검증과 S5 가 그렇게 돌도록 `ultra.config.json` 의 `tc_runners` 에 `wrap` 을 적는다(키 설명은 `scripts/sdlc/task_checks.py`).
- 클라이언트가 에뮬레이터를 보게 하는 빌드 변수(market-settlement-check 는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080`)가 있으면 `tc_runners` 의 `prepare` 에서 그 값으로 정적 빌드를 먼저 만든다.
- 구현 워커도 에뮬레이터를 직접 띄워야 할 때가 있다(보안 규칙을 REST 로 확인하는 V). `ultra.config.json` 의 `allowlist` 에 맨 규칙 `Bash(npx firebase-tools emulators:exec:*)` 를 넣는다. `cd apps/web && …` 꼴 규칙은 조각 매칭에 걸리지 않아 소용없다.
- 에뮬레이터가 남기는 `firestore-debug.log` 를 `.gitignore` 에 넣는다. 안 넣으면 검증 worktree 에 추적 안 된 파일이 남는다.
- 이 설정이 없으면 구현이 맞아도 검증이 `tc_mismatch` 나 `needs_human` 으로 선다.
