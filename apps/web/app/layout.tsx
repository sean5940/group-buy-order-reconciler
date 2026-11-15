import type { Metadata } from 'next';
import type { JSX, ReactNode } from 'react';

import { ConsentBanner } from '@/components/consent-banner';
import { SiteFooter } from '@/components/site-footer';

import './globals.css';

// 제목·설명·metadataBase 는 TASK-2 가 채운다.
export const metadata: Metadata = {
  title: '공구장부',
};

export default function RootLayout(props: { children: ReactNode }): JSX.Element {
  return (
    <html lang="ko">
      <body>
        {props.children}
        <SiteFooter />
        <ConsentBanner />
      </body>
    </html>
  );
}
