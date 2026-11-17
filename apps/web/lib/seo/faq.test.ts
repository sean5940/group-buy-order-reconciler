import { describe, expect, it } from 'vitest';

import { FAQ_ITEMS, faqJsonLd } from './faq';

describe('FAQ_ITEMS', () => {
  it('질문이 기존 네 개 뒤에 새 질문 둘이 이어져 모두 여섯 개다', () => {
    expect(FAQ_ITEMS.map((item) => item.question)).toEqual([
      '어떤 대화 파일을 넣을 수 있나요?',
      '은행 거래내역은 어떤 파일로 넣나요?',
      '넣은 파일은 어디로 가나요?',
      '미입금 안내 문구는 어떻게 보내나요?',
      '공구 주문서를 엑셀로 정리할 수 있나요?',
      '은행 거래내역 엑셀로 입금 확인을 할 수 있나요?',
    ]);
  });

  it('새 답 둘이 명세 글자 그대로다', () => {
    expect(FAQ_ITEMS[4]?.answer).toBe(
      '카톡 대화나 폼 응답 CSV 와 상품표를 넣어 주문표를 만든 뒤 「주문표 엑셀(xlsx) 내려받기」 를 누르면 사람별 주문표와 상품별 합계 두 시트로 된 엑셀 파일을 받아요. 파일은 이 브라우저 안에서 만들어요.',
    );
    expect(FAQ_ITEMS[5]?.answer).toBe(
      '은행 앱에서 받은 거래내역 엑셀(xls, xlsx)이나 CSV 를 넣으면 입금자명과 입금액으로 주문자와 맞춰 봐요. 카카오뱅크, 토스뱅크, 국민, 신한, 우리, 하나, 농협 거래내역은 열을 미리 골라 두어요. 암호가 걸린 파일은 열 수 없어요.',
    );
  });
});

describe('faqJsonLd', () => {
  it('화면에 보이는 배열과 같은 여섯 질문·답을 구조화 데이터로 낸다', () => {
    const { mainEntity } = faqJsonLd(FAQ_ITEMS) as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };

    expect(mainEntity.map((entry) => [entry.name, entry.acceptedAnswer.text])).toEqual(
      FAQ_ITEMS.map((item) => [item.question, item.answer]),
    );
    expect(mainEntity).toHaveLength(6);
  });
});
