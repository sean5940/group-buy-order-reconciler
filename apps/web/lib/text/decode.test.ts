import iconv from 'iconv-lite';
import { describe, expect, it } from 'vitest';

import { decodeText } from './decode';

// 풀에서 빌린 Buffer 의 앞뒤 바이트가 섞이지 않게 딱 맞는 ArrayBuffer 로 복사한다.
function bytesOf(data: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  return copy.buffer;
}

const SAMPLE = '2026년 11월 14일 오후 9:14, 김민지 : 사과 5kg 부사 1개 더요';

describe('decodeText', () => {
  it('UTF-8 한글 바이트는 EUC-KR 로 다시 읽지 않고 그대로 읽는다', () => {
    expect(decodeText(bytesOf(new TextEncoder().encode(SAMPLE)))).toBe(SAMPLE);
  });

  it('EUC-KR 바이트는 같은 글로 되읽는다', () => {
    expect(decodeText(bytesOf(iconv.encode(SAMPLE, 'euc-kr')))).toBe(SAMPLE);
  });

  it('앞에 BOM 이 붙은 UTF-8 바이트는 BOM 을 떼고 읽는다', () => {
    const withBom = `${String.fromCharCode(0xfeff)}${SAMPLE}`;
    expect(decodeText(bytesOf(new TextEncoder().encode(withBom)))).toBe(SAMPLE);
  });
});
