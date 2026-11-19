'use client';

import { useEffect, type JSX, type ReactNode } from 'react';
import { Lock } from 'lucide-react';

import { BankSection } from '@/components/ledger/bank-section';
import { IntakeSection } from '@/components/ledger/intake-section';
import { shouldConfirmLeave } from '@/lib/session/ledger-state';
import { LimitNotice } from '@/components/ledger/limit-notice';
import { NeedsCheckSection } from '@/components/ledger/needs-check-section';
import { OrderSection } from '@/components/ledger/order-section';
import { ReconcileSection } from '@/components/ledger/reconcile-section';
import { ReminderSection } from '@/components/ledger/reminder-section';
import { SummaryBar } from '@/components/ledger/summary-bar';
import { prefetchSheetModules } from '@/lib/sheet/load-sheet-modules';
import { useLedgerState } from '@/lib/session/ledger-store';
import { UX_KEYS } from '@/lib/ux-keys';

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
  );
}
