'use client';

import Link from 'next/link';
import { useEffect, type JSX, type ReactNode } from 'react';
import { Lock } from 'lucide-react';

import { BankSection } from '@/components/ledger/bank-section';
import { IntakeSection } from '@/components/ledger/intake-section';
import { pressWordmark, shouldConfirmLeave } from '@/lib/session/ledger-state';
import { LimitNotice } from '@/components/ledger/limit-notice';
import { NeedsCheckSection } from '@/components/ledger/needs-check-section';
import { OrderSection } from '@/components/ledger/order-section';
import { ReconcileSection } from '@/components/ledger/reconcile-section';
import { ReminderSection } from '@/components/ledger/reminder-section';
import { SummaryBar } from '@/components/ledger/summary-bar';
import { prefetchSheetModules } from '@/lib/sheet/load-sheet-modules';
import { updateLedgerState, useLedgerState } from '@/lib/session/ledger-store';
import { UX_KEYS } from '@/lib/ux-keys';

const FOCUS_RING = 'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

// ADR-0001 6절 시그니처. 한 화면에 ① 넣기 → ② 주문표 → ③ 입금 대조를 위에서 아래로 쌓는다(UXDR-0001).
// faq 는 서버에서 그린 「자주 묻는 질문」 묶음이고 화면 맨 끝에 둔다.
export function LedgerTool(props: { faq: ReactNode }): JSX.Element {
  const state = useLedgerState();
  const resultSheet = state.stage === 'result' ? state.sheet : null;
  const confirmLeave = shouldConfirmLeave(state);

  // 거래내역 엑셀을 넣거나 주문표 엑셀을 받기 전에 엑셀 읽기·쓰기 모듈을 미리 받아 둔다.
  useEffect(() => {
    prefetchSheetModules();
  }, []);

  // 결과가 메모리에 있을 때 탭을 닫거나 새로고침하면 브라우저 기본 떠나기 확인을 띄운다.
  useEffect(() => {
    if (!confirmLeave) return;
    function onBeforeUnload(event: BeforeUnloadEvent): void {
      event.preventDefault();
    }
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [confirmLeave]);

  return (
    <>
      <header className="sticky top-0 z-30 h-14 border-b bg-card">
        <div className="mx-auto flex h-full max-w-160 items-center justify-between px-4">
          <button
            type="button"
            className={`min-h-11 rounded-md text-lg font-extrabold ${FOCUS_RING}`}
            onClick={() => updateLedgerState(pressWordmark)}
          >
            공구장부
          </button>
          <Link
            href="/pricing/"
            data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301PricingLink}
            className={`inline-flex min-h-11 items-center rounded-md px-2 font-semibold text-primary ${FOCUS_RING}`}
          >
            가격 안내
          </Link>
        </div>
      </header>
      <main className="mx-auto flex max-w-160 flex-col gap-4 px-4 py-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-[1.375rem] leading-snug font-extrabold">카톡 공구 주문 정리와 입금 확인</h1>
          <p data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201EmptyGuide}>
            카카오톡 대화 내보내기나 폼 응답 CSV 와 상품표를 넣으면 사람별 주문표가 나와요.
          </p>
          <p
            data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201PrivacyNote}
            className="flex items-start gap-2 text-sm text-muted-foreground"
          >
            <Lock aria-hidden className="mt-0.5 size-4 shrink-0" />
            파일은 이 브라우저 안에서만 읽고 어디에도 보내지 않아요.
          </p>
        </div>
        {resultSheet ? <SummaryBar /> : <IntakeSection />}
        {resultSheet && <LimitNotice sheet={resultSheet} />}
        {resultSheet && <OrderSection sheet={resultSheet} />}
        {state.sheet && <NeedsCheckSection items={state.sheet.needsCheck} />}
        {resultSheet && <BankSection />}
        {resultSheet && <ReconcileSection />}
        <ReminderSection />
        {props.faq}
      </main>
    </>
  );
}
