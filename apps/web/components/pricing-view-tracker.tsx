'use client';

import { useEffect, useRef } from 'react';

import { pricingTrigger, track } from '@/lib/analytics/events';

// EVT-05: 가격 안내를 열 때마다 pricing_view 를 한 번 보낸다. 30명 한도에서 왔으면 limit_pricing_view 도 보낸다.
// 페이지가 정적이라 들어온 길은 주소의 쿼리에서 읽는다.
// 개발 모드는 이펙트를 두 번 돌리므로 보냈는지를 ref 에 적어 두 번째를 건너뛴다.
export function PricingViewTracker(): null {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    const trigger = pricingTrigger(window.location.search);
    track({ name: 'pricing_view', params: { trigger } });
    if (trigger === 'limit_30') track({ name: 'limit_pricing_view', params: {} });
  }, []);
  return null;
}
