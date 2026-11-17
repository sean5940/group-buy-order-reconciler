// ADR-0002 6절 스텁. 몸은 TASK-1/TASK-2 가 채운다.

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: readonly FaqItem[] = [];

/** FAQPage 구조화 데이터 */
export function faqJsonLd(_items: readonly FaqItem[]): Record<string, unknown> {
  return {};
}
