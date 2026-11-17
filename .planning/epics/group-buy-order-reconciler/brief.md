<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: active
project: group-buy-order-reconciler
stack: null
epic-key: group-buy-order-reconciler
input-docs:
  - epics/group-buy-order-reconciler/approvals/DESIGN-group-buy-order-reconciler@ad7ccd8e498cd85672bbe7584ad890b85c9d2049.md
  - epics/group-buy-order-reconciler/approvals/PRD-group-buy-order-reconciler@f40ea73cb16dfcbbe8c3d6f7e49002938f4dd3d1.md
related: []
supersedes: null
superseded-by: null
---

# group-buy-order-reconciler 승인된 상류 입력

S4a 를 기동한 tick 이 승인된 S2·S3 의 승인 기록과 대상 파일에서 만든 스냅샷이다. 사람과 모델 세션은 이 파일을 고치지 않고 S4a 승인이 커밋한다. 정본은 Product 의 승인 기록이고 이 파일은 그 목록을 Source 에 옮긴 것이다.

## 1. 승인

| 단계 | 승인 ID | 승인 blob | 승인 기록 |
|---|---|---|---|
| S2 | PRD-group-buy-order-reconciler | f40ea73cb16dfcbbe8c3d6f7e49002938f4dd3d1 | epics/group-buy-order-reconciler/approvals/PRD-group-buy-order-reconciler@f40ea73cb16dfcbbe8c3d6f7e49002938f4dd3d1.md |
| S3 | DESIGN-group-buy-order-reconciler | ad7ccd8e498cd85672bbe7584ad890b85c9d2049 | epics/group-buy-order-reconciler/approvals/DESIGN-group-buy-order-reconciler@ad7ccd8e498cd85672bbe7584ad890b85c9d2049.md |

## 2. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/group-buy-order-reconciler/prd.md | f40ea73cb16dfcbbe8c3d6f7e49002938f4dd3d1 |

## 3. S3 대상 파일

| Product 경로 | blob |
|---|---|
| DESIGN.md | c14540e242455f7806ffe0178329b506148abe50 |
| decisions/adr/0001-static-nextjs-ledger-on-firebase.md | 9c1024c9e09380965aa8d63e27324ae664f3e54a |
| decisions/uxdr/0001-single-page-ledger-flow.md | b12c770d9c284f7ff79f93be85504e8284bfffe9 |
| epics/group-buy-order-reconciler/analytics-spec.md | 3c6e0efa540aa15809dc9775546d381205fbbe06 |
| epics/group-buy-order-reconciler/criteria.json | c9af88291b45f7cdfad73484a9f60d443c688f20 |
| epics/group-buy-order-reconciler/release.json | 6d6c79e4839b32b7cecffe62ef8aa258425c1d7d |
| epics/group-buy-order-reconciler/test-plan.md | 2f77dac998c804e400e57454bd68c37c32d7d82f |
| epics/group-buy-order-reconciler/ux/analysis.md | 5f62d7db8454de3536979b5de3b77fedfcc6f8b3 |
| epics/group-buy-order-reconciler/ux/flows.json | 56546c733095fdf4eae6d7c3552ba3e1c193ce3a |
| epics/group-buy-order-reconciler/ux/keys.md | f3ee50671fcd0dded94ff5dadede164d590ad3c2 |
| epics/group-buy-order-reconciler/ux/screens/UX-group-buy-order-reconciler-01.default.png | 0d0b5905f5200353dff05a43d4439741f3361e5d |
| epics/group-buy-order-reconciler/ux/screens/UX-group-buy-order-reconciler-01.empty.png | 268c452bd97e456ce13ffef697fbe388310ce4c1 |
| epics/group-buy-order-reconciler/ux/screens/UX-group-buy-order-reconciler-01.error.png | 9d824990ccb5c2c148a202cffe2cd8364a45b91d |
| epics/group-buy-order-reconciler/ux/screens/UX-group-buy-order-reconciler-01.loading.png | c035444571e22cd9ffe8accdc1759515b5976852 |
| epics/group-buy-order-reconciler/ux/screens/UX-group-buy-order-reconciler-01.md | 666a384ea9cccf85f3d6040f515eb5c712c76b7e |
| epics/group-buy-order-reconciler/ux/screens/UX-group-buy-order-reconciler-01.reconciled.png | 376e961f66ac495a4a12e36fc6c49864073030e7 |
| epics/group-buy-order-reconciler/ux/screens/UX-group-buy-order-reconciler-02.default.png | 1e50fafad80ba9e115347033362cd227e82d1c9d |
| epics/group-buy-order-reconciler/ux/screens/UX-group-buy-order-reconciler-02.done.png | be97c25a616bf2016334f286bc960f329bc59a03 |
| epics/group-buy-order-reconciler/ux/screens/UX-group-buy-order-reconciler-02.error.png | 231a23400ab411dad3961f6af8b7c1e09ba59269 |
| epics/group-buy-order-reconciler/ux/screens/UX-group-buy-order-reconciler-02.loading.png | e8efa5caae40d01167ff7380e928a7472df05876 |
| epics/group-buy-order-reconciler/ux/screens/UX-group-buy-order-reconciler-02.md | 6b78350a2bf68407fca0ef44cfe5f916b2df7f70 |
| epics/group-buy-order-reconciler/ux/screens/UX-group-buy-order-reconciler-02.offline.png | af897d71db3fc7a275678660e85447ac95028c94 |
| epics/group-buy-order-reconciler/ux/screens/source.json | 65c3bdd1f45f988c49ddfe4d34ba9c33e2664e56 |
| epics/group-buy-order-reconciler/ux/screens/source/claude-design/UX-group-buy-order-reconciler-01.default.dc.html | 396422a42b43bef6196b23c5f7f19596d37b4e8a |
| epics/group-buy-order-reconciler/ux/screens/source/claude-design/UX-group-buy-order-reconciler-01.empty.dc.html | f5cee0991f00ea7ff748366e6f0b248b8a63416d |
| epics/group-buy-order-reconciler/ux/screens/source/claude-design/UX-group-buy-order-reconciler-01.error.dc.html | 830728defd185d8764e3da1f2f3a08c923d79453 |
| epics/group-buy-order-reconciler/ux/screens/source/claude-design/UX-group-buy-order-reconciler-01.loading.dc.html | e553935e6e821fa7f78fdfe66678ef1d78e4b983 |
| epics/group-buy-order-reconciler/ux/screens/source/claude-design/UX-group-buy-order-reconciler-01.reconciled.dc.html | 175cc5db505cfc12a42ec1edf8e57f7069933c15 |
| epics/group-buy-order-reconciler/ux/screens/source/claude-design/UX-group-buy-order-reconciler-02.default.dc.html | e8cc13e87c22721fb84d6e4fb1ba7d387abd6eff |
| epics/group-buy-order-reconciler/ux/screens/source/claude-design/UX-group-buy-order-reconciler-02.done.dc.html | ac11c71dd56a4ad1a3c2415c175f6169c874af28 |
| epics/group-buy-order-reconciler/ux/screens/source/claude-design/UX-group-buy-order-reconciler-02.error.dc.html | 0ef65b6135761630d2f66cc9136d3446f32bbad9 |
| epics/group-buy-order-reconciler/ux/screens/source/claude-design/UX-group-buy-order-reconciler-02.loading.dc.html | 8eb31c10c24c17272e1d618151a48c88c1461a24 |
| epics/group-buy-order-reconciler/ux/screens/source/claude-design/UX-group-buy-order-reconciler-02.offline.dc.html | 9f715a5c5d52bf8f927c59b80747d4f234031366 |
| epics/group-buy-order-reconciler/ux/screens/source/claude-design/canvas.json | 7aceacef1d85b5a4c29df577f40e3cd2144dad3c |
| epics/group-buy-order-reconciler/ux/screens/source/claude-design/support.js | 910d9a3fc1c0827f43bc5bdccfd97f774a6e3f3e |

## 4. UX 요지

승인된 S3 묶음의 화면 명세·UX Key 레지스트리·UXDR·프로젝트 DESIGN.md 에서 원문을 옮긴 사본이다. S4b 워커는 Product 를 읽지 못하므로 UI 배치와 요소를 이 절과 대조하고 화면 batch 는 DESIGN.md 사본을 프로젝트 DESIGN.md 로 쓴다. 정본은 출처 파일이고 인용 줄(`> `)은 원문 그대로다. 발췌 하나는 30줄에서 자른다.

### 4.1 UX-group-buy-order-reconciler-01 정리 도구

- 출처: `epics/group-buy-order-reconciler/ux/screens/UX-group-buy-order-reconciler-01.md` (승인 blob `666a384ea9cccf85f3d6040f515eb5c712c76b7e`)
- decided-by: UXDR-0001
- `na:` 상태: offline

상태별 명세 `default` 원문:

> PNG `UX-group-buy-order-reconciler-01.default.png`. 「주문표 만들기」 를 눌러 주문을 하나 이상 읽은 뒤의 화면이다(AC-001).
>
> - 맨 위 한 줄: 넣은 대화 파일 이름(붙여 넣었으면 「붙여 넣은 대화」)과 「메시지 N개, 상품 N종」, 오른쪽에 「파일 다시 넣기」(reset_button).
>   - 누르면 ① 단계 입력 칸으로 돌아가고 넣은 내용은 칸에 그대로 남겨 고칠 수 있게 한다. 손으로 이은 입금이 있으면 먼저 버튼 아래에 「손으로 이은 입금 N건이 지워져요. 그래도 다시 넣으려면 한 번 더 누르세요.」 를 보이고 두 번째 누름에서 돌아간다.
> - 사람별 주문표(order_section): 제목 「사람별 주문표」 와 「주문자 N명」.
>   - 표 머리 「상품과 옵션 / 수량 / 금액」 아래 2px 전경색 줄. 주문자마다 대화명 행(굵게), 품목 행(상품명과 옵션, 수량, 금액 = 수량 × 상품표 단가), 「합계」 행(위 hairline, 금액 아래 두 줄 밑줄).
>   - 주문자 순서는 대화에서 처음 주문한 순서다. 같은 사람의 같은 상품·옵션 주문은 한 행으로 합쳐 수량을 더한다.
>   - 표 아래 「옵션별 발주 수량」 목록(상품과 옵션마다 수량 합)과 「전체 합계」(두 줄 밑줄).
>   - 금액은 「51,000원」 꼴, 숫자는 오른쪽 정렬·고정폭 숫자.
>   - 표 아래 주 버튼 「주문표 CSV 내려받기」(download_button). 누르면 브라우저 안에서 CSV 를 만들어 내려준다(UTF-8 BOM, 사람별 주문 행과 옵션별 합계 행, AC-004). 파일 이름은 `공구주문표_<YYYYMMDD>.csv`(오늘 날짜).
> - 확인 필요(needs_check_section): 제목 「확인 필요」 와 「N건」, 설명 한 줄. 메시지마다 보낸 사람(굵게)·시각(「11월 14일 21:14」 꼴)·사유 칩(「상품표에 없는 상품」·「수량 없음」·「변경·취소 문장」 가운데 하나)·원문 상자(AC-002). 0건이면 이 묶음을 감춘다.
> - 입금 대조(bank_section): 제목 「입금 대조」, 설명 한 줄, 「거래내역 CSV 고르기」(bank_file), 「또는 거래내역 붙여 넣기」 칸(bank_paste).
>   - 파일이나 붙여 넣은 표를 읽으면 그 자리에 「거래내역 N건을 읽었어요」 와 열 고르기 둘(name_column·amount_column)과 주 버튼 「입금 맞춰 보기」(reconcile_button)가 나온다. 이 모습은 추가 상태 reconciled 에 있다.
>   - 열 고르기는 거래내역 첫 줄의 열 이름을 선택지로 준다. 「보낸분」「입금자명」「적요」 처럼 이름이 맞는 열이 있으면 미리 고르고, 「입금액」「입금」「맡기신금액」 이면 입금액 열로 미리 고른다. 둘 다 골라야 「입금 맞춰 보기」 가 눌린다.
> - 분석 이벤트(동의한 경우만): 처리가 끝나면 `chat_parsed` 한 번, CSV 를 내려주면 `order_sheet_download`. 매개변수는 건수 구간·결과 종류만 담는다(REQ-005, AC-007). 이름·원문·금액은 담지 않는다.

상태별 명세 `loading` 원문:

> PNG `UX-group-buy-order-reconciler-01.loading.png`. 「주문표 만들기」 를 누른 뒤 처리가 끝날 때까지.
>
> - 「넣은 대화」 와 파일 이름, 상태 문구 「대화를 읽는 중이에요」(loading_status, `role="status"`), 진행 막대, 설명 「파일은 이 기기 안에서만 읽어요. 대화가 길면 몇 초 걸려요.」
> - 아래에 주문표 뼈대(회색 막대)를 둔다. 처리가 300ms 안에 끝나면 이 상태를 건너뛰고 바로 default 를 보인다.
> - 동작 줄이기 설정이면 진행 막대를 움직이지 않고 문구만 보인다.
> - 거래내역을 읽는 동안에도 같은 꼴로 bank_section 안에 「거래내역을 읽는 중이에요」 를 보인다.

상태별 명세 `empty` 원문:

> PNG `UX-group-buy-order-reconciler-01.empty.png`. 처음 연 화면이다.
>
> - 제목 「카톡 공구 주문 정리와 입금 확인」, 안내 「카카오톡 대화 내보내기 txt 와 상품표를 넣으면 사람별 주문표가 나와요.」(empty_guide), 자물쇠 아이콘과 「파일은 이 브라우저 안에서만 읽고 어디에도 보내지 않아요.」(privacy_note).
> - ① 단계 묶음 「1. 대화와 상품표 넣기」: 「대화 파일」 라벨과 「대화 파일 고르기」(chat_file, `.txt` 만 고르게 한다), 도움말, 「또는 대화 내용 붙여 넣기」 칸(chat_paste), 「상품표」 칸(product_table, 도움말 「한 줄에 하나씩: 상품명, 옵션, 단가」), 「주문표 만들기」(process_button).
>   - 대화(파일이나 붙여 넣기)와 상품표가 모두 있어야 「주문표 만들기」 가 눌린다. 그 전에는 비활성 모양(회색 면)이다.
>   - 파일을 고르면 버튼 자리에 파일 이름과 「대화 파일 고르기」 가 함께 보인다(다시 고르기).
> - 처음 방문이면 화면 아래 동의 배너(consent_banner)가 뜬다. 문장(consent_text)과 「허용 안 함」(consent_reject)·「허용」(consent_accept). 어느 쪽이든 누르면 배너가 닫히고 그 선택을 이 브라우저에 기억한다. 배너가 떠 있어도 아래 화면을 쓸 수 있다(본문 아래 여백이 배너 높이만큼 있다).
> - 처리했는데 주문을 하나도 읽지 못했으면 같은 ① 단계 화면을 유지하고 「주문표 만들기」 위에 「주문으로 읽은 메시지가 없어요. 상품표의 상품명이 대화에 나온 이름과 같은지 확인해 주세요.」 를 보인다. 확정하지 못한 메시지가 있으면 그 아래에 확인 필요 목록을 그대로 보인다.

상태별 명세 `error` 원문:

> PNG `UX-group-buy-order-reconciler-01.error.png`. 카카오톡 모바일 내보내기 형식이 아닌 txt 를 처리했을 때(AC-003).
>
> - 주문표는 비어 있다(order_section 이 없다). 대화 파일 칸 테두리가 2px 오류색으로 바뀌고 그 아래에 경고 아이콘과 오류 문구(format_error, `role="alert"`) 「읽을 수 없는 파일이에요. 카카오톡 모바일 대화 내보내기 txt(Android·iOS, 한국어 설정)만 읽을 수 있어요.」
> - 아래에 점선 묶음 「내보내기 파일 받는 법」 세 줄을 보인다.
> - 포커스를 「대화 파일 고르기」 로 옮긴다.
> - 같은 자리의 다른 오류(화면 꼴은 같다):
>   - 상품표 줄을 읽지 못하면 상품표 칸 아래 「상품표 N번째 줄을 읽지 못했어요. 상품명, 옵션, 단가 순서로 적어 주세요.」
>   - 거래내역을 읽지 못하면 bank_section 안 입력 칸 아래 「거래내역에서 표를 찾지 못했어요. CSV 파일이나 은행 앱에서 복사한 표를 넣어 주세요.」 이때 분석 이벤트 `bank_parse_failed` 를 보낸다(동의한 경우).
>   - `.txt` 가 아닌 파일을 끌어 놓으면 「txt 파일만 넣을 수 있어요.」

상태별 명세 `reconciled` 원문:

> 추가 상태다. PNG `UX-group-buy-order-reconciler-01.reconciled.png`. 거래내역을 넣고 「입금 맞춰 보기」 를 누른 뒤 대조 결과로 스크롤한 모습이다(AC-005, AC-006).
>
> - bank_section: 「입금 대조」, 「거래내역 N건을 읽었어요」, 「입금자명 열」(name_column)·「입금액 열」(amount_column) 선택 칸, 「입금 맞춰 보기」.
> - 대조 결과(reconcile_section): 제목 「대조 결과」 와 설명 「이름과 금액이 같은 입금을 짝지었어요. 안내를 보내기 전에 통장에서 한 번 더 확인해 주세요.」
> - 판정: 입금자명과 주문자 대화명을 공백을 뺀 문자열로 견준다. 이름이 같고 그 이름의 입금액 합이 주문 합계와 같으면 입금 완료, 이름이 같고 합이 다르면 금액 불일치, 이름이 같은 입금이 없으면 미입금, 어느 주문자에도 맞지 않는 입금은 주인 없는 입금(spec REQ-004).
> - 묶음 순서: 주인 없는 입금 → 금액 불일치 → 미입금 → 입금 완료. 묶음 머리는 상태 칩(아이콘 + 상태 이름)과 건수(「N건」 또는 「N명」). 0건인 묶음은 감춘다.
>   - 주인 없는 입금(unmatched_group): 행마다 입금자명·금액(굵게), 「11월 14일 21:52 입금」, 「주문자에게 잇기」(link_button).
>   - 금액 불일치(mismatch_group): 행마다 대화명·「주문 N원」, 아래 줄 「입금 N원」 과 「N원 덜 냄」 또는 「N원 더 냄」.
>   - 미입금(unpaid_group)·입금 완료(paid_group): 행마다 대화명·주문 합계.
> - 손으로 잇기: 「주문자에게 잇기」 를 누르면 그 행 아래에 고르기 묶음(link_picker)이 펼쳐진다. 문장 「누구의 입금인지 고르세요」, 미입금·금액 불일치 주문자를 하나씩 고르는 단추(이름과 「미입금 N원」 또는 「불일치 N원」), 「닫기」 와 「선택한 주문자에게 잇기」(link_confirm).
>   - 이으면 그 입금은 주인 없는 입금에서 빠지고 그 주문자의 입금액 합에 더해 다시 판정한다. 같으면 입금 완료, 다르면 금액 불일치로 옮긴다(AC-006).
>   - 이은 주문자 행에는 「손으로 이음」 표시와 「잇기 취소」 버튼이 붙는다. 「잇기 취소」 는 그 입금을 주인 없는 입금으로 되돌린다.
> - 대조가 끝나면 분석 이벤트 `reconcile_complete` 를 한 번 보낸다(동의한 경우, 매개변수는 은행 형식 이름과 주인 없는 입금 건수 구간).

보이는 문구 절 원문:

> | 자리 | 문구 |
> |---|---|
> | 머리줄 워드마크 | 공구장부 |
> | 머리줄 링크 | 가격 안내 |
> | 페이지 제목 | 카톡 공구 주문 정리와 입금 확인 |
> | 처음 안내 | 카카오톡 대화 내보내기 txt 와 상품표를 넣으면 사람별 주문표가 나와요. |
> | 개인정보 안내 | 파일은 이 브라우저 안에서만 읽고 어디에도 보내지 않아요. |
> | ① 단계 제목 | 1. 대화와 상품표 넣기 |
> | 대화 파일 라벨 | 대화 파일 |
> | 대화 파일 버튼 | 대화 파일 고르기 |
> | 대화 파일 도움말 | 대화방 메뉴의 대화 내보내기로 받은 txt 파일 |
> | 붙여 넣기 라벨 | 또는 대화 내용 붙여 넣기 |
> | 붙여 넣기 자리표시 | 내보낸 txt 내용을 그대로 붙여 넣기 |
> | 상품표 라벨 | 상품표 |
> | 상품표 자리표시 | 사과 5kg 부사 32000 |
> | 상품표 도움말 | 한 줄에 하나씩: 상품명, 옵션, 단가 |
> | 처리 버튼 | 주문표 만들기 |
> | 주문 0건 | 주문으로 읽은 메시지가 없어요. 상품표의 상품명이 대화에 나온 이름과 같은지 확인해 주세요. |
> | 동의 배너 문장 | 방문 통계를 위해 분석 쿠키를 써도 될까요? 넣은 파일 내용은 통계에 담지 않아요. |
> | 동의 거절 | 허용 안 함 |
> | 동의 수락 | 허용 |
> | 읽는 중 라벨 | 넣은 대화 |
> | 읽는 중 상태 | 대화를 읽는 중이에요 |
> | 읽는 중 설명 | 파일은 이 기기 안에서만 읽어요. 대화가 길면 몇 초 걸려요. |
> | 거래내역 읽는 중 | 거래내역을 읽는 중이에요 |
> | 형식 오류 | 읽을 수 없는 파일이에요. 카카오톡 모바일 대화 내보내기 txt(Android·iOS, 한국어 설정)만 읽을 수 있어요. |
> | 형식 오류 도움 제목 | 내보내기 파일 받는 법 |
> | 도움 1 | 공구 단톡방에서 오른쪽 위 메뉴를 엽니다 |
> | 도움 2 | 설정에서 대화 내용 내보내기를 고릅니다 |
> | 도움 3 | 텍스트만 보내기로 받은 txt 를 여기에 넣습니다 |
> | 상품표 오류 | 상품표 N번째 줄을 읽지 못했어요. 상품명, 옵션, 단가 순서로 적어 주세요. |
> | 파일 종류 오류 | txt 파일만 넣을 수 있어요. |
> | 넣은 파일 요약 | 메시지 N개, 상품 N종 |
> | 붙여 넣은 대화 이름 | 붙여 넣은 대화 |
> | 다시 넣기 버튼 | 파일 다시 넣기 |
> | 다시 넣기 확인 | 손으로 이은 입금 N건이 지워져요. 그래도 다시 넣으려면 한 번 더 누르세요. |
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
> | 입금 대조 제목 | 입금 대조 |
> | 입금 대조 설명 | 은행 앱에서 받은 거래내역 CSV 를 넣거나 거래내역 표를 복사해 붙여 넣으세요. |
> | 거래내역 버튼 | 거래내역 CSV 고르기 |
> | 거래내역 붙여 넣기 라벨 | 또는 거래내역 붙여 넣기 |
> | 거래내역 자리표시 | 거래일시, 보낸분, 입금액이 든 표를 그대로 붙여 넣기 |
> | 거래내역 오류 | 거래내역에서 표를 찾지 못했어요. CSV 파일이나 은행 앱에서 복사한 표를 넣어 주세요. |
> | 거래내역 요약 | 거래내역 N건을 읽었어요 |
> | 입금자명 열 라벨 | 입금자명 열 |
> | 입금액 열 라벨 | 입금액 열 |
> | 대조 버튼 | 입금 맞춰 보기 |
> | 대조 결과 제목 | 대조 결과 |
> | 대조 결과 설명 | 이름과 금액이 같은 입금을 짝지었어요. 안내를 보내기 전에 통장에서 한 번 더 확인해 주세요. |
> | 상태 1 | 주인 없는 입금 |
> | 상태 2 | 금액 불일치 |
> | 상태 3 | 미입금 |
> | 상태 4 | 입금 완료 |
> | 사람 수 | N명 |
> | 입금 시각 | M월 D일 HH:MM 입금 |
> | 불일치 주문 | 주문 N원 |
> | 불일치 입금 | 입금 N원 |
> | 불일치 차액 1 | N원 덜 냄 |
> | 불일치 차액 2 | N원 더 냄 |
> | 잇기 버튼 | 주문자에게 잇기 |
> | 잇기 고르기 문장 | 누구의 입금인지 고르세요 |
> | 잇기 후보 미입금 | 미입금 N원 |
> | 잇기 후보 불일치 | 불일치 N원 |
> | 잇기 닫기 | 닫기 |
> | 잇기 확정 | 선택한 주문자에게 잇기 |
> (원문 82줄 가운데 앞 80줄만 옮겼다. 나머지는 출처 파일에 있다)

| UXKEY | 설명 |
|---|---|
| uxkey:ux.group_buy_order_reconciler.01.pricing_link | 머리줄 「가격 안내」 링크. UX-02 로 간다 |
| uxkey:ux.group_buy_order_reconciler.01.empty_guide | 처음 화면 안내 문장 |
| uxkey:ux.group_buy_order_reconciler.01.privacy_note | 파일을 브라우저 밖으로 보내지 않는다는 문장 |
| uxkey:ux.group_buy_order_reconciler.01.consent_banner | 분석 쿠키 동의 배너 묶음 |
| uxkey:ux.group_buy_order_reconciler.01.consent_text | 동의 배너 문장 |
| uxkey:ux.group_buy_order_reconciler.01.consent_accept | 동의 「허용」 버튼. `data-sdlc-consent="accept"` 를 함께 단다 |
| uxkey:ux.group_buy_order_reconciler.01.consent_reject | 동의 「허용 안 함」 버튼. `data-sdlc-consent="reject"` 를 함께 단다 |
| uxkey:ux.group_buy_order_reconciler.01.chat_file | 「대화 파일 고르기」 버튼(파일 선택을 연다) |
| uxkey:ux.group_buy_order_reconciler.01.chat_paste | 대화 내용 붙여 넣기 입력 칸 |
| uxkey:ux.group_buy_order_reconciler.01.product_table | 상품표 입력 칸 |
| uxkey:ux.group_buy_order_reconciler.01.process_button | 「주문표 만들기」 버튼 |
| uxkey:ux.group_buy_order_reconciler.01.loading_status | 「대화를 읽는 중이에요」 상태 문구 |
| uxkey:ux.group_buy_order_reconciler.01.format_error | 읽을 수 없는 대화 파일 오류와 지원 형식 문구 |
| uxkey:ux.group_buy_order_reconciler.01.reset_button | 「파일 다시 넣기」 버튼 |
| uxkey:ux.group_buy_order_reconciler.01.order_section | 사람별 주문표 묶음(표·옵션별 발주 수량·전체 합계) |
| uxkey:ux.group_buy_order_reconciler.01.order_title | 「사람별 주문표」 제목 |
| uxkey:ux.group_buy_order_reconciler.01.download_button | 「주문표 CSV 내려받기」 버튼 |
| uxkey:ux.group_buy_order_reconciler.01.needs_check_section | 확인 필요 목록 묶음 |
| uxkey:ux.group_buy_order_reconciler.01.needs_check_title | 「확인 필요」 제목 |
| uxkey:ux.group_buy_order_reconciler.01.bank_section | 거래내역 넣기 묶음 |
| uxkey:ux.group_buy_order_reconciler.01.bank_title | 「입금 대조」 제목 |
| uxkey:ux.group_buy_order_reconciler.01.bank_file | 「거래내역 CSV 고르기」 버튼 |
| uxkey:ux.group_buy_order_reconciler.01.bank_paste | 거래내역 붙여 넣기 입력 칸 |
| uxkey:ux.group_buy_order_reconciler.01.name_column | 입금자명 열 고르기 묶음(라벨과 선택 칸) |
| uxkey:ux.group_buy_order_reconciler.01.name_column_label | 「입금자명 열」 라벨 |
| uxkey:ux.group_buy_order_reconciler.01.amount_column | 입금액 열 고르기 묶음(라벨과 선택 칸) |
| uxkey:ux.group_buy_order_reconciler.01.amount_column_label | 「입금액 열」 라벨 |
| uxkey:ux.group_buy_order_reconciler.01.reconcile_button | 「입금 맞춰 보기」 버튼 |
| uxkey:ux.group_buy_order_reconciler.01.reconcile_section | 대조 결과 묶음 |
| uxkey:ux.group_buy_order_reconciler.01.reconcile_title | 「대조 결과」 제목 |
| uxkey:ux.group_buy_order_reconciler.01.unmatched_group | 주인 없는 입금 묶음 |
| uxkey:ux.group_buy_order_reconciler.01.unmatched_title | 「주인 없는 입금」 묶음 머리 |
| uxkey:ux.group_buy_order_reconciler.01.link_button | 주인 없는 입금 행의 「주문자에게 잇기」 버튼(행마다) |
| uxkey:ux.group_buy_order_reconciler.01.link_picker | 이을 주문자를 고르는 펼침 묶음 |
| uxkey:ux.group_buy_order_reconciler.01.link_picker_title | 「누구의 입금인지 고르세요」 문장 |
| uxkey:ux.group_buy_order_reconciler.01.link_confirm | 「선택한 주문자에게 잇기」 버튼 |
| uxkey:ux.group_buy_order_reconciler.01.mismatch_group | 금액 불일치 묶음 |
| uxkey:ux.group_buy_order_reconciler.01.mismatch_title | 「금액 불일치」 묶음 머리 |
| uxkey:ux.group_buy_order_reconciler.01.unpaid_group | 미입금 묶음 |
| uxkey:ux.group_buy_order_reconciler.01.unpaid_title | 「미입금」 묶음 머리 |
| uxkey:ux.group_buy_order_reconciler.01.paid_group | 입금 완료 묶음 |
| uxkey:ux.group_buy_order_reconciler.01.paid_title | 「입금 완료」 묶음 머리 |

### 4.2 UX-group-buy-order-reconciler-02 가격 안내

- 출처: `epics/group-buy-order-reconciler/ux/screens/UX-group-buy-order-reconciler-02.md` (승인 blob `6b78350a2bf68407fca0ef44cfe5f916b2df7f70`)
- decided-by: UXDR-0001
- `na:` 상태: empty

상태별 명세 `default` 원문:

> PNG `UX-group-buy-order-reconciler-02.default.png`.
>
> - 머리줄: 워드마크 「공구장부」, 오른쪽 「주문 정리로 돌아가기」(tool_link).
> - 제목 「가격 안내」(pricing_title)와 한 줄 「구독이 열리기 전까지는 지금 있는 기능을 모두 무료로 써요.」
> - 한 묶음 안에 두 목록을 hairline 으로 나눈다.
>   - 「지금 무료로 쓰는 기능」(free_title): 체크 아이콘과 세 줄.
>   - 「구독으로 열릴 기능」(paid_title): 더하기 아이콘과 세 줄, 그 아래 「구독 가격은 출시 알림에서 먼저 알려 드려요.」
> - 알림 받기 묶음: 라벨 「구독 출시 알림 받을 이메일」, 이메일 칸(email_input, `type=email`, `autocomplete=email`, 자리표시 `name@example.com`), 도움말 「이 주소는 구독 출시 알림에만 써요.」, 주 버튼 「출시 알림 받기」(submit_button).
> - 제출: 브라우저에서 먼저 형식을 본다. 맞으면 사전 등록 수신처로 보내고 loading 을 거친다. 틀리면 보내지 않고 error.

상태별 명세 `loading` 원문:

> PNG `UX-group-buy-order-reconciler-02.loading.png`. 수신처 응답을 기다리는 동안.
>
> - 이메일 칸은 읽기 전용(회색 면), 버튼 글자가 「등록하는 중」 으로 바뀌고 눌리지 않는다. 폼에 `aria-busy="true"`.
> - 10초 안에 응답이 없으면 error 의 수신처 실패 문구로 바꾼다.

상태별 명세 `error` 원문:

> PNG `UX-group-buy-order-reconciler-02.error.png`. 이메일 형식이 맞지 않을 때(AC-008).
>
> - 제출하지 않는다. 이메일 칸 테두리 2px 오류색, `aria-invalid="true"`, 칸 아래 경고 아이콘과 「이메일 형식이 맞지 않아요. name@example.com 처럼 적어 주세요.」(email_error, `role="alert"`). 포커스를 이메일 칸으로 옮긴다.
> - 칸을 고치기 시작하면 오류 문구를 지운다.
> - 수신처가 실패를 돌려주면 같은 자리에 「지금은 등록되지 않았어요. 잠시 뒤 다시 눌러 주세요.」 를 보이고 입력값은 남긴다.

상태별 명세 `offline` 원문:

> PNG `UX-group-buy-order-reconciler-02.offline.png`. 제출하려는데 연결이 없을 때.
>
> - 입력값을 남기고 칸 아래 회색 상자에 와이파이 끊김 아이콘과 「인터넷 연결이 없어 등록하지 못했어요. 연결된 뒤 다시 눌러 주세요.」(offline_message, `role="status"`). 버튼은 그대로 눌린다.
> - 연결이 없어도 이 화면의 안내 글은 그대로 보인다.

상태별 명세 `done` 원문:

> 추가 상태다. PNG `UX-group-buy-order-reconciler-02.done.png`. 수신처가 성공을 돌려준 뒤(AC-008).
>
> - 알림 받기 묶음이 체크 아이콘과 「등록했어요. 구독이 열리면 이 주소로 알려 드릴게요.」(done_message, `role="status"`), 등록한 주소, 「주문 정리로 돌아가기」 보조 버튼으로 바뀐다.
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
| uxkey:ux.group_buy_order_reconciler.02.tool_link | 머리줄 「주문 정리로 돌아가기」 링크. UX-01 로 간다 |
| uxkey:ux.group_buy_order_reconciler.02.pricing_title | 「가격 안내」 페이지 제목 |
| uxkey:ux.group_buy_order_reconciler.02.free_title | 「지금 무료로 쓰는 기능」 제목 |
| uxkey:ux.group_buy_order_reconciler.02.paid_title | 「구독으로 열릴 기능」 제목 |
| uxkey:ux.group_buy_order_reconciler.02.email_input | 구독 출시 알림 이메일 입력 칸 |
| uxkey:ux.group_buy_order_reconciler.02.submit_button | 「출시 알림 받기」 버튼. 보내는 동안 「등록하는 중」 |
| uxkey:ux.group_buy_order_reconciler.02.email_error | 이메일 형식 오류 문구 |
| uxkey:ux.group_buy_order_reconciler.02.done_message | 등록 완료 문구 |
| uxkey:ux.group_buy_order_reconciler.02.offline_message | 연결이 없어 등록하지 못했다는 문구 |

### 4.3 UXDR-0001: 정리 도구는 한 화면 세 단계 장부로 두고 대조 결과는 상태별 묶음으로 보인다

- 출처: `decisions/uxdr/0001-single-page-ledger-flow.md` (승인 blob `b12c770d9c284f7ff79f93be85504e8284bfffe9`)

Decision 절 원문:

> **결정**: 정리 도구는 한 화면에 ① 넣기 → ② 주문표 → ③ 입금 대조를 위에서 아래로 쌓고, 대조 결과는 상태(주인 없는 입금·금액 불일치·미입금·입금 완료)별 묶음 목록으로 보이며, 가격 안내는 가격 숫자 없이 기능 목록과 출시 알림 이메일만 둔다.
>
> 부연:
>
> - 단계가 끝나면 앞 단계 입력은 한 줄 요약(파일 이름과 건수, 「파일 다시 넣기」)으로 접는다. 주 버튼은 지금 단계의 것 하나다.
> - 주문표는 장부 표로 둔다. 사람마다 품목 행과 합계 행, 합계 금액 아래 회계식 두 줄 밑줄. 숫자는 오른쪽 정렬·고정폭.
> - 대조 결과 묶음 순서는 손이 가야 하는 순서다. 주인 없는 입금(잇기가 필요하다)이 맨 위, 입금 완료가 맨 아래다.
> - 손으로 잇기는 모달 대신 그 행 아래 펼침 고르기로 한다. 후보는 미입금·금액 불일치 주문자뿐이다. 이은 것은 「잇기 취소」 로 되돌린다.
> - 결과 위에 「통장에서 한 번 더 확인해 주세요」 문장을 둔다.
> - 가격 안내 화면은 지금 모든 기능이 무료라고 먼저 밝힌다.

### 4.4 프로젝트 DESIGN.md

- 출처: `DESIGN.md` (승인 blob `c14540e242455f7806ffe0178329b506148abe50`)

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
