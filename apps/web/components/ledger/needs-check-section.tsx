import type { JSX } from 'react';

import { Badge } from '@/components/ui/badge';
import type { NeedsCheckItem, NeedsCheckReason } from '@/lib/orders/build-order-sheet';
import { UX_KEYS } from '@/lib/ux-keys';

import { formatChatTime } from './format';

const REASON_LABELS: Record<NeedsCheckReason, string> = {
  unknown_product: '상품표에 없는 상품',
  no_quantity: '수량 없음',
  change_or_cancel: '변경·취소 문장',
  option_mismatch: '상품표와 다른 옵션',
};

// 주문표에 넣지 않은 메시지 목록. 0건이면 그리지 않는다.
export function NeedsCheckSection(props: { items: NeedsCheckItem[] }): JSX.Element | null {
  const { items } = props;
  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby="needs-check-title"
      data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301NeedsCheckSection}
      className="flex flex-col gap-3 rounded-xl bg-card p-4"
    >
      <div className="flex items-baseline justify-between gap-3 border-b-2 border-foreground pb-3">
        <h2
          id="needs-check-title"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301NeedsCheckTitle}
          className="text-lg font-bold"
        >
          확인 필요
        </h2>
        <p className="text-sm text-muted-foreground">{items.length}건</p>
      </div>
      <p className="text-sm text-muted-foreground">
        주문표에 넣지 않은 메시지예요. 원문을 보고 단톡방에서 직접 확인해 주세요.
      </p>
      <ul className="flex flex-col gap-3">
        {items.map((item, index) => (
          <li
            key={`${index}|${item.sentAt}`}
            className="flex flex-col gap-2 border-t pt-3 first:border-t-0 first:pt-0"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-bold">{item.sender}</span>
              {/* 폼 응답 항목은 시각 대신 그 칸의 열 제목을 쓴다. */}
              <span className="text-sm text-muted-foreground tabular-nums">
                {item.column ?? formatChatTime(item.sentAt)}
              </span>
              <Badge variant="outline">{REASON_LABELS[item.reason]}</Badge>
            </div>
            <p className="rounded-lg bg-background p-3 text-[0.9375rem] break-words whitespace-pre-wrap">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
