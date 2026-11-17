'use client';

import { useEffect, useRef } from 'react';

import { pricingTrigger, track } from '@/lib/analytics/events';
import { pricingViewEvents } from '@/lib/limits';

// EVT-05: 가격 안내를 열 때마다 pricing_view 를 한 번 보낸다. 30명 한도나 구독 안내에서 왔으면 그 진입의 판정 이벤트도 보낸다.
// 페이지가 정적이라 들어온 길은 주소의 쿼리에서 읽는다.
// 개발 모드는 이펙트를 두 번 돌리므로 보냈는지를 ref 에 적어 두 번째를 건너뛴다.
export function PricingViewTracker(): null {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    pricingViewEvents(pricingTrigger(window.location.search)).forEach(track);
  }, []);
  return null;
}
