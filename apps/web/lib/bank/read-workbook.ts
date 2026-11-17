// ADR-0002 6절 스텁. 몸은 TASK-1/TASK-2 가 채운다. import() 로만 불러 별도 청크로 낸다.
import type { BankTable } from '@/lib/bank/parse-bank';

export type WorkbookFailReason = 'no_header' | 'encrypted' | 'unreadable';

export type WorkbookResult = { ok: true; table: BankTable } | { ok: false; reason: WorkbookFailReason };

export const HEADER_KEYWORDS: readonly string[] = ['입금', '입금액', '맡기신금액', '보낸분', '입금자명', '적요', '거래일시'];

/** 위 30줄 안에서 열 제목 줄을 찾는다. 0부터 센다. */
export function findHeaderRow(_rows: readonly (readonly string[])[]): number | null {
  return null;
}

export function readBankWorkbook(_bytes: ArrayBuffer): WorkbookResult {
  return { ok: false, reason: 'unreadable' };
}
