import type { Metadata } from 'next';
import type { JSX } from 'react';

import { LedgerTool } from '@/components/ledger-tool';
import { siteUrl } from '@/lib/site-url';

const TITLE = '카톡 주문 정리와 공구 입금 확인';
const DESCRIPTION =
  '공구 정산이 막막할 때 카톡 대화 내보내기 txt 와 상품표로 사람별 주문표를 만들고, 은행 거래내역으로 공구 입금 확인까지 해요. 파일은 이 브라우저 안에서만 읽어요.';

// 자식 페이지의 openGraph 는 부모 값을 통째로 바꾸므로 여기서 완전하게 적는다.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    title: `${TITLE} | 공구장부`,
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
      <LedgerTool />
    </>
  );
}
