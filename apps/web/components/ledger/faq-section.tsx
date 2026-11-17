import type { JSX } from 'react';

export interface FaqItem {
  question: string;
  answer: string;
}

// 답은 ADR-0001 2절과 화면 문구가 이미 정한 사실로만 쓴다. 화면 묶음과 FAQPage JSON-LD 가 같은 글을 쓴다.
export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: '어떤 파일을 넣을 수 있나요?',
    answer:
      '대화는 카카오톡 모바일 대화 내보내기 txt(Android·iOS, 한국어 설정)를 읽어요. 상품표는 한 줄에 상품명, 옵션, 단가 순서로 적어요. 거래내역은 CSV 파일(UTF-8·EUC-KR)이나 은행 앱에서 복사한 표를 넣어요.',
  },
  {
    question: '넣은 파일이 다른 곳으로 보내지나요?',
    answer:
      '보내지 않아요. 파일은 이 브라우저 안에서만 읽고, 만든 주문표와 대조 결과도 이 화면에만 있어서 페이지를 닫으면 사라져요.',
  },
  {
    question: '은행 거래내역은 어떻게 받나요?',
    answer:
      '은행 앱에서 받은 거래내역 CSV 를 넣거나, 거래내역 표를 복사해 붙여 넣어요. 읽은 뒤 입금자명 열과 입금액 열을 고르면 주문과 입금을 맞춰 봐요.',
  },
];

// 검색 엔진이 읽는 FAQPage 구조화 데이터. 화면에 보이는 질문·답과 글자까지 같다.
export function faqJsonLd(items: readonly FaqItem[] = FAQ_ITEMS): Record<string, unknown> {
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

// 정리 도구 아래에 늘 보이는 「자주 묻는 질문」 묶음. 페이지 h1 은 머리말 하나라 제목은 h2 다.
export function FaqSection(): JSX.Element {
  return (
    <section aria-labelledby="faq-title" className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd()).replace(/</g, '\\u003c') }}
      />
      <h2 id="faq-title" className="text-lg font-bold">
        자주 묻는 질문
      </h2>
      <ul className="flex flex-col gap-3">
        {FAQ_ITEMS.map((item) => (
          <li key={item.question} className="flex flex-col gap-1 border-t pt-3 first:border-t-0 first:pt-0">
            <h3 className="font-semibold">{item.question}</h3>
            <p className="text-[0.9375rem] text-muted-foreground">{item.answer}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
