# TASK-0c 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0c 가 따르는 상류 원문을 옮긴 것이다. 원문과 다르면 원문이 앞선다.

## 1. 출처

| 사본 절 | 원본 경로(Product) | git_blob |
|---|---|---|
| 2 | decisions/adr/0002-increment-2-inputs-and-reminder.md 7절 | ff0b493e86e7c990156980b71e13ff549eab22be |
| 3 | decisions/adr/0002-increment-2-inputs-and-reminder.md N절 첫 항목 | ff0b493e86e7c990156980b71e13ff549eab22be |

## 2. ADR-0002 7절 CI 체크(원문)

명령은 저장소 루트에서 돌고 Source `ultra.config.json` 의 `gates` 와 같다. 워크플로 파일은 1차와 같은 `.github/workflows/ci.yml` 이다.
job 마다 첫 단계에서 게이트 첫 줄 `npm --prefix apps/web ci --prefer-offline` 으로 설치하고 Node 판은 `apps/web/.nvmrc` 를 쓴다. 설치는 검사가 아니라 준비 단계라 CIC 항목으로 두지 않는다.
CIC-ID 는 job name 앞머리에 둔다. 1차 ADR-0001 의 CIC-0001~0005 와 같은 job 을 쓰므로 S4b 가 job name 을 `CIC-0006 (CIC-0001) lint` 꼴로 새 ID 를 앞에, 옛 ID 를 괄호로 뒤에 둔다.
시크릿·서명 키는 쓰지 않는다. GA4 측정 ID 는 CI 빌드에 넣지 않는다(빈 값이면 분석이 꺼진 빌드다). 인수 시험 빌드만 시험용 가짜 값 `G-TESTTC0000` 을 넣는다.

### CIC-0006 lint(네트워크 경계 포함)
checks: AC-group-buy-order-reconciler-i2-008

- job: .github/workflows/ci.yml#lint
- 명령: `npm --prefix apps/web run lint`
- 필수: 예
- 무엇을 보나: ESLint. `app/`·`components/`·`lib/` 에서 `lib/analytics/**`·`lib/preregister/**` 밖의 `fetch`·`XMLHttpRequest`·`WebSocket`·`EventSource`·`navigator.sendBeacon` 사용을 오류로 낸다. `test/**`·`e2e/**`·`scripts/**`·`playwright.config.ts` 는 이 규칙에서 뺀다(2.5절).

### CIC-0007 typecheck
checks: AC-group-buy-order-reconciler-i2-008

- job: .github/workflows/ci.yml#typecheck
- 명령: `npm --prefix apps/web run typecheck`(`next typegen && tsc --noEmit`)
- 필수: 예
- 무엇을 보나: 분석 이벤트 매개변수가 6절 리터럴 유니언 밖 값(파일 내용·이름·금액 글자)을 받지 못한다.

### CIC-0008 단위·통합 시험(인수 시험 제외)
checks: AC-group-buy-order-reconciler-i2-001, AC-group-buy-order-reconciler-i2-002, AC-group-buy-order-reconciler-i2-003, AC-group-buy-order-reconciler-i2-004, AC-group-buy-order-reconciler-i2-005, AC-group-buy-order-reconciler-i2-006, AC-group-buy-order-reconciler-i2-007

- job: .github/workflows/ci.yml#test
- 명령: `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json`
- 필수: 예
- 무엇을 보나: vitest. `apps/web/package.json` 의 `test` 스크립트는 1차대로 `vitest run --exclude "test/acceptance/**" --exclude "e2e/**"` 라 인수 시험이 돌지 않는다(design-infra-05).

### CIC-0009 정적 내보내기 빌드
checks: AC-group-buy-order-reconciler-i2-008

- job: .github/workflows/ci.yml#build
- 명령: `npm --prefix apps/web ci && npm --prefix apps/web run build`
- 필수: 예
- 무엇을 보나: `output: 'export'` 빌드가 서버 라우트 없이 끝나고 `apps/web/out/index.html`(FAQ 묶음과 FAQPage JSON-LD 포함)·`apps/web/out/pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 생긴다. SheetJS 가 `out/_next/static/chunks/` 안의 청크로 들어간다.

### CIC-0010 acceptance 인수 시험
checks: AC-group-buy-order-reconciler-i2-001, AC-group-buy-order-reconciler-i2-002, AC-group-buy-order-reconciler-i2-003, AC-group-buy-order-reconciler-i2-004, AC-group-buy-order-reconciler-i2-005, AC-group-buy-order-reconciler-i2-006, AC-group-buy-order-reconciler-i2-007, AC-group-buy-order-reconciler-i2-008

- job: .github/workflows/ci.yml#acceptance
- 명령: `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`
- 필수: 아니오(job id 에 acceptance 가 들어 필수 체크에서 빠진다)
- 무엇을 보나: `test:acceptance` 는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080`·`GA4_MEASUREMENT_ID=G-TESTTC0000` 으로 빌드한 뒤 `vitest run --dir test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 과 `playwright test --reporter=list,json`(JSON 은 `playwright-report.json`)을 차례로 돈다. Playwright `webServer` 는 `node scripts/serve-static.mjs out 4173` 이다(2.5절). 실패해도 두 JSON 리포트를 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`, design-infra-10). Firestore 에뮬레이터는 Java 21 이 필요해 저장소 `.tool-versions` 의 `java zulu-21.54.109` 를 쓴다(등록부 3절).

## 3. ADR-0002 N절 로컬 게이트 맞춤(원문)

- 로컬 게이트 맞춤: Source `ultra.config.json` 의 `gates` 는 7절 명령과 같고 테스트 게이트는 인수 시험을 뺀 꼴이다(`npm --prefix apps/web ci --prefer-offline`, `npm --prefix apps/web run lint`, `npm --prefix apps/web run typecheck`, `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json`, `npm --prefix apps/web ci && npm --prefix apps/web run build`). `test_report` 칸이 비어 있으니 `apps/web/test-report.json` 으로 채운다. `typecheck` 스크립트 내용만 `next typegen && tsc --noEmit` 으로 바꾼다(게이트 명령은 그대로다).
