import { describe, expect, it } from 'vitest';

import { parseCsv } from './parse-csv';

describe('parseCsv', () => {
  it('큰따옴표로 감싼 칸 안의 쉼표·줄바꿈·큰따옴표 두 개는 칸 글자로 남는다', () => {
    const text = 'a,"1,5","줄\n바꿈","그가 ""네""라고 했다"\nb,2,3,4';
    expect(parseCsv(text)).toEqual([
      ['a', '1,5', '줄\n바꿈', '그가 "네"라고 했다'],
      ['b', '2', '3', '4'],
    ]);
  });

  it('빈 줄과 끝의 줄바꿈은 버리고 줄 끝은 CRLF·LF 둘 다 읽는다', () => {
    expect(parseCsv('가,나\r\n\r\n다,라\n\n마,바\r\n')).toEqual([
      ['가', '나'],
      ['다', '라'],
      ['마', '바'],
    ]);
  });

  it('빈 칸도 버리지 않고 줄 끝의 쉼표는 빈 칸 하나가 된다', () => {
    expect(parseCsv('가,,다\n라,마,')).toEqual([
      ['가', '', '다'],
      ['라', '마', ''],
    ]);
  });
});
