# TASK-2 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-2 가 따르는 원문을 옮긴 사본이다. 사본마다 원본 경로와 입력 매니페스트의 해시를 적었다.
UX-02 의 상태별 명세·보이는 문구·Key 표는 Source `.planning/epics/group-buy-order-reconciler/brief.md` 4.2 절(잘리지 않은 전문)과 DESIGN.md 사본(4.4 절)이 정본 사본이다. ADR-0001 6절 시그니처 전문은 `context/TASK-0a.md` 5절에 있다(같은 blob).

## 1. 이 task 의 TC 원문

- 원본: Product `epics/group-buy-order-reconciler/test-plan.md` 2절
- git_blob: 2f77dac998c804e400e57454bd68c37c32d7d82f

### TC-group-buy-order-reconciler-008 가격 안내에서 이메일을 내면 등록 완료가 보인다
verifies: AC-group-buy-order-reconciler-008; oracle: integration

- 전제: Firestore 에뮬레이터(`demo-gonggu-jangbu`)와 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 으로 빌드한 앱(4절). `/pricing/` 을 연다. 에뮬레이터 `preregistrations` 는 비어 있다.
- 동작 가: `email_input` 에 `tc008@example.com` 을 넣고 `submit_button` 을 누른다.
- 관측 결과 가: `done_message` 에 「등록했어요. 구독이 열리면 이 주소로 알려 드릴게요.」 가 보인다. 에뮬레이터 REST(`Authorization: Bearer owner`)로 읽은 `preregistrations` 에 `email` 이 `tc008@example.com`, `source` 가 `pricing` 인 문서가 하나 있다.
- 동작 나: 새로 연 `/pricing/` 에서 `email_input` 에 `tc008@` 를 넣고 `submit_button` 을 누른다.
- 관측 결과 나: `email_error` 에 「이메일 형식이 맞지 않아요. name@example.com 처럼 적어 주세요.」 가 보이고 `done_message` 가 없으며, 그 동안 사전 등록 수신처(에뮬레이터 `.../documents/preregistrations`)로 간 요청이 하나도 없다.

### TC-group-buy-order-reconciler-011 가격 안내 열람과 사전 등록 이벤트가 난다
verifies: AC-group-buy-order-reconciler-007, AC-group-buy-order-reconciler-008; oracle: integration; observes: EVT-group-buy-order-reconciler-05, EVT-group-buy-order-reconciler-06

- 전제: TC-007 과 TC-008 을 함께 갖춘 빌드(측정 ID 와 에뮬레이터 주소)와 gtag 처리, Firestore 에뮬레이터. `/` 에서 `consent_accept` 를 누른 뒤 `pricing_link` 로 `/pricing/` 에 간다.
- 동작: `pricing_title` 이 보이면 `email_input` 에 `tc008@` 를 넣고 `submit_button` 을 누른다. 이어서 칸을 `tc011@example.com` 으로 고쳐 다시 누른다.
- 관측 결과: `pricing_view` 가 `{trigger: 'nav'}` 로 정확히 한 번 있다. 형식 오류 뒤에는 `preregister_submit` 이 없고, `done_message` 가 보인 뒤 `preregister_submit` 이 정확히 한 번 있으며 그 매개변수에 값이 하나도 없다(이메일 문자열이 dataLayer 어디에도 없다).

## 2. 테스트 계획 4절 실행 환경

- 원본: Product `epics/group-buy-order-reconciler/test-plan.md` 4절
- git_blob: 2f77dac998c804e400e57454bd68c37c32d7d82f

- 실행: CIC-0005 명령(`npx firebase-tools emulators:exec --only firestore --project demo-gonggu-jangbu "npm --prefix apps/web run test:acceptance"`). `test:acceptance` 의 빌드는 `PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 과 함께 `GA4_MEASUREMENT_ID=G-TESTTC0000`(시험용 가짜 값)을 넣는다. 측정 ID 가 비면 `track` 이 아무 일도 하지 않아 TC-007·009~012 의 이벤트를 관측할 수 없다. Playwright `webServer` 가 `apps/web/out/` 을 정적 서버로 띄운다(경로 `/`·`/pricing/`, `trailingSlash: true`).
- gtag 처리: TC 는 `https://www.googletagmanager.com/gtag/js*` 요청을 route 로 가로채 빈 스크립트를 돌려준다. 이벤트는 표준 gtag 큐 `window.dataLayer` 의 `['event', 이름, 매개변수]` 항목으로 관측한다. `track` 은 gtag 함수(`dataLayer.push(arguments)`)로 보내야 한다.
- 브라우저: Playwright Chromium 하나, 뷰포트 390×844. 시간대 `Asia/Seoul`, 로케일 `ko-KR`. 내려받기는 `acceptDownloads: true`.

## 3. analytics-spec EVT-05·06

- 원본: Product `epics/group-buy-order-reconciler/analytics-spec.md` 1절
- git_blob: 3c6e0efa540aa15809dc9775546d381205fbbe06

### EVT-group-buy-order-reconciler-05 주최자가 가격 안내를 봤다
instruments: MET-group-buy-order-reconciler-04; event-name: pricing_view; trigger-path: /pricing/; trigger: load; conversion: false; collects: ga4_cookie

매개변수: `trigger`=`nav`(이번 증분은 30명 한도 진입 `limit_30` 이 없어 늘 `nav` 다. 검색으로 바로 들어와도 `nav` 다).
세는 시점: 가격 안내 제목(`ux.group_buy_order_reconciler.02.pricing_title`)이 화면에 보였을 때 페이지 열람마다 한 번. 첫 화면에 보이므로 동의 상태에서 페이지를 열면 바로 난다. MET-04 의 분모다.

### EVT-group-buy-order-reconciler-06 주최자가 구독 출시 알림을 사전 등록했다
instruments: MET-group-buy-order-reconciler-04; event-name: preregister_submit; trigger-path: /pricing/; trigger: flow; conversion: true; collects: preregister_email

매개변수: 없음. 이메일은 이벤트에 담지 않고 Firestore `preregistrations` 에만 쓴다(ADR-0001).
세는 시점: 「출시 알림 받기」(`ux.group_buy_order_reconciler.02.submit_button`)를 눌러 사전 등록 수신처가 성공을 돌려주고 등록 완료 문구가 보였을 때 한 번. 형식 오류·연결 없음·수신처 실패에는 보내지 않는다. MET-04 의 분자다.

## 4. ADR-0001 2절 가운데 이 task 가 쓰는 줄

- 원본: Product `decisions/adr/0001-static-nextjs-ledger-on-firebase.md` 2절
- git_blob: 9c1024c9e09380965aa8d63e27324ae664f3e54a

- 플랫폼 프로젝트 ID 는 `gonggu-jangbu-sean5940`(전역 유일하게 소유자 접미사를 붙였다), 호스팅 사이트 ID 는 venture-brief 1절 첫 후보 `gonggu-jangbu`, 서비스 이름은 「공구장부」다. 에뮬레이터 프로젝트 ID 는 `demo-gonggu-jangbu` 다.
- 사전 등록: `POST https://firestore.googleapis.com/v1/projects/gonggu-jangbu-sean5940/databases/(default)/documents/preregistrations` 에 `{fields: {email: {stringValue}, source: {stringValue: 'pricing'}}}` 를 보낸다. SDK 를 싣지 않고 `fetch` 하나로 한다. 빌드 환경 변수 `PREREGISTER_EMULATOR_HOST`(예 `127.0.0.1:8080`)가 있으면 `http://<host>/v1/projects/demo-gonggu-jangbu/...` 로 보낸다(인수 테스트 전용, 운영 빌드에는 없다). 10초 안에 응답이 없으면 실패다. Firestore 보안 규칙(Source 루트 `firestore.rules`)은 `preregistrations` 에 생성만 허용한다. 키는 `email`·`source` 둘뿐, `email` 은 254자 이하 문자열이고 이메일 꼴 정규식에 맞아야 한다. 읽기·수정·삭제는 모두 막는다.
- 검색 노출(design-infra-07·08): 두 화면은 정적 내보내기라 본문이 `index.html` 에 그대로 들어 검색 엔진이 읽는다(정리 도구의 처음 상태 글과 가격 안내 전체가 정적 HTML 이다). 제목·설명·Open Graph 는 각 `page.tsx` 의 `metadata` 가, `metadataBase`·canonical 은 빌드 환경 변수 `SDLC_SITE_URL` 이 만든다. `sitemap.xml`·`robots.txt` 는 `app/sitemap.ts`·`app/robots.ts`, `llms.txt` 는 `app/llms.txt/route.ts`(`dynamic = 'force-static'`)가 빌드 때 만든다. schema.org 는 `/` 에 `WebApplication` JSON-LD 를 둔다. FAQPage 는 N절 「상류 확인 요청」을 본다. 제목·설명에는 spec 5절 검색어(「공구 정산」「공구 입금 확인」「카톡 주문 정리」)를 넣는다.
- S6 가 만드는 개인정보처리방침·운영자 페이지(`privacy/`·`operator/`)는 앱이 만들지 않는다.

ADR-0001 N절 「상류 확인 요청」(같은 blob):

- Q: S6 SEO 정적 검사가 기본으로 FAQPage JSON-LD 를 요구하는데(pipeline.yaml `release.seo_faq` 기본 true) 승인될 화면 명세에는 FAQ 화면·묶음이 없다. 보이지 않는 FAQ 를 JSON-LD 에만 지어 넣지 않는다. 선택지: (가) 디자이너가 UX-01 아래에 「자주 묻는 질문」 묶음(지원 파일 형식, 파일을 어디에도 보내지 않는지, 거래내역 받는 법)을 더하고 이 ADR 이 그 내용을 FAQPage JSON-LD 로 낸다, (나) FAQ 를 두지 않고 Product `pipeline.yaml` 의 `release.seo_faq` 를 false 로 둔다. 권하는 답: (가). 제안 표지: `[S3]`(어느 답이든 바뀌는 문서는 S3 화면 명세·ADR 이나 설정 파일이다).

(이 질문은 S3 승인 묶음에 답 없이 들었다. 이 task 는 FAQ 를 만들지 않는다. INDEX N절.)

## 5. spec 5절 SEO

- 원본: Product `epics/group-buy-order-reconciler/prd.md` 5절
- git_blob: f40ea73cb16dfcbbe8c3d6f7e49002938f4dd3d1

정리 도구(`/`)와 가격 안내(`/pricing`)를 색인 대상으로 두고 제목·설명에 「공구 정산」「공구 입금 확인」「카톡 주문 정리」를 넣는다.

## 6. release.json(배포 명세)

- 원본: Product `epics/group-buy-order-reconciler/release.json`
- git_blob: 6d6c79e4839b32b7cecffe62ef8aa258425c1d7d

```json
{
  "template": "release/v1",
  "epic": "group-buy-order-reconciler",
  "adr": "ADR-9001",
  "target": "firebase-hosting",
  "project": "gonggu-jangbu-sean5940",
  "service_name": "공구장부",
  "site": "gonggu-jangbu",
  "build": {"command": "npm --prefix apps/web ci && npm --prefix apps/web run build", "output_dir": "apps/web/out", "cwd": "."},
  "smoke": [
    {"path": "/", "tc": "TC-group-buy-order-reconciler-001", "expect_text": "카톡 공구 주문 정리와 입금 확인"},
    {"path": "/pricing/", "tc": "TC-group-buy-order-reconciler-008", "expect_text": "구독 출시 알림 받을 이메일"}
  ],
  "domain": {"wanted": [], "purchase": false},
  "analytics": {"provider": "ga4", "measurement_env": "GA4_MEASUREMENT_ID"},
  "db_migrations": []
}
```

## 7. seo_static 이 내는 코드(S6 가 배포 전에 거르는 검사)

- 원본: ai-config `scripts/sdlc/seo_static.py` 모듈 docstring
- sha256: dfb33b88a636509c0f6735eed7dcec79d56c03ff8c4b8d31cba1b826c9b423ab

```
sitemap_missing        sitemap.xml 이 없거나 XML 이 아니거나 loc 가 하나도 없다
sitemap_base_mismatch  loc 가운데 base_url 로 시작하지 않는 것이 있다
robots_missing         robots.txt 가 없다
robots_no_sitemap      robots.txt 에 Sitemap: 줄이 없다
llms_missing           llms.txt 가 없거나 비었다
title_missing          index.html 에 비어 있지 않은 title 이 없다
title_missing_service_name  service_name 을 넘겼는데 index title 에 그 이름이 없다(release.json service_name)
description_missing    index.html 에 meta description 이 없다
og_missing             og:title·og:description·og:image 가운데 빠진 것이 있다
jsonld_missing         index.html 에 읽을 수 있는 application/ld+json 이 하나도 없다
faq_missing            어느 페이지에도 FAQPage JSON-LD 가 없다(faq_required=False 면 보지 않는다)
static_text_empty      index.html 본문 글자가 200자 미만이다. 정적 렌더가 안 된 꼴이다
legal_link_missing     index.html 에 /privacy 와 /operator 링크가 없다
robots_blocks_search_bot  robots.txt 가 검색 봇(SEARCH_BOTS)의 사이트 전체를 막는다(그 봇 묶음이나 * 묶음의 Disallow: / 나 /*)

페이지별 검사(사이트맵 loc 가운데 빌드 파일로 이어진 페이지가 둘 이상일 때만):
page_title_missing          index 밖 페이지에 비어 있지 않은 title 이 없다
page_description_missing    index 밖 페이지에 meta description 이 없다
page_title_duplicate        앞서 나온 페이지와 title 이 같다(앞뒤 공백을 걷어 비교한다)
page_description_duplicate  앞서 나온 페이지와 meta description 이 같다
page_h1_not_one             <h1> 이 정확히 하나가 아니다
```
