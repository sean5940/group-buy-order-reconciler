'use client';

import type { JSX } from 'react';

import { Button } from '@/components/ui/button';
import { UX_KEYS } from '@/lib/ux-keys';

import { formatWon } from './format';
import { chooseLinkTarget, linkDeposit, togglePicker, type LinkCandidate } from '@/lib/session/ledger-state';
import { updateLedgerState, useLedgerState } from '@/lib/session/ledger-store';

// 주인 없는 입금 행 아래에 펼치는 고르기(UXDR-0001: 모달 대신 펼침). 후보는 미입금·금액 불일치 주문자다.
export function LinkPicker(props: { depositId: string; candidates: LinkCandidate[] }): JSX.Element {
  const { depositId, candidates } = props;
  const choice = useLedgerState().pickerChoice;

  return (
    <fieldset
      id={`link-picker-${depositId}`}
      data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201LinkPicker}
      className="flex flex-col gap-2 rounded-lg border border-input p-3"
    >
      <legend data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201LinkPickerTitle} className="px-1 font-semibold">
        누구의 입금인지 고르세요
      </legend>
      {candidates.map((candidate) => (
        <label
          key={candidate.name}
          className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border px-3 has-checked:border-primary"
        >
          <input
            type="radio"
            name={`link-target-${depositId}`}
            value={candidate.name}
            checked={choice === candidate.name}
            onChange={() => updateLedgerState((s) => chooseLinkTarget(s, candidate.name))}
            className="size-5 accent-primary"
          />
          <span className="font-semibold">{candidate.name}</span>
          <span className="ml-auto text-sm text-muted-foreground tabular-nums">
            {`${candidate.status === 'unpaid' ? '미입금' : '불일치'} ${formatWon(candidate.amount)}`}
          </span>
        </label>
      ))}
      <div className="flex flex-wrap justify-end gap-2 pt-1">
        <Button type="button" variant="outline" onClick={() => updateLedgerState((s) => togglePicker(s, depositId))}>
          닫기
        </Button>
        <Button
          type="button"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201LinkConfirm}
          className="disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
          disabled={choice === null}
          onClick={() => {
            if (choice !== null) updateLedgerState((s) => linkDeposit(s, depositId, choice));
          }}
        >
          선택한 주문자에게 잇기
        </Button>
      </div>
    </fieldset>
  );
}
