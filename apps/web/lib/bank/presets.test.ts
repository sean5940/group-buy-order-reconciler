import { describe, expect, it } from 'vitest';

import { bankPresetParam, matchBankPreset, normalizeHeader } from './presets';

// 열 제목은 context/TASK-0a.md 표본 표(i3 은행 꼴 표본 일곱)의 왼쪽부터 순서 그대로다.
const SEVEN_SHAPES: readonly (readonly [string, readonly string[], string, string])[] = [
  ['kakaobank', ['거래일시', '구분', '거래금액', '거래 후 잔액', '내용'], '내용', '거래금액'],
  ['tossbank', ['거래 일시', '적요', '거래 유형', '거래 금액', '거래 후 잔액'], '적요', '거래 금액'],
  ['kb', ['거래일시', '적요', '보낸분/받는분', '찾으신금액', '맡기신금액', '잔액'], '보낸분/받는분', '맡기신금액'],
  ['shinhan', ['거래일자', '거래시간', '적요', '출금(원)', '입금(원)', '내용', '잔액(원)'], '내용', '입금(원)'],
  ['woori', ['거래일시', '적요', '기재내용', '찾으신금액', '맡기신금액', '거래후잔액'], '기재내용', '맡기신금액'],
  ['hana', ['거래일시', '적요', '의뢰인/수취인', '입금', '출금', '거래후잔액'], '의뢰인/수취인', '입금'],
  ['nh', ['거래일시', '출금금액', '입금금액', '거래후잔액', '거래내용', '거래기록사항'], '거래기록사항', '입금금액'],
];

describe('normalizeHeader', () => {
  it('모든 공백을 지우고 NFC 로 맞춘다', () => {
    expect(normalizeHeader(' 거래\t 금액 ')).toBe('거래금액');
    expect(normalizeHeader('입금액'.normalize('NFD'))).toBe('입금액'.normalize('NFC'));
  });
});

describe('matchBankPreset', () => {
  it.each(SEVEN_SHAPES)('%s 열 제목 줄은 그 은행으로 알아보고 입금자명·입금액 열 번호를 낸다', (id, columns, nameHeader, amountHeader) => {
    const match = matchBankPreset(columns);

    expect(match?.preset.id).toBe(id);
    expect(match && columns[match.nameColumn]).toBe(nameHeader);
    expect(match && columns[match.amountColumn]).toBe(amountHeader);
  });

  it('1차 표본의 보낸분·입금액 열 제목은 국민은행이고 열 번호는 1과 2다', () => {
    const match = matchBankPreset(['거래일시', '보낸분', '입금액', '출금액', '잔액']);

    expect(match?.preset.id).toBe('kb');
    expect([match?.nameColumn, match?.amountColumn]).toEqual([1, 2]);
  });

  it('두 은행의 후보가 함께 있으면(거래금액·적요·내용) null 이다', () => {
    expect(matchBankPreset(['거래일시', '적요', '내용', '거래금액'])).toBeNull();
  });

  it('입금자명 후보만 있고 입금액 후보가 없으면 null 이다', () => {
    expect(matchBankPreset(['거래일시', '보낸분', '메모'])).toBeNull();
  });

  it('같은 후보가 여러 열이면 가장 왼쪽 열을 고른다', () => {
    const match = matchBankPreset(['보낸분', '입금액', '보낸분', '입금액']);

    expect([match?.nameColumn, match?.amountColumn]).toEqual([0, 1]);
  });

  it('입금(원)은 신한은행 입금액 후보이고 입금은 하나은행 입금액 후보라 서로 바꾸면 null 이다', () => {
    expect(matchBankPreset(['내용', '입금(원)'])?.preset.id).toBe('shinhan');
    expect(matchBankPreset(['의뢰인/수취인', '입금'])?.preset.id).toBe('hana');
    expect(matchBankPreset(['내용', '입금'])).toBeNull();
    expect(matchBankPreset(['의뢰인/수취인', '입금(원)'])).toBeNull();
  });

  it('공백이 끼거나 자모가 풀어진 열 제목도 같은 열 제목으로 본다', () => {
    const match = matchBankPreset(['거래일시', ' 거 래 금 액 ', '내용'.normalize('NFD')]);

    expect(match?.preset.id).toBe('kakaobank');
    expect([match?.nameColumn, match?.amountColumn]).toEqual([2, 1]);
  });
});

describe('bankPresetParam', () => {
  it('알아본 꼴은 은행 id 를, 못 알아봤으면 none 을 낸다', () => {
    expect(bankPresetParam(matchBankPreset(['보낸분', '입금액']))).toBe('kb');
    expect(bankPresetParam(null)).toBe('none');
  });
});
