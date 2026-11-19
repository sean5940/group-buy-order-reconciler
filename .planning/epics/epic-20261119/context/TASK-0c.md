# TASK-0c 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 이 task 가 따르는 승인본의 해당 절 사본이다. 인용 줄(`> `)은 원문 그대로다.

## 1. ADR-0004 7절 CI 체크

- 원본: Product `decisions/adr/0004-redesign-theme-layout.md` 7절 (입력 매니페스트 git_blob `6536597d77491d0d71c7c3396018625d02bc96bb`)

> 명령은 저장소 루트에서 돌고 Source `ultra.config.json` 의 `gates` 와 같다. 워크플로 파일은 1~3차와 같은 `.github/workflows/ci.yml` 이다.
> lint·typecheck·test·acceptance job 은 준비 단계에서 한 번 설치하고 Node 판은 `apps/web/.nvmrc` 를 쓴다. build job 은 게이트 명령이 설치를 품어 준비 단계 설치를 두지 않는다(ADR-0003 2.9절). 설치는 준비 단계라 CIC 항목으로 두지 않는다.
> CIC-ID 는 job name 앞머리에 둔다. ADR-0003 의 CIC-0011~0015 와 같은 job 을 쓰므로 S4b 가 job name 을 `CIC-0016 (CIC-0011 CIC-0006 CIC-0001) lint` 꼴로 새 ID 를 앞에, 옛 ID 를 괄호로 뒤에 둔다.
> 시크릿·서명 키는 쓰지 않는다. GA4 측정 ID 는 CI 빌드에 넣지 않는다. 인수 시험 빌드만 시험용 가짜 값 `G-TESTTC0000` 을 넣는다.
> 롤백은 S6 가 Firebase Hosting 의 앞 판으로 되돌린다(ADR-0001 그대로). 실패 관측은 CI job 결과와 S6 스모크다.
>
> ### CIC-0016 lint(네트워크 경계 포함)
> checks: AC-epic-20261119-008
>
> - job: .github/workflows/ci.yml#lint
> - 명령: `npm --prefix apps/web run lint`
> - 필수: 예
> - 무엇을 보나: ESLint. `lib/analytics/**`·`lib/preregister/**` 밖의 `fetch`·`XMLHttpRequest`·`WebSocket`·`EventSource`·`navigator.sendBeacon` 사용과 `lib/` 가 `components/` 를 import 하는 것을 오류로 낸다(3차 그대로). 새 컴포넌트가 네트워크 경계를 넘지 않는다.
>
> ### CIC-0017 typecheck
> checks: AC-epic-20261119-008
>
> - job: .github/workflows/ci.yml#typecheck
> - 명령: `npm --prefix apps/web run typecheck`
> - 필수: 예
> - 무엇을 보나: 분석 이벤트가 `AnalyticsEvent` 유니언 밖 이름·매개변수를 받지 못한다. `THEME_TOKENS` 가 라이트·다크 모두 `ThemeToken` 전부를 담는다.
>
> ### CIC-0018 단위·통합 시험(인수 시험 제외)
> checks: AC-epic-20261119-001, AC-epic-20261119-002, AC-epic-20261119-007
>
> - job: .github/workflows/ci.yml#test
> - 명령: `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json`
> - 필수: 예
> - 무엇을 보나: vitest. `test` 스크립트는 1~3차대로 `test/acceptance/**`·`e2e/**` 를 빼 인수 시험이 돌지 않는다(design-infra-05). `THEME_TOKENS` 대 `globals.css` 변수 값, 주 색 색상각과 대비 쌍, `primaryAction`, 1~3차 처리 함수의 단위 시험이 여기서 돈다.
>
> ### CIC-0019 정적 내보내기 빌드
> checks: AC-epic-20261119-006, AC-epic-20261119-008
>
> - job: .github/workflows/ci.yml#build
> - 명령: `npm --prefix apps/web ci && npm --prefix apps/web run build`
> - 필수: 예
> - 무엇을 보나: `output: 'export'` 빌드가 끝나고 `apps/web/out/index.html`(서비스 이름·얻는 것 문장·FAQ 묶음·FAQPage JSON-LD)·`out/pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 생긴다. 화면 경로가 `/` 와 `/pricing` 둘뿐이다.
>
> ### CIC-0020 acceptance 인수 시험
> checks: AC-epic-20261119-001, AC-epic-20261119-002, AC-epic-20261119-003, AC-epic-20261119-004, AC-epic-20261119-005, AC-epic-20261119-006, AC-epic-20261119-007, AC-epic-20261119-008
>
> - job: .github/workflows/ci.yml#acceptance
> - 명령: `npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`
> - 필수: 아니오(job id 에 acceptance 가 들어 필수 체크에서 빠진다)
> - 무엇을 보나: 3차와 같은 꼴이다. `test:acceptance` 는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080`·`GA4_MEASUREMENT_ID=G-TESTTC0000` 으로 빌드한 뒤 vitest 인수 시험(`acceptance-report.json`)과 Playwright(`playwright-report.json`)를 차례로 돈다. Playwright 가 뷰포트 375×667·1280×800 과 `colorScheme` 라이트·다크로 계산된 색·경계 상자·Tab 순서·네트워크 기록을 본다. 실패해도 두 JSON 리포트를 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`, design-infra-10). Firestore 에뮬레이터는 저장소 `.tool-versions` 의 `java zulu-21.54.109` 를 쓴다(등록부 3절).

## 2. ADR-0004 N절 로컬 게이트 맞춤

> - 로컬 게이트 맞춤: Source `ultra.config.json` 의 `gates` 는 7절 필수 체크 명령과 같고 테스트 게이트는 인수 시험을 뺀 꼴이다(`npm --prefix apps/web ci && npm --prefix apps/web run build`, `npm --prefix apps/web run lint`, `npm --prefix apps/web run typecheck`, `npm --prefix apps/web test -- --reporter=default --reporter=json --outputFile.json=test-report.json`). 고칠 게이트 명령은 없다. `test_report` 칸이 비어 있으면 `apps/web/test-report.json` 으로 채운다(ADR-0003 N절과 같다).
> - CI 체크 목록의 출처는 Source `ultra.config.json` 이다(템플릿 아님).

## 3. 지금 job 이름(3차, 이 저장소 `.github/workflows/ci.yml`)

```text
lint:        CIC-0011 (CIC-0006 CIC-0001) lint
typecheck:   CIC-0012 (CIC-0007 CIC-0002) typecheck
test:        CIC-0013 (CIC-0008 CIC-0003) test
build:       CIC-0014 (CIC-0009 CIC-0004) build
acceptance:  CIC-0015 (CIC-0010 CIC-0005) acceptance
```
