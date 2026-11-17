// ADR-0002 6절. 거래내역 입력의 형식을 파일 이름의 마지막 확장자로 가른다.

export type BankFormat = 'csv' | 'xls' | 'xlsx' | 'paste' | 'unknown';

export const BANK_FILE_ACCEPT = '.csv,.xls,.xlsx';

/** 파일 이름이 null 이면 붙여 넣은 글이다. */
export function bankFormatOf(fileName: string | null): BankFormat {
  if (fileName === null) return 'paste';
  const dot = fileName.lastIndexOf('.');
  const extension = dot < 0 ? '' : fileName.slice(dot + 1).toLowerCase();
  if (extension === 'csv' || extension === 'xls' || extension === 'xlsx') return extension;
  return 'unknown';
}
