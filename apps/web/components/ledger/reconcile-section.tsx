'use client';

import { Fragment, useEffect, useRef, type JSX } from 'react';
import { Circle, CircleCheck, CircleQuestionMark, EqualNot, Link2, Search, type LucideIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { track } from '@/lib/analytics/events';
import type { Deposit } from '@/lib/bank/parse-bank';
import type { OrdererResult } from '@/lib/reconcile/reconcile';
import { isWideViewport } from '@/lib/layout';
import { suggestOrderers, type NameSuggestion } from '@/lib/reconcile/suggest';
import { UX_KEYS } from '@/lib/ux-keys';

import { formatDepositTime, formatDiff, formatWon } from './format';
import {
  acceptSuggestion,
  linkCandidates,
  reconcileResultOf,
  resultGroups,
  togglePicker,
  unlinkDeposits,
  type LinkCandidate,
  type ResultGroup,
} from '@/lib/session/ledger-state';
import { getLedgerState, updateLedgerState, useLedgerState } from '@/lib/session/ledger-store';
import { LinkPicker } from './link-picker';

interface GroupMeta {
  label: string;
  unit: string;
  Icon: LucideIcon;
  groupKey: string;
  titleKey: string;
  titleColor: string;
}

// 상태는 색·아이콘·글자 셋을 함께 쓴다(DESIGN.md Overview).
const GROUPS: Record<ResultGroup['status'], GroupMeta> = {
  unmatched: {
    label: '주인 없는 입금',
    unit: '건',
    Icon: CircleQuestionMark,
    groupKey: UX_KEYS.groupBuyOrderReconcilerI301UnmatchedGroup,
    titleKey: UX_KEYS.groupBuyOrderReconcilerI301UnmatchedTitle,
    titleColor: 'text-status-unmatched',
  },
  mismatch: {
    label: '금액 불일치',
    unit: '명',
    Icon: EqualNot,
    groupKey: UX_KEYS.groupBuyOrderReconcilerI301MismatchGroup,
    titleKey: UX_KEYS.groupBuyOrderReconcilerI301MismatchTitle,
    titleColor: 'text-status-mismatch',
  },
  unpaid: {
    label: '미입금',
    unit: '명',
    Icon: Circle,
    groupKey: UX_KEYS.groupBuyOrderReconcilerI301UnpaidGroup,
    titleKey: UX_KEYS.groupBuyOrderReconcilerI301UnpaidTitle,
    titleColor: 'text-status-unpaid',
  },
  paid: {
    label: '입금 완료',
    unit: '명',
    Icon: CircleCheck,
    groupKey: UX_KEYS.groupBuyOrderReconcilerI301PaidGroup,
    titleKey: UX_KEYS.groupBuyOrderReconcilerI301PaidTitle,
    titleColor: 'text-status-paid',
  },
  amount_check: {
    label: '금액 확인 필요',
    unit: '명',
    Icon: Search,
    groupKey: UX_KEYS.groupBuyOrderReconcilerI201AmountCheckGroup,
    titleKey: UX_KEYS.groupBuyOrderReconcilerI201AmountCheckTitle,
    titleColor: 'text-status-check',
  },
};

function acceptSuggestionOf(depositId: string, ordererName: string): void {
  const { state, event } = acceptSuggestion(getLedgerState(), depositId, ordererName);
  updateLedgerState(() => state);
  track(event);
}

// 주인 없는 입금 행 안의 유사 이름 제안 상자. 「이 주문자에게 잇기」 를 누르기 전에는 상태가 바뀌지 않는다(UXDR-0002).
function SuggestList(props: {
  depositId: string;
  suggestions: readonly NameSuggestion[];
  orderers: OrdererResult[];
}): JSX.Element {
  const { depositId, suggestions, orderers } = props;
  return (
    <div
      data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201SuggestList}
      className="mt-2 flex flex-col gap-2 rounded-lg bg-background p-3"
    >
      <p data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201SuggestTitle} className="text-sm">
        이름이 비슷한 주문자예요. 맞으면 눌러서 이어 주세요.
      </p>
      <ul className="flex flex-col gap-2">
        {suggestions.map((suggestion, index) => {
          const status = orderers.find((orderer) => orderer.name === suggestion.name)?.status;
          const labelId = `suggest-${depositId}-${index}`;
          return (
            <li key={suggestion.name} className="flex flex-wrap items-center justify-between gap-3">
              <span id={labelId} className="text-sm">
                <span className="font-bold">{suggestion.name}</span>{' '}
                <span className="tabular-nums">
                  {`${status === 'mismatch' ? '불일치' : '미입금'} ${formatWon(suggestion.remaining)}`}
                  {suggestion.sameAmount && ', 금액 같음'}
                </span>
              </span>
              <Button
                type="button"
                variant="outline"
                aria-describedby={labelId}
                data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201SuggestAccept}
                onClick={() => acceptSuggestionOf(depositId, suggestion.name)}
              >
                이 주문자에게 잇기
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// 가격 안내에 다녀와 화면이 다시 붙어도 이미 처리한 스크롤 요청은 되풀이하지 않는다.
let handledScrollRequest = 0;

// 주인 없는 입금 한 행. 제안 상자는 이 행 안에, 고르기는 바로 아래 형제 항목으로 펼친다.
function DepositRow(props: {
  deposit: Deposit;
  open: boolean;
  suggestions: readonly NameSuggestion[] | undefined;
  orderers: OrdererResult[];
}): JSX.Element {
  const { deposit, open, suggestions, orderers } = props;
  const time = formatDepositTime(deposit.at);
  const linkButton = (
    <Button
      type="button"
      variant="outline"
      aria-expanded={open}
      aria-controls={open ? `link-picker-${deposit.id}` : undefined}
      data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201LinkButton}
      onClick={() => updateLedgerState((s) => togglePicker(s, deposit.id))}
    >
      주문자에게 잇기
    </Button>
  );
  // 제안이 없으면 1차처럼 입금 시각 옆에 잇기 버튼을 두고, 있으면 시각 아래 제안 상자 다음 행 끝에 둔다.
  return (
    <li className="flex flex-col gap-1 py-3">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-bold">{deposit.name}</span>
        <span className="font-bold tabular-nums">{formatWon(deposit.amount)}</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground tabular-nums">{time}</span>
        {!suggestions && linkButton}
      </div>
      {suggestions && (
        <>
          <SuggestList depositId={deposit.id} suggestions={suggestions} orderers={orderers} />
          <div className="flex justify-end pt-2">{linkButton}</div>
        </>
      )}
    </li>
  );
}

// 손으로 이은 입금이 있는 주문자 행에 붙는 표시와 되돌리기 버튼.
function ManualLink(props: { depositIds: string[] }): JSX.Element | null {
  const { depositIds } = props;
  if (depositIds.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span className="flex items-center gap-1 text-sm font-semibold text-muted-foreground">
        <Link2 aria-hidden className="size-4" />
        손으로 이음
      </span>
      <Button
        type="button"
        variant="outline"
        onClick={() => updateLedgerState((s) => unlinkDeposits(s, depositIds))}
      >
        잇기 취소
      </Button>
    </div>
  );
}

function OrdererRow(props: { orderer: OrdererResult }): JSX.Element {
  const { orderer } = props;
  if (orderer.status !== 'mismatch') {
    return (
      <li className="flex flex-col gap-1 py-3">
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-bold">{orderer.name}</span>
          <span className="tabular-nums">{formatWon(orderer.orderTotal)}</span>
        </div>
        <ManualLink depositIds={orderer.manualDepositIds} />
      </li>
    );
  }
  return (
    <li className="flex flex-col gap-1 py-3">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-bold">{orderer.name}</span>
        <span className="tabular-nums">{`주문 ${formatWon(orderer.orderTotal)}`}</span>
      </div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-muted-foreground tabular-nums">{`입금 ${formatWon(orderer.paidTotal)}`}</span>
        <span className="font-semibold text-status-mismatch tabular-nums">
          {formatDiff(orderer.orderTotal, orderer.paidTotal)}
        </span>
      </div>
      <ManualLink depositIds={orderer.manualDepositIds} />
    </li>
  );
}

function GroupBlock(props: {
  group: ResultGroup;
  pickerFor: string | null;
  candidates: LinkCandidate[];
  suggestions: Readonly<Record<string, readonly NameSuggestion[]>>;
  orderers: OrdererResult[];
}): JSX.Element {
  const { group, pickerFor, candidates, suggestions, orderers } = props;
  const meta = GROUPS[group.status];
  const { Icon } = meta;
  const count = group.status === 'unmatched' ? group.deposits.length : group.orderers.length;
  return (
    <div data-ux-key={meta.groupKey} className="flex flex-col gap-1 border-t pt-4">
      <div className="flex items-center gap-3">
        <h3 data-ux-key={meta.titleKey} className={meta.titleColor}>
          <Badge variant={group.status}>
            <Icon aria-hidden />
            {meta.label}
          </Badge>
        </h3>
        <span className="text-sm text-muted-foreground">{`${count}${meta.unit}`}</span>
      </div>
      {group.status === 'amount_check' && (
        <p className="text-sm text-muted-foreground">
          주문 합계가 0원이라 입금 대조와 안내 문구에서 뺐어요. 상품표의 단가를 확인해 주세요.
        </p>
      )}
      <ul className="flex flex-col divide-y">
        {group.status === 'unmatched'
          ? group.deposits.map((deposit) => (
              <Fragment key={deposit.id}>
                <DepositRow
                  deposit={deposit}
                  open={pickerFor === deposit.id}
                  suggestions={suggestions[deposit.id]}
                  orderers={orderers}
                />
                {pickerFor === deposit.id && (
                  <li className="pb-3">
                    <LinkPicker depositId={deposit.id} candidates={candidates} />
                  </li>
                )}
              </Fragment>
            ))
          : group.orderers.map((orderer) => <OrdererRow key={orderer.name} orderer={orderer} />)}
      </ul>
    </div>
  );
}

// 대조 결과. 묶음은 손이 가야 하는 순서이고 0건 묶음은 그리지 않는다.
export function ReconcileSection(): JSX.Element | null {
  const state = useLedgerState();
  const sectionRef = useRef<HTMLElement>(null);
  const result = reconcileResultOf(state);

  // 「입금 맞춰 보기」 를 누를 때마다 결과로 스크롤한다. 폭 1024 이상에서는 결과가 주문표 옆에 이미 보여 옮기지 않는다(ADR-0004 2.4).
  useEffect(() => {
    if (state.reconcileScrollRequest <= handledScrollRequest) return;
    handledScrollRequest = state.reconcileScrollRequest;
    if (isWideViewport()) return;
    sectionRef.current?.scrollIntoView({ block: 'start' });
  }, [state.reconcileScrollRequest]);

  if (result === null) return null;
  const suggestions = suggestOrderers(result);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="reconcile-title"
      data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301ReconcileSection}
      className="flex flex-col gap-4 rounded-xl bg-card p-4"
    >
      <div className="flex flex-col gap-1">
        <h2
          id="reconcile-title"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301ReconcileTitle}
          className="border-b-2 border-foreground pb-3 text-lg font-bold"
        >
          대조 결과
        </h2>
        <p className="text-sm text-muted-foreground">
          이름과 금액이 같은 입금을 짝지었어요. 안내를 보내기 전에 통장에서 한 번 더 확인해 주세요.
        </p>
      </div>
      {resultGroups(result).map((group) => (
        <GroupBlock
          key={group.status}
          group={group}
          pickerFor={state.pickerFor}
          candidates={linkCandidates(result)}
          suggestions={suggestions}
          orderers={result.orderers}
        />
      ))}
    </section>
  );
}
