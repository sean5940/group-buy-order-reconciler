import type { JSX } from 'react';

import type { FaqItem } from '@/lib/seo/faq';

// ADR-0002 6절 시그니처. 질문마다 <details> 하나를 그린다. 문구를 채우고 화면에 끼우는 일은 뒤 구현 task 가 한다.
export function FaqSection(props: { items: readonly FaqItem[] }): JSX.Element {
  return (
    <section aria-labelledby="faq-title" className="flex flex-col gap-3 rounded-xl bg-card p-4">
      <h2 id="faq-title" className="border-b-2 border-foreground pb-3 text-lg font-bold">
        자주 묻는 질문
      </h2>
      {props.items.map((item) => (
        <details key={item.question} className="border-t pt-3 first-of-type:border-t-0 first-of-type:pt-0">
          <summary className="font-semibold">{item.question}</summary>
          <p className="mt-1 text-[0.9375rem] text-muted-foreground">{item.answer}</p>
        </details>
      ))}
    </section>
  );
}
