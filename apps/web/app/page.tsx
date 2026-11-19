import type { Metadata } from 'next';
import type { JSX } from 'react';

import { FaqSection } from '@/components/faq-section';
import { LedgerTool } from '@/components/ledger-tool';
import { PAGE_CONTAINER_CLASS } from '@/components/page-container';
import { SiteHeader } from '@/components/site-header';
import { FAQ_ITEMS, faqJsonLd } from '@/lib/seo/faq';
import { siteUrl } from '@/lib/site-url';
import { UX_KEYS } from '@/lib/ux-keys';

// 루트 page 에는 layout 의 title.template('%s | 공구장부')이 붙지 않는다. 그래서 첫 화면 title 에
// 서비스 이름이 빠지지 않게 이름까지 적은 글을 absolute 로 넣는다.
// ADR-0004 2.8. 서비스 이름과 첫 화면의 얻는 것 문장의 뜻을 담는다.
const TITLE = '공구장부 | 공구 주문서 엑셀 정리와 입금 확인';
const DESCRIPTION =
  '공구장부는 카톡 대화나 폼 응답을 넣으면 사람별 주문표를 만들고 입금까지 맞춰 보는 도구예요. 공구 주문서 엑셀 정리, 은행 거래내역 엑셀 입금 확인을 브라우저 안에서 끝내요.';

// 자식 페이지의 openGraph 는 부모 값을 통째로 바꾸므로 여기서 완전하게 적는다.
export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/',
    siteName: '공구장부',
    locale: 'ko_KR',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: '공구장부' }],
  },
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: '공구장부',
  url: siteUrl('/'),
  description: DESCRIPTION,
  inLanguage: 'ko',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Any',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' },
};

export default function ToolPage(): JSX.Element {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, '\\u003c') }}
      />
      {/* 화면에 보이는 질문·답과 같은 배열로 낸다. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQ_ITEMS)).replace(/</g, '\\u003c') }}
      />
      <SiteHeader screen="tool" />
      {/* 자주 묻는 질문은 서버에서 그려 정적 HTML 에 들어가야 해서 LedgerTool 에 props 로 넘긴다(ADR-0004 6절과 다른 점). */}
      <main data-ux-key={UX_KEYS.epic2026111901PageBody} className={PAGE_CONTAINER_CLASS}>
        <LedgerTool faq={<FaqSection items={FAQ_ITEMS} />} />
      </main>
    </>
  );
}
