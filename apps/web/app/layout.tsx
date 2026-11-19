import type { Metadata, Viewport } from 'next';
import type { JSX, ReactNode } from 'react';

import { ConsentBanner } from '@/components/consent-banner';
import { SiteFooter } from '@/components/site-footer';

import { SITE_URL } from '@/lib/site-url';

import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: '공구장부', template: '%s | 공구장부' },
};

export const viewport: Viewport = { colorScheme: 'light dark' };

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
