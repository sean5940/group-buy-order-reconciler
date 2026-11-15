import type { Metadata } from 'next';
import type { JSX } from 'react';

import { PreregisterForm } from '@/components/preregister-form';

// UX-02 본문·메타데이터·pricing_view 는 TASK-2 가 채운다.
export const metadata: Metadata = {};

export default function PricingPage(): JSX.Element {
  return (
    <>
      <main />
      <PreregisterForm />
    </>
  );
}
