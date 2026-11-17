import type { Metadata } from 'next';
import type { JSX } from 'react';

import { FaqSection } from '@/components/faq-section';
import { LedgerTool } from '@/components/ledger-tool';
import { FAQ_ITEMS, faqJsonLd } from '@/lib/seo/faq';
import { siteUrl } from '@/lib/site-url';

// 루트 page 에는 layout 의 title.template('%s | 공구장부')이 붙지 않는다. 그래서 첫 화면 title 에
// 서비스 이름이 빠지지 않게 이름까지 적은 글을 absolute 로 넣는다.
const TITLE = '카톡 주문 정리와 공구 입금 확인 | 공구장부';
const DESCRIPTION =
  '공구 정산이 막막할 때 카톡 대화 내보내기 txt 와 상품표로 사람별 주문표를 만들고, 은행 거래내역으로 공구 입금 확인까지 해요. 파일은 이 브라우저 안에서만 읽어요.';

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
      <LedgerTool faq={<FaqSection items={FAQ_ITEMS} />} />
    </>
  );
}
