'use client';

import { useEffect, useState, useSyncExternalStore, type JSX } from 'react';

import { PAGE_CONTAINER_CLASS } from '@/components/page-container';
import { Button } from '@/components/ui/button';
import { readConsent, writeConsent, type Consent } from '@/lib/analytics/consent';
import { track } from '@/lib/analytics/events';
import { GA4_MEASUREMENT_ID, loadGa4 } from '@/lib/analytics/ga4';
import { footerFirstVisitPending } from '@/lib/analytics/referral';
import { CONSENT_BAND_ATTRIBUTE } from '@/lib/layout';
import { UX_KEYS } from '@/lib/ux-keys';

// 같은 탭에서 고른 값을 배너에 알리는 구독자 목록이다.
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function clientSnapshot(): Consent {
  return readConsent();
}

// 서버 렌더와 하이드레이션 첫 렌더에서는 저장된 선택을 모르므로 배너를 그리지 않는다.
function serverSnapshot(): Consent | undefined {
  return undefined;
}

// ADR-0001 6절 시그니처. 첫 방문(저장된 선택 없음)에만 화면 아래 띠로 뜬다.
export function ConsentBanner(): JSX.Element | null {
  const consent = useSyncExternalStore<Consent | undefined>(subscribe, clientSnapshot, serverSnapshot);
  // 저장이 막힌 브라우저에서도 누른 뒤에는 이번 방문 동안 닫아 둔다.
  const [chosen, setChosen] = useState(false);
  const visible = consent === null && !chosen;

  // 이미 허용한 재방문이면 첫 화면에서 GA4 를 넣는다.
  useEffect(() => {
    if (readConsent() === 'accept') loadGa4(GA4_MEASUREMENT_ID);
  }, []);

  // 띠가 떠 있는 동안 html 에 data-consent-band 를 단다. 본문 아래 여백은 globals.css 규칙으로 띠 높이 상한만큼 생긴다.
  useEffect(() => {
    if (!visible) return;
    const root = document.documentElement;
    root.setAttribute(CONSENT_BAND_ATTRIBUTE, 'open');
    return () => root.removeAttribute(CONSENT_BAND_ATTRIBUTE);
  }, [visible]);

  function choose(value: 'accept' | 'reject'): void {
    writeConsent(value);
    // 배너가 보이는 동안 consent 는 이 방문을 열 때 읽은 null 이다. 꼬리말 링크로 처음 와서 허용했을 때만 보낸다.
    if (value === 'accept' && consent !== undefined && footerFirstVisitPending(window.location.search, consent)) {
      track({ name: 'footer_first_visit', params: {} });
    }
    setChosen(true);
    listeners.forEach((listener) => listener());
  }

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="분석 쿠키 동의"
      data-ux-key={UX_KEYS.epic2026111901ConsentBanner}
      className="fixed inset-x-0 bottom-0 z-40 bg-band text-band-foreground"
    >
      <div className={`${PAGE_CONTAINER_CLASS} flex items-center justify-between gap-3 py-3`}>
        <p data-ux-key={UX_KEYS.epic2026111901ConsentText} className="flex-1 text-sm">
          방문 통계용 분석 쿠키를 써도 될까요? 파일 내용은 담지 않아요.
        </p>
        <div className="flex shrink-0 gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-11 border-band-foreground bg-transparent text-band-foreground hover:bg-band-foreground/15 hover:text-band-foreground focus-visible:outline-band-foreground"
            data-ux-key={UX_KEYS.epic2026111901ConsentReject}
            data-sdlc-consent="reject"
            onClick={() => choose('reject')}
          >
            허용 안 함
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-11 border-band-foreground bg-band-foreground text-band hover:bg-band-foreground/90 hover:text-band focus-visible:outline-band-foreground"
            data-ux-key={UX_KEYS.epic2026111901ConsentAccept}
            data-sdlc-consent="accept"
            onClick={() => choose('accept')}
          >
            허용
          </Button>
        </div>
      </div>
    </div>
  );
}
