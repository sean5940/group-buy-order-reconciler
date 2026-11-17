import { describe, expect, it } from 'vitest';

import { bankFormatOf } from './bank-format';

describe('bankFormatOf', () => {
  it('대문자가 섞인 확장자도 소문자 형식으로 읽는다', () => {
    expect(bankFormatOf('거래내역.CSV')).toBe('csv');
    expect(bankFormatOf('거래내역.Xlsx')).toBe('xlsx');
  });

  it('이름에 점이 여럿이면 마지막 확장자로 가른다', () => {
    expect(bankFormatOf('거래내역.csv.xlsx')).toBe('xlsx');
    expect(bankFormatOf('거래내역.xlsx.pdf')).toBe('unknown');
  });

  it('이름이 null 이면 붙여 넣은 글이다', () => {
    expect(bankFormatOf(null)).toBe('paste');
  });

  it('확장자가 없거나 지원하지 않는 이름은 unknown 이다', () => {
    expect(bankFormatOf('xlsx')).toBe('unknown');
    expect(bankFormatOf('거래내역.pdf')).toBe('unknown');
  });
});
