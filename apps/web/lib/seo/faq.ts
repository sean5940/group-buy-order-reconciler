// ADR-0002 6절 시그니처. 화면의 「자주 묻는 질문」 묶음과 FAQPage JSON-LD 가 이 배열 하나를 함께 쓴다.

export interface FaqItem {
  question: string;
  answer: string;
}

// 질문 1~4·답 1~4 는 UX-i2-01 3절, 질문 5·6·답 5·6 은 UX-i3-01 3절을 글자 그대로 옮겼다.
export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: '어떤 대화 파일을 넣을 수 있나요?',
    answer:
      '카카오톡 대화 내보내기 가운데 모바일 txt(한국어·영어), PC txt(한국어·영어), PC csv 를 읽어요. 구글폼 같은 폼 응답 CSV 도 넣을 수 있어요.',
  },
  {
    question: '은행 거래내역은 어떤 파일로 넣나요?',
    answer:
      '은행 앱에서 받은 CSV, xls, xlsx 파일이나 거래내역 화면에서 복사한 표를 넣으면 돼요. 암호가 걸린 파일은 열 수 없어요.',
  },
  {
    question: '넣은 파일은 어디로 가나요?',
    answer: '어디로도 보내지 않아요. 파일은 이 브라우저 안에서만 읽고, 창을 닫으면 사라져요.',
  },
  {
    question: '미입금 안내 문구는 어떻게 보내나요?',
    answer:
      '입금 대조가 끝나면 남은 금액이 있는 사람과 금액이 채워진 문구가 나와요. 고친 뒤 복사해서 단톡방에 직접 붙여 넣으면 돼요.',
  },
  {
    question: '공구 주문서를 엑셀로 정리할 수 있나요?',
    answer:
      '카톡 대화나 폼 응답 CSV 와 상품표를 넣어 주문표를 만든 뒤 「주문표 엑셀(xlsx) 내려받기」 를 누르면 사람별 주문표와 상품별 합계 두 시트로 된 엑셀 파일을 받아요. 파일은 이 브라우저 안에서 만들어요.',
  },
  {
    question: '은행 거래내역 엑셀로 입금 확인을 할 수 있나요?',
    answer:
      '은행 앱에서 받은 거래내역 엑셀(xls, xlsx)이나 CSV 를 넣으면 입금자명과 입금액으로 주문자와 맞춰 봐요. 카카오뱅크, 토스뱅크, 국민, 신한, 우리, 하나, 농협 거래내역은 열을 미리 골라 두어요. 암호가 걸린 파일은 열 수 없어요.',
  },
];

/** FAQPage 구조화 데이터 */
export function faqJsonLd(items: readonly FaqItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}
