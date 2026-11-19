'use client';

import { useEffect, useRef, useState, type JSX } from 'react';
import { FileText, Landmark, Lock, TriangleExclamationPoint } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { track, type AnalyticsEvent } from '@/lib/analytics/events';
import { BANK_FAIL_MESSAGE, BANK_FILE_ACCEPT, bankFormatOf, type BankFailReason } from '@/lib/bank/bank-format';
import { loadWorkbookReader } from '@/lib/sheet/load-sheet-modules';
import { decodeBankFile } from '@/lib/bank/parse-bank';
import type { WorkbookResult } from '@/lib/bank/read-workbook';
import { footerLine } from '@/lib/reminder/reminder-text';
import { siteOrigin } from '@/lib/site';
import { cn } from '@/lib/utils';
import { UX_KEYS } from '@/lib/ux-keys';

import {
  LOADING_DELAY_MS,
  canReconcile,
  chooseBankColumn,
  pasteBank,
  primaryAction,
  readBank,
  readWorkbook,
  rejectBankFile,
  runReconcile,
  shouldReadPaste,
  type BankState,
  type LedgerState,
} from '@/lib/session/ledger-state';
import { getLedgerState, updateLedgerState, useLedgerState } from '@/lib/session/ledger-store';

const SELECT_CLASS =
  'h-12 w-full rounded-md border border-input bg-card px-3 text-base outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring';

function applyRead(read: { state: LedgerState; events: AnalyticsEvent[] }): void {
  updateLedgerState(() => read.state);
  read.events.forEach(track);
}

// 엑셀 청크를 받지 못하거나 읽다가 예외가 나면 읽지 못한 파일로 친다. 다음 시도는 청크를 다시 받는다.
function readExcel(bytes: ArrayBuffer): Promise<WorkbookResult> {
  return loadWorkbookReader()
    .then((reader) => reader.readBankWorkbook(bytes))
    .catch((): WorkbookResult => ({ ok: false, reason: 'unreadable' }));
}

// 읽기는 비동기라 느린 엑셀을 고른 뒤 다른 파일을 고르면 늦게 끝난 쪽이 결과를 덮을 수 있다.
// 마지막으로 고른 파일의 읽기만 상태에 반영한다.
let latestBankRead = 0;

async function readBankFile(file: File): Promise<void> {
  const readId = ++latestBankRead;
  const format = bankFormatOf(file.name);
  if (format !== 'csv' && format !== 'xls' && format !== 'xlsx') {
    applyRead(rejectBankFile(getLedgerState(), file.name));
    return;
  }
  const timer = window.setTimeout(() => {
    if (readId !== latestBankRead) return;
    updateLedgerState((s) => ({ ...s, bank: { ...s.bank, loading: true } }));
  }, LOADING_DELAY_MS);
  try {
    // 고른 뒤 지워졌거나 옮겨진 파일은 읽기가 실패한다. 빈 바이트로 넘겨 CSV 는 표 없음, 엑셀은 읽기 실패 오류로 끝낸다.
    const bytes = await file.arrayBuffer().catch(() => new ArrayBuffer(0));
    if (format === 'csv') {
      const text = decodeBankFile(bytes);
      if (readId === latestBankRead) applyRead(readBank(getLedgerState(), text, 'csv', file.name));
      return;
    }
    const result = await readExcel(bytes);
    if (readId === latestBankRead) applyRead(readWorkbook(getLedgerState(), result, format, file.name));
  } finally {
    window.clearTimeout(timer);
  }
}

function readPasteOnBlur(): void {
  const { bank } = getLedgerState();
  if (shouldReadPaste(bank)) applyRead(readBank(getLedgerState(), bank.pasteText, 'paste'));
}

// 암호 걸린 파일만 자물쇠 아이콘이고 나머지 넷은 경고 삼각형이다(UX-i3-01 error).
function BankErrorText(props: { kind: BankFailReason }): JSX.Element {
  const Icon = props.kind === 'encrypted' ? Lock : TriangleExclamationPoint;
  return (
    <p
      role="alert"
      data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301BankError}
      className="flex items-start gap-2 text-sm text-destructive"
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      {BANK_FAIL_MESSAGE[props.kind]}
    </p>
  );
}

function startReconcile(): void {
  const { state, events } = runReconcile(getLedgerState(), footerLine(siteOrigin()));
  updateLedgerState(() => state);
  events.forEach(track);
}

function chooseColumn(column: 'nameCol' | 'amountCol', index: number): void {
  const { state, events } = chooseBankColumn(getLedgerState(), column, index);
  updateLedgerState(() => state);
  events.forEach(track);
}

function ColumnSelect(props: {
  id: string;
  label: string;
  groupKey: string;
  labelKey: string;
  value: number | null;
  columns: string[];
  onChange: (index: number) => void;
}): JSX.Element {
  return (
    <div data-ux-key={props.groupKey} className="flex flex-col gap-2">
      <Label htmlFor={props.id} data-ux-key={props.labelKey}>
        {props.label}
      </Label>
      <select
        id={props.id}
        className={SELECT_CLASS}
        value={props.value ?? ''}
        onChange={(event) => props.onChange(Number(event.target.value))}
      >
        {props.value === null && (
          <option value="" disabled>
            열을 고르세요
          </option>
        )}
        {props.columns.map((column, index) => (
          <option key={`${index}|${column}`} value={index}>
            {column}
          </option>
        ))}
      </select>
    </div>
  );
}

// 은행 꼴을 알아봤을 때만 열 고르기 바로 위에 둔다. 열을 바꿔도 읽을 때 알아본 꼴이라 그대로 남는다.
function BankPresetNotice(props: { label: string }): JSX.Element {
  return (
    <div className="flex flex-col gap-1 rounded-lg bg-background p-3">
      <p data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301BankPreset} className="flex items-center gap-2 font-bold">
        <Landmark aria-hidden className="size-5 shrink-0" />
        {props.label} 거래내역으로 알아봤어요
      </p>
      <p className="text-sm text-muted-foreground">입금자명 열과 입금액 열을 미리 골라 두었어요. 다르면 바꿔 주세요.</p>
    </div>
  );
}

function ReadTable(props: { bank: BankState; presetLabel: string | null; primary: boolean }): JSX.Element | null {
  const { bank, presetLabel, primary } = props;
  if (bank.read === null) return null;
  const { columns, rows } = bank.read.table;
  return (
    <div className="flex flex-col gap-3">
      <p className="font-semibold">거래내역 {rows.length}건을 읽었어요</p>
      {presetLabel !== null && <BankPresetNotice label={presetLabel} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <ColumnSelect
          id="name-column"
          label="입금자명 열"
          groupKey={UX_KEYS.groupBuyOrderReconcilerI301NameColumn}
          labelKey={UX_KEYS.groupBuyOrderReconcilerI301NameColumnLabel}
          value={bank.nameCol}
          columns={columns}
          onChange={(index) => chooseColumn('nameCol', index)}
        />
        <ColumnSelect
          id="amount-column"
          label="입금액 열"
          groupKey={UX_KEYS.groupBuyOrderReconcilerI301AmountColumn}
          labelKey={UX_KEYS.groupBuyOrderReconcilerI301AmountColumnLabel}
          value={bank.amountCol}
          columns={columns}
          onChange={(index) => chooseColumn('amountCol', index)}
        />
      </div>
      {/* primaryAction 이 reconcile 일 때만 주 버튼 모양이다. 대조가 끝나면 보조 모양이다. 화면의 주 버튼은 하나다(DESIGN.md Components). */}
      <Button
        type="button"
        variant={primary ? 'default' : 'outline'}
        data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301ReconcileButton}
        className="w-full"
        disabled={!canReconcile(bank)}
        onClick={startReconcile}
      >
        입금 맞춰 보기
      </Button>
    </div>
  );
}

// ③ 단계: 거래내역 파일이나 붙여 넣은 표를 읽고 입금자명·입금액 열을 고른다.
export function BankSection(): JSX.Element {
  const state = useLedgerState();
  const { bank, bankInput, bankFocusRequest } = state;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileButtonRef = useRef<HTMLButtonElement>(null);
  // 처음 그릴 때의 요청 번호. 가격 안내에 다녀와 다시 그릴 때는 포커스를 옮기지 않는다.
  const [mountedRequest] = useState(bankFocusRequest);
  const fileError = bank.error?.from === 'file' ? bank.error : null;
  const pasteError = bank.error?.from === 'paste' ? bank.error : null;

  // 거래내역 파일 오류가 날 때마다 「거래내역 파일 고르기」 로 포커스를 옮긴다.
  useEffect(() => {
    if (bankFocusRequest > mountedRequest) fileButtonRef.current?.focus();
  }, [bankFocusRequest, mountedRequest]);

  return (
    <section
      aria-labelledby="bank-title"
      data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301BankSection}
      className="flex flex-col gap-4 rounded-xl bg-card p-4"
    >
      <div className="flex flex-col gap-1">
        <h2
          id="bank-title"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301BankTitle}
          className="border-b-2 border-foreground pb-3 text-lg font-bold"
        >
          입금 대조
        </h2>
        <p className="text-sm text-muted-foreground">
          은행 앱에서 받은 거래내역 파일(CSV, xls, xlsx)을 넣거나 거래내역 표를 복사해 붙여 넣으세요.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            ref={fileButtonRef}
            type="button"
            variant="outline"
            aria-describedby="bank-file-help"
            aria-invalid={fileError !== null || undefined}
            data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301BankFile}
            className={cn(fileError && 'border-2 border-destructive')}
            onClick={() => fileInputRef.current?.click()}
          >
            <FileText aria-hidden />
            거래내역 파일 고르기
          </Button>
          {bank.fileName !== '' && <span className="break-all text-sm">{bank.fileName}</span>}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept={BANK_FILE_ACCEPT}
          hidden
          aria-label="거래내역 파일"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void readBankFile(file);
          }}
        />
        <div id="bank-file-help">{fileError && <BankErrorText kind={fileError.kind} />}</div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="bank-paste">또는 거래내역 붙여 넣기</Label>
        <Textarea
          id="bank-paste"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI301BankPaste}
          placeholder="거래일시, 보낸분, 입금액이 든 표를 그대로 붙여 넣기"
          aria-invalid={pasteError !== null || undefined}
          aria-describedby="bank-help"
          value={bank.pasteText}
          onChange={(event) => {
            const text = event.target.value;
            updateLedgerState((s) => pasteBank(s, text));
          }}
          onBlur={readPasteOnBlur}
        />
        <div id="bank-help">{pasteError && <BankErrorText kind={pasteError.kind} />}</div>
      </div>

      {bank.loading && (
        <p role="status" className="font-semibold">
          거래내역을 읽는 중이에요
        </p>
      )}

      <ReadTable
        bank={bank}
        presetLabel={bankInput?.preset?.preset.label ?? null}
        primary={primaryAction(state) === 'reconcile'}
      />
    </section>
  );
}
