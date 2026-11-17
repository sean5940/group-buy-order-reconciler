import type { Metadata } from 'next';
import Link from 'next/link';
import type { JSX } from 'react';
import { Check, Plus } from 'lucide-react';

import { PreregisterForm } from '@/components/preregister-form';
import { PricingViewTracker } from '@/components/pricing-view-tracker';
import { UX_KEYS } from '@/lib/ux-keys';

const FOCUS_RING = 'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

const FREE_FEATURES = ['카톡 대화로 사람별 주문표 만들기', '주문표 CSV 내려받기', '은행 거래내역으로 입금 대조'];
const PAID_FEATURES = ['인원 무제한 회차 정리', '여러 회차를 이어 쌓는 누적 잔액', '상품표 저장'];

const TITLE = '가격 안내';
const DESCRIPTION = '공구 정산, 공구 입금 확인, 카톡 주문 정리 기능을 지금은 모두 무료로 써요. 구독 출시 알림은 이메일로 받을 수 있어요.';

// 자식 페이지의 openGraph 는 부모 값을 통째로 바꾸므로 여기서 완전하게 적는다.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/pricing/' },
  openGraph: {
    title: `${TITLE} | 공구장부`,
    description: DESCRIPTION,
    url: '/pricing/',
    siteName: '공구장부',
    locale: 'ko_KR',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: '공구장부' }],
  },
};

// UX-02 가격 안내. 본문은 서버에서 그려 정적 HTML 에 들어가고, 열람 이벤트와 알림 받기 폼만 클라이언트에서 돈다.
export default function PricingPage(): JSX.Element {
  return (
    <>
      <header className="sticky top-0 z-30 h-14 border-b bg-card">
        <div className="mx-auto flex h-full max-w-160 items-center justify-between px-4">
          <span className="text-lg font-extrabold">공구장부</span>
          <Link
            href="/"
            data-ux-key={UX_KEYS.groupBuyOrderReconcilerI302ToolLink}
            className={`inline-flex min-h-11 items-center rounded-md px-2 font-semibold text-primary ${FOCUS_RING}`}
          >
            주문 정리로 돌아가기
          </Link>
        </div>
      </header>
      <main className="mx-auto flex max-w-160 flex-col gap-4 px-4 py-6">
        <PricingViewTracker />
        <div className="flex flex-col gap-2">
          <h1 data-ux-key={UX_KEYS.groupBuyOrderReconcilerI302PricingTitle} className="text-[1.375rem] leading-snug font-extrabold">
            가격 안내
          </h1>
          <p>구독이 열리기 전까지는 지금 있는 기능을 모두 무료로 써요.</p>
        </div>
        <section className="flex flex-col rounded-xl border bg-card p-4">
          <div className="flex flex-col gap-3 pb-4">
            <h2 data-ux-key={UX_KEYS.groupBuyOrderReconcilerI302FreeTitle} className="text-lg font-bold">
              지금 무료로 쓰는 기능
            </h2>
            <ul className="flex flex-col gap-2">
              {FREE_FEATURES.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <Check aria-hidden className="mt-1 size-4 shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3 border-t pt-4">
            <h2 data-ux-key={UX_KEYS.groupBuyOrderReconcilerI302PaidTitle} className="text-lg font-bold">
              구독으로 열릴 기능
            </h2>
            <ul className="flex flex-col gap-2">
              {PAID_FEATURES.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <Plus aria-hidden className="mt-1 size-4 shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground">구독 가격은 출시 알림에서 먼저 알려 드려요.</p>
          </div>
        </section>
        <PreregisterForm />
      </main>
    </>
  );
}
