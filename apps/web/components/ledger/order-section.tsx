'use client';

import Link from 'next/link';
import { useRef, useState, type JSX } from 'react';
import { Download, Layers } from 'lucide-react';

import { Button, buttonVariants } from '@/components/ui/button';
import { orderSheetDownloadEvent, track } from '@/lib/analytics/events';
import {
  downloadBytes,
  downloadText,
  orderSheetCsv,
  orderSheetFileName,
  orderSheetXlsxFileName,
  XLSX_MIME,
} from '@/lib/export/order-csv';
import { orderSheetTables } from '@/lib/export/order-tables';
import { SHEET_UPSELL_PRICING_HREF } from '@/lib/limits';
import type { OrderSheet } from '@/lib/orders/build-order-sheet';
import { markXlsxDownloaded, xlsxDownloadEvents } from '@/lib/session/ledger-state';
import { updateLedgerState, useLedgerState } from '@/lib/session/ledger-store';
import { loadWorkbookWriter, XLSX_BUSY_DELAY_MS } from '@/lib/sheet/load-sheet-modules';
import { UX_KEYS } from '@/lib/ux-keys';
import { cn } from '@/lib/utils';

import { formatWon } from './format';

// 옵션이 빈 상품(감귤 3kg)은 상품명만 적는다.
function itemLabel(product: string, option: string): string {
  return option === '' ? product : `${product} ${option}`;
}

function download(sheet: OrderSheet): void {
  downloadText(orderSheetCsv(sheet), orderSheetFileName(new Date()), 'text/csv;charset=utf-8');
  track(orderSheetDownloadEvent(sheet));
}

// 엑셀 쓰기 코드는 누를 때 따로 받는다(미리 받아 두었으면 바로 쓴다).
async function downloadXlsx(sheet: OrderSheet): Promise<void> {
  const writer = await loadWorkbookWriter();
  downloadBytes(writer.buildOrderWorkbook(orderSheetTables(sheet)), orderSheetXlsxFileName(new Date()), XLSX_MIME);
}

// 장부 합계 칸 아래 회계식 두 줄 밑줄(DESIGN.md Shapes).
const DOUBLE_RULE = 'border-b-3 border-double border-foreground';

export function OrderSection(props: { sheet: OrderSheet }): JSX.Element {
  const { sheet } = props;
  const { xlsxDownloadedThisRound } = useLedgerState();
  const xlsxRunning = useRef(false);
  const [xlsxBusy, setXlsxBusy] = useState(false);

  async function onXlsxClick(): Promise<void> {
    // 300ms 전에는 단추가 눌리므로 두 번 눌러도 파일이 한 번만 나가게 막는다.
    if (xlsxRunning.current) return;
    xlsxRunning.current = true;
    const timer = setTimeout(() => setXlsxBusy(true), XLSX_BUSY_DELAY_MS);
    try {
      await downloadXlsx(sheet);
      // 만드는 사이 새 주문표가 생겼으면 그 회차에는 안내 줄을 켜지 않는다.
      updateLedgerState((state) => (state.sheet === sheet ? markXlsxDownloaded(state) : state));
      xlsxDownloadEvents(sheet).forEach(track);
    } catch {
      // 파일을 만들지 못하면 안내 문구 없이 단추를 원래 글자로 돌린다. 구독 안내 줄과 이벤트도 내지 않는다.
    } finally {
      clearTimeout(timer);
      setXlsxBusy(false);
      xlsxRunning.current = false;
    }
  }

  return (
    <section
      aria-labelledby="order-title"
      data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301OrderSection}
      className="flex flex-col gap-4 rounded-xl bg-card p-4"
    >
      <div className="flex items-baseline justify-between gap-3 border-b-2 border-foreground pb-3">
        <h2 id="order-title" data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301OrderTitle} className="text-lg font-bold">
          사람별 주문표
        </h2>
        <p className="text-sm text-muted-foreground">주문자 {sheet.orderers.length}명</p>
      </div>

      <table className="w-full border-collapse text-[0.9375rem] leading-normal">
        <thead>
          <tr className="border-b border-foreground">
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

      {/* xlsx·CSV 는 같은 보조 버튼 모양이다. 어느 형식을 더 고르는지 재야 해서 한쪽을 주 버튼으로 두지 않는다(UXDR-0003). */}
      <div className="flex flex-col gap-3 border-t pt-4">
        <div className="flex flex-col gap-1">
          <h3 className="font-bold">주문표 내려받기</h3>
          <p className="text-sm text-muted-foreground">엑셀(xlsx)은 사람별 주문표와 상품별 합계 두 시트로 나뉘어요.</p>
        </div>
        <Button
          type="button"
          variant="outline"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301DownloadXlsxButton}
          className="w-full"
          disabled={xlsxBusy}
          onClick={() => void onXlsxClick()}
        >
          <Download aria-hidden />
          {xlsxBusy ? '엑셀 파일 만드는 중' : '주문표 엑셀(xlsx) 내려받기'}
        </Button>
        <Button
          type="button"
          variant="outline"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301DownloadButton}
          className="w-full"
          onClick={() => download(sheet)}
        >
          <Download aria-hidden />
          주문표 CSV 내려받기
        </Button>
      </div>

      {/* 이 회차에서 xlsx 를 받은 뒤에만 그린다. 닫기·포커스 이동·스크롤 이동 없이 아무것도 막지 않는다(UXDR-0003). */}
      {xlsxDownloadedThisRound && (
        <div data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301UpsellNotice} className="flex flex-col gap-3 border-t pt-4">
          <div className="flex items-start gap-3">
            <Layers aria-hidden className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
            <div className="flex flex-col gap-1">
              <h3 data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301UpsellTitle} className="font-bold">
                여러 회차를 이어 관리하려면
              </h3>
              <p data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301UpsellText} className="text-sm text-muted-foreground">
                회차마다 주문표를 새로 만들지 않고 누적 잔액과 상품표를 이어 쓰는 구독이 열릴 예정이에요. 지금 쓰는 기능은
                그대로 무료예요.
              </p>
            </div>
          </div>
          <Link
            href={SHEET_UPSELL_PRICING_HREF}
            data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301UpsellButton}
            className={cn(buttonVariants({ variant: 'outline' }), 'self-start')}
            onClick={() => track({ name: 'upgrade_click', params: { trigger: 'sheet_upsell' } })}
          >
            구독 안내 보기
          </Link>
        </div>
      )}
    </section>
  );
}
