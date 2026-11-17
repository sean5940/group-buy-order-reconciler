# TASK-0c 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0c 가 따르는 상류 원문을 옮긴 것이다. 원문과 다르면 원문이 앞선다.

## 1. 출처

| 사본 절 | 원본 경로(Product) | git_blob |
|---|---|---|
| 2·3·4 | decisions/adr/0003-xlsx-and-bank-presets.md 2.9 첫 항목, 7절, N절 첫 두 항목 | feb2033981a64cd860888482bf5d0e5680b6e315 |

## 2. ADR-0003 2.9 첫 항목(원문)

- CI build job 의 설치 중복(TASK-0c PR #12): build job 은 게이트 명령이 설치를 품으므로(`npm --prefix apps/web ci && … build`) 준비 단계 설치를 두지 않는다. 다른 job 은 준비 단계에서 한 번 설치한다(7절 머리말).

## 3. ADR-0003 7절 CI 체크(원문)

명령은 저장소 루트에서 돌고 Source `ultra.config.json` 의 `gates` 와 같다. 워크플로 파일은 1·2차와 같은 `.github/workflows/ci.yml` 이다.
lint·typecheck·test·acceptance job 은 첫 단계에서 게이트 첫 줄 `npm --prefix apps/web ci --prefer-offline` 으로 설치하고 Node 판은 `apps/web/.nvmrc` 를 쓴다. build job 은 게이트 명령이 설치를 품어 이 단계를 두지 않는다(2.9절). 설치는 준비 단계라 CIC 항목으로 두지 않는다.
CIC-ID 는 job name 앞머리에 둔다. ADR-0001 의 CIC-0001~0005, ADR-0002 의 CIC-0006~0010 과 같은 job 을 쓰므로 S4b 가 job name 을 `CIC-0011 (CIC-0006 CIC-0001) lint` 꼴로 새 ID 를 앞에, 옛 ID 를 괄호로 뒤에 둔다.
시크릿·서명 키는 쓰지 않는다. GA4 측정 ID 는 CI 빌드에 넣지 않는다. 인수 시험 빌드만 시험용 가짜 값 `G-TESTTC0000` 을 넣는다.

### CIC-0011 lint(네트워크 경계 포함)
checks: AC-group-buy-order-reconciler-i3-007

- job: .github/workflows/ci.yml#lint
- 명령: `npm --prefix apps/web run lint`
- 필수: 예
- 무엇을 보나: ESLint. `app/`·`components/`·`lib/` 에서 `lib/analytics/**`·`lib/preregister/**` 밖의 `fetch`·`XMLHttpRequest`·`WebSocket`·`EventSource`·`navigator.sendBeacon` 사용을 오류로 낸다(2차 그대로). `lib/` 가 `components/` 를 import 하면 오류로 내는 `no-restricted-imports` 규칙을 더한다(2.9절).

### CIC-0012 typecheck
checks: AC-group-buy-order-reconciler-i3-007

- job: .github/workflows/ci.yml#typecheck
- 명령: `npm --prefix apps/web run typecheck`
- 필수: 예
- 무엇을 보나: 분석 이벤트 매개변수가 6절 리터럴 유니언 밖 값(열 제목·파일 이름·금액 글자)을 받지 못한다.

### CIC-0013 단위·통합 시험(인수 시험 제외)
checks: AC-group-buy-order-reconciler-i3-001, AC-group-buy-order-reconciler-i3-002, AC-group-buy-order-reconciler-i3-003, AC-group-buy-order-reconciler-i3-005, AC-group-buy-order-reconciler-i3-006

- job: .github/workflows/ci.yml#test
- 명령: `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json`
- 필수: 예
- 무엇을 보나: vitest. `test` 스크립트는 1·2차대로 `test/acceptance/**`·`e2e/**` 를 빼 인수 시험이 돌지 않는다(design-infra-05). `orderSheetTables`·`buildOrderWorkbook`(SheetJS 로 다시 읽어 시트 이름·칸 형식 확인)·`matchBankPreset`·`readBankWorkbook` 실패 이유·`optionUnitTokens`·`repickOrderColumns` 의 단위 시험이 여기서 돈다.

### CIC-0014 정적 내보내기 빌드
checks: AC-group-buy-order-reconciler-i3-007

- job: .github/workflows/ci.yml#build
- 명령: `npm --prefix apps/web ci && npm --prefix apps/web run build`
- 필수: 예
- 무엇을 보나: `output: 'export'` 빌드가 끝나고 `apps/web/out/index.html`(질문 5·6 이 든 FAQ 묶음과 FAQPage JSON-LD)·`out/pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 생긴다. SheetJS 는 `out/_next/static/chunks/` 안 청크로만 들어간다.

### CIC-0015 acceptance 인수 시험
checks: AC-group-buy-order-reconciler-i3-001, AC-group-buy-order-reconciler-i3-002, AC-group-buy-order-reconciler-i3-003, AC-group-buy-order-reconciler-i3-004, AC-group-buy-order-reconciler-i3-005, AC-group-buy-order-reconciler-i3-006, AC-group-buy-order-reconciler-i3-007

- job: .github/workflows/ci.yml#acceptance
- 명령: `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`
- 필수: 아니오(job id 에 acceptance 가 들어 필수 체크에서 빠진다)
- 무엇을 보나: 2차와 같다. `test:acceptance` 는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080`·`GA4_MEASUREMENT_ID=G-TESTTC0000` 으로 빌드한 뒤 vitest 인수 시험(`acceptance-report.json`)과 Playwright(`playwright-report.json`, `webServer` 는 `node scripts/serve-static.mjs out 4173`)를 차례로 돈다. Playwright 는 내려받은 xlsx 를 SheetJS 로 다시 읽어 시트·칸 형식을 본다. 실패해도 두 JSON 리포트를 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`, design-infra-10). Firestore 에뮬레이터는 저장소 `.tool-versions` 의 `java zulu-21.54.109` 를 쓴다(등록부 3절).

## 4. ADR-0003 N절 첫 두 항목(원문)

- 로컬 게이트 맞춤: Source `ultra.config.json` 의 `gates` 는 7절 명령과 같고 테스트 게이트는 인수 시험을 뺀 꼴이다(`npm --prefix apps/web ci --prefer-offline`, `npm --prefix apps/web run lint`, `npm --prefix apps/web run typecheck`, `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json`, `npm --prefix apps/web ci && npm --prefix apps/web run build`). `test_report` 칸이 비어 있으니 `apps/web/test-report.json` 으로 채운다.
- CI 체크 목록의 출처는 Source `ultra.config.json` 이다(템플릿 아님).
