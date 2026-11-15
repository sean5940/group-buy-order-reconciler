# TASK-0c 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0c 가 따르는 원문을 옮긴 사본이다. 사본마다 원본 경로와 입력 매니페스트의 해시를 적었다.

## 1. ADR-0001 7절 CI 체크(전문)

- 원본: Product `decisions/adr/0001-static-nextjs-ledger-on-firebase.md` 7절
- git_blob: 9c1024c9e09380965aa8d63e27324ae664f3e54a

명령은 저장소 루트에서 돈다. 워크플로 파일은 `.github/workflows/ci.yml` 하나이고 job name 앞머리에 CIC-ID 를 둔다. Node 판은 `apps/web/.nvmrc`, 패키지는 `npm --prefix apps/web ci` 로 먼저 설치한다.
시크릿·서명 키는 쓰지 않는다. GA4 측정 ID 는 CI 빌드에 넣지 않는다(빈 값이면 분석이 꺼진 빌드다).

### CIC-0001 lint(네트워크 경계 포함)
checks: AC-group-buy-order-reconciler-007

- job: .github/workflows/ci.yml#lint
- 명령: `npm --prefix apps/web run lint`
- 필수: 예
- 무엇을 보나: ESLint. `lib/analytics/**`·`lib/preregister/**` 밖의 `fetch`·`XMLHttpRequest`·`WebSocket`·`EventSource`·`navigator.sendBeacon` 사용을 오류로 낸다.

### CIC-0002 typecheck
checks: AC-group-buy-order-reconciler-007

- job: .github/workflows/ci.yml#typecheck
- 명령: `npm --prefix apps/web run typecheck`(`tsc --noEmit`)
- 필수: 예
- 무엇을 보나: 분석 이벤트 매개변수가 6절 리터럴 유니언 밖 값을 받지 못한다.

### CIC-0003 단위·통합 시험(인수 시험 제외)
checks: AC-group-buy-order-reconciler-001, AC-group-buy-order-reconciler-002, AC-group-buy-order-reconciler-003, AC-group-buy-order-reconciler-004, AC-group-buy-order-reconciler-005, AC-group-buy-order-reconciler-006

- job: .github/workflows/ci.yml#test
- 명령: `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json`
- 필수: 예
- 무엇을 보나: vitest. `apps/web/package.json` 의 `test` 스크립트는 `vitest run --exclude "test/acceptance/**" --exclude "e2e/**"` 다. 인수 시험은 이 체크에서 돌지 않는다(design-infra-05).

### CIC-0004 정적 내보내기 빌드
checks: AC-group-buy-order-reconciler-007

- job: .github/workflows/ci.yml#build
- 명령: `npm --prefix apps/web run build`
- 필수: 예
- 무엇을 보나: `output: 'export'` 빌드가 서버 라우트 없이 끝나고 `apps/web/out/index.html`·`apps/web/out/pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 생긴다.

### CIC-0005 acceptance 인수 시험
checks: AC-group-buy-order-reconciler-001, AC-group-buy-order-reconciler-002, AC-group-buy-order-reconciler-003, AC-group-buy-order-reconciler-004, AC-group-buy-order-reconciler-005, AC-group-buy-order-reconciler-006, AC-group-buy-order-reconciler-007, AC-group-buy-order-reconciler-008

- job: .github/workflows/ci.yml#acceptance
- 명령: `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`
- 필수: 아니오(job id 에 acceptance 가 들어 필수 체크에서 빠진다)
- 무엇을 보나: `test:acceptance` 는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 로 빌드한 뒤 `vitest run --dir test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 과 `playwright test` 를 차례로 돈다. 실패해도 `apps/web/acceptance-report.json` 을 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`, design-infra-10). Firestore 에뮬레이터는 Java 21 이 필요해 저장소 `.tool-versions` 에 `java zulu-21.54.109` 를 둔다(등록부 3절).

## 2. 테스트 계획 4절 리포트 줄

- 원본: Product `epics/group-buy-order-reconciler/test-plan.md` 4절
- git_blob: 2f77dac998c804e400e57454bd68c37c32d7d82f

- 리포트: CIC-0005 가 vitest JSON 리포트를 artifact `ultra-acceptance-report` 로 올린다. Playwright 결과도 같은 artifact 에 JSON 리포터(`--reporter=json`)로 함께 올려야 골든·TC 판정이 Playwright TC 를 읽는다(N절).

## 3. 이 저장소의 로컬 게이트(사본 아님, 대조용)

S4a 가 쓴 저장소 루트 `ultra.config.json` 의 `gates`:

```
npm --prefix apps/web ci --prefer-offline
npm --prefix apps/web run lint
npm --prefix apps/web run typecheck
npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json
npm --prefix apps/web ci && npm --prefix apps/web run build
```

Playwright JSON 리포트 경로는 TASK-0a 의 `playwright.config.ts` 가 정한 `apps/web/playwright-report.json` 이다.

## 4. ADR-0001 2절 사전 등록 줄(firebase.json 근거)

- 원본: Product `decisions/adr/0001-static-nextjs-ledger-on-firebase.md` 2절
- git_blob: 9c1024c9e09380965aa8d63e27324ae664f3e54a

> 플랫폼 프로젝트 ID 는 `gonggu-jangbu-sean5940`(전역 유일하게 소유자 접미사를 붙였다), 호스팅 사이트 ID 는 venture-brief 1절 첫 후보 `gonggu-jangbu`, 서비스 이름은 「공구장부」다. 에뮬레이터 프로젝트 ID 는 `demo-gonggu-jangbu` 다.

> 빌드 환경 변수 `PREREGISTER_EMULATOR_HOST`(예 `127.0.0.1:8080`)가 있으면 `http://<host>/v1/projects/demo-gonggu-jangbu/...` 로 보낸다(인수 테스트 전용, 운영 빌드에는 없다). 10초 안에 응답이 없으면 실패다. Firestore 보안 규칙(Source 루트 `firestore.rules`)은 `preregistrations` 에 생성만 허용한다. 키는 `email`·`source` 둘뿐, `email` 은 254자 이하 문자열이고 이메일 꼴 정규식에 맞아야 한다. 읽기·수정·삭제는 모두 막는다.

## 5. 연동 등록부 3절 「Firestore 에뮬레이터」

- 원본: ai-config `references/infra/integrations.md` 3절
- sha256: 88d3fb1684073b7fc83dc369fdc3e9e7aa122acd33a0e7d9b64066e20479fe33

- `firebase-tools` 15 는 Java 21 이상을 요구한다. 워커 머신 기본 Java 는 17 이라 저장소 `.tool-versions` 에 `java zulu-21.54.109` 를 적는다(asdf 에 설치돼 있다).
- 에뮬레이터를 읽는 인수 테스트는 시험 명령을 `firebase-tools emulators:exec --only firestore --project demo-<이름>` 으로 감싸야 돈다. task 검증과 S5 가 그렇게 돌도록 `ultra.config.json` 의 `tc_runners` 에 `wrap` 을 적는다(키 설명은 `scripts/sdlc/task_checks.py`).
- 에뮬레이터가 남기는 `firestore-debug.log` 를 `.gitignore` 에 넣는다. 안 넣으면 검증 worktree 에 추적 안 된 파일이 남는다.

## 6. 이 계획이 정한 값(사본 아님)

- 에뮬레이터 주소 `127.0.0.1:8080` 은 ADR-0001 2절 예시값과 테스트 계획 TC-008 전제(`PREREGISTER_EMULATOR_HOST=127.0.0.1:8080`)에 맞춘 것이다.
- `firestore.rules` 파일은 TASK-0a 가 스텁으로, TASK-2 가 실제 규칙으로 쓴다. `firebase.json` 은 이 task 만 쓴다.
