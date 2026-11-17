'use client';

import Link from 'next/link';
import type { JSX } from 'react';
import { Users } from 'lucide-react';

import { buttonVariants } from '@/components/ui/button';
import { track } from '@/lib/analytics/events';
import { LIMIT_PRICING_HREF, overFreeLimit } from '@/lib/limits';
import type { OrderSheet } from '@/lib/orders/build-order-sheet';
import { UX_KEYS } from '@/lib/ux-keys';
import { cn } from '@/lib/utils';

// 주문자 30명 초과 안내(UXDR-0002). 아무것도 막지 않고 닫기도 없다. 30명 이하이면 그리지 않는다.
export function LimitNotice(props: { sheet: OrderSheet }): JSX.Element | null {
  if (!overFreeLimit(props.sheet)) return null;

  return (
    <section
      aria-labelledby="limit-title"
      data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201LimitNotice}
      className="flex flex-col gap-3 rounded-xl border border-input bg-card p-4"
    >
      <div className="flex items-start gap-3">
        <Users aria-hidden className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
        <div className="flex flex-col gap-1">
          <h2 id="limit-title" data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201LimitTitle} className="font-bold">
            주문자가 30명을 넘었어요
          </h2>
          <p data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201LimitText} className="text-sm text-muted-foreground">
            30명 넘는 회차 정리는 구독으로 열릴 예정이에요. 지금은 주문표와 입금 대조를 그대로 쓸 수 있어요.
          </p>
        </div>
      </div>
      <Link
        href={LIMIT_PRICING_HREF}
        data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201UpgradeButton}
        className={cn(buttonVariants({ variant: 'outline' }), 'self-start')}
        onClick={() => track({ name: 'upgrade_click', params: {} })}
      >
        구독 안내 보기
      </Link>
    </section>
  );
}
