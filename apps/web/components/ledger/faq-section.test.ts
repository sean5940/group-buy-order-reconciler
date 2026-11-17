import { describe, expect, it } from 'vitest';

import { FAQ_ITEMS, faqJsonLd } from './faq-section';

// S6 SEO 정적 검사(faq_missing)가 FAQPage JSON-LD 를 찾는다. 보이는 질문·답과 어긋나면 안 된다.
describe('자주 묻는 질문 JSON-LD', () => {
  it('@type 이 FAQPage 이고 질문 셋을 화면 순서대로 싣는다', () => {
    const data = faqJsonLd() as { '@type': string; mainEntity: { name: string }[] };
    expect(data['@type']).toBe('FAQPage');
    expect(data.mainEntity.map((entry) => entry.name)).toEqual(FAQ_ITEMS.map((item) => item.question));
    expect(data.mainEntity).toHaveLength(3);
  });

  it('답 글이 화면에 보이는 답과 글자까지 같다', () => {
    const data = faqJsonLd() as { mainEntity: { acceptedAnswer: { '@type': string; text: string } }[] };
    data.mainEntity.forEach((entry, index) => {
      expect(entry.acceptedAnswer['@type']).toBe('Answer');
      expect(entry.acceptedAnswer.text).toBe(FAQ_ITEMS[index]?.answer);
    });
  });
});
