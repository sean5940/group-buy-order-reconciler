// ADR-0002 2.1절. 대화 파일·폼 응답 CSV·거래내역 CSV 의 바이트를 글자로 바꾸는 한 곳.

const BYTE_ORDER_MARK = 0xfeff;
const REPLACEMENT_CHARACTER = String.fromCharCode(0xfffd);

/** UTF-8 로 읽다가 대체 문자(U+FFFD)가 나오면 EUC-KR 로 다시 읽는다. 앞의 BOM 은 뗀다. */
export function decodeText(bytes: ArrayBuffer): string {
  let text = new TextDecoder('utf-8').decode(bytes);
  if (text.includes(REPLACEMENT_CHARACTER)) text = new TextDecoder('euc-kr').decode(bytes);
  return text.charCodeAt(0) === BYTE_ORDER_MARK ? text.slice(1) : text;
}
