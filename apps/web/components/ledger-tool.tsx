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

// ADR-0001 6절 시그니처에 ADR-0004 2.4 의 넓은 화면 격자를 얹었다. `main` 은 app/page.tsx 에 있다.
// 문서 순서는 머리 글 → 넣기 → 주문표 영역 → 입금 대조 영역 → 자주 묻는 질문 그대로다.
// 폭 1024 이상의 단은 `lg:` 격자 자리(grid-column·grid-row)로만 옮긴다. 순서 바꾸기·양수 tabindex·화면에 붙이기는 쓰지 않는다.
// faq 는 서버에서 그린 「자주 묻는 질문」 묶음이다.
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

  const needsCheck = state.sheet && <NeedsCheckSection items={state.sheet.needsCheck} />;

  // 주문표가 있으면 요약 줄 전체 폭 1행, 주문표 영역 왼쪽 반 2행, 입금 대조 영역 오른쪽 반 2행, 자주 묻는 질문 전체 폭 3행.
  if (resultSheet) {
    return (
      <div className="grid grid-cols-1 gap-4 py-4 lg:grid-cols-12 lg:items-start lg:gap-x-8 lg:py-8">
        <div className="min-w-0 lg:col-span-12 lg:col-start-1 lg:row-start-1">
          <SummaryBar />
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-6 lg:col-start-1 lg:row-start-2">
          <LimitNotice sheet={resultSheet} />
          <OrderSection sheet={resultSheet} />
          {needsCheck}
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-6 lg:col-start-7 lg:row-start-2">
          <BankSection />
          <ReconcileSection />
          <ReminderSection />
        </div>
        <div key="faq" className="min-w-0 lg:col-span-12 lg:col-start-1 lg:row-start-3">
          {props.faq}
        </div>
      </div>
    );
  }

  // 주문표가 없으면 머리 글 1~5칸 1행, 넣기 전표 6~12칸 1~2행, 자주 묻는 질문 1~5칸 2행.
  // 주문 0건으로 넣기 단계에 남은 확인 필요 전표는 넣기 전표 아래(같은 단)에 둔다.
  return (
    <div className="grid grid-cols-1 gap-4 py-4 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-8 lg:py-8">
      <div className="flex min-w-0 flex-col gap-2 lg:col-span-5 lg:col-start-1 lg:row-start-1">
        <h1 className="text-2xl leading-snug font-extrabold lg:text-[2.125rem]">카톡 공구 주문 정리와 입금 확인</h1>
        {/* 주문 입력이 아직 없는 처음 상태에 보인다. 주문표가 만들어지면 제목·개인정보 안내와 함께 사라진다. */}
        <p data-ux-key={UX_KEYS.epic2026111901ValueLine} className="lg:text-lg">
          카톡 대화나 폼 응답을 넣으면 사람별 주문표를 만들고 입금까지 맞춰 봐요.
        </p>
        <p
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201PrivacyNote}
          className="flex items-start gap-2 text-sm text-muted-foreground"
        >
          <Lock aria-hidden className="mt-0.5 size-4 shrink-0" />
          파일은 이 브라우저 안에서만 읽고 어디에도 보내지 않아요.
        </p>
      </div>
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
        <IntakeSection />
        {needsCheck}
      </div>
      {/* 두 트리의 FAQ 묶음에 같은 key 를 달아 주문표 유무가 바뀌어도 열어 둔 질문이 닫히지 않게 한다. */}
      <div key="faq" className="min-w-0 lg:col-span-5 lg:col-start-1 lg:row-start-2">
        {props.faq}
      </div>
    </div>
  );
}
