'use client';

import { useEffect, useRef, useSyncExternalStore, type DragEvent, type JSX } from 'react';
import { FileText, TriangleExclamationPoint } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { track } from '@/lib/analytics/events';
import { UX_KEYS } from '@/lib/ux-keys';
import { cn } from '@/lib/utils';

import {
  LOADING_DELAY_MS,
  applyOutcome,
  canProcess,
  chatSourceName,
  loadingVisible,
  pasteChat,
  pickChatFile,
  processChat,
} from './ledger-state';
import { getLedgerState, updateLedgerState, useLedgerState } from './ledger-store';

const FORMAT_ERROR = '읽을 수 없는 파일이에요. 카카오톡 모바일 대화 내보내기 txt(Android·iOS, 한국어 설정)만 읽을 수 있어요.';
const EXPORT_STEPS = [
  '공구 단톡방에서 오른쪽 위 메뉴를 엽니다',
  '설정에서 대화 내용 내보내기를 고릅니다',
  '텍스트만 보내기로 받은 txt 를 여기에 넣습니다',
];

function subscribeNothing(): () => void {
  return () => {};
}

// 서버 렌더 HTML 에서는 false, 하이드레이션 뒤에는 true 다.
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}

async function startProcessing(): Promise<void> {
  const state = getLedgerState();
  if (!canProcess(state) || state.processing) return;
  const startedAt = performance.now();
  updateLedgerState((s) => ({ ...s, processing: true }));
  const timer = window.setTimeout(() => {
    if (loadingVisible(performance.now() - startedAt, !getLedgerState().processing)) {
      updateLedgerState((s) => ({ ...s, loading: true }));
    }
  }, LOADING_DELAY_MS);
  // 고른 뒤 지워졌거나 옮겨진 파일은 읽기가 실패한다. 빈 글로 넘겨 형식 오류로 끝낸다.
  const chatText = state.chatFile ? await state.chatFile.text().catch(() => '') : state.chatPaste;
  const outcome = processChat(chatText, state.productText);
  window.clearTimeout(timer);
  updateLedgerState((s) => ({
    ...applyOutcome(s, outcome, chatSourceName(state)),
    processing: false,
    loading: false,
  }));
  if (outcome.kind !== 'product_error') track(outcome.event);
}

function ErrorText(props: { children: string; ux?: string; alert?: boolean }): JSX.Element {
  return (
    <p
      role={props.alert ? 'alert' : undefined}
      data-ux-key={props.ux}
      className="flex items-start gap-2 text-sm text-status-unpaid"
    >
      <TriangleExclamationPoint aria-hidden className="mt-0.5 size-4 shrink-0" />
      {props.children}
    </p>
  );
}

function LoadingBlock(props: { sourceName: string }): JSX.Element {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        넣은 대화 <span className="font-semibold text-foreground">{props.sourceName}</span>
      </p>
      <p role="status" data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201LoadingStatus} className="font-semibold">
        대화를 읽는 중이에요
      </p>
      <div className="h-1 overflow-hidden rounded-full bg-muted">
        <div className="h-full w-1/3 rounded-full bg-primary motion-safe:animate-pulse" />
      </div>
      <p className="text-sm text-muted-foreground">파일은 이 기기 안에서만 읽어요. 대화가 길면 몇 초 걸려요.</p>
      <div aria-hidden className="flex flex-col gap-2">
        <div className="h-4 w-1/2 rounded-sm bg-muted" />
        <div className="h-4 rounded-sm bg-muted" />
        <div className="h-4 rounded-sm bg-muted" />
      </div>
    </div>
  );
}

export function IntakeSection(): JSX.Element {
  const state = useLedgerState();
  // 하이드레이션 전에는 누름 처리기가 없어 파일 선택 창이 안 열린다. 그동안 버튼을 막아 둔다.
  const hydrated = useHydrated();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatButtonRef = useRef<HTMLButtonElement>(null);
  const { error } = state;
  const noOrders = state.sheet !== null && state.sheet.orderers.length === 0;

  // 형식 오류가 날 때마다 「대화 파일 고르기」 로 포커스를 옮긴다.
  useEffect(() => {
    if (state.chatFocusRequest > 0) chatButtonRef.current?.focus();
  }, [state.chatFocusRequest]);

  function onFiles(files: FileList | null): void {
    const file = files?.[0];
    if (file) updateLedgerState((s) => pickChatFile(s, file));
  }

  function onDrop(event: DragEvent<HTMLDivElement>): void {
    event.preventDefault();
    onFiles(event.dataTransfer.files);
  }

  return (
    <section aria-labelledby="intake-title" className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <h2 id="intake-title" className="text-lg font-bold">
        1. 대화와 상품표 넣기
      </h2>

      <div className="flex flex-col gap-2" onDragOver={(event) => event.preventDefault()} onDrop={onDrop}>
        <span id="chat-file-label" className="text-sm font-semibold">
          대화 파일
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            ref={chatButtonRef}
            type="button"
            variant="outline"
            aria-describedby="chat-file-help"
            disabled={!hydrated}
            data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201ChatFile}
            className={cn(error?.kind === 'format' && 'border-2 border-status-unpaid')}
            onClick={() => fileInputRef.current?.click()}
          >
            <FileText aria-hidden />
            대화 파일 고르기
          </Button>
          {state.chatFile && <span className="break-all text-sm">{state.chatFile.name}</span>}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,text/plain"
          hidden
          aria-labelledby="chat-file-label"
          onChange={(event) => {
            onFiles(event.target.files);
            event.target.value = '';
          }}
        />
        <div id="chat-file-help">
          {error?.kind === 'format' ? (
            <ErrorText alert ux={UX_KEYS.groupBuyOrderReconcilerI201FormatError}>
              {FORMAT_ERROR}
            </ErrorText>
          ) : error?.kind === 'file_type' ? (
            <ErrorText alert>txt 파일만 넣을 수 있어요.</ErrorText>
          ) : (
            <p className="text-sm text-muted-foreground">대화방 메뉴의 대화 내보내기로 받은 txt 파일</p>
          )}
        </div>
        {error?.kind === 'format' && (
          <div className="rounded-lg border border-dashed border-input p-3 text-sm">
            <p className="font-semibold">내보내기 파일 받는 법</p>
            <ol className="mt-2 list-decimal pl-5 text-muted-foreground">
              {EXPORT_STEPS.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="chat-paste">또는 대화 내용 붙여 넣기</Label>
        <Textarea
          id="chat-paste"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201ChatPaste}
          placeholder="내보낸 txt 내용을 그대로 붙여 넣기"
          value={state.chatPaste}
          onChange={(event) => {
            const text = event.target.value;
            updateLedgerState((s) => pasteChat(s, text));
          }}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="product-table">상품표</Label>
        <Textarea
          id="product-table"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201ProductTable}
          placeholder="사과 5kg 부사 32000"
          aria-invalid={error?.kind === 'product' || undefined}
          aria-describedby="product-table-help"
          value={state.productText}
          onChange={(event) => {
            const text = event.target.value;
            updateLedgerState((s) => ({ ...s, productText: text }));
          }}
        />
        <div id="product-table-help">
          {error?.kind === 'product' ? (
            <ErrorText alert>
              {`상품표 ${error.line}번째 줄을 읽지 못했어요. 상품명, 옵션, 단가 순서로 적어 주세요.`}
            </ErrorText>
          ) : (
            <p className="text-sm text-muted-foreground">한 줄에 하나씩: 상품명, 옵션, 단가</p>
          )}
        </div>
      </div>

      {noOrders && (
        <p role="status" className="font-semibold">
          주문으로 읽은 메시지가 없어요. 상품표의 상품명이 대화에 나온 이름과 같은지 확인해 주세요.
        </p>
      )}

      <Button
        type="button"
        data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201ProcessButton}
        className="w-full disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
        disabled={!canProcess(state) || state.processing}
        onClick={() => void startProcessing()}
      >
        주문표 만들기
      </Button>

      {state.loading && <LoadingBlock sourceName={chatSourceName(state)} />}
    </section>
  );
}
