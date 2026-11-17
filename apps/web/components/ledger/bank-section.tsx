'use client';

import { useEffect, useRef, useState, type JSX, type ReactNode } from 'react';
import { FileText, TriangleExclamationPoint } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { track, type AnalyticsEvent } from '@/lib/analytics/events';
import { BANK_FILE_ACCEPT, bankFormatOf } from '@/lib/bank/bank-format';
import { loadWorkbookReader } from '@/lib/bank/load-workbook-reader';
import { decodeBankFile } from '@/lib/bank/parse-bank';
import type { WorkbookResult } from '@/lib/bank/read-workbook';
import { footerLine } from '@/lib/reminder/reminder-text';
import { siteOrigin } from '@/lib/site';
import { cn } from '@/lib/utils';
import { UX_KEYS } from '@/lib/ux-keys';

import {
  LOADING_DELAY_MS,
  canReconcile,
  pasteBank,
  readBank,
  readWorkbook,
  rejectBankFile,
  runReconcile,
  shouldReadPaste,
  type BankError,
  type BankState,
  type LedgerState,
} from '@/lib/session/ledger-state';
import { getLedgerState, updateLedgerState, useLedgerState } from '@/lib/session/ledger-store';

// UX-i2-01 bankerror 문구 넷.
const BANK_ERRORS: Record<BankError['kind'], string> = {
  no_header: '거래내역에서 열 제목 줄을 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.',
  encrypted:
    '암호가 걸린 파일은 열 수 없어요. 은행 앱에서 암호 없이 다시 받거나 CSV, xls, xlsx 파일이나 복사한 표를 넣어 주세요.',
  no_table: '거래내역에서 표를 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.',
  extension: 'CSV, xls, xlsx 파일만 넣을 수 있어요.',
};
const SELECT_CLASS =
  'h-12 w-full rounded-md border border-input bg-card px-3 text-base outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

function applyRead(read: { state: LedgerState; event: AnalyticsEvent | null }): void {
  updateLedgerState(() => read.state);
  if (read.event) track(read.event);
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
    // 고른 뒤 지워졌거나 옮겨진 파일은 읽기가 실패한다. 빈 바이트로 넘겨 표를 찾지 못한 오류로 끝낸다.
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

function BankErrorText(props: { children: ReactNode }): JSX.Element {
  return (
    <p
      role="alert"
      data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201BankError}
      className="flex items-start gap-2 text-sm text-status-unpaid"
    >
      <TriangleExclamationPoint aria-hidden className="mt-0.5 size-4 shrink-0" />
      {props.children}
    </p>
  );
}

function startReconcile(): void {
  const { state, events } = runReconcile(getLedgerState(), footerLine(siteOrigin()));
  updateLedgerState(() => state);
  events.forEach(track);
}

function chooseColumn(column: 'nameCol' | 'amountCol', index: number): void {
  updateLedgerState((s) => ({ ...s, bank: { ...s.bank, [column]: index } }));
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

function ReadTable(props: { bank: BankState; reconciled: boolean }): JSX.Element | null {
  const { bank, reconciled } = props;
  if (bank.read === null) return null;
  const { columns, rows } = bank.read.table;
  return (
    <div className="flex flex-col gap-3">
      <p className="font-semibold">거래내역 {rows.length}건을 읽었어요</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <ColumnSelect
          id="name-column"
          label="입금자명 열"
          groupKey={UX_KEYS.groupBuyOrderReconcilerI201NameColumn}
          labelKey={UX_KEYS.groupBuyOrderReconcilerI201NameColumnLabel}
          value={bank.nameCol}
          columns={columns}
          onChange={(index) => chooseColumn('nameCol', index)}
        />
        <ColumnSelect
          id="amount-column"
          label="입금액 열"
          groupKey={UX_KEYS.groupBuyOrderReconcilerI201AmountColumn}
          labelKey={UX_KEYS.groupBuyOrderReconcilerI201AmountColumnLabel}
          value={bank.amountCol}
          columns={columns}
          onChange={(index) => chooseColumn('amountCol', index)}
        />
      </div>
      {/* 대조가 끝나면 보조 버튼 모양으로 바꾼다. 화면의 주 버튼은 하나다(DESIGN.md Components). */}
      <Button
        type="button"
        variant={reconciled ? 'outline' : 'default'}
        data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201ReconcileButton}
        className="w-full disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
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
  const { bank, bankFocusRequest, reconciled } = useLedgerState();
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
      data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201BankSection}
      className="flex flex-col gap-4 rounded-xl border bg-card p-4"
    >
      <div className="flex flex-col gap-1">
        <h2 id="bank-title" data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201BankTitle} className="text-lg font-bold">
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
            data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201BankFile}
            className={cn(fileError && 'border-2 border-status-unpaid')}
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
        <div id="bank-file-help">{fileError && <BankErrorText>{BANK_ERRORS[fileError.kind]}</BankErrorText>}</div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="bank-paste">또는 거래내역 붙여 넣기</Label>
        <Textarea
          id="bank-paste"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201BankPaste}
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
        <div id="bank-help">{pasteError && <BankErrorText>{BANK_ERRORS[pasteError.kind]}</BankErrorText>}</div>
      </div>

      {bank.loading && (
        <p role="status" className="font-semibold">
          거래내역을 읽는 중이에요
        </p>
      )}

      <ReadTable bank={bank} reconciled={reconciled !== null} />
    </section>
  );
}
