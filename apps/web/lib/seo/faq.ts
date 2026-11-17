// ADR-0002 6절 시그니처. 화면의 「자주 묻는 질문」 묶음과 FAQPage JSON-LD 가 이 배열 하나를 함께 쓴다.

export interface FaqItem {
  question: string;
  answer: string;
}

// UX-i2-01 3절 질문 1~4·답 1~4 를 글자 그대로 옮겼다.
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
