import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { bankFormatOf, isEncryptedContainer } from './bank-format';

const CFB_SIGNATURE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];

function utf16le(name: string): number[] {
  return Array.from(name).flatMap((char) => [char.charCodeAt(0), 0]);
}

function bytesOf(values: readonly number[]): ArrayBuffer {
  return new Uint8Array(values).buffer;
}

function fixtureBytes(name: string): ArrayBuffer {
  const data = readFileSync(new URL(`../../test/fixtures/${name}`, import.meta.url));
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  return copy.buffer;
}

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

describe('isEncryptedContainer', () => {
  it.each(['EncryptionInfo', 'EncryptedPackage'])('서명 뒤에 %s 스트림 이름이 있으면 암호 상자다', (stream) => {
    expect(isEncryptedContainer(bytesOf([...CFB_SIGNATURE, 0, 0, ...utf16le(stream), 0, 0]))).toBe(true);
  });

  it('서명 없이 스트림 이름만 있으면 암호 상자가 아니다', () => {
    expect(isEncryptedContainer(bytesOf([0, 0, ...utf16le('EncryptionInfo'), 0, 0]))).toBe(false);
  });

  it('서명만 있고 스트림 이름이 없으면 암호 상자가 아니다', () => {
    expect(isEncryptedContainer(bytesOf([...CFB_SIGNATURE, 0, 0, ...utf16le('Workbook'), 0, 0]))).toBe(false);
  });

  it('앞 4바이트만 서명과 같고 뒤 4바이트가 다르면 암호 상자가 아니다', () => {
    expect(isEncryptedContainer(bytesOf([0xd0, 0xcf, 0x11, 0xe0, 0, 0, 0, 0, ...utf16le('EncryptionInfo')]))).toBe(false);
  });

  it('빈 바이트는 암호 상자가 아니다', () => {
    expect(isEncryptedContainer(new ArrayBuffer(0))).toBe(false);
  });

  it.each([
    ['i3/bank-encrypted.xlsx', true],
    ['i2/bank-header.xlsx', false],
    ['i2/bank-header.xls', false],
  ])('표본 %s 의 암호 상자 판정은 %s 이다', (name, expected) => {
    expect(isEncryptedContainer(fixtureBytes(name))).toBe(expected);
  });
});
