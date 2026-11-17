'use client';

import { useEffect, useRef } from 'react';

import { track } from '@/lib/analytics/events';

// EVT-05: 가격 안내를 열 때마다 pricing_view 를 한 번 보낸다.
// 개발 모드는 이펙트를 두 번 돌리므로 보냈는지를 ref 에 적어 두 번째를 건너뛴다.
export function PricingViewTracker(): null {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    track({ name: 'pricing_view', params: { trigger: 'nav' } });
  }, []);
  return null;
}
