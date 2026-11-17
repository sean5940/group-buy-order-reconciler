// ADR-0002 6절 스텁. 몸은 TASK-1/TASK-2 가 채운다.

export type BankFormat = 'csv' | 'xls' | 'xlsx' | 'paste' | 'unknown';

export const BANK_FILE_ACCEPT = '.csv,.xls,.xlsx';

/** 파일 이름이 null 이면 붙여 넣은 글이다. */
export function bankFormatOf(_fileName: string | null): BankFormat {
  return 'unknown';
}
