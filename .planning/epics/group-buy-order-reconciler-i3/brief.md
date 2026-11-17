<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
project: group-buy-order-reconciler
stack: null
epic-key: group-buy-order-reconciler-i3
input-docs:
  - epics/group-buy-order-reconciler-i3/approvals/DESIGN-group-buy-order-reconciler-i3@88a36d2719c43874f78b96e44b4b4d2891f4376f.md
  - epics/group-buy-order-reconciler-i3/approvals/PRD-group-buy-order-reconciler-i3@5d00afc36f3f406911a561d47c894b85faf23ede.md
related: []
supersedes: null
superseded-by: null
---

# group-buy-order-reconciler-i3 승인된 상류 입력

S4a 를 기동한 tick 이 승인된 S2·S3 의 승인 기록과 대상 파일에서 만든 스냅샷이다. 사람과 모델 세션은 이 파일을 고치지 않고 S4a 승인이 커밋한다. 정본은 Product 의 승인 기록이고 이 파일은 그 목록을 Source 에 옮긴 것이다.

## 1. 승인

| 단계 | 승인 ID | 승인 blob | 승인 기록 |
|---|---|---|---|
| S2 | PRD-group-buy-order-reconciler-i3 | 5d00afc36f3f406911a561d47c894b85faf23ede | epics/group-buy-order-reconciler-i3/approvals/PRD-group-buy-order-reconciler-i3@5d00afc36f3f406911a561d47c894b85faf23ede.md |
| S3 | DESIGN-group-buy-order-reconciler-i3 | 88a36d2719c43874f78b96e44b4b4d2891f4376f | epics/group-buy-order-reconciler-i3/approvals/DESIGN-group-buy-order-reconciler-i3@88a36d2719c43874f78b96e44b4b4d2891f4376f.md |

## 2. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/group-buy-order-reconciler-i3/prd.md | 5d00afc36f3f406911a561d47c894b85faf23ede |

## 3. S3 대상 파일

| Product 경로 | blob |
|---|---|
| DESIGN.md | 3c4ea75dcd5beaf3bc7bf697780b2e1e81bc311d |
| decisions/adr/0003-xlsx-and-bank-presets.md | feb2033981a64cd860888482bf5d0e5680b6e315 |
| decisions/uxdr/0003-sheet-download-and-bank-preset.md | 5f0e497e6ad9fcc80c4163979eb53c4242216ae8 |
| epics/group-buy-order-reconciler-i3/analytics-spec.md | c985bb8b03879ddb35809f69b7006f676dae169f |
| epics/group-buy-order-reconciler-i3/criteria.json | 506d7b58d5d7c1c42e742549605d6af244994c2f |
| epics/group-buy-order-reconciler-i3/release.json | 9d0e09e8d510786097260a227353f4e656714e20 |
| epics/group-buy-order-reconciler-i3/test-plan.md | 749107449ec1513d4778a40fd2dc5e943e25f9a9 |
| epics/group-buy-order-reconciler-i3/ux/analysis.md | 53c8cedbb31b3107e9493801f787528e2781942d |
| epics/group-buy-order-reconciler-i3/ux/flows.json | 22f04e37d0d0ef46aa81aff66dc2529e8404dc74 |
| epics/group-buy-order-reconciler-i3/ux/keys.md | 54c80f5185f24412e59eb6ac90da24f22e7e9922 |
| epics/group-buy-order-reconciler-i3/ux/screens/UX-group-buy-order-reconciler-i3-01.default.png | 5037577813a4694db6cc09ac7833585e33a36df7 |
| epics/group-buy-order-reconciler-i3/ux/screens/UX-group-buy-order-reconciler-i3-01.empty.png | 5c3f33ac1a54df9e278a5d0254c2199f46585c75 |
| epics/group-buy-order-reconciler-i3/ux/screens/UX-group-buy-order-reconciler-i3-01.error.png | 5de0928190072c03022055bf833dce43b1c312bc |
| epics/group-buy-order-reconciler-i3/ux/screens/UX-group-buy-order-reconciler-i3-01.form.png | 3887650a9ab01c069ab805e90bd4db6013d889bd |
| epics/group-buy-order-reconciler-i3/ux/screens/UX-group-buy-order-reconciler-i3-01.loading.png | 0c5eb00e841fb073c7e56de5ab465b22f47f6ac0 |
| epics/group-buy-order-reconciler-i3/ux/screens/UX-group-buy-order-reconciler-i3-01.md | 98e770604d289ce3c548ee7186fe00a5fbacd5e2 |
| epics/group-buy-order-reconciler-i3/ux/screens/UX-group-buy-order-reconciler-i3-01.reconciled.png | 8ce4287916b818c2c2ccc8c93a54406a7ca05d40 |
| epics/group-buy-order-reconciler-i3/ux/screens/UX-group-buy-order-reconciler-i3-01.upsell.png | 8eae9240b361558a7e881bfc3230c35a1b472fc4 |
| epics/group-buy-order-reconciler-i3/ux/screens/UX-group-buy-order-reconciler-i3-02.default.png | 1e50fafad80ba9e115347033362cd227e82d1c9d |
| epics/group-buy-order-reconciler-i3/ux/screens/UX-group-buy-order-reconciler-i3-02.error.png | c6ff651d825fcb85263260c9e01ff45f5bc5ae70 |
| epics/group-buy-order-reconciler-i3/ux/screens/UX-group-buy-order-reconciler-i3-02.loading.png | 5b989b8faf746d1940d7fc24fdd7c93fe917574f |
| epics/group-buy-order-reconciler-i3/ux/screens/UX-group-buy-order-reconciler-i3-02.md | 3ec4fcd170b069462cd92f1d02e8717efb7b0cb1 |
| epics/group-buy-order-reconciler-i3/ux/screens/UX-group-buy-order-reconciler-i3-02.offline.png | e3bedddaadde0b86ca412ec62f998e262e9eba6e |
| epics/group-buy-order-reconciler-i3/ux/screens/source.json | c4f458eef82ad3f2d486b494e228f4db1dddc044 |
| epics/group-buy-order-reconciler-i3/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i3-01.default.dc.html | 53a0cf4741bf49e0cc5dc82d376d23111265d0a6 |
| epics/group-buy-order-reconciler-i3/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i3-01.empty.dc.html | 39d58d07c7ccdc10b9c9f4152efb8165edc56e24 |
| epics/group-buy-order-reconciler-i3/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i3-01.error.dc.html | cb4a8620b49dce65ec646a1beb7ade428b3f6d25 |
| epics/group-buy-order-reconciler-i3/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i3-01.form.dc.html | 329c43a4e76e0f72926b5f0db30ae6e84ad6f101 |
| epics/group-buy-order-reconciler-i3/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i3-01.loading.dc.html | 1b12cd57b41196b6e4804adeaa35fa0b83c635d8 |
| epics/group-buy-order-reconciler-i3/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i3-01.reconciled.dc.html | a3cb4b3a022a2e7f2b3b93c10bd049affadd2413 |
| epics/group-buy-order-reconciler-i3/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i3-01.upsell.dc.html | 6ad25bb355b2c54a34df909d4e9df067a8a4d25a |
| epics/group-buy-order-reconciler-i3/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i3-02.default.dc.html | 7a882e8ee2595a8731582b9adcb84f54e6d1fdf8 |
| epics/group-buy-order-reconciler-i3/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i3-02.error.dc.html | 5c573c035e3261690f163a3f2259faca2d50c2da |
| epics/group-buy-order-reconciler-i3/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i3-02.loading.dc.html | c494feaa9a597479a70ab3023a374567023a71ad |
| epics/group-buy-order-reconciler-i3/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i3-02.offline.dc.html | d03716bf053bbb064b856f2d05fd6d5289fa7812 |
| epics/group-buy-order-reconciler-i3/ux/screens/source/claude-design/canvas.json | 8f685132e4a041d51a9dd91a3353f79d81747769 |
| epics/group-buy-order-reconciler-i3/ux/screens/source/claude-design/support.js | cb8f32e8a194e76466911c19c736471846360d7e |

## 4. UX 요지

승인된 S3 묶음의 화면 명세·UX Key 레지스트리·UXDR·프로젝트 DESIGN.md 에서 원문을 옮긴 사본이다. S4b 워커는 Product 를 읽지 못하므로 UI 배치와 요소를 이 절과 대조하고 화면 batch 는 DESIGN.md 사본을 프로젝트 DESIGN.md 로 쓴다. 정본은 출처 파일이고 인용 줄(`> `)은 원문 그대로다. 발췌 하나는 30줄에서 자른다.

### 4.1 UX-group-buy-order-reconciler-i3-01 정리 도구

- 출처: `epics/group-buy-order-reconciler-i3/ux/screens/UX-group-buy-order-reconciler-i3-01.md` (승인 blob `98e770604d289ce3c548ee7186fe00a5fbacd5e2`)
- decided-by: UXDR-0003
- `na:` 상태: offline

상태별 명세 `default` 원문:

> PNG `UX-group-buy-order-reconciler-i3-01.default.png`. 대화로 주문을 읽은 뒤의 화면이다. 시안은 상품 「사과 5kg」(옵션 부사·홍로)이 든 상품표로 「사과 5kg 부사 2개요」「사과 3kg 부사 1개요」 가 든 대화를 처리한 모습이다(AC-005, AC-001).
>
> - 맨 위 파일 요약 줄과 「파일 다시 넣기」 는 2차와 같다.
> - 사람별 주문표(order_section)·옵션별 발주 수량·전체 합계는 2차와 같다.
>   - 「사과 5kg 부사 2개요」 의 5kg 는 그 메시지에서 찾은 상품 「사과 5kg」 의 상품명 글에 들어 있어 옵션 대조와 수량 읽기에서 뺀다. 이 메시지는 「사과 5kg 부사」 2개 주문 행이 된다(REQ-005).
> - 주문표 내려받기 묶음(주문표 아래, hairline 위 줄로 나눈다):
>   - 소제목 「주문표 내려받기」 와 설명 「엑셀(xlsx)은 사람별 주문표와 상품별 합계 두 시트로 나뉘어요.」
>   - 「주문표 엑셀(xlsx) 내려받기」(download_xlsx_button)와 그 아래 「주문표 CSV 내려받기」(download_button). 두 단추는 같은 모양(보조 버튼 모양에 내려받기 아이콘, 높이 48, 너비 꽉)이다. 어느 형식을 더 고르는지 재는 증분이라 한쪽을 주 버튼으로 두지 않는다(UXDR-0003).
>   - xlsx 단추를 누르면 브라우저 안에서 파일을 만들어 내려준다. 시트 둘: 「사람별 주문표」(화면의 사람별 주문 행과 같은 행), 「상품별 합계」(옵션별 발주 수량 합계 행). 수량·단가·금액 칸은 숫자 칸이다. 열 순서와 파일 이름은 ADR 이 정한다.
>   - CSV 단추의 동작과 파일은 2차와 같다.
>   - 분석 이벤트(동의한 경우): 내려받기가 끝나면 `order_sheet_download`(`format`=csv|xlsx, `people_bucket`).
> - 확인 필요(needs_check_section)는 2차와 같다. 「사과 3kg 부사 1개요」 의 3kg 는 상품명 「사과 5kg」 글에 없고 옵션과도 달라 「상품표와 다른 옵션」 사유로 여기에 원문이 보인다(REQ-005, 2차 REQ-007 규칙).
> - 입금 대조(bank_section) 시작 모습은 2차와 같다(제목·설명·「거래내역 파일 고르기」·붙여 넣기 칸).
> - 30명 초과 안내는 2차와 같은 자리·꼴이다. xlsx 뒤 구독 안내 줄과 함께 보일 수 있고 서로를 막지 않는다.

상태별 명세 `loading` 원문:

> PNG `UX-group-buy-order-reconciler-i3-01.loading.png`. 「주문표 만들기」 를 누른 뒤 처리가 끝날 때까지. 꼴과 문구는 2차와 같다.
>
> - 「넣은 대화」 와 파일 이름, 「대화를 읽는 중이에요」(`role="status"`), 진행 막대, 「파일은 이 기기 안에서만 읽어요. 대화가 길면 몇 초 걸려요.」, 아래 주문표 뼈대.
> - xlsx 를 만드는 동안 따로 기다림 상태를 두지 않는다. 300ms 를 넘으면 누른 단추 글자를 「엑셀 파일 만드는 중」 으로 바꾸고 단추를 잠시 누를 수 없게 한다. 끝나면 원래 글자로 돌아온다.
> - 거래내역을 읽는 동안에는 bank_section 안에 「거래내역을 읽는 중이에요」(2차와 같다).

상태별 명세 `empty` 원문:

> PNG `UX-group-buy-order-reconciler-i3-01.empty.png`. 처음 연 화면이다. 2차와 같다.
>
> - 제목·처음 안내·개인정보 안내, ① 단계 묶음(주문을 받은 곳 라디오 order_source·source_chat·source_form, 대화 파일 chat_file, 붙여 넣기 chat_paste, 상품표 product_table, 「주문표 만들기」 process_button), 처음 방문이면 동의 배너(consent_banner, `data-sdlc-consent` 속성은 2차와 같다).
> - 주문 0건 문구와 자주 묻는 질문 묶음은 2차와 같다. 자주 묻는 질문에 spec 5절 문답 둘을 더한다(3절 표). 같은 질문과 답만 FAQPage JSON-LD 로 낸다. 묶음은 시안 PNG 밖(스크롤 아래)이다.

상태별 명세 `error` 원문:

> PNG `UX-group-buy-order-reconciler-i3-01.error.png`. 암호가 걸린 거래내역 xlsx 를 넣었을 때(AC-003). 이번 증분의 오류 꼴을 대표한다.
>
> - 대조 결과 대신 bank_section 안에 넣은 파일 이름, 2px 오류색 테두리의 「거래내역 파일 고르기」(bank_file, `aria-invalid="true"`), 자물쇠 아이콘과 bank_error(`role="alert"`). 포커스를 「거래내역 파일 고르기」 로 옮긴다. 붙여 넣기 칸(bank_paste)은 그대로 아래에 있다.
> - 암호를 넣는 칸은 어느 경우에도 두지 않는다(REQ-003). 파일을 열지 않고 이유만 가린다.
> - bank_error 문구는 이유마다 다르다(REQ-003, 3절 표). 아이콘은 암호 걸린 파일만 자물쇠, 나머지 넷은 경고 삼각형이다.
>   - 암호 걸린 파일(encrypted): 「암호가 걸린 파일이라 열 수 없어요. 은행 앱에서 암호 없이 다시 받거나, CSV 파일로 받거나, 거래내역 표를 복사해 아래 칸에 붙여 넣어 주세요.」
>   - 열 제목 행 없음(no_header): 「거래내역에서 열 제목 줄을 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.」(2차와 같다)
>   - 표 없음(no_table): 「거래내역에서 표를 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.」(2차와 같다)
>   - 지원하지 않는 확장자(extension): 「CSV, xls, xlsx 파일만 넣을 수 있어요.」(2차와 같다)
>   - 읽을 수 없는 파일(unreadable): 「파일을 읽지 못했어요. 파일이 깨졌을 수 있어요. 은행 앱에서 다시 받거나 거래내역 표를 복사해 아래 칸에 붙여 넣어 주세요.」(새 문구)
> - 이유를 가르는 규칙(어느 바이트 꼴을 암호 걸린 파일로 보는지 등)은 ADR 이 정한다. 화면은 이유 다섯 가운데 하나만 보인다.
> - 분석 이벤트(동의한 경우): `bank_parse_failed`(`bank_format`, `reason`=encrypted|no_header|no_table|extension|unreadable).
> - 대화 파일 형식 오류·폼 응답 열 제목 오류·상품표 오류 같은 ① 단계 오류는 2차 error 상태와 같다.

상태별 명세 `upsell` 원문:

> 추가 상태다. PNG `UX-group-buy-order-reconciler-i3-01.upsell.png`. 「주문표 엑셀(xlsx) 내려받기」 를 누른 뒤 주문표 아래로 스크롤한 모습이다(AC-004).
>
> - 구독 안내 줄(upsell_notice)은 xlsx 내려받기가 끝난 뒤 두 내려받기 단추 바로 아래, 같은 order_section 안에 hairline 위 줄로 나뉘어 보인다. 카드 안에 카드를 두지 않는다.
>   - 겹 아이콘, 제목 「여러 회차를 이어 관리하려면」(upsell_title), 설명 「회차마다 주문표를 새로 만들지 않고 누적 잔액과 상품표를 이어 쓰는 구독이 열릴 예정이에요. 지금 쓰는 기능은 그대로 무료예요.」(upsell_text), 보조 버튼 「구독 안내 보기」(upsell_button).
> - 보이는 조건:
>   - 이 회차(지금 넣은 주문으로 만든 주문표)에서 xlsx 내려받기가 한 번이라도 끝나면 보이고 그 화면에서는 닫지 않는다. 닫기 버튼을 두지 않는다.
>   - CSV 만 내려받았으면 보이지 않는다(AC-004). CSV 를 먼저 받고 xlsx 를 받으면 그때 보인다.
>   - 「파일 다시 넣기」 로 새 회차를 시작하면 사라지고 그 회차에서 xlsx 를 받으면 다시 보인다.
> - 안내 줄은 아무것도 막지 않는다. 주문표 행·내려받기 단추·입금 대조 입력 칸(bank_section)이 그대로 보이고 쓰인다. 포커스를 옮기지 않고 스크롤을 움직이지 않는다.
> - 2차 30명 초과 안내(주문표 위)와 함께 보일 수 있다. 둘은 다른 자리라 서로를 가리지 않는다.
> - 「구독 안내 보기」 를 누르면 가격 안내(UX-i3-02)를 이 안내 진입으로 연다(push). 이 탭의 결과는 메모리에 남아 돌아오면 그대로 보인다(안내 줄도 그대로).
> - 분석 이벤트(동의한 경우): 누르면 `upgrade_click`(`trigger`=sheet_upsell), 가격 안내가 열리면 그 화면이 `pricing_view`(`trigger`=sheet_upsell).

상태별 명세 `form` 원문:

> 추가 상태다. PNG `UX-group-buy-order-reconciler-i3-01.form.png`. 폼 응답 CSV 를 상품표 없이 먼저 고른 뒤 상품표를 넣은 모습이다(AC-006).
>
> - 화면 꼴과 문구는 2차 form 상태와 같다(폼 응답 파일 form_file, 주문자 이름 열, 주문 열 form_order_columns, 고르지 않은 열 안내, 상품표, 「주문표 만들기」).
> - 주문 열 미리 고르기 규칙(REQ-006):
>   - 주최자가 주문 열 체크 칸을 아직 한 번도 바꾸지 않았으면, 상품표가 들어오거나 바뀔 때마다 열 제목이 상품표의 상품명(옵션이 있으면 상품명과 옵션)과 같은 열만 다시 고른다. 시안은 상품표를 넣은 뒤 「절임배추 20kg」「김장 양념 5kg」 이 골라진 모습이다.
>   - 주최자가 체크 칸을 한 번이라도 바꿨으면, 상품표가 바뀌어도 주최자가 고른 그대로 둔다.
>   - 폼 응답 파일을 새로 고르면 「바꿨음」 표시를 지우고 처음부터 이 규칙을 다시 쓴다.
>   - 다시 고를 때 알림 문구를 따로 보이지 않는다. 체크 칸이 바뀐 모습이 곧 결과다.
> - 이 단계에서도 열 제목만 보이고 칸 값은 보이지 않는다(2차 REQ-002 그대로).

상태별 명세 `reconciled` 원문:

> 추가 상태다. PNG `UX-group-buy-order-reconciler-i3-01.reconciled.png`. 은행 꼴을 알아본 거래내역 xlsx 를 넣고 「입금 맞춰 보기」 를 누른 뒤의 모습이다(AC-002).
>
> - bank_section: 「입금 대조」, 「거래내역 N건을 읽었어요」, 넣은 파일 이름.
> - 은행 꼴을 알아봤으면 열 고르기 바로 위에 바탕색 상자 하나:
>   - 은행 아이콘과 bank_preset 「<은행 이름> 거래내역으로 알아봤어요」(굵게). 은행 이름은 「카카오뱅크」「토스뱅크」「국민은행」「신한은행」「우리은행」「하나은행」「농협은행」 가운데 하나다.
>   - 그 아래 「입금자명 열과 입금액 열을 미리 골라 두었어요. 다르면 바꿔 주세요.」
> - 열 고르기 둘(name_column·amount_column, 라벨 name_column_label·amount_column_label)은 그 꼴의 입금자명 열·입금액 열로 미리 골라져 있다. 주최자는 선택 칸에서 다른 열로 바꿀 수 있다. 바꿔도 은행 이름 상자는 그대로 둔다(알아본 꼴이 바뀐 것은 아니다). 바꾼 열로 대조한다.
> - 어느 꼴과도 맞지 않거나 둘 이상 은행이 맞으면 은행 이름 상자를 두지 않고 두 선택 칸을 「열을 고르세요」 로 비워 둔다. 두 열을 고르기 전에는 「입금 맞춰 보기」 가 눌리지 않는다(AC-002).
> - 은행 꼴 판정 규칙은 spec REQ-002 그대로다. 은행마다 입금자명 열 제목 후보와 입금액 열 제목 후보 값은 ADR 이 공개 자료로 정한다. 시안의 열 이름(「내용」「거래금액」)은 예시다.
> - 은행 꼴을 알아봐도 대조를 저절로 돌리지 않는다. 주최자가 「입금 맞춰 보기」(reconcile_button)를 눌러야 대조한다. 대조가 끝난 뒤에는 이 버튼이 보조 버튼 모양이 된다(2차와 같다).
> - 대조 결과(reconcile_section)와 상태 묶음(unmatched_group·mismatch_group·unpaid_group·paid_group, 각 머리 _title)과 유사 이름 제안·손으로 잇기·금액 확인 필요·미입금 안내 문구는 2차와 같다.
> - 분석 이벤트(동의한 경우): 거래내역을 읽으면 한 번 `bank_parsed`(`bank_format`, `bank_preset`=kakaobank|tossbank|kb|shinhan|woori|hana|nh|none). 미리 골라 둔 열을 주최자가 바꾸면 `bank_columns_edit`(`bank_preset`). 대조가 끝나면 `reconcile_complete`(2차 매개변수에 `bank_preset`).

보이는 문구 절 원문:

> 이번 증분 시안의 Key 요소에 보이는 문구와 이번에 새로 생기거나 바뀐 문구다. 여기 없는 2차 문구는 2차 명세 3절 그대로다.
>
> | 자리 | 문구 |
> |---|---|
> | 머리줄 링크 | 가격 안내 |
> | 동의 배너 문장 | 방문 통계를 위해 분석 쿠키를 써도 될까요? 넣은 파일 내용은 통계에 담지 않아요. |
> | 동의 거절 | 허용 안 함 |
> | 동의 수락 | 허용 |
> | 대화 파일 버튼 | 대화 파일 고르기 |
> | 폼 파일 버튼 | 폼 응답 CSV 고르기 |
> | 주문 열 제목 | 주문 열(하나 이상) |
> | 상품표 칸(시안 예시 그대로) | 절임배추 20kg 45000 김장 양념 5kg 38000 |
> | 처리 버튼 | 주문표 만들기 |
> | 주문표 제목 | 사람별 주문표 |
> | 내려받기 소제목 | 주문표 내려받기 |
> | 내려받기 설명 | 엑셀(xlsx)은 사람별 주문표와 상품별 합계 두 시트로 나뉘어요. |
> | xlsx 내려받기 버튼 | 주문표 엑셀(xlsx) 내려받기 |
> | CSV 내려받기 버튼 | 주문표 CSV 내려받기 |
> | xlsx 만드는 중 버튼 | 엑셀 파일 만드는 중 |
> | xlsx 시트 1 이름 | 사람별 주문표 |
> | xlsx 시트 2 이름 | 상품별 합계 |
> | 구독 안내 제목 | 여러 회차를 이어 관리하려면 |
> | 구독 안내 설명 | 회차마다 주문표를 새로 만들지 않고 누적 잔액과 상품표를 이어 쓰는 구독이 열릴 예정이에요. 지금 쓰는 기능은 그대로 무료예요. |
> | 구독 안내 버튼 | 구독 안내 보기 |
> | 확인 필요 제목 | 확인 필요 |
> | 입금 대조 제목 | 입금 대조 |
> | 거래내역 버튼 | 거래내역 파일 고르기 |
> | 알아본 은행 | <은행 이름> 거래내역으로 알아봤어요 |
> | 알아본 은행(시안 예시 그대로) | 카카오뱅크 거래내역으로 알아봤어요 |
> | 은행 이름 | 카카오뱅크, 토스뱅크, 국민은행, 신한은행, 우리은행, 하나은행, 농협은행 |
> | 미리 고른 열 안내 | 입금자명 열과 입금액 열을 미리 골라 두었어요. 다르면 바꿔 주세요. |
> | 열 고르기 빈 칸 | 열을 고르세요 |
> | 입금자명 열 라벨 | 입금자명 열 |
> | 입금액 열 라벨 | 입금액 열 |
> | 대조 버튼 | 입금 맞춰 보기 |
> | 대조 결과 제목 | 대조 결과 |
> | 상태 1 | 주인 없는 입금 |
> | 상태 2 | 금액 불일치 |
> | 상태 3 | 미입금 |
> | 상태 4 | 입금 완료 |
> | 거래내역 암호 오류 | 암호가 걸린 파일이라 열 수 없어요. 은행 앱에서 암호 없이 다시 받거나, CSV 파일로 받거나, 거래내역 표를 복사해 아래 칸에 붙여 넣어 주세요. |
> | 거래내역 열 제목 오류 | 거래내역에서 열 제목 줄을 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요. |
> | 거래내역 표 없음 | 거래내역에서 표를 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요. |
> | 거래내역 확장자 오류 | CSV, xls, xlsx 파일만 넣을 수 있어요. |
> | 거래내역 읽기 실패 | 파일을 읽지 못했어요. 파일이 깨졌을 수 있어요. 은행 앱에서 다시 받거나 거래내역 표를 복사해 아래 칸에 붙여 넣어 주세요. |
> | 질문 5 | 공구 주문서를 엑셀로 정리할 수 있나요? |
> | 답 5 | 카톡 대화나 폼 응답 CSV 와 상품표를 넣어 주문표를 만든 뒤 「주문표 엑셀(xlsx) 내려받기」 를 누르면 사람별 주문표와 상품별 합계 두 시트로 된 엑셀 파일을 받아요. 파일은 이 브라우저 안에서 만들어요. |
> | 질문 6 | 은행 거래내역 엑셀로 입금 확인을 할 수 있나요? |
> | 답 6 | 은행 앱에서 받은 거래내역 엑셀(xls, xlsx)이나 CSV 를 넣으면 입금자명과 입금액으로 주문자와 맞춰 봐요. 카카오뱅크, 토스뱅크, 국민, 신한, 우리, 하나, 농협 거래내역은 열을 미리 골라 두어요. 암호가 걸린 파일은 열 수 없어요. |

| UXKEY | 설명 |
|---|---|
| uxkey:ux.group_buy_order_reconciler_i3.01.pricing_link | 머리줄 「가격 안내」 링크. UX-i3-02 로 간다 |
| uxkey:ux.group_buy_order_reconciler_i3.01.consent_banner | 분석 쿠키 동의 배너 묶음 |
| uxkey:ux.group_buy_order_reconciler_i3.01.consent_text | 동의 배너 문장 |
| uxkey:ux.group_buy_order_reconciler_i3.01.consent_accept | 동의 「허용」 버튼. `data-sdlc-consent="accept"` 를 함께 단다 |
| uxkey:ux.group_buy_order_reconciler_i3.01.consent_reject | 동의 「허용 안 함」 버튼. `data-sdlc-consent="reject"` 를 함께 단다 |
| uxkey:ux.group_buy_order_reconciler_i3.01.order_source | 「주문을 받은 곳」 라디오 묶음 |
| uxkey:ux.group_buy_order_reconciler_i3.01.source_chat | 「카톡 대화」 라디오 |
| uxkey:ux.group_buy_order_reconciler_i3.01.source_form | 「폼 응답 CSV」 라디오 |
| uxkey:ux.group_buy_order_reconciler_i3.01.chat_file | 「대화 파일 고르기」 버튼(txt·csv) |
| uxkey:ux.group_buy_order_reconciler_i3.01.chat_paste | 대화 내용 붙여 넣기 입력 칸 |
| uxkey:ux.group_buy_order_reconciler_i3.01.form_file | 「폼 응답 CSV 고르기」 버튼 |
| uxkey:ux.group_buy_order_reconciler_i3.01.form_order_columns | 주문 열 체크 칸 묶음. 체크 칸 라벨이 열 제목 |
| uxkey:ux.group_buy_order_reconciler_i3.01.form_order_columns_title | 「주문 열(하나 이상)」 제목 |
| uxkey:ux.group_buy_order_reconciler_i3.01.product_table | 상품표 입력 칸 |
| uxkey:ux.group_buy_order_reconciler_i3.01.process_button | 「주문표 만들기」 버튼 |
| uxkey:ux.group_buy_order_reconciler_i3.01.order_section | 사람별 주문표 묶음(내려받기 단추와 구독 안내 줄 포함) |
| uxkey:ux.group_buy_order_reconciler_i3.01.order_title | 「사람별 주문표」 제목 |
| uxkey:ux.group_buy_order_reconciler_i3.01.download_xlsx_button | 「주문표 엑셀(xlsx) 내려받기」 버튼 |
| uxkey:ux.group_buy_order_reconciler_i3.01.download_button | 「주문표 CSV 내려받기」 버튼 |
| uxkey:ux.group_buy_order_reconciler_i3.01.upsell_notice | xlsx 뒤 구독 안내 줄 묶음. xlsx 를 받기 전에는 없다 |
| uxkey:ux.group_buy_order_reconciler_i3.01.upsell_title | 「여러 회차를 이어 관리하려면」 제목 |
| uxkey:ux.group_buy_order_reconciler_i3.01.upsell_text | 구독 안내 줄 설명 |
| uxkey:ux.group_buy_order_reconciler_i3.01.upsell_button | 구독 안내 줄의 「구독 안내 보기」 링크 버튼. 가격 안내를 구독 안내 진입으로 연다 |
| uxkey:ux.group_buy_order_reconciler_i3.01.needs_check_section | 확인 필요 목록 묶음 |
| uxkey:ux.group_buy_order_reconciler_i3.01.needs_check_title | 「확인 필요」 제목 |
| uxkey:ux.group_buy_order_reconciler_i3.01.bank_section | 거래내역 넣기 묶음 |
| uxkey:ux.group_buy_order_reconciler_i3.01.bank_title | 「입금 대조」 제목 |
| uxkey:ux.group_buy_order_reconciler_i3.01.bank_file | 「거래내역 파일 고르기」 버튼(CSV·xls·xlsx) |
| uxkey:ux.group_buy_order_reconciler_i3.01.bank_paste | 거래내역 붙여 넣기 입력 칸 |
| uxkey:ux.group_buy_order_reconciler_i3.01.bank_error | 거래내역을 읽지 못한 이유 문구(다섯 가운데 하나) |
| uxkey:ux.group_buy_order_reconciler_i3.01.bank_preset | 「<은행 이름> 거래내역으로 알아봤어요」 문구. 알아본 꼴이 없으면 없다 |
| uxkey:ux.group_buy_order_reconciler_i3.01.name_column | 입금자명 열 고르기 묶음 |
| uxkey:ux.group_buy_order_reconciler_i3.01.name_column_label | 「입금자명 열」 라벨 |
| uxkey:ux.group_buy_order_reconciler_i3.01.amount_column | 입금액 열 고르기 묶음 |
| uxkey:ux.group_buy_order_reconciler_i3.01.amount_column_label | 「입금액 열」 라벨 |
| uxkey:ux.group_buy_order_reconciler_i3.01.reconcile_button | 「입금 맞춰 보기」 버튼 |
| uxkey:ux.group_buy_order_reconciler_i3.01.reconcile_section | 대조 결과 묶음 |
| uxkey:ux.group_buy_order_reconciler_i3.01.reconcile_title | 「대조 결과」 제목 |
| uxkey:ux.group_buy_order_reconciler_i3.01.unmatched_group | 주인 없는 입금 묶음 |
| uxkey:ux.group_buy_order_reconciler_i3.01.unmatched_title | 「주인 없는 입금」 묶음 머리 |
| uxkey:ux.group_buy_order_reconciler_i3.01.mismatch_group | 금액 불일치 묶음 |
| uxkey:ux.group_buy_order_reconciler_i3.01.mismatch_title | 「금액 불일치」 묶음 머리 |
| uxkey:ux.group_buy_order_reconciler_i3.01.unpaid_group | 미입금 묶음 |
| uxkey:ux.group_buy_order_reconciler_i3.01.unpaid_title | 「미입금」 묶음 머리 |
| uxkey:ux.group_buy_order_reconciler_i3.01.paid_group | 입금 완료 묶음 |
| uxkey:ux.group_buy_order_reconciler_i3.01.paid_title | 「입금 완료」 묶음 머리 |

### 4.2 UX-group-buy-order-reconciler-i3-02 가격 안내

- 출처: `epics/group-buy-order-reconciler-i3/ux/screens/UX-group-buy-order-reconciler-i3-02.md` (승인 blob `3ec4fcd170b069462cd92f1d02e8717efb7b0cb1`)
- decided-by: UXDR-0003
- `na:` 상태: empty

상태별 명세 `default` 원문:

> PNG `UX-group-buy-order-reconciler-i3-02.default.png`. 2차와 같다.
>
> - 머리줄: 워드마크 「공구장부」, 오른쪽 「주문 정리로 돌아가기」(tool_link).
> - 제목 「가격 안내」(pricing_title)와 「구독이 열리기 전까지는 지금 있는 기능을 모두 무료로 써요.」
> - 한 묶음 안에 「지금 무료로 쓰는 기능」(free_title) 세 줄과 「구독으로 열릴 기능」(paid_title) 세 줄, 「구독 가격은 출시 알림에서 먼저 알려 드려요.」
> - 알림 받기 묶음: 라벨 「구독 출시 알림 받을 이메일」, 이메일 칸(email_input, `type=email`, `autocomplete=email`), 도움말, 주 버튼 「출시 알림 받기」(submit_button).

상태별 명세 `loading` 원문:

> PNG `UX-group-buy-order-reconciler-i3-02.loading.png`. 수신처 응답을 기다리는 동안. 2차와 같다.
>
> - 이메일 칸 읽기 전용(무채 면), 버튼 글자 「등록하는 중」 이고 눌리지 않는다. 폼에 `aria-busy="true"`. 10초 안에 응답이 없으면 error 의 수신처 실패 문구로 바꾼다.

상태별 명세 `error` 원문:

> PNG `UX-group-buy-order-reconciler-i3-02.error.png`. 이메일 형식이 맞지 않을 때. 2차와 같다.
>
> - 제출하지 않는다. 칸 테두리 2px 오류색, `aria-invalid="true"`, 칸 아래 경고 아이콘과 email_error(`role="alert"`). 포커스를 이메일 칸으로 옮긴다. 칸을 고치기 시작하면 문구를 지운다.
> - 수신처가 실패를 돌려주면 같은 자리에 수신처 실패 문구를 보이고 입력값은 남긴다.

상태별 명세 `offline` 원문:

> PNG `UX-group-buy-order-reconciler-i3-02.offline.png`. 제출하려는데 연결이 없을 때. 2차와 같다.
>
> - 입력값을 남기고 칸 아래 바탕색 상자에 와이파이 끊김 아이콘과 offline_message(`role="status"`). 버튼은 그대로 눌린다.
>
> 등록이 끝난 뒤 모습(완료 문구와 「주문 정리로 돌아가기」 버튼, `preregister_submit`)은 2차 done 상태와 같아 이번 시안에 다시 두지 않는다.

보이는 문구 절 원문:

> | 자리 | 문구 |
> |---|---|
> | 머리줄 링크 | 주문 정리로 돌아가기 |
> | 페이지 제목 | 가격 안내 |
> | 머리 문장 | 구독이 열리기 전까지는 지금 있는 기능을 모두 무료로 써요. |
> | 무료 제목 | 지금 무료로 쓰는 기능 |
> | 무료 1 | 카톡 대화로 사람별 주문표 만들기 |
> | 무료 2 | 주문표 CSV 내려받기 |
> | 무료 3 | 은행 거래내역으로 입금 대조 |
> | 구독 제목 | 구독으로 열릴 기능 |
> | 구독 1 | 인원 무제한 회차 정리 |
> | 구독 2 | 여러 회차를 이어 쌓는 누적 잔액 |
> | 구독 3 | 상품표 저장 |
> | 가격 안내 문장 | 구독 가격은 출시 알림에서 먼저 알려 드려요. |
> | 이메일 라벨 | 구독 출시 알림 받을 이메일 |
> | 이메일 자리표시 | name@example.com |
> | 이메일 도움말 | 이 주소는 구독 출시 알림에만 써요. |
> | 제출 버튼 | 출시 알림 받기 |
> | 제출 중 버튼 | 등록하는 중 |
> | 형식 오류 | 이메일 형식이 맞지 않아요. name@example.com 처럼 적어 주세요. |
> | 수신처 실패 | 지금은 등록되지 않았어요. 잠시 뒤 다시 눌러 주세요. |
> | 연결 없음 | 인터넷 연결이 없어 등록하지 못했어요. 연결된 뒤 다시 눌러 주세요. |
> | 등록 완료 | 등록했어요. 구독이 열리면 이 주소로 알려 드릴게요. |
> | 완료 뒤 버튼 | 주문 정리로 돌아가기 |

| UXKEY | 설명 |
|---|---|
| uxkey:ux.group_buy_order_reconciler_i3.02.tool_link | 머리줄 「주문 정리로 돌아가기」 링크 |
| uxkey:ux.group_buy_order_reconciler_i3.02.pricing_title | 「가격 안내」 페이지 제목 |
| uxkey:ux.group_buy_order_reconciler_i3.02.free_title | 「지금 무료로 쓰는 기능」 제목 |
| uxkey:ux.group_buy_order_reconciler_i3.02.paid_title | 「구독으로 열릴 기능」 제목 |
| uxkey:ux.group_buy_order_reconciler_i3.02.email_input | 구독 출시 알림 이메일 입력 칸 |
| uxkey:ux.group_buy_order_reconciler_i3.02.submit_button | 「출시 알림 받기」 버튼. 보내는 동안 「등록하는 중」 |
| uxkey:ux.group_buy_order_reconciler_i3.02.email_error | 이메일 형식 오류·수신처 실패 문구 |
| uxkey:ux.group_buy_order_reconciler_i3.02.offline_message | 연결이 없어 등록하지 못했다는 문구 |

### 4.3 UXDR-0003: 3차 기능은 정리 도구의 제자리에 넣고, xlsx·CSV 단추는 같은 무게로, 구독 안내와 은행 꼴 미리 고르기는 막지도 저절로 돌지도 않게 둔다

- 출처: `decisions/uxdr/0003-sheet-download-and-bank-preset.md` (승인 blob `5f0e497e6ad9fcc80c4163979eb53c4242216ae8`)

Decision 절 원문:

> **결정**: 이번 기능은 모두 정리 도구의 제자리에 넣는다. xlsx 와 CSV 내려받기는 같은 모양의 단추 둘로 주문표 아래 나란히(위아래로) 둔다. 구독 안내 줄은 xlsx 를 받은 뒤에만 그 아래 같은 묶음 안 한 줄로 보이고 닫기·모달 없이 아무것도 막지 않는다. 은행 꼴은 열 고르기 바로 위에 은행 이름 글자로 알리고 열만 미리 골라 둔 채 대조는 주최자가 누를 때만 돈다.
>
> 부연:
>
> - 내려받기: 주문표 아래 「주문표 내려받기」 소제목, 시트 둘을 알리는 설명 한 줄, 「주문표 엑셀(xlsx) 내려받기」 와 「주문표 CSV 내려받기」 단추. 둘 다 보조 버튼 모양에 내려받기 아이콘이다. 이 단계에는 주 버튼이 없다(DESIGN.md Components 의 「단계마다 주 버튼 하나」 에서 이 단계만 뺀다. 이유는 위 Context 둘째 줄).
> - 구독 안내 줄: 같은 order_section 안 hairline 아래, 겹 아이콘·제목 「여러 회차를 이어 관리하려면」·설명·보조 버튼 「구독 안내 보기」. 이 회차에서 xlsx 를 한 번 받으면 다시 넣기 전까지 보인다. CSV 만 받으면 보이지 않는다. 포커스와 스크롤을 옮기지 않는다. 2차 30명 초과 안내와 따로 보인다.
> - 은행 꼴: 열 고르기 바로 위 바탕색 상자에 은행 아이콘과 「<은행 이름> 거래내역으로 알아봤어요」, 그 아래 「입금자명 열과 입금액 열을 미리 골라 두었어요. 다르면 바꿔 주세요.」. 꼴을 모르면 상자 없이 두 칸을 비운다. 주최자가 열을 바꿔도 상자는 남는다.
> - 거래내역 오류: 2차 bank_error 자리에 이유 다섯 가운데 하나의 문구. 암호 걸린 파일만 자물쇠 아이콘이고 암호 칸은 어느 경우에도 없다.
> - 폼 주문 열 다시 고르기: 알림 없이 체크 칸이 바뀌는 것으로 보인다. 주최자가 한 번이라도 바꿨으면 다시 고르지 않는다.
> - Key: 이번 레지스트리는 새 요소와 이번 AC 가 관측하는 기존 요소만 이 에픽 Key 로 올린다. 나머지 2차 요소는 2차 Key 를 그대로 둔다(`epics/group-buy-order-reconciler-i3/ux/keys.md` 1절).
> - 가격 안내 화면은 2차 그대로이고 진입(구독 안내 / 30명 한도 / 머리줄)은 분석 매개변수로만 가른다.

### 4.4 프로젝트 DESIGN.md

- 출처: `DESIGN.md` (승인 blob `3c4ea75dcd5beaf3bc7bf697780b2e1e81bc311d`)

원문:

> # 공구장부 DESIGN.md
>
> 공구장부 제품 디자인의 정본이다. 토큰은 위 YAML 에 있고 아래 절은 그 이유를 적는다.
> 웹 기본 스택(Next.js + Tailwind + shadcn/ui)으로 옮길 때 역할 이름은 `references/ui-quality.md` 4절 표를 따른다(canvas → `--background`, ink → `--foreground`, hairline → `--border`, primary → `--primary`, ink-muted → `--muted-foreground`).
>
> ## Overview
>
> 동네 공구 주최자가 저녁에 단톡방을 정리하며 쓰는 손장부를 한 화면에 옮긴 작업 도구다. 은행 앱의 입출금 내역 화면처럼 숫자가 오른쪽에 맞춰 서고 합계 아래에 회계 장부의 두 줄 밑줄이 그어진다.
> 꾸밈보다 「누가 얼마를 냈나」 가 먼저 읽혀야 한다. 화면이 하는 일은 넣기 → 주문표 → 입금 대조 세 걸음이고 그 순서가 위에서 아래로 그대로 놓인다.
>
> 이 화면만의 원칙:
>
> - 숫자는 늘 오른쪽 정렬과 고정폭 숫자(tabular-nums)로 둔다. 금액은 「51,000원」 꼴(ko-KR 숫자 형식 뒤에 「원」)이다.
> - 대조 상태는 색·아이콘·글자 셋을 함께 쓴다. 색만으로 상태를 알리지 않는다.
> - 파일을 밖으로 보내지 않는다는 약속을 화면에서도 지킨다. 외부 글꼴·이미지 요청을 두지 않는다.
>
> ## Colors — 색 역할
>
> 주 역할 여섯과 대조 상태 넷이다. 대비는 WCAG 2 상대 휘도로 잰 값이다.
>
> | 역할 | 라이트 | 다크 | 쓰임 |
> |---|---|---|---|
> | 바탕(canvas) | #F3F5F4 | #101614 | 페이지 바탕 |
> | 올린 면(surface) | #FFFFFF | #1A2220 | 절(section)·입력 칸·머리줄 |
> | 전경(ink) | #16201D | #E6ECEA | 본문·제목·장부 숫자 |
> | 보조 전경(ink-muted) | #4C5A55 | #A8B5B0 | 설명·시각·건수 |
> | 주 행동(primary) | #0B6B5B, 글자 #FFFFFF | #5FC9B3, 글자 #08201B | 주 버튼·링크·포커스 링 |
> | 경계(control-border) | #7D8A85 | #6F7D78 | 입력 칸·보조 버튼 테두리 |
> | 구분선(hairline) | #D5DCD9 | #2C3633 | 절 테두리·표 줄. 장식선이라 대비 기준 밖이다 |
>
> 라이트 대비:
>
> | 쌍 | 대비 | 기준 |
> |---|---|---|
> | ink / surface | 16.7:1 | 본문 4.5:1 통과 |
> | ink / canvas | 15.2:1 | 본문 4.5:1 통과 |
> | ink-muted / surface | 7.2:1 | 본문 4.5:1 통과 |
> | on-primary / primary | 6.4:1 | 본문 4.5:1 통과 |
> | primary / surface(링크 글자) | 6.4:1 | 본문 4.5:1 통과 |
> | control-border / surface | 3.6:1 | 컨트롤 경계 3:1 통과 |
> | error / surface | 6.5:1 | 본문 4.5:1 통과 |
>
> 다크 대비:
>
> | 쌍 | 대비 | 기준 |
> |---|---|---|
> | dark-ink / dark-surface | 13.6:1 | 본문 4.5:1 통과 |
> | dark-ink-muted / dark-surface | 7.7:1 | 본문 4.5:1 통과 |
> | dark-on-primary / dark-primary | 8.5:1 | 본문 4.5:1 통과 |
> | dark-primary / dark-surface(링크 글자) | 8.1:1 | 본문 4.5:1 통과 |
> | dark-control-border / dark-surface | 3.8:1 | 컨트롤 경계 3:1 통과 |
>
> 대조 상태(글자 / 바탕):
>
> | 상태 | 아이콘 | 라이트 | 대비 | 다크 | 대비 |
> |---|---|---|---|---|---|
> | 입금 완료 | 체크 | #1E7A3C / #E6F4EA | 4.7:1 | #7FD69A / #16301F | 8.1:1 |
> | 미입금 | 빈 원 | #B3261E / #FBE9E7 | 5.6:1 | #FF9C92 / #3A1A17 | 7.8:1 |
> | 금액 불일치 | 같지 않음(≠) | #8A5A00 / #FFF4D6 | 5.4:1 | #F2C25B / #33280F | 8.7:1 |
> | 주인 없는 입금 | 물음표 | #4B3FA8 / #ECEAFB | 6.9:1 | #B9B0FF / #241F45 | 7.9:1 |
> | 금액 확인 필요(2차 증분) | 돋보기 | #4C5A55 / #EEF1F0 | 6.4:1 | #A8B5B0 / #26302D | 6.4:1 |
>
> - 금액 확인 필요는 판정에서 뺀 상태라 색을 따로 세우지 않고 보조 전경(ink-muted)과 무채 바탕으로 둔다. 다른 네 상태보다 눈에 덜 띄는 것이 맞다.
>
> - 가장 강한 색(primary)은 주 행동과 포커스에만 쓴다. 상태 색을 버튼에 쓰지 않는다.
> - 다크는 라이트를 뒤집지 않았다. 면 높이를 canvas < surface 로 유지하고 primary 를 밝은 청록으로 따로 골라 주 버튼이 가장 먼저 보이게 했다.
>
> ## Typography — 서체
>
> - 가족은 하나다: 시스템 한글 산세리프(`-apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif`). 제목·본문·숫자를 같은 가족으로 쓰고 숫자는 `font-variant-numeric: tabular-nums` 로 가른다.
> - 굵기 단계: 400(본문), 600(라벨·버튼), 700(절 제목·사람 이름·합계), 800(페이지 제목·워드마크).
> - 크기 단계: 22(페이지 제목), 18(절 제목), 16(본문·버튼), 15(장부 표), 14(라벨·보조 설명). 14 아래는 쓰지 않는다.
> - 자간은 0, 행간은 본문 1.6, 표 1.5다. 줄바꿈은 `word-break: keep-all` 로 어절 단위다.
>
> ## Layout — 단계 토큰
>
> - 여백은 4 단위: 4·8·12·16·24·32·48. 화면 좌우 여백 16, 절 안 여백 16, 절 사이 16, 절 안 묶음 사이 12.
> - 폰(390) 기준 한 열이다. 1280 폭에서는 본문을 가운데 640 폭 한 열로 둔다(장부를 넓게 펴지 않는다).
> - 컨트롤 높이: 버튼·입력 48, 머리줄 링크 44 이상. 아이콘 20(버튼·상태 머리), 16(작은 설명 옆).
> - 머리줄은 높이 56 이고 화면 위에 붙는다.
>
> ## Elevation & Depth
>
> - 높이감은 면 색(canvas → surface)과 1px hairline 하나로만 준다. 절에는 그림자를 두지 않는다.
> - 동의 배너처럼 화면 아래에 떠 있는 띠 하나만 그림자를 쓴다: `0 -1px 0 hairline, 0 -6px 16px rgba(22,32,29,.10)`.
>
> ## Shapes
>
> - 반경: 컨트롤 8, 절 12, 상태 칩 999(작은 칩에만). 자식 반경은 부모보다 크지 않다.
> - 장부 합계 칸 아래 `3px double` 밑줄이 이 제품의 표식이다. 사람별 합계와 전체 합계에만 쓴다.
>
> ## Components
>
> - 주 버튼: primary 바탕, 흰 글자, 높이 48, 너비 꽉. 화면마다 주 버튼은 하나다(정리 도구는 단계마다 「주문표 만들기」 → 「입금 맞춰 보기」 가 차례로 주 버튼이 된다).
>   - 예외(3차 증분, UXDR-0003): 주문표 내려받기 단계는 주 버튼을 두지 않는다. 「주문표 엑셀(xlsx) 내려받기」 와 「주문표 CSV 내려받기」 를 같은 보조 버튼 모양(내려받기 아이콘 20)으로 위아래에 둔다. 어느 형식을 고르는지 재는 증분이라 한쪽을 칠하지 않는다.
> - 보조 버튼: surface 바탕, control-border 테두리, primary 글자.
> - 입력 칸: 보이는 라벨이 위에 있고 도움말은 아래, 오류는 도움말 자리에 error 색 글자와 경고 아이콘으로 바뀐다. 오류 칸 테두리는 2px error.
> - 장부 표: 머리 아래 2px ink 줄, 사람 이름 행(700), 품목 행, 합계 행(위 hairline, 금액 아래 double 밑줄).
> - 상태 묶음 머리: 상태 칩(아이콘 + 상태 이름) 옆에 건수. 행에는 칩을 되풀이하지 않는다.
> - 포커스: 2px primary 바깥선, 2px 띄움. 지우지 않는다.
>
> ## Do's and Don'ts
>
> - Do: 금액·수량은 오른쪽 정렬, 고정폭 숫자.
> - Do: 결과를 사람이 확인하라는 문장을 대조 결과 위에 둔다(통장 확인 권유).
> - Don't: 상태를 색 점 하나로만 보이기.
> - Don't: 버튼·링크 끝 화살표, 문구 안 마침표 셋, 「확인」 단독 버튼.
> - Don't: 외부 글꼴·이미지 CDN 요청.
>
> ## 기본값 반증 — 기본값인가
>
> 항목마다 「비슷한 요청이면 똑같이 나올 기본값인가」 를 묻고 바꾼 것을 한 줄씩 적는다.
>
> | 항목 | 처음 떠오른 값 | 판정 | 바꾼 값과 이유 |
> |---|---|---|---|
> | 서체 | Pretendard 웹 글꼴 | 기본값이다(한국어 웹 도구가 거의 다 고른다) | 시스템 한글 산세리프. 「파일을 밖으로 보내지 않는다」 는 약속을 글꼴 요청 0 으로도 지키고 첫 화면이 빨리 뜬다 |
> | 바탕 | 크림·종이 질감(장부라는 말에서) | 기본값이다(2절 흔적, Claude 의 크림 흐름) | 옅은 청회색 canvas #F3F5F4 + 흰 면. 은행 앱 입출금 내역처럼 숫자가 먼저 읽히는 작업 면 |
> | 주 색 | 카카오 노랑 또는 흔한 파랑 #2563EB | 노랑은 남의 브랜드, 파랑은 카테고리 기본값 | 장부 잉크 청록 #0B6B5B. 대조 상태 넷(초록·빨강·황토·보라)과 명도로도 갈린다 |
> | 결과 화면 뼈대 | 큰 숫자 + 작은 라벨 요약 카드 넷 | 기본값이다(히어로 지표 틀) | 상태별 묶음 목록. 묶음 머리 한 줄에 건수만 둔다 |
> | 표식 요소 | 그라데이션 머리띠·일러스트 | 기본값이다(템플릿 장식) | 회계 장부의 합계 두 줄 밑줄(double rule). 주제에서 온 단 하나의 대담한 요소 |
> | 절 모양 | 같은 반경 카드 + 옅은 회색 그림자 | 기본값이다(카드 키트) | 그림자 없는 흰 면 + hairline. 카드 안에 카드를 넣지 않는다 |
> | 문구 | 「업로드」「제출」 | 뭉뚱그린 행동 이름 | 「대화 파일 고르기」「주문표 만들기」「입금 맞춰 보기」처럼 누르면 일어날 일을 쓴다. 파일을 올리지 않으므로 「업로드」 를 쓰지 않는다 |
> | 상태 표시 | 색 점 | 색만으로 뜻을 전한다 | 아이콘 + 상태 이름 칩 |
> | 30명 초과 안내(2차) | 노랑·주황 경고 띠나 왼쪽 색 줄 카드 | 기본값이다(2절 흔적: 옆 색 줄, 경고처럼 보여 막는 것으로 읽힌다) | 흰 면 + 경계색 테두리 + 사람 아이콘, 보조 버튼 하나. 막지 않는 안내라 상태 색을 쓰지 않는다 |
> | 유사 이름 제안(2차) | 「AI 추천」 배지·반짝이 아이콘 | 기본값이다(가짜 시스템 표식) | 「이름이 비슷한 주문자예요」 문장과 바탕색 상자 하나. 금액이 같으면 글자로 「금액 같음」. 누르기 전에는 아무것도 바뀌지 않는다 |
> | 안내 문구(2차) | 말풍선 미리보기 카드 | 기본값이다(카톡 흉내, 남의 화면 모양) | 고칠 수 있는 여러 줄 칸 그대로. 꼬리말도 칸 안의 한 줄이라 보내기 전에 보인다 |
> | 형식 단추 둘(3차) | 새 기능 xlsx 를 주 버튼, CSV 를 글자 링크 | 기본값이다(새 기능을 칠하는 습관) | 같은 보조 버튼 모양 둘을 위아래로. xlsx 를 고르는 비율을 재는 증분이라 모양이 고르지 않게 한다 |
> | 엑셀 아이콘(3차) | 초록 바탕 「X」 표 아이콘 | 기본값이다(남의 제품 로고 흉내) | 주 색 선 내려받기 아이콘 하나를 두 단추에 같이 쓴다. 형식은 글자(xlsx·CSV)로 가른다 |
> | 구독 안내 줄(3차) | 내려받기 직후 모달이나 「PRO」 배지·반짝이 띠 | 기본값이다(흐름을 끊는 모달, 가짜 등급 표식) | 주문표 묶음 안 hairline 아래 한 줄. 겹 아이콘·제목·설명·보조 버튼. 상태 색·배지를 쓰지 않는다 |
> | 은행 꼴 표시(3차) | 은행 로고·브랜드 색 칩 | 기본값이다(남의 브랜드, 외부 이미지 요청) | 선 그림 은행 아이콘과 「<은행 이름> 거래내역으로 알아봤어요」 글자, canvas 바탕 상자. 색은 기존 토큰만 쓴다 |
> | 암호 파일 오류(3차) | 암호 입력 칸과 「열기」 버튼 | 기본값이다(막히면 입력 칸을 주는 습관) | 칸 없이 자물쇠 아이콘과 다른 길(암호 없이 다시 받기·CSV·붙여 넣기)을 적은 오류 문구 |
