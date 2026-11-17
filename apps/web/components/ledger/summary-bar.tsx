'use client';

import type { JSX } from 'react';

import { Button } from '@/components/ui/button';
import { UX_KEYS } from '@/lib/ux-keys';

import { updateLedgerState, useLedgerState } from '@/lib/session/ledger-store';

import { linkedCount, pressReset, summaryOf } from '@/lib/session/ledger-state';

// ① 단계를 접은 한 줄 요약(UXDR-0001). 넣은 대화 이름과 건수, 「파일 다시 넣기」.
export function SummaryBar(): JSX.Element | null {
  const state = useLedgerState();
  const summary = summaryOf(state);
  if (summary === null) return null;

  return (
    <section
      aria-label={state.sheetOrigin?.kind === 'form' ? '넣은 폼 응답' : '넣은 대화'}
      className="flex flex-col gap-2 rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-semibold">{summary.source}</p>
          <p className="text-sm text-muted-foreground">{summary.detail}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201ResetButton}
          onClick={() => updateLedgerState(pressReset)}
        >
          파일 다시 넣기
        </Button>
      </div>
      {state.resetArmed && (
        <p role="status" className="text-sm">
          {`손으로 이은 입금 ${linkedCount(state)}건이 지워져요. 그래도 다시 넣으려면 한 번 더 누르세요.`}
        </p>
      )}
    </section>
  );
}
