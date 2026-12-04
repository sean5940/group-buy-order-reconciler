# Graph Report - wt-group-buy-order-reconciler-TASK-0a  (2026-11-16)

## Corpus Check
- 53 files · ~22,052 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 1, .csv 1)

## Summary
- 393 nodes · 473 edges · 24 communities (17 shown, 7 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 33 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e131ae5a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- build-order-sheet.ts
- react
- INDEX.md
- cn
- package.json
- track
- 2. 테스트 계획 2절 테스트 케이스(전문)
- 2. 이 task 의 TC 원문
- compilerOptions
- components.json
- 1. 테스트 계획 머리말과 1절 범위와 전략
- devDependencies
- TASK-0c 정본 사본
- TASK-2 정본 사본
- TASK-0a 구현 문서: 앱 뼈대와 인터페이스 스텁
- dependencies
- TASK-0d: 인수 시험과 실행 환경
- ux-keys.test.ts
- sitemap.ts
- ga4.ts
- route.ts
- postcss.config.mjs
- product-ref.md
- README.md

## God Nodes (most connected - your core abstractions)
1. `cn()` - 19 edges
2. `compilerOptions` - 16 edges
3. `react` - 14 edges
4. `2. 테스트 계획 2절 테스트 케이스(전문)` - 13 edges
5. `track()` - 12 edges
6. `2. 이 task 의 TC 원문` - 11 edges
7. `2. 범위` - 10 edges
8. `scripts` - 8 edges
9. `TASK-0a 정본 사본` - 8 edges
10. `TASK-0d 정본 사본` - 8 edges

## Surprising Connections (you probably didn't know these)
- `5. 테스트 계획 4절 실행 환경` --references--> `track()`  [INFERRED]
  .planning/epics/group-buy-order-reconciler/context/TASK-0d.md → apps/web/lib/analytics/events.ts
- `2. 테스트 계획 4절 실행 환경` --references--> `track()`  [INFERRED]
  .planning/epics/group-buy-order-reconciler/context/TASK-2.md → apps/web/lib/analytics/events.ts
- `2. 범위` --references--> `track()`  [INFERRED]
  .planning/epics/group-buy-order-reconciler/tasks/TASK-1.md → apps/web/lib/analytics/events.ts
- `2. 범위` --references--> `readConsent()`  [INFERRED]
  .planning/epics/group-buy-order-reconciler/tasks/TASK-0a.md → apps/web/lib/analytics/consent.ts
- `3. 테스트 계획 4절 실행 환경 가운데 이 task 가 쓰는 줄` --references--> `track()`  [INFERRED]
  .planning/epics/group-buy-order-reconciler/context/TASK-0a.md → apps/web/lib/analytics/events.ts

## Import Cycles
- None detected.

## Communities (24 total, 7 thin omitted)

### Community 0 - "build-order-sheet.ts"
Cohesion: 0.05
Nodes (33): ALLOWED_PARAM_VALUES, AnalyticsEvent, countBucket, peopleBucket, ratioBucket, ADR-0001, unmatchedBucket, BankInputKind (+25 more)

### Community 1 - "react"
Cohesion: 0.07
Nodes (30): metadata, RootLayout(), metadata, ToolPage(), metadata, PricingPage(), dynamic, ConsentBanner() (+22 more)

### Community 2 - "INDEX.md"
Cohesion: 0.06
Nodes (27): 1. 승인, 2. S2 대상 파일, 3. S3 대상 파일, 4.1 UX-group-buy-order-reconciler-01 정리 도구, 4.2 UX-group-buy-order-reconciler-02 가격 안내, 4.3 UXDR-0001: 정리 도구는 한 화면 세 단계 장부로 두고 대조 결과는 상태별 묶음으로 보인다, 4.4 프로젝트 DESIGN.md, 4. UX 요지 (+19 more)

### Community 3 - "cn"
Cohesion: 0.12
Nodes (20): Badge(), badgeVariants, Button(), buttonVariants, Input(), Label(), SelectContent(), SelectItem() (+12 more)

### Community 4 - "package.json"
Cohesion: 0.07
Nodes (28): networkGlobals, networkProperties, name, private, scripts, build, build:acceptance, dev (+20 more)

### Community 5 - "track"
Cohesion: 0.11
Nodes (20): track(), 1. 테스트 계획 1절 표본 파일, 2. (TASK-0d 로 옮김), 3. 테스트 계획 4절 실행 환경 가운데 이 task 가 쓰는 줄, 4. (TASK-0d 로 옮김), 5. ADR-0001 6절 공개 API 시그니처(전문), 6. ADR-0001 2절 가운데 이 task 가 쓰는 줄, 7. ADR-0001 7절 CIC-0003·CIC-0005 (+12 more)

### Community 6 - "2. 테스트 계획 2절 테스트 케이스(전문)"
Cohesion: 0.10
Nodes (20): 2. 테스트 계획 2절 테스트 케이스(전문), 3. 테스트 계획 N절 가정(같은 blob), 4. analytics-spec 1절 매개변수 고정 값(TC-007 단언용), 5. 테스트 계획 4절 실행 환경, 6. ADR-0001 7절 CIC-0005, 7. 연동 등록부 3절 「Firestore 에뮬레이터」, CIC-0005 acceptance 인수 시험, TASK-0d 정본 사본 (+12 more)

### Community 7 - "2. 이 task 의 TC 원문"
Cohesion: 0.10
Nodes (19): 1. 테스트 계획 1절 표본 기대값, 2. 이 task 의 TC 원문, 4. analytics-spec 1·2절, 5. UX-01 보이는 문구 표의 마지막 두 줄(brief 4.1 에서 잘린 부분), EVT-group-buy-order-reconciler-01 주최자가 주문표 CSV 를 내려받았다, EVT-group-buy-order-reconciler-02 주최자가 대화 파일 처리를 끝냈다, EVT-group-buy-order-reconciler-03 주최자가 입금 대조를 끝냈다, EVT-group-buy-order-reconciler-04 거래내역을 읽지 못했다 (+11 more)

### Community 8 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 9 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 10 - "1. 테스트 계획 머리말과 1절 범위와 전략"
Cohesion: 0.19
Nodes (14): decodeBankFile(), parseKakaoChat(), orderSheetCsv(), buildOrderSheet(), reconcile(), 1. 테스트 계획 머리말과 1절 범위와 전략, 표본 기대값, 3. ADR-0001 2절 가운데 이 task 가 쓰는 줄 (+6 more)

### Community 11 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, eslint, eslint-config-next, iconv-lite, @playwright/test, tailwindcss, @tailwindcss/postcss, @types/node (+5 more)

### Community 12 - "TASK-0c 정본 사본"
Cohesion: 0.15
Nodes (12): 1. ADR-0001 7절 CI 체크(전문), 2. 테스트 계획 4절 리포트 줄, 3. 이 저장소의 로컬 게이트(사본 아님, 대조용), 4. ADR-0001 2절 사전 등록 줄(firebase.json 근거), 5. 연동 등록부 3절 「Firestore 에뮬레이터」, 6. 이 계획이 정한 값(사본 아님), CIC-0001 lint(네트워크 경계 포함), CIC-0002 typecheck (+4 more)

### Community 13 - "TASK-2 정본 사본"
Cohesion: 0.15
Nodes (12): 1. 이 task 의 TC 원문, 2. 테스트 계획 4절 실행 환경, 3. analytics-spec EVT-05·06, 4. ADR-0001 2절 가운데 이 task 가 쓰는 줄, 5. spec 5절 SEO, 6. release.json(배포 명세), 7. seo_static 이 내는 코드(S6 가 배포 전에 거르는 검사), EVT-group-buy-order-reconciler-05 주최자가 가격 안내를 봤다 (+4 more)

### Community 14 - "TASK-0a 구현 문서: 앱 뼈대와 인터페이스 스텁"
Cohesion: 0.17
Nodes (11): 0. 판정 요약, 1. 목적, 2. 영향 파일, 3. batch 로드맵, 4. 검증 매핑, 6. 자가검증 기록, batch 1, TASK-0a 구현 문서: 앱 뼈대와 인터페이스 스텁 (+3 more)

### Community 15 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, class-variance-authority, clsx, lucide-react, next, @radix-ui/react-label, @radix-ui/react-select, @radix-ui/react-slot (+3 more)

### Community 16 - "TASK-0d: 인수 시험과 실행 환경"
Cohesion: 0.25
Nodes (7): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, blocked 사유 (2026-11-16), N. Notes, TASK-0d: 인수 시험과 실행 환경

## Knowledge Gaps
- **24 isolated node(s):** `ADR-0001`, `ADR-0001`, `ADR-0001`, `ADR-0001`, `ADR-0001` (+19 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 249 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `2. 범위` connect `react` to `1. 테스트 계획 머리말과 1절 범위와 전략`, `INDEX.md`, `track`?**
  _High betweenness centrality (0.341) - this node is a cross-community bridge._
- **What connects `ADR-0001`, `ADR-0001`, `ADR-0001` to the rest of the system?**
  _24 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `build-order-sheet.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05087881591119334 - nodes in this community are weakly interconnected._
- **Why does `track()` connect `track` to `build-order-sheet.ts`, `react`, `2. 테스트 계획 2절 테스트 케이스(전문)`, `1. 테스트 계획 머리말과 1절 범위와 전략`, `TASK-2 정본 사본`?**
  _High betweenness centrality (0.233) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.06765327695560254 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `cn`, `package.json`?**
  _High betweenness centrality (0.217) - this node is a cross-community bridge._
- **Should `INDEX.md` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._