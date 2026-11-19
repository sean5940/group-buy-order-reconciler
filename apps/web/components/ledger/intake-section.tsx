'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type DragEvent, type JSX } from 'react';
import { FileText, Lock, TriangleExclamationPoint } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { track } from '@/lib/analytics/events';
import { getLedgerState, updateLedgerState, useLedgerState } from '@/lib/session/ledger-store';
import { decodeText } from '@/lib/text/decode';
import { UX_KEYS } from '@/lib/ux-keys';
import { cn } from '@/lib/utils';

import {
  LOADING_DELAY_MS,
  applyOutcome,
  canProcess,
  changeProductText,
  chooseNameColumn,
  chooseSource,
  inputSourceName,
  loadingVisible,
  pasteChat,
  pickChatFile,
  pickFormFile,
  primaryAction,
  processChat,
  processForm,
  toggleOrderColumn,
  type FormState,
  type LedgerState,
  type OrderSource,
  type ProcessOutcome,
} from '@/lib/session/ledger-state';

const FORMAT_ERROR =
  '읽을 수 없는 파일이에요. 카카오톡 대화 내보내기 가운데 모바일 txt(한국어·영어), PC txt(한국어·영어), PC csv 만 읽을 수 있어요.';
const EXPORT_STEPS = [
  '모바일은 단톡방 오른쪽 위 메뉴의 설정에서 대화 내용 내보내기를 고릅니다',
  'PC 는 단톡방 메뉴에서 대화 내보내기를 골라 txt 나 csv 로 저장합니다',
  '받은 파일을 그대로 여기에 넣습니다',
];
const FORM_ERROR = '폼 응답 CSV 에서 열 제목 줄을 찾지 못했어요. 첫 줄이 질문 제목인 CSV 를 넣어 주세요.';
const SOURCES: { value: OrderSource; label: string; uxKey: string }[] = [
  { value: 'chat', label: '카톡 대화', uxKey: UX_KEYS.groupBuyOrderReconcilerI301SourceChat },
  { value: 'form', label: '폼 응답 CSV', uxKey: UX_KEYS.groupBuyOrderReconcilerI301SourceForm },
];
const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring';
const SELECT_CLASS = `h-12 w-full rounded-md border border-input bg-card px-3 text-base outline-none ${FOCUS_RING}`;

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

async function processInput(state: LedgerState): Promise<ProcessOutcome> {
  const { table, nameColumn, orderColumns } = state.form;
  // 폼이면 canProcess 를 거쳐 왔으니 표와 이름 열이 있다.
  if (state.source === 'form' && table !== null && nameColumn !== null) {
    return processForm(table, { nameColumn, orderColumns }, state.productText);
  }
  // 고른 뒤 지워졌거나 옮겨진 파일은 읽기가 실패한다. 빈 글로 넘겨 형식 오류로 끝낸다.
  const chatText = state.chatFile
    ? await state.chatFile.arrayBuffer().then(decodeText, () => '')
    : state.chatPaste;
  return processChat(chatText, state.productText);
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
  const outcome = await processInput(state);
  window.clearTimeout(timer);
  updateLedgerState((s) => ({
    ...applyOutcome(s, outcome, inputSourceName(state)),
    processing: false,
    loading: false,
  }));
  if (outcome.kind !== 'product_error') outcome.events.forEach(track);
}

// 폼 응답 파일은 고르는 순간 읽어 열 고르기를 보인다. 열 제목 줄이 없으면 이때 이벤트를 보낸다.
async function readFormFile(file: File): Promise<void> {
  const text = decodeText(await file.arrayBuffer().catch(() => new ArrayBuffer(0)));
  const { state, events } = pickFormFile(getLedgerState(), file.name, text);
  updateLedgerState(() => state);
  events.forEach(track);
}

function ErrorText(props: { children: string; ux?: string; alert?: boolean }): JSX.Element {
  return (
    <p
      role={props.alert ? 'alert' : undefined}
      data-ux-key={props.ux}
      className="flex items-start gap-2 text-sm text-destructive"
    >
      <TriangleExclamationPoint aria-hidden className="mt-0.5 size-4 shrink-0" />
      {props.children}
    </p>
  );
}

function LoadingBlock(props: { sourceName: string; source: OrderSource }): JSX.Element {
  const form = props.source === 'form';
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        {form ? '넣은 폼 응답' : '넣은 대화'}{' '}
        <span className="font-semibold text-foreground">{props.sourceName}</span>
      </p>
      <p role="status" data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201LoadingStatus} className="font-semibold">
        {form ? '폼 응답을 읽는 중이에요' : '대화를 읽는 중이에요'}
      </p>
      <div className="h-1 overflow-hidden rounded-full bg-border">
        <div className="h-full w-1/3 rounded-full bg-primary motion-safe:animate-pulse" />
      </div>
      <p className="text-sm text-muted-foreground">파일은 이 기기 안에서만 읽어요. 대화가 길면 몇 초 걸려요.</p>
      <div aria-hidden className="flex flex-col gap-2">
        <div className="h-4 w-1/2 rounded-sm bg-background" />
        <div className="h-4 rounded-sm bg-background" />
        <div className="h-4 rounded-sm bg-background" />
      </div>
    </div>
  );
}

function SourceRadios(props: { source: OrderSource }): JSX.Element {
  return (
    <fieldset data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301OrderSource}>
      <legend data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201OrderSourceTitle} className="mb-2 text-sm font-semibold">
        주문을 받은 곳
      </legend>
      <div className="grid grid-cols-2 gap-2">
        {SOURCES.map((option) => {
          const checked = props.source === option.value;
          return (
            <label
              key={option.value}
              data-ux-key={option.uxKey}
              className={cn(
                'flex min-h-12 cursor-pointer items-center gap-2 rounded-md border border-input bg-card px-3',
                checked && 'border-2 border-primary font-bold',
              )}
            >
              <input
                type="radio"
                name="order-source"
                value={option.value}
                checked={checked}
                className={cn('size-4 shrink-0 accent-primary', FOCUS_RING)}
                onChange={() => updateLedgerState((s) => chooseSource(s, option.value))}
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

// 주 버튼 모양인 파일 고르기 버튼의 클래스. 하이드레이션 전에는 막혀 있어도 회색으로 번뜩이지 않게 주 색을 지킨다.
function pickButtonClass(primary: boolean, hydrated: boolean): string | false {
  return primary && cn('w-full', !hydrated && 'disabled:bg-primary disabled:text-primary-foreground');
}

function ChatInput(props: { state: LedgerState; hydrated: boolean; primary: boolean }): JSX.Element {
  const { state, hydrated, primary } = props;
  const { error } = state;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatButtonRef = useRef<HTMLButtonElement>(null);
  // 처음 그릴 때의 요청 번호. 받은 곳을 바꿨다 돌아와 다시 그릴 때는 포커스를 옮기지 않는다.
  const [mountedRequest] = useState(state.chatFocusRequest);

  // 형식 오류가 날 때마다 「대화 파일 고르기」 로 포커스를 옮긴다.
  useEffect(() => {
    if (state.chatFocusRequest > mountedRequest) chatButtonRef.current?.focus();
  }, [state.chatFocusRequest, mountedRequest]);

  function onFiles(files: FileList | null): void {
    const file = files?.[0];
    if (file) updateLedgerState((s) => pickChatFile(s, file));
  }

  function onDrop(event: DragEvent<HTMLDivElement>): void {
    event.preventDefault();
    onFiles(event.dataTransfer.files);
  }

  return (
    <>
      <div className="flex flex-col gap-2" onDragOver={(event) => event.preventDefault()} onDrop={onDrop}>
        <span id="chat-file-label" className="text-sm font-semibold">
          대화 파일
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            ref={chatButtonRef}
            type="button"
            variant={primary ? 'default' : 'outline'}
            aria-describedby="chat-file-help"
            disabled={!hydrated}
            data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301ChatFile}
            className={cn(pickButtonClass(primary, hydrated), error?.kind === 'format' && 'border-2 border-destructive')}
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
          accept=".txt,.csv"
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
            <ErrorText alert>txt 나 csv 파일만 넣을 수 있어요.</ErrorText>
          ) : (
            <p className="text-sm text-muted-foreground">카카오톡 모바일·PC 대화 내보내기 txt·csv(한국어·영어 설정)</p>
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
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301ChatPaste}
          placeholder="내보낸 대화 내용을 그대로 붙여 넣기"
          value={state.chatPaste}
          onChange={(event) => {
            const text = event.target.value;
            updateLedgerState((s) => pasteChat(s, text));
          }}
        />
      </div>
    </>
  );
}

// 열 고르기에는 열 제목만 그린다. 어느 열의 칸 값도 화면에 내지 않는다(REQ-002).
function FormColumns(props: { form: FormState; columns: string[] }): JSX.Element {
  const { form, columns } = props;
  return (
    <>
      <div data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201FormNameColumn} className="flex flex-col gap-2">
        <Label htmlFor="form-name-column" data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201FormNameColumnLabel}>
          주문자 이름 열
        </Label>
        <select
          id="form-name-column"
          className={SELECT_CLASS}
          value={form.nameColumn ?? ''}
          onChange={(event) => {
            const index = Number(event.target.value);
            updateLedgerState((s) => chooseNameColumn(s, index));
          }}
        >
          {form.nameColumn === null && (
            <option value="" disabled>
              열을 고르세요
            </option>
          )}
          {columns.map((column, index) => (
            <option key={index} value={index}>
              {column}
            </option>
          ))}
        </select>
      </div>

      <fieldset data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301FormOrderColumns} className="flex flex-col gap-2">
        <legend data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301FormOrderColumnsTitle} className="text-sm font-semibold">
          주문 열(하나 이상)
        </legend>
        <p className="text-sm text-muted-foreground">
          열 제목이 상품표의 상품명과 같으면 칸의 숫자를 수량으로 읽어요. 다른 열은 칸의 글을 주문 메시지처럼 읽어요.
        </p>
        <ul className="flex flex-col">
          {columns.map((column, index) =>
            index === form.nameColumn ? null : (
              <li key={index}>
                <label className="flex min-h-12 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={form.orderColumns.includes(index)}
                    className={cn('size-5 shrink-0 accent-primary', FOCUS_RING)}
                    onChange={() => updateLedgerState((s) => toggleOrderColumn(s, index))}
                  />
                  {column}
                </label>
              </li>
            ),
          )}
        </ul>
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <Lock aria-hidden className="mt-0.5 size-4 shrink-0" />
          고르지 않은 열의 값은 화면에 보이지 않아요.
        </p>
      </fieldset>
    </>
  );
}

function FormInput(props: { form: FormState; hydrated: boolean; primary: boolean }): JSX.Element {
  const { form, hydrated, primary } = props;
  const fileInputRef = useRef<HTMLInputElement>(null);

  function onFiles(files: FileList | null): void {
    const file = files?.[0];
    if (file) void readFormFile(file);
  }

  function onDrop(event: DragEvent<HTMLDivElement>): void {
    event.preventDefault();
    onFiles(event.dataTransfer.files);
  }

  return (
    <>
      <div className="flex flex-col gap-2" onDragOver={(event) => event.preventDefault()} onDrop={onDrop}>
        <span id="form-file-label" className="text-sm font-semibold">
          폼 응답 파일
        </span>
        {/* 파일을 넣기 전에는 버튼이 꽉 찬 너비다. 넣은 뒤에는 왼쪽에 파일 이름과 응답·열 수가 붙는다. */}
        <div className={cn('flex gap-3', form.table ? 'items-center justify-between' : 'flex-col')}>
          {form.table && (
            <div className="min-w-0">
              <p className="break-all font-semibold">{form.fileName}</p>
              <p className="text-sm text-muted-foreground">
                {`응답 ${form.table.rows.length}개, 열 ${form.table.columns.length}개`}
              </p>
            </div>
          )}
          <Button
            type="button"
            variant={primary ? 'default' : 'outline'}
            aria-describedby={form.table ? undefined : 'form-file-help'}
            disabled={!hydrated}
            data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301FormFile}
            className={cn(pickButtonClass(primary, hydrated), form.error && 'border-2 border-destructive')}
            onClick={() => fileInputRef.current?.click()}
          >
            <FileText aria-hidden />
            폼 응답 CSV 고르기
          </Button>
        </div>
        {!form.table && (
          <div id="form-file-help">
            {form.error ? (
              <ErrorText alert>{FORM_ERROR}</ErrorText>
            ) : (
              <p className="text-sm text-muted-foreground">구글폼 등에서 내려받은 응답 CSV(첫 줄이 질문 제목)</p>
            )}
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          hidden
          aria-labelledby="form-file-label"
          onChange={(event) => {
            onFiles(event.target.files);
            event.target.value = '';
          }}
        />
      </div>
      {form.table && <FormColumns form={form} columns={form.table.columns} />}
    </>
  );
}

export function IntakeSection(): JSX.Element {
  const state = useLedgerState();
  // 하이드레이션 전에는 누름 처리기가 없어 파일 선택 창이 안 열린다. 그동안 버튼을 막아 둔다.
  const hydrated = useHydrated();
  const { error } = state;
  const noOrders = state.sheet !== null && state.sheet.orderers.length === 0;
  // 주문 입력이 없으면 파일 고르기 버튼이 주 버튼 모양이고 「주문표 만들기」 는 못 누르는 모양이다.
  // 입력이 들어오면 파일 고르기는 보조 모양이 되고 「주문표 만들기」 가 주 버튼 모양이다(버튼의 Key·글자·동작은 그대로).
  const pickIsPrimary = primaryAction(state) === 'pick_order_file';

  return (
    <section aria-labelledby="intake-title" className="flex flex-col gap-4 rounded-xl bg-card p-4">
      <h2 id="intake-title" className="border-b-2 border-foreground pb-3 text-lg font-bold">
        1. 주문과 상품표 넣기
      </h2>

      <SourceRadios source={state.source} />

      {state.source === 'form' ? (
        <FormInput form={state.form} hydrated={hydrated} primary={pickIsPrimary} />
      ) : (
        <ChatInput state={state} hydrated={hydrated} primary={pickIsPrimary} />
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="product-table">상품표</Label>
        <Textarea
          id="product-table"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301ProductTable}
          placeholder="사과 5kg 부사 32000"
          aria-invalid={error?.kind === 'product' || undefined}
          aria-describedby="product-table-help"
          value={state.productText}
          onChange={(event) => {
            const text = event.target.value;
            updateLedgerState((s) => changeProductText(s, text));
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
          {state.sheetOrigin?.kind === 'form'
            ? '주문으로 읽은 응답이 없어요. 주문 열과 상품표의 상품명을 확인해 주세요.'
            : '주문으로 읽은 메시지가 없어요. 상품표의 상품명이 대화에 나온 이름과 같은지 확인해 주세요.'}
        </p>
      )}

      <Button
        type="button"
        data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301ProcessButton}
        className="w-full"
        disabled={!canProcess(state) || state.processing}
        onClick={() => void startProcessing()}
      >
        주문표 만들기
      </Button>

      {state.loading && <LoadingBlock sourceName={inputSourceName(state)} source={state.source} />}
    </section>
  );
}
