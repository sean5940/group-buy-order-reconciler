// ADR-0002 6절 스텁. 몸은 TASK-1/TASK-2 가 채운다.

/** BOM 을 떼고 UTF-8 로 읽는다. 대체 문자(U+FFFD)가 있으면 EUC-KR 로 다시 읽는다. */
export function decodeText(_bytes: ArrayBuffer): string {
  return '';
}
