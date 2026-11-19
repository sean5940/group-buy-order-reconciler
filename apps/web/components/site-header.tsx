import Link from 'next/link';
import type { JSX } from 'react';

import { PAGE_CONTAINER_CLASS } from '@/components/page-container';
import { SITE_HEADER_HEIGHT } from '@/lib/layout';
import { UX_KEYS } from '@/lib/ux-keys';

const LINK_CLASS =
  'inline-flex min-h-11 items-center rounded-md px-2 text-[0.9375rem] font-semibold text-primary outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring';

// ADR-0004 2.2. 두 화면이 함께 쓰는 머리줄이다. 바탕 없이 canvas 위에 놓이고 화면에 붙지 않아 페이지와 함께 스크롤된다.
export function SiteHeader(props: { screen: 'tool' | 'pricing' }): JSX.Element {
  const tool = props.screen === 'tool';
  const wordmark = <span className="border-b-3 border-double border-primary">공구장부</span>;

  return (
    <header
      data-ux-key={tool ? UX_KEYS.epic2026111901SiteHeader : UX_KEYS.epic2026111902SiteHeader}
      style={{ height: SITE_HEADER_HEIGHT }}
    >
      <div className={`${PAGE_CONTAINER_CLASS} flex h-full items-center justify-between`}>
        {tool ? (
          <Link
            href="/"
            data-ux-key={UX_KEYS.epic2026111901Brand}
            className="inline-flex min-h-11 items-center rounded-md text-xl font-extrabold outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {wordmark}
          </Link>
        ) : (
          <span data-ux-key={UX_KEYS.epic2026111902Brand} className="text-xl font-extrabold">
            {wordmark}
          </span>
        )}
        {tool ? (
          <Link href="/pricing/" data-ux-key={UX_KEYS.epic2026111901PricingLink} className={LINK_CLASS}>
            가격 안내
          </Link>
        ) : (
          <Link href="/" data-ux-key={UX_KEYS.epic2026111902ToolLink} className={LINK_CLASS}>
            주문 정리로 돌아가기
          </Link>
        )}
      </div>
    </header>
  );
}
