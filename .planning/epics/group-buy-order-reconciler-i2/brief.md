<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: active
project: group-buy-order-reconciler
stack: null
epic-key: group-buy-order-reconciler-i2
input-docs:
  - epics/group-buy-order-reconciler-i2/approvals/DESIGN-group-buy-order-reconciler-i2@c485080ff51d1257a4e68459c13779b4afa32344.md
  - epics/group-buy-order-reconciler-i2/approvals/PRD-group-buy-order-reconciler-i2@0967fb002ddeccff6562a0554446fd625464ca1c.md
related: []
supersedes: null
superseded-by: null
---

# group-buy-order-reconciler-i2 승인된 상류 입력

S4a 를 기동한 tick 이 승인된 S2·S3 의 승인 기록과 대상 파일에서 만든 스냅샷이다. 사람과 모델 세션은 이 파일을 고치지 않고 S4a 승인이 커밋한다. 정본은 Product 의 승인 기록이고 이 파일은 그 목록을 Source 에 옮긴 것이다.

## 1. 승인

| 단계 | 승인 ID | 승인 blob | 승인 기록 |
|---|---|---|---|
| S2 | PRD-group-buy-order-reconciler-i2 | 0967fb002ddeccff6562a0554446fd625464ca1c | epics/group-buy-order-reconciler-i2/approvals/PRD-group-buy-order-reconciler-i2@0967fb002ddeccff6562a0554446fd625464ca1c.md |
| S3 | DESIGN-group-buy-order-reconciler-i2 | c485080ff51d1257a4e68459c13779b4afa32344 | epics/group-buy-order-reconciler-i2/approvals/DESIGN-group-buy-order-reconciler-i2@c485080ff51d1257a4e68459c13779b4afa32344.md |

## 2. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/group-buy-order-reconciler-i2/prd.md | 0967fb002ddeccff6562a0554446fd625464ca1c |

## 3. S3 대상 파일

| Product 경로 | blob |
|---|---|
| DESIGN.md | 83928505e77855f5155dfdb350780f4681f51e3e |
| decisions/adr/0002-increment-2-inputs-and-reminder.md | ff0b493e86e7c990156980b71e13ff549eab22be |
| decisions/uxdr/0002-increment-2-ledger-additions.md | 44808bcb71f14d15d412f929fe7ae05b9c653966 |
| epics/group-buy-order-reconciler-i2/analytics-spec.md | 9879268e17b024045394321f080fdef985df9da1 |
| epics/group-buy-order-reconciler-i2/criteria.json | 063685922893d00ac56897e5cf3ad2b3301767c1 |
| epics/group-buy-order-reconciler-i2/release.json | 34105627990e9fffd29d56cf7ef144d7bfeac3c4 |
| epics/group-buy-order-reconciler-i2/test-plan.md | d31e5593aa742c32ec5351204de8ef69aaa2883e |
| epics/group-buy-order-reconciler-i2/ux/analysis.md | ed1f04771448395e09c0c5a8456366a2d2affdd9 |
| epics/group-buy-order-reconciler-i2/ux/flows.json | 84ba1820ca941f117279914fecf2c8875c37d398 |
| epics/group-buy-order-reconciler-i2/ux/keys.md | c035ca1ced8a0a9c4888db13a53b5f826dcb8a65 |
| epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-01.bankerror.png | 14aec572915cffa1e4dea7750265e3cc3f5b5b53 |
| epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-01.default.png | bc4058e2cccaed7e6b18c522ff367be9f43a1ec6 |
| epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-01.empty.png | 5c3f33ac1a54df9e278a5d0254c2199f46585c75 |
| epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-01.error.png | e203bfbe1bbfd808a152b9be49e04a226520afb6 |
| epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-01.form.png | f42bc391edb8005893152926d314c322a0b819b9 |
| epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-01.loading.png | 11d1ba0bfaf71d4e72ca5fbccdb35458cb016424 |
| epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-01.md | fe585d2f792068f087ff80e6c59883701f953913 |
| epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-01.reconciled.png | 5621c553a4af84e07fae7c232f3afba69e98f03b |
| epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-01.reminder.png | 47cac75042a6995ffde175ec933f564f70dc91a0 |
| epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-02.default.png | 1e50fafad80ba9e115347033362cd227e82d1c9d |
| epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-02.done.png | 96787db2babb144ca1f7da982f41f3845b219378 |
| epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-02.error.png | c6ff651d825fcb85263260c9e01ff45f5bc5ae70 |
| epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-02.loading.png | 79a8e1d72a6477b7990846cb3a4898be468c5026 |
| epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-02.md | 90d6ed3abb6c9572714620f41f69a88b561f64a4 |
| epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-02.offline.png | e3bedddaadde0b86ca412ec62f998e262e9eba6e |
| epics/group-buy-order-reconciler-i2/ux/screens/source.json | 776a147f2eeebba7d566164f2b3d5fb6d2533e6f |
| epics/group-buy-order-reconciler-i2/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i2-01.bankerror.dc.html | 94cbef4c6e91db519ea7a2d0a2651409a94d36a8 |
| epics/group-buy-order-reconciler-i2/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i2-01.default.dc.html | 214e798af5fd92608cd40f198fcdf724ca57fe7d |
| epics/group-buy-order-reconciler-i2/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i2-01.empty.dc.html | 7e336bc1df27c90c450b9877dae08f151c53f496 |
| epics/group-buy-order-reconciler-i2/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i2-01.error.dc.html | 2f09e5e6386dfc570f2c8b4eb3bac0248116d44d |
| epics/group-buy-order-reconciler-i2/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i2-01.form.dc.html | 6b1708637ac4468f9316cfa87e20c61f3ef3518b |
| epics/group-buy-order-reconciler-i2/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i2-01.loading.dc.html | c342d790aaafaad4ea38d1f34f96dc1e38961d7d |
| epics/group-buy-order-reconciler-i2/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i2-01.reconciled.dc.html | d37fe1a51e8b778bcbfb68d571dbc421da4d8314 |
| epics/group-buy-order-reconciler-i2/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i2-01.reminder.dc.html | 143629d61bb124127901a2568e535d9d51bb8a61 |
| epics/group-buy-order-reconciler-i2/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i2-02.default.dc.html | c79eeb2c264feb8d21aa87631943747f6b8882a4 |
| epics/group-buy-order-reconciler-i2/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i2-02.done.dc.html | fdc5c2762dd4caee1d7b70a7d3cddf3638ea8c0a |
| epics/group-buy-order-reconciler-i2/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i2-02.error.dc.html | 010180ebf060b5246635ab09de301224047e4147 |
| epics/group-buy-order-reconciler-i2/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i2-02.loading.dc.html | 77207ee8ea3ac1588f1e3be2ee43f86a470f7acd |
| epics/group-buy-order-reconciler-i2/ux/screens/source/claude-design/UX-group-buy-order-reconciler-i2-02.offline.dc.html | 13a85fec8e019abcbd2d151207c9be7413fa25a5 |
| epics/group-buy-order-reconciler-i2/ux/screens/source/claude-design/canvas.json | 46d41097921838b323056ccacbf0e12212c9ea4e |
| epics/group-buy-order-reconciler-i2/ux/screens/source/claude-design/support.js | 910d9a3fc1c0827f43bc5bdccfd97f774a6e3f3e |

## 4. UX 요지

승인된 S3 묶음의 화면 명세·UX Key 레지스트리·UXDR·프로젝트 DESIGN.md 에서 원문을 옮긴 사본이다. S4b 워커는 Product 를 읽지 못하므로 UI 배치와 요소를 이 절과 대조하고 화면 batch 는 DESIGN.md 사본을 프로젝트 DESIGN.md 로 쓴다. 정본은 출처 파일이고 인용 줄(`> `)은 원문 그대로다. 발췌 하나는 30줄에서 자른다.

### 4.1 UX-group-buy-order-reconciler-i2-01 정리 도구

- 출처: `epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-01.md` (승인 blob `fe585d2f792068f087ff80e6c59883701f953913`)
- decided-by: UXDR-0002
- `na:` 상태: offline

상태별 명세 `default` 원문:

> PNG `UX-group-buy-order-reconciler-i2-01.default.png`. 대화(또는 폼 응답)로 주문을 하나 이상 읽은 뒤의 화면이다. 시안은 주문자가 31명인 회차다(AC-001, AC-006).
>
> - 맨 위 한 줄: 넣은 파일 이름(붙여 넣었으면 「붙여 넣은 대화」)과 요약, 오른쪽에 「파일 다시 넣기」(reset_button). 동작은 1차와 같다.
>   - 대화 요약은 「<형식 이름> 대화, 메시지 N개, 상품 N종」 이다. 형식 이름은 「모바일 txt」「PC txt」「PC csv」「영어 모바일 txt」「영어 PC txt」 가운데 하나다.
>   - 폼 응답 요약은 「폼 응답, 응답 N개, 상품 N종」 이다.
> - 30명 초과 안내(limit_notice): 주문자가 30명을 넘을 때만 주문표 바로 위에 보인다. 30명 이하이면 이 묶음이 없다(AC-006).
>   - 사람 아이콘, 제목 「주문자가 30명을 넘었어요」(limit_title), 설명 「30명 넘는 회차 정리는 구독으로 열릴 예정이에요. 지금은 주문표와 입금 대조를 그대로 쓸 수 있어요.」(limit_text), 보조 버튼 「구독 안내 보기」(upgrade_button).
>   - 안내는 아무것도 막지 않는다. 주문표·내려받기·대조가 그대로 된다. 닫기 버튼은 두지 않는다(30명을 넘는 동안 늘 보인다).
>   - 「구독 안내 보기」 를 누르면 가격 안내(UX-i2-02)를 30명 한도 진입으로 연다(push). 이 탭의 결과는 메모리에 남아 돌아오면 그대로 보인다.
>   - 분석 이벤트(동의한 경우): 누르면 `upgrade_click`, 가격 안내가 열리면 그 화면이 `pricing_view`(`trigger`=limit_30)를 보낸다.
> - 사람별 주문표(order_section)·옵션별 발주 수량·전체 합계·「주문표 CSV 내려받기」 는 1차와 같다. 폼 응답에서 만든 주문표도 같은 꼴이다. 주문자 이름 자리에는 대화명 대신 고른 이름 열의 값이 들어간다.
>   - 주문 합계가 0원인 주문자도 주문표에는 그대로 보인다(합계 「0원」). 대조에서만 「금액 확인 필요」 로 간다(REQ-007).
> - 확인 필요(needs_check_section)는 1차와 같고 사유 칩이 하나 늘었다.
>   - 「상품표와 다른 옵션」: 메시지에 단위가 붙은 숫자(3kg, 500g, 10개입, 1L 등)가 있는데 상품표 그 상품의 어느 옵션과도 다를 때. 상품표에 그 상품 행이 하나뿐이어도 주문으로 확정하지 않고 여기로 보낸다(REQ-007, AC-007). 단위가 붙은 숫자는 수량으로 읽지 않는다.
>   - 폼 응답에서 확정하지 못한 칸은 이름(굵게)·열 제목(시각 자리)·칸 원문 상자로 보인다. 사유 칩은 대화와 같은 셋에 「상품표와 다른 옵션」 을 더한 넷 가운데 하나다.
> - 입금 대조(bank_section): 설명이 「은행 앱에서 받은 거래내역 파일(CSV, xls, xlsx)을 넣거나 거래내역 표를 복사해 붙여 넣으세요.」 로, 파일 버튼이 「거래내역 파일 고르기」(bank_file, `.csv,.xls,.xlsx`)로 바뀐다. 붙여 넣기 칸은 1차와 같다.
> - 분석 이벤트(동의한 경우): 대화 처리가 끝나면 `chat_parsed`(`format`), 폼 응답 처리가 끝나면 `form_parsed`(`format`, `orders_bucket`), CSV 를 내려주면 `order_sheet_download`(`format`=csv, `people_bucket`). 매개변수 값은 구간·형식 이름뿐이다.

상태별 명세 `loading` 원문:

> PNG `UX-group-buy-order-reconciler-i2-01.loading.png`. 「주문표 만들기」 를 누른 뒤 처리가 끝날 때까지. 꼴은 1차와 같다.
>
> - 「넣은 대화」 와 파일 이름, 「대화를 읽는 중이에요」(loading_status, `role="status"`), 진행 막대, 「파일은 이 기기 안에서만 읽어요. 대화가 길면 몇 초 걸려요.」, 아래 주문표 뼈대.
> - 폼 응답이면 라벨이 「넣은 폼 응답」, 상태 문구가 「폼 응답을 읽는 중이에요」 다.
> - 거래내역(CSV·xls·xlsx)을 읽는 동안에는 bank_section 안에 「거래내역을 읽는 중이에요」 를 보인다.
> - 300ms 안에 끝나면 이 상태를 건너뛴다. 동작 줄이기 설정이면 막대를 멈추고 문구만 보인다.

상태별 명세 `empty` 원문:

> PNG `UX-group-buy-order-reconciler-i2-01.empty.png`. 처음 연 화면이다.
>
> - 제목 「카톡 공구 주문 정리와 입금 확인」, 안내 「카카오톡 대화 내보내기나 폼 응답 CSV 와 상품표를 넣으면 사람별 주문표가 나와요.」(empty_guide), 자물쇠 아이콘과 개인정보 안내(privacy_note).
> - ① 단계 묶음 「1. 주문과 상품표 넣기」:
>   - 「주문을 받은 곳」(order_source, 라벨 order_source_title): 두 칸짜리 라디오 「카톡 대화」(source_chat, 처음 선택) / 「폼 응답 CSV」(source_form). 고른 칸은 2px 주 색 테두리와 굵은 글자다.
>   - 카톡 대화를 고르면: 「대화 파일」 라벨, 「대화 파일 고르기」(chat_file, `.txt,.csv`), 도움말 「카카오톡 모바일·PC 대화 내보내기 txt·csv(한국어·영어 설정)」, 「또는 대화 내용 붙여 넣기」 칸(chat_paste).
>   - 폼 응답 CSV 를 고르면 그 자리가 폼 응답 파일 묶음으로 바뀐다(추가 상태 form).
>   - 「상품표」 칸(product_table)과 도움말, 「주문표 만들기」(process_button). 주문 입력(대화 파일·붙여 넣기, 또는 폼 응답과 이름 열·주문 열 하나 이상)과 상품표가 모두 있어야 눌린다.
>   - 받은 곳을 바꾸면 다른 쪽에 넣은 것은 지운다.
> - 처음 방문이면 동의 배너(consent_banner)가 1차와 같은 꼴·문구로 뜬다. `data-sdlc-consent` 속성도 같다.
> - 처리했는데 주문을 하나도 읽지 못했으면 같은 ① 단계 화면에 「주문으로 읽은 메시지가 없어요. 상품표의 상품명이 대화에 나온 이름과 같은지 확인해 주세요.」 를 보인다(1차와 같다). 폼 응답이면 「주문으로 읽은 응답이 없어요. 주문 열과 상품표의 상품명을 확인해 주세요.」 다.
> - 화면 아래(③ 단계 뒤, 결과가 없을 때는 ① 단계 뒤)에 「자주 묻는 질문」 묶음을 둔다. 질문을 누르면 답이 펼쳐진다(`<details>`). 같은 질문과 답만 FAQPage JSON-LD 로 낸다(spec 5절). 묶음은 시안 PNG 밖(스크롤 아래)에 있다.
>   - 「어떤 대화 파일을 넣을 수 있나요?」 → 「카카오톡 대화 내보내기 가운데 모바일 txt(한국어·영어), PC txt(한국어·영어), PC csv 를 읽어요. 구글폼 같은 폼 응답 CSV 도 넣을 수 있어요.」
>   - 「은행 거래내역은 어떤 파일로 넣나요?」 → 「은행 앱에서 받은 CSV, xls, xlsx 파일이나 거래내역 화면에서 복사한 표를 넣으면 돼요. 암호가 걸린 파일은 열 수 없어요.」
>   - 「넣은 파일은 어디로 가나요?」 → 「어디로도 보내지 않아요. 파일은 이 브라우저 안에서만 읽고, 창을 닫으면 사라져요.」
>   - 「미입금 안내 문구는 어떻게 보내나요?」 → 「입금 대조가 끝나면 남은 금액이 있는 사람과 금액이 채워진 문구가 나와요. 고친 뒤 복사해서 단톡방에 직접 붙여 넣으면 돼요.」

상태별 명세 `error` 원문:

> PNG `UX-group-buy-order-reconciler-i2-01.error.png`. 다섯 지원 형식 어느 것도 아닌 대화 파일을 처리했을 때(AC-001).
>
> - 주문표는 비어 있다(order_section 이 없다). 고른 파일 이름을 보이고 「대화 파일 고르기」 테두리가 2px 오류색으로 바뀐다. 그 아래 경고 아이콘과 format_error(`role="alert"`) 「읽을 수 없는 파일이에요. 카카오톡 대화 내보내기 가운데 모바일 txt(한국어·영어), PC txt(한국어·영어), PC csv 만 읽을 수 있어요.」. 이 한 문장에 지원 형식 다섯이 다 들어 있다.
> - 아래 점선 묶음 「내보내기 파일 받는 법」 세 줄. 포커스를 「대화 파일 고르기」 로 옮긴다.
> - 분석 이벤트(동의한 경우): `chat_parsed`(`format`=unknown).
> - 같은 자리의 다른 오류(화면 꼴은 같다):
>   - `.txt`·`.csv` 가 아닌 파일을 끌어 놓으면 「txt 나 csv 파일만 넣을 수 있어요.」
>   - 상품표 줄을 읽지 못하면 1차 문구 그대로 상품표 칸 아래.
>   - 폼 응답 CSV 에서 열 제목 줄을 찾지 못하면 폼 응답 파일 버튼 아래 「폼 응답 CSV 에서 열 제목 줄을 찾지 못했어요. 첫 줄이 질문 제목인 CSV 를 넣어 주세요.」. 분석 이벤트 `form_parsed`(`format`=unknown).

상태별 명세 `form` 원문:

> 추가 상태다. PNG `UX-group-buy-order-reconciler-i2-01.form.png`. 「폼 응답 CSV」 를 고르고 파일을 넣은 뒤 열을 고르는 모습이다(AC-002).
>
> - 「폼 응답 파일」 라벨 아래 파일 이름과 「응답 N개, 열 N개」, 오른쪽 「폼 응답 CSV 고르기」(form_file, `.csv`). 파일을 넣기 전에는 이 버튼이 꽉 찬 너비로 놓이고 도움말 「구글폼 등에서 내려받은 응답 CSV(첫 줄이 질문 제목)」 가 붙는다.
> - 「주문자 이름 열」(form_name_column, 라벨 form_name_column_label): 첫 줄의 열 제목을 선택지로 준다. 제목에 「이름」「닉네임」「대화명」 이 든 열이 있으면 미리 고른다.
> - 「주문 열(하나 이상)」(form_order_columns, 제목 form_order_columns_title): 이름 열을 뺀 열 제목마다 체크 칸. 설명 「열 제목이 상품표의 상품명과 같으면 칸의 숫자를 수량으로 읽어요. 다른 열은 칸의 글을 주문 메시지처럼 읽어요.」
>   - 처음에는 열 제목이 상품표의 상품명(옵션이 있으면 상품명과 옵션)과 같은 열만 미리 고른다. 상품표가 비어 있으면 아무것도 미리 고르지 않는다.
>   - 목록 아래 자물쇠 아이콘과 「고르지 않은 열의 값은 화면에 보이지 않아요.」
> - 이 단계에서 화면에 보이는 것은 열 제목뿐이다. 어느 열의 칸 값도 미리보기로 보이지 않는다. 처리 뒤에도 고르지 않은 열의 값은 주문표·확인 필요·대조·안내 문구 어디에도 나오지 않는다(REQ-002).
> - 판정 규칙은 spec REQ-002 그대로다. 수량 열의 칸이 비었거나 0 이면 그 상품은 주문하지 않은 것으로 본다. 숫자가 아닌 글이 있으면 그 칸은 확인 필요로 간다.
> - 상품표와 「주문표 만들기」 는 empty 와 같다.

상태별 명세 `reconciled` 원문:

> 추가 상태다. PNG `UX-group-buy-order-reconciler-i2-01.reconciled.png`. 거래내역 xlsx 를 넣고 「입금 맞춰 보기」 를 누른 뒤 대조 결과로 스크롤한 모습이다(AC-003, AC-004, AC-007).
>
> - bank_section: 「입금 대조」, 「거래내역 N건을 읽었어요」, 넣은 파일 이름, 열 고르기 둘(1차와 같은 미리 고르기 규칙에 「적요」 를 입금자명 후보로 더한다), 「입금 맞춰 보기」. 대조가 끝난 뒤에는 이 버튼이 보조 버튼 모양이 된다(다시 누르면 1차처럼 손으로 이은 것과 제안으로 이은 것을 지키며 다시 판정).
> - xls·xlsx 는 첫 시트만 읽는다. 위쪽의 안내·계좌 정보 줄을 건너뛰고 「입금」「입금액」「맡기신금액」「보낸분」「입금자명」「적요」「거래일시」 가운데 둘 이상이 든 첫 줄을 열 제목 줄로 삼는다.
> - 대조 결과(reconcile_section): 제목·설명은 1차와 같다. 묶음 순서는 주인 없는 입금 → 금액 불일치 → 미입금 → 입금 완료 → 금액 확인 필요. 0건 묶음은 감춘다.
> - 주인 없는 입금 행마다(unmatched_group):
>   - 입금자명·금액(굵게), 「M월 D일 HH:MM 입금」.
>   - 비슷한 이름의 주문자가 있으면 그 아래 바탕색 상자(suggest_list): 「이름이 비슷한 주문자예요. 맞으면 눌러서 이어 주세요.」(suggest_title), 후보마다 이름(굵게)·「미입금 N원」 또는 「불일치 N원」(남은 금액), 남은 금액이 입금액과 같으면 뒤에 「, 금액 같음」, 오른쪽 「이 주문자에게 잇기」(suggest_accept).
>   - 후보 고르기 규칙은 spec REQ-004 그대로다(공백·괄호와 괄호 안 글·숫자·기호·이모지를 빼고 견준다. 남은 금액이 입금액과 같은 사람이 앞, 최대 세 명, 입금 완료와 금액 확인 필요 주문자는 빼고).
>   - 비슷한 이름이 없으면 상자가 없다.
>   - 상자가 있든 없든 행 끝에 「주문자에게 잇기」(link_button)가 있고 누르면 1차와 같은 손으로 잇기 고르기(link_picker)가 펼쳐진다.
>   - 제안을 보이는 것만으로는 어느 상태도 바뀌지 않는다. 「이 주문자에게 잇기」 를 누르면 1차 손으로 잇기와 같은 규칙으로 그 입금을 그 주문자에게 잇는다. 입금은 주인 없는 입금에서 빠지고 주문자는 입금액 합이 주문 합계와 같으면 입금 완료, 다르면 금액 불일치로 간다. 그 주문자 행에 「손으로 이음」 과 「잇기 취소」 가 붙는 것도 1차와 같다.
> - 금액 불일치·미입금·입금 완료 묶음은 1차와 같다. 잇기 고르기 후보의 금액은 남은 금액이다.
> - 금액 확인 필요(amount_check_group): 주문 합계가 0원인 주문자. 무채 칩(돋보기 아이콘 + 「금액 확인 필요」)과 「N명」, 설명 「주문 합계가 0원이라 입금 대조와 안내 문구에서 뺐어요. 상품표의 단가를 확인해 주세요.」, 행마다 이름·「0원」. 이 주문자는 입금이 있어도 짝짓지 않고(그 입금은 주인 없는 입금으로 남는다) 유사 이름 후보와 잇기 후보와 안내 문구에서 빠진다(REQ-007).
> - 분석 이벤트(동의한 경우): 대조가 끝나면 `reconcile_complete`(`bank_format`=csv|xls|xlsx|paste, `unmatched_bucket`, `unpaid_bucket`). 제안이 하나 이상 보이면 대조마다 한 번 `name_suggest_shown`(`suggest_bucket`), 「이 주문자에게 잇기」 를 누르면 `name_suggest_accept`.

상태별 명세 `reminder` 원문:

> 추가 상태다. PNG `UX-group-buy-order-reconciler-i2-01.reminder.png`. 대조 결과 아래 미입금 안내 문구 묶음으로 스크롤한 모습이다(AC-005).
>
> - 남은 금액(주문 합계 − 이은 입금 합)이 0원보다 큰 주문자가 하나 이상 있을 때만 대조 결과 바로 아래에 보인다. 없으면 묶음이 없다. 미입금과 덜 낸 금액 불일치 주문자가 들어가고 더 낸 금액 불일치·입금 완료·금액 확인 필요 주문자는 들어가지 않는다.
> - 묶음(reminder_section): 제목 「미입금 안내 문구」(reminder_title), 설명 「남은 금액이 있는 주문자를 채웠어요. 칸에서 고친 뒤 복사해 단톡방에 붙여 넣으세요.」, 라벨 「안내 문구」 와 여러 줄 칸(reminder_text).
> - 칸의 처음 글(줄마다):
>   1. 「공구 입금 안내드려요.」
>   2. 「아래 분들은 아직 입금이 확인되지 않았어요.」
>   3. 주문자마다 「<대화명> 님 <남은 금액>원」 한 줄. 순서는 미입금 묶음 순서 다음에 금액 불일치 묶음 순서다.
>   4. 「입금하신 분은 말씀해 주세요.」
>   5. 꼬리말이 켜져 있으면 「공구장부로 정리했어요 <사이트 주소>/?utm_source=reminder_footer」. 사이트 주소는 빌드 때 받은 운영 주소다(시안의 주소는 예시).
> - 「꼬리말 붙이기」 체크 칸(reminder_footer, 처음 켜짐)과 도움말 「문구 끝에 공구장부 링크 한 줄이 붙어요. 끄면 그 줄이 빠져요.」
>   - 끄면 칸 글의 끝 줄이 꼬리말 줄과 같을 때 그 줄을 지운다. 켜면 칸 글 끝에 꼬리말 줄을 붙인다(이미 끝 줄이 꼬리말이면 붙이지 않는다). 주최자가 고친 나머지 글은 그대로 둔다.
> - 「안내 문구 복사하기」(reminder_copy, 주 버튼): 누르면 칸의 지금 글을 그대로 클립보드에 넣고 버튼 아래에 「복사했어요. 단톡방에 붙여 넣으세요.」(reminder_copied, `role="status"`)를 보인다. 칸을 다시 고치면 이 문구를 지운다.
>   - 클립보드에 넣지 못하면 같은 자리에 「복사하지 못했어요. 칸의 글을 길게 눌러 직접 복사해 주세요.」 를 보이고 칸의 글 전체를 선택해 둔다.
> - 손으로 잇기·제안 잇기·잇기 취소로 대조가 바뀌면 칸을 처음 글로 다시 채운다. 이때 주최자가 칸을 고친 적이 있으면 바꾸기 전에 칸 아래 「대조가 바뀌어 안내 문구를 다시 채웠어요.」 를 보인다.
> - 안내 문구는 보내지 않는다. 복사만 한다. 계좌번호 같은 회차 정보는 주최자가 칸에서 직접 넣는다.
> - 분석 이벤트(동의한 경우): 복사에 성공하면 `reminder_copy`(`footer`=on|off, `unpaid_bucket`). 칸의 글은 담지 않는다.

상태별 명세 `bankerror` 원문:

> 추가 상태다. PNG `UX-group-buy-order-reconciler-i2-01.bankerror.png`. 열 제목 줄을 찾지 못한 거래내역 xlsx 를 넣었을 때(AC-003).
>
> - 대조 결과 대신 bank_section 안에 넣은 파일 이름, 2px 오류색 테두리의 「거래내역 파일 고르기」, 경고 아이콘과 bank_error(`role="alert"`) 「거래내역에서 열 제목 줄을 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.」. 포커스를 「거래내역 파일 고르기」 로 옮긴다.
> - 같은 자리의 다른 오류:
>   - 암호가 걸린 파일: 「암호가 걸린 파일은 열 수 없어요. 은행 앱에서 암호 없이 다시 받거나 CSV, xls, xlsx 파일이나 복사한 표를 넣어 주세요.」
>   - 붙여 넣은 글에서 표를 찾지 못함: 1차 문구 「거래내역에서 표를 찾지 못했어요. CSV 파일이나 은행 앱에서 복사한 표를 넣어 주세요.」 를 「거래내역에서 표를 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.」 로 바꾼다.
>   - 지원하지 않는 확장자: 「CSV, xls, xlsx 파일만 넣을 수 있어요.」
> - 분석 이벤트(동의한 경우): `bank_parse_failed`(`bank_format`=csv|xls|xlsx|paste|unknown).

보이는 문구 절 원문:

> 1차 문구 가운데 바뀌지 않은 것도 이 화면에 보이는 것은 모두 적는다.
>
> | 자리 | 문구 |
> |---|---|
> | 머리줄 워드마크 | 공구장부 |
> | 머리줄 링크 | 가격 안내 |
> | 페이지 제목 | 카톡 공구 주문 정리와 입금 확인 |
> | 처음 안내 | 카카오톡 대화 내보내기나 폼 응답 CSV 와 상품표를 넣으면 사람별 주문표가 나와요. |
> | 개인정보 안내 | 파일은 이 브라우저 안에서만 읽고 어디에도 보내지 않아요. |
> | ① 단계 제목 | 1. 주문과 상품표 넣기 |
> | 받은 곳 라벨 | 주문을 받은 곳 |
> | 받은 곳 1 | 카톡 대화 |
> | 받은 곳 2 | 폼 응답 CSV |
> | 대화 파일 라벨 | 대화 파일 |
> | 대화 파일 버튼 | 대화 파일 고르기 |
> | 대화 파일 도움말 | 카카오톡 모바일·PC 대화 내보내기 txt·csv(한국어·영어 설정) |
> | 붙여 넣기 라벨 | 또는 대화 내용 붙여 넣기 |
> | 붙여 넣기 자리표시 | 내보낸 대화 내용을 그대로 붙여 넣기 |
> | 폼 파일 라벨 | 폼 응답 파일 |
> | 폼 파일 버튼 | 폼 응답 CSV 고르기 |
> | 폼 파일 도움말 | 구글폼 등에서 내려받은 응답 CSV(첫 줄이 질문 제목) |
> | 폼 파일 요약 | 응답 N개, 열 N개 |
> | 이름 열 라벨 | 주문자 이름 열 |
> | 주문 열 제목 | 주문 열(하나 이상) |
> | 주문 열 설명 | 열 제목이 상품표의 상품명과 같으면 칸의 숫자를 수량으로 읽어요. 다른 열은 칸의 글을 주문 메시지처럼 읽어요. |
> | 고르지 않은 열 안내 | 고르지 않은 열의 값은 화면에 보이지 않아요. |
> | 상품표 라벨 | 상품표 |
> | 상품표 자리표시 | 사과 5kg 부사 32000 |
> | 상품표 도움말 | 한 줄에 하나씩: 상품명, 옵션, 단가 |
> | 처리 버튼 | 주문표 만들기 |
> | 주문 0건 | 주문으로 읽은 메시지가 없어요. 상품표의 상품명이 대화에 나온 이름과 같은지 확인해 주세요. |
> | 폼 주문 0건 | 주문으로 읽은 응답이 없어요. 주문 열과 상품표의 상품명을 확인해 주세요. |
> | 동의 배너 문장 | 방문 통계를 위해 분석 쿠키를 써도 될까요? 넣은 파일 내용은 통계에 담지 않아요. |
> | 동의 거절 | 허용 안 함 |
> | 동의 수락 | 허용 |
> | 읽는 중 라벨 | 넣은 대화 |
> | 읽는 중 상태 | 대화를 읽는 중이에요 |
> | 폼 읽는 중 라벨 | 넣은 폼 응답 |
> | 폼 읽는 중 상태 | 폼 응답을 읽는 중이에요 |
> | 읽는 중 설명 | 파일은 이 기기 안에서만 읽어요. 대화가 길면 몇 초 걸려요. |
> | 거래내역 읽는 중 | 거래내역을 읽는 중이에요 |
> | 형식 오류 | 읽을 수 없는 파일이에요. 카카오톡 대화 내보내기 가운데 모바일 txt(한국어·영어), PC txt(한국어·영어), PC csv 만 읽을 수 있어요. |
> | 형식 오류 도움 제목 | 내보내기 파일 받는 법 |
> | 도움 1 | 모바일은 단톡방 오른쪽 위 메뉴의 설정에서 대화 내용 내보내기를 고릅니다 |
> | 도움 2 | PC 는 단톡방 메뉴에서 대화 내보내기를 골라 txt 나 csv 로 저장합니다 |
> | 도움 3 | 받은 파일을 그대로 여기에 넣습니다 |
> | 파일 종류 오류 | txt 나 csv 파일만 넣을 수 있어요. |
> | 폼 형식 오류 | 폼 응답 CSV 에서 열 제목 줄을 찾지 못했어요. 첫 줄이 질문 제목인 CSV 를 넣어 주세요. |
> | 상품표 오류 | 상품표 N번째 줄을 읽지 못했어요. 상품명, 옵션, 단가 순서로 적어 주세요. |
> | 대화 요약 | <형식 이름> 대화, 메시지 N개, 상품 N종 |
> | 형식 이름 | 모바일 txt, PC txt, PC csv, 영어 모바일 txt, 영어 PC txt |
> | 폼 요약 | 폼 응답, 응답 N개, 상품 N종 |
> | 붙여 넣은 대화 이름 | 붙여 넣은 대화 |
> | 다시 넣기 버튼 | 파일 다시 넣기 |
> | 다시 넣기 확인 | 손으로 이은 입금 N건이 지워져요. 그래도 다시 넣으려면 한 번 더 누르세요. |
> | 30명 안내 제목 | 주문자가 30명을 넘었어요 |
> | 30명 안내 설명 | 30명 넘는 회차 정리는 구독으로 열릴 예정이에요. 지금은 주문표와 입금 대조를 그대로 쓸 수 있어요. |
> | 구독 버튼 | 구독 안내 보기 |
> | 주문표 제목 | 사람별 주문표 |
> | 주문자 수 | 주문자 N명 |
> | 표 머리 1 | 상품과 옵션 |
> | 표 머리 2 | 수량 |
> | 표 머리 3 | 금액 |
> | 사람 합계 | 합계 |
> | 발주 수량 제목 | 옵션별 발주 수량 |
> | 전체 합계 | 전체 합계 |
> | 금액 꼴 | N원 |
> | 내려받기 버튼 | 주문표 CSV 내려받기 |
> | 확인 필요 제목 | 확인 필요 |
> | 건수 | N건 |
> | 확인 필요 설명 | 주문표에 넣지 않은 메시지예요. 원문을 보고 단톡방에서 직접 확인해 주세요. |
> | 사유 1 | 상품표에 없는 상품 |
> | 사유 2 | 수량 없음 |
> | 사유 3 | 변경·취소 문장 |
> | 사유 4 | 상품표와 다른 옵션 |
> | 입금 대조 제목 | 입금 대조 |
> | 입금 대조 설명 | 은행 앱에서 받은 거래내역 파일(CSV, xls, xlsx)을 넣거나 거래내역 표를 복사해 붙여 넣으세요. |
> | 거래내역 버튼 | 거래내역 파일 고르기 |
> | 거래내역 붙여 넣기 라벨 | 또는 거래내역 붙여 넣기 |
> | 거래내역 자리표시 | 거래일시, 보낸분, 입금액이 든 표를 그대로 붙여 넣기 |
> (원문 139줄 가운데 앞 80줄만 옮겼다. 나머지는 출처 파일에 있다)

| UXKEY | 설명 |
|---|---|
| uxkey:ux.group_buy_order_reconciler_i2.01.pricing_link | 머리줄 「가격 안내」 링크. UX-i2-02 로 간다 |
| uxkey:ux.group_buy_order_reconciler_i2.01.empty_guide | 처음 화면 안내 문장 |
| uxkey:ux.group_buy_order_reconciler_i2.01.privacy_note | 파일을 브라우저 밖으로 보내지 않는다는 문장 |
| uxkey:ux.group_buy_order_reconciler_i2.01.consent_banner | 분석 쿠키 동의 배너 묶음 |
| uxkey:ux.group_buy_order_reconciler_i2.01.consent_text | 동의 배너 문장 |
| uxkey:ux.group_buy_order_reconciler_i2.01.consent_accept | 동의 「허용」 버튼. `data-sdlc-consent="accept"` 를 함께 단다 |
| uxkey:ux.group_buy_order_reconciler_i2.01.consent_reject | 동의 「허용 안 함」 버튼. `data-sdlc-consent="reject"` 를 함께 단다 |
| uxkey:ux.group_buy_order_reconciler_i2.01.order_source | 「주문을 받은 곳」 라디오 묶음 |
| uxkey:ux.group_buy_order_reconciler_i2.01.order_source_title | 「주문을 받은 곳」 라벨 |
| uxkey:ux.group_buy_order_reconciler_i2.01.source_chat | 「카톡 대화」 라디오 |
| uxkey:ux.group_buy_order_reconciler_i2.01.source_form | 「폼 응답 CSV」 라디오 |
| uxkey:ux.group_buy_order_reconciler_i2.01.chat_file | 「대화 파일 고르기」 버튼(txt·csv) |
| uxkey:ux.group_buy_order_reconciler_i2.01.chat_paste | 대화 내용 붙여 넣기 입력 칸 |
| uxkey:ux.group_buy_order_reconciler_i2.01.form_file | 「폼 응답 CSV 고르기」 버튼 |
| uxkey:ux.group_buy_order_reconciler_i2.01.form_name_column | 주문자 이름 열 고르기 묶음(라벨과 선택 칸) |
| uxkey:ux.group_buy_order_reconciler_i2.01.form_name_column_label | 「주문자 이름 열」 라벨 |
| uxkey:ux.group_buy_order_reconciler_i2.01.form_order_columns | 주문 열 체크 칸 묶음. 체크 칸 라벨이 열 제목 |
| uxkey:ux.group_buy_order_reconciler_i2.01.form_order_columns_title | 「주문 열(하나 이상)」 제목 |
| uxkey:ux.group_buy_order_reconciler_i2.01.product_table | 상품표 입력 칸 |
| uxkey:ux.group_buy_order_reconciler_i2.01.process_button | 「주문표 만들기」 버튼 |
| uxkey:ux.group_buy_order_reconciler_i2.01.loading_status | 「대화를 읽는 중이에요」·「폼 응답을 읽는 중이에요」 상태 문구 |
| uxkey:ux.group_buy_order_reconciler_i2.01.format_error | 읽을 수 없는 대화 파일 오류와 지원 형식 다섯 |
| uxkey:ux.group_buy_order_reconciler_i2.01.reset_button | 「파일 다시 넣기」 버튼 |
| uxkey:ux.group_buy_order_reconciler_i2.01.limit_notice | 30명 초과 안내 묶음. 30명 이하이면 없다 |
| uxkey:ux.group_buy_order_reconciler_i2.01.limit_title | 「주문자가 30명을 넘었어요」 제목 |
| uxkey:ux.group_buy_order_reconciler_i2.01.limit_text | 30명 초과 안내 설명 |
| uxkey:ux.group_buy_order_reconciler_i2.01.upgrade_button | 「구독 안내 보기」 링크 버튼. 가격 안내를 30명 한도 진입으로 연다 |
| uxkey:ux.group_buy_order_reconciler_i2.01.order_section | 사람별 주문표 묶음 |
| uxkey:ux.group_buy_order_reconciler_i2.01.order_title | 「사람별 주문표」 제목 |
| uxkey:ux.group_buy_order_reconciler_i2.01.download_button | 「주문표 CSV 내려받기」 버튼 |
| uxkey:ux.group_buy_order_reconciler_i2.01.needs_check_section | 확인 필요 목록 묶음 |
| uxkey:ux.group_buy_order_reconciler_i2.01.needs_check_title | 「확인 필요」 제목 |
| uxkey:ux.group_buy_order_reconciler_i2.01.bank_section | 거래내역 넣기 묶음 |
| uxkey:ux.group_buy_order_reconciler_i2.01.bank_title | 「입금 대조」 제목 |
| uxkey:ux.group_buy_order_reconciler_i2.01.bank_file | 「거래내역 파일 고르기」 버튼(CSV·xls·xlsx) |
| uxkey:ux.group_buy_order_reconciler_i2.01.bank_paste | 거래내역 붙여 넣기 입력 칸 |
| uxkey:ux.group_buy_order_reconciler_i2.01.bank_error | 거래내역을 읽지 못한 이유와 지원 형식 문구 |
| uxkey:ux.group_buy_order_reconciler_i2.01.name_column | 입금자명 열 고르기 묶음 |
| uxkey:ux.group_buy_order_reconciler_i2.01.name_column_label | 「입금자명 열」 라벨 |
| uxkey:ux.group_buy_order_reconciler_i2.01.amount_column | 입금액 열 고르기 묶음 |
| uxkey:ux.group_buy_order_reconciler_i2.01.amount_column_label | 「입금액 열」 라벨 |
| uxkey:ux.group_buy_order_reconciler_i2.01.reconcile_button | 「입금 맞춰 보기」 버튼 |
| uxkey:ux.group_buy_order_reconciler_i2.01.reconcile_section | 대조 결과 묶음 |
| uxkey:ux.group_buy_order_reconciler_i2.01.reconcile_title | 「대조 결과」 제목 |
| uxkey:ux.group_buy_order_reconciler_i2.01.unmatched_group | 주인 없는 입금 묶음 |
| uxkey:ux.group_buy_order_reconciler_i2.01.unmatched_title | 「주인 없는 입금」 묶음 머리 |
| uxkey:ux.group_buy_order_reconciler_i2.01.suggest_list | 주인 없는 입금 행의 유사 이름 제안 상자(행마다) |
| uxkey:ux.group_buy_order_reconciler_i2.01.suggest_title | 「이름이 비슷한 주문자예요」 문장 |
| uxkey:ux.group_buy_order_reconciler_i2.01.suggest_accept | 후보의 「이 주문자에게 잇기」 버튼(후보마다) |
| uxkey:ux.group_buy_order_reconciler_i2.01.link_button | 주인 없는 입금 행의 「주문자에게 잇기」 버튼(행마다) |
| uxkey:ux.group_buy_order_reconciler_i2.01.link_picker | 이을 주문자를 고르는 펼침 묶음 |
| uxkey:ux.group_buy_order_reconciler_i2.01.link_picker_title | 「누구의 입금인지 고르세요」 문장 |
| uxkey:ux.group_buy_order_reconciler_i2.01.link_confirm | 「선택한 주문자에게 잇기」 버튼 |
| uxkey:ux.group_buy_order_reconciler_i2.01.mismatch_group | 금액 불일치 묶음 |
| uxkey:ux.group_buy_order_reconciler_i2.01.mismatch_title | 「금액 불일치」 묶음 머리 |
| uxkey:ux.group_buy_order_reconciler_i2.01.unpaid_group | 미입금 묶음 |
| uxkey:ux.group_buy_order_reconciler_i2.01.unpaid_title | 「미입금」 묶음 머리 |
| uxkey:ux.group_buy_order_reconciler_i2.01.paid_group | 입금 완료 묶음 |
| uxkey:ux.group_buy_order_reconciler_i2.01.paid_title | 「입금 완료」 묶음 머리 |
| uxkey:ux.group_buy_order_reconciler_i2.01.amount_check_group | 금액 확인 필요(주문 합계 0원) 묶음 |
| uxkey:ux.group_buy_order_reconciler_i2.01.amount_check_title | 「금액 확인 필요」 묶음 머리 |
| uxkey:ux.group_buy_order_reconciler_i2.01.reminder_section | 미입금 안내 문구 묶음 |
| uxkey:ux.group_buy_order_reconciler_i2.01.reminder_title | 「미입금 안내 문구」 제목 |
| uxkey:ux.group_buy_order_reconciler_i2.01.reminder_text | 안내 문구 여러 줄 칸 |
| uxkey:ux.group_buy_order_reconciler_i2.01.reminder_footer | 「꼬리말 붙이기」 체크 칸 |
| uxkey:ux.group_buy_order_reconciler_i2.01.reminder_copy | 「안내 문구 복사하기」 버튼 |
| uxkey:ux.group_buy_order_reconciler_i2.01.reminder_copied | 복사 결과 문구(성공·실패) |

### 4.2 UX-group-buy-order-reconciler-i2-02 가격 안내

- 출처: `epics/group-buy-order-reconciler-i2/ux/screens/UX-group-buy-order-reconciler-i2-02.md` (승인 blob `90d6ed3abb6c9572714620f41f69a88b561f64a4`)
- decided-by: UXDR-0002
- `na:` 상태: empty

상태별 명세 `default` 원문:

> PNG `UX-group-buy-order-reconciler-i2-02.default.png`. 1차와 같다.
>
> - 머리줄: 워드마크 「공구장부」, 오른쪽 「주문 정리로 돌아가기」(tool_link).
> - 제목 「가격 안내」(pricing_title)와 「구독이 열리기 전까지는 지금 있는 기능을 모두 무료로 써요.」
> - 한 묶음 안에 「지금 무료로 쓰는 기능」(free_title) 세 줄과 「구독으로 열릴 기능」(paid_title) 세 줄, 「구독 가격은 출시 알림에서 먼저 알려 드려요.」
> - 알림 받기 묶음: 라벨 「구독 출시 알림 받을 이메일」, 이메일 칸(email_input, `type=email`, `autocomplete=email`, 자리표시 `name@example.com`), 도움말, 주 버튼 「출시 알림 받기」(submit_button).

상태별 명세 `loading` 원문:

> PNG `UX-group-buy-order-reconciler-i2-02.loading.png`. 수신처 응답을 기다리는 동안. 1차와 같다.
>
> - 이메일 칸 읽기 전용(회색 면), 버튼 글자 「등록하는 중」 이고 눌리지 않는다. 폼에 `aria-busy="true"`. 10초 안에 응답이 없으면 error 의 수신처 실패 문구로 바꾼다.

상태별 명세 `error` 원문:

> PNG `UX-group-buy-order-reconciler-i2-02.error.png`. 이메일 형식이 맞지 않을 때. 1차와 같다.
>
> - 제출하지 않는다. 칸 테두리 2px 오류색, `aria-invalid="true"`, 칸 아래 경고 아이콘과 email_error(`role="alert"`). 포커스를 이메일 칸으로 옮긴다. 칸을 고치기 시작하면 문구를 지운다.
> - 수신처가 실패를 돌려주면 같은 자리에 수신처 실패 문구를 보이고 입력값은 남긴다(테두리와 `aria-invalid` 는 형식 오류일 때만).

상태별 명세 `offline` 원문:

> PNG `UX-group-buy-order-reconciler-i2-02.offline.png`. 제출하려는데 연결이 없을 때. 1차와 같다.
>
> - 입력값을 남기고 칸 아래 회색 상자에 와이파이 끊김 아이콘과 offline_message(`role="status"`). 버튼은 그대로 눌린다.

상태별 명세 `done` 원문:

> 추가 상태다. PNG `UX-group-buy-order-reconciler-i2-02.done.png`. 수신처가 성공을 돌려준 뒤. 1차와 같다.
>
> - 알림 받기 묶음이 체크 아이콘과 done_message(`role="status"`), 등록한 주소, 「주문 정리로 돌아가기」 보조 버튼으로 바뀐다.
> - 분석 이벤트 `preregister_submit` 를 한 번 보낸다(동의한 경우). 매개변수에 이메일을 넣지 않는다.

보이는 문구 절 원문:

> | 자리 | 문구 |
> |---|---|
> | 머리줄 워드마크 | 공구장부 |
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
| uxkey:ux.group_buy_order_reconciler_i2.02.tool_link | 머리줄 「주문 정리로 돌아가기」 링크 |
| uxkey:ux.group_buy_order_reconciler_i2.02.pricing_title | 「가격 안내」 페이지 제목 |
| uxkey:ux.group_buy_order_reconciler_i2.02.free_title | 「지금 무료로 쓰는 기능」 제목 |
| uxkey:ux.group_buy_order_reconciler_i2.02.paid_title | 「구독으로 열릴 기능」 제목 |
| uxkey:ux.group_buy_order_reconciler_i2.02.email_input | 구독 출시 알림 이메일 입력 칸 |
| uxkey:ux.group_buy_order_reconciler_i2.02.submit_button | 「출시 알림 받기」 버튼. 보내는 동안 「등록하는 중」 |
| uxkey:ux.group_buy_order_reconciler_i2.02.email_error | 이메일 형식 오류·수신처 실패 문구 |
| uxkey:ux.group_buy_order_reconciler_i2.02.done_message | 등록 완료 문구 |
| uxkey:ux.group_buy_order_reconciler_i2.02.offline_message | 연결이 없어 등록하지 못했다는 문구 |

### 4.3 UXDR-0002: 2차 기능은 정리 도구 한 화면의 세 단계 안에 넣고, 제안·안내 문구·30명 안내는 사람이 누르기 전에는 아무것도 바꾸지 않는다

- 출처: `decisions/uxdr/0002-increment-2-ledger-additions.md` (승인 blob `44808bcb71f14d15d412f929fe7ae05b9c653966`)

Decision 절 원문:

> **결정**: 새 기능은 모두 정리 도구 한 화면의 세 단계 안 제자리에 넣고(받은 곳 고르기와 폼 열 고르기는 ① 단계, 30명 안내는 주문표 바로 위, 유사 이름 제안은 주인 없는 입금 행 안, 금액 확인 필요는 대조 결과 맨 아래 묶음, 안내 문구는 대조 결과 바로 아래), 제안·꼬리말·30명 안내는 모두 사람이 눌러야만 무엇이 바뀌는 꼴로 둔다.
>
> 부연:
>
> - ① 단계 맨 위에 「주문을 받은 곳」 라디오 두 칸(카톡 대화 / 폼 응답 CSV)을 둔다. 대화 다섯 형식은 고르게 하지 않고 파일에서 알아본다. 폼 응답은 파일을 넣은 뒤 이름 열 하나와 주문 열 체크 칸을 고른다. 열 제목만 보이고 칸 값 미리보기는 두지 않는다.
> - 유사 이름 제안은 주인 없는 입금 행 안의 바탕색 상자다. 후보마다 이름·남은 금액·(같으면) 「금액 같음」 과 「이 주문자에게 잇기」 버튼. 보이기만 해서는 어떤 상태도 바뀌지 않고 누르면 1차 손으로 잇기와 같은 규칙으로 잇는다. 1차 「주문자에게 잇기」 는 그대로 남긴다.
> - 「금액 확인 필요」 는 다섯째 상태 묶음이다. 판정에서 뺀 상태라 무채 칩(돋보기)으로 맨 아래 둔다.
> - 미입금 안내 문구는 고칠 수 있는 여러 줄 칸이다. 꼬리말은 칸 안의 마지막 한 줄로 보이고 바로 아래 「꼬리말 붙이기」 체크 칸이 그 줄을 붙이거나 뺀다. 「안내 문구 복사하기」 는 칸의 지금 글을 그대로 복사한다. 보내기는 하지 않는다.
> - 30명 초과 안내는 주문표 바로 위의 흰 면 묶음과 보조 버튼 「구독 안내 보기」 다. 상태 색·경고 아이콘을 쓰지 않고 닫기 버튼도 두지 않는다. 버튼은 가격 안내 화면을 그대로 연다.
> - 가격 안내 화면은 1차 그대로다. 진입(머리줄 / 30명 한도)은 분석 매개변수로만 가르고 화면은 같다.
> - 자주 묻는 질문은 ① 단계(결과가 있으면 ③ 단계) 뒤에 펼침 목록으로 둔다.

### 4.4 프로젝트 DESIGN.md

- 출처: `DESIGN.md` (승인 blob `83928505e77855f5155dfdb350780f4681f51e3e`)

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
> - 주 버튼: primary 바탕, 흰 글자, 높이 48, 너비 꽉. 화면마다 주 버튼은 하나다(정리 도구는 단계마다 「주문표 만들기」 → 「주문표 CSV 내려받기」 → 「입금 맞춰 보기」 가 차례로 주 버튼이 된다).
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
