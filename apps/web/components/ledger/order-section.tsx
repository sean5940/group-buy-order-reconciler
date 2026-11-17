'use client';

import type { JSX } from 'react';
import { Download } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { orderSheetDownloadEvent, track } from '@/lib/analytics/events';
import { downloadText, orderSheetCsv, orderSheetFileName } from '@/lib/export/order-csv';
import type { OrderSheet } from '@/lib/orders/build-order-sheet';
import { UX_KEYS } from '@/lib/ux-keys';

import { formatWon } from './format';

// 옵션이 빈 상품(감귤 3kg)은 상품명만 적는다.
function itemLabel(product: string, option: string): string {
  return option === '' ? product : `${product} ${option}`;
}

function download(sheet: OrderSheet): void {
  downloadText(orderSheetCsv(sheet), orderSheetFileName(new Date()), 'text/csv;charset=utf-8');
  track(orderSheetDownloadEvent(sheet));
}

// 장부 합계 칸 아래 회계식 두 줄 밑줄(DESIGN.md Shapes).
const DOUBLE_RULE = 'border-b-3 border-double border-foreground';

export function OrderSection(props: { sheet: OrderSheet }): JSX.Element {
  const { sheet } = props;
  return (
    <section
      aria-labelledby="order-title"
      data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201OrderSection}
      className="flex flex-col gap-4 rounded-xl border bg-card p-4"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="order-title" data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201OrderTitle} className="text-lg font-bold">
          사람별 주문표
        </h2>
        <p className="text-sm text-muted-foreground">주문자 {sheet.orderers.length}명</p>
      </div>

      <table className="w-full border-collapse text-[0.9375rem] leading-normal">
        <thead>
          <tr className="border-b-2 border-foreground">
            <th scope="col" className="py-2 text-left font-semibold">
              상품과 옵션
            </th>
            <th scope="col" className="w-16 py-2 text-right font-semibold">
              수량
            </th>
            <th scope="col" className="w-28 py-2 text-right font-semibold">
              금액
            </th>
          </tr>
        </thead>
        {sheet.orderers.map((orderer) => (
          <tbody key={orderer.name}>
            <tr>
              <th scope="rowgroup" colSpan={3} className="pt-3 pb-1 text-left font-bold">
                {orderer.name}
              </th>
            </tr>
            {orderer.lines.map((line) => (
              <tr key={`${line.product}|${line.option}`}>
                <td className="py-1">{itemLabel(line.product, line.option)}</td>
                <td className="py-1 text-right tabular-nums">{line.quantity}</td>
                <td className="py-1 text-right tabular-nums">{formatWon(line.amount)}</td>
              </tr>
            ))}
            <tr className="border-t">
              <td className="py-2 font-bold">합계</td>
              <td />
              <td className="py-2 text-right font-bold tabular-nums">
                <span className={DOUBLE_RULE}>{formatWon(orderer.total)}</span>
              </td>
            </tr>
          </tbody>
        ))}
      </table>

      <div className="flex flex-col gap-2">
        <h3 className="font-bold">옵션별 발주 수량</h3>
        <ul className="flex flex-col text-[0.9375rem]">
          {sheet.optionTotals.map((total) => (
            <li key={`${total.product}|${total.option}`} className="flex justify-between gap-3 border-b py-1.5">
              <span>{itemLabel(total.product, total.option)}</span>
              <span className="tabular-nums">{total.quantity}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-baseline justify-between gap-3 border-t-2 border-foreground pt-3 font-bold">
        <span>전체 합계</span>
        <span className={`${DOUBLE_RULE} tabular-nums`}>{formatWon(sheet.grandTotal)}</span>
      </div>

      <Button
        type="button"
        data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201DownloadButton}
        className="w-full"
        onClick={() => download(sheet)}
      >
        <Download aria-hidden />
        주문표 CSV 내려받기
      </Button>
    </section>
  );
}
