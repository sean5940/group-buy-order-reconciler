'use client';

import { useRef, type JSX } from 'react';
import { FileText, TriangleExclamationPoint } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { track } from '@/lib/analytics/events';
import { decodeBankFile, type BankInputKind } from '@/lib/bank/parse-bank';
import { UX_KEYS } from '@/lib/ux-keys';

import {
  LOADING_DELAY_MS,
  canReconcile,
  pasteBank,
  readBank,
  runReconcile,
  shouldReadPaste,
  type BankState,
} from './ledger-state';
import { getLedgerState, updateLedgerState, useLedgerState } from '@/lib/session/ledger-store';

const BANK_ERROR = '거래내역에서 표를 찾지 못했어요. CSV 파일이나 은행 앱에서 복사한 표를 넣어 주세요.';
const SELECT_CLASS =
  'h-12 w-full rounded-md border border-input bg-card px-3 text-base outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

function applyRead(text: string, kind: BankInputKind): void {
  const { state, event } = readBank(getLedgerState(), text, kind);
  updateLedgerState(() => state);
  if (event) track(event);
}

async function readBankFile(file: File): Promise<void> {
  const timer = window.setTimeout(() => {
    updateLedgerState((s) => ({ ...s, bank: { ...s.bank, loading: true } }));
  }, LOADING_DELAY_MS);
  // 고른 뒤 지워졌거나 옮겨진 파일은 읽기가 실패한다. 빈 글로 넘겨 「표를 찾지 못했어요」 오류로 끝낸다.
  const text = decodeBankFile(await file.arrayBuffer().catch(() => new ArrayBuffer(0)));
  window.clearTimeout(timer);
  applyRead(text, 'csv_file');
}

function readPasteOnBlur(): void {
  const { bank } = getLedgerState();
  if (shouldReadPaste(bank)) applyRead(bank.pasteText, 'pasted_table');
}

function startReconcile(): void {
  const { state, event } = runReconcile(getLedgerState());
  updateLedgerState(() => state);
  if (event) track(event);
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

function ReadTable(props: { bank: BankState }): JSX.Element | null {
  const { bank } = props;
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
      <Button
        type="button"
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
  const { bank } = useLedgerState();
  const fileInputRef = useRef<HTMLInputElement>(null);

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
          은행 앱에서 받은 거래내역 CSV 를 넣거나 거래내역 표를 복사해 붙여 넣으세요.
        </p>
      </div>

      <div>
        <Button
          type="button"
          variant="outline"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201BankFile}
          onClick={() => fileInputRef.current?.click()}
        >
          <FileText aria-hidden />
          거래내역 CSV 고르기
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          hidden
          aria-label="거래내역 CSV 파일"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void readBankFile(file);
          }}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="bank-paste">또는 거래내역 붙여 넣기</Label>
        <Textarea
          id="bank-paste"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201BankPaste}
          placeholder="거래일시, 보낸분, 입금액이 든 표를 그대로 붙여 넣기"
          aria-invalid={bank.error || undefined}
          aria-describedby="bank-help"
          value={bank.pasteText}
          onChange={(event) => {
            const text = event.target.value;
            updateLedgerState((s) => pasteBank(s, text));
          }}
          onBlur={readPasteOnBlur}
        />
        <div id="bank-help">
          {bank.error && (
            <p role="alert" className="flex items-start gap-2 text-sm text-status-unpaid">
              <TriangleExclamationPoint aria-hidden className="mt-0.5 size-4 shrink-0" />
              {BANK_ERROR}
            </p>
          )}
        </div>
      </div>

      {bank.loading && (
        <p role="status" className="font-semibold">
          거래내역을 읽는 중이에요
        </p>
      )}

      <ReadTable bank={bank} />
    </section>
  );
}
