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

export type BankFailReason = 'encrypted' | 'no_header' | 'no_table' | 'extension' | 'unreadable';

/** 거래내역을 읽지 못했을 때 보이는 문구(UX-i3-01 error 상태) */
export const BANK_FAIL_MESSAGE: Readonly<Record<BankFailReason, string>> = {
  encrypted:
    '암호가 걸린 파일이라 열 수 없어요. 은행 앱에서 암호 없이 다시 받거나, CSV 파일로 받거나, 거래내역 표를 복사해 아래 칸에 붙여 넣어 주세요.',
  no_header: '거래내역에서 열 제목 줄을 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.',
  no_table: '거래내역에서 표를 찾지 못했어요. CSV, xls, xlsx 파일이나 은행 앱에서 복사한 표를 넣어 주세요.',
  extension: 'CSV, xls, xlsx 파일만 넣을 수 있어요.',
  unreadable: '파일을 읽지 못했어요. 파일이 깨졌을 수 있어요. 은행 앱에서 다시 받거나 거래내역 표를 복사해 아래 칸에 붙여 넣어 주세요.',
};

// 암호를 건 xlsx 는 CFB(복합 문서) 컨테이너에 EncryptionInfo·EncryptedPackage 스트림을 담는다.
const CFB_SIGNATURE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const ENCRYPTION_STREAM_NAMES = ['EncryptionInfo', 'EncryptedPackage'].map((name) =>
  Array.from(name).flatMap((char) => [char.charCodeAt(0), 0]),
);

function containsBytes(haystack: Uint8Array, needle: readonly number[]): boolean {
  for (let start = 0; start <= haystack.length - needle.length; start += 1) {
    if (needle.every((byte, offset) => haystack[start + offset] === byte)) return true;
  }
  return false;
}

/** 암호가 걸린 엑셀(CFB 서명과 EncryptionInfo·EncryptedPackage 스트림 이름)인지 바이트만 보고 가른다. */
export function isEncryptedContainer(bytes: ArrayBuffer): boolean {
  const data = new Uint8Array(bytes);
  return CFB_SIGNATURE.every((byte, index) => data[index] === byte) && ENCRYPTION_STREAM_NAMES.some((name) => containsBytes(data, name));
}
