import { readFileSync } from 'node:fs';
import iconv from 'iconv-lite';
import { describe, expect, it } from 'vitest';

import { decodeBankFile, guessColumns, parseBankTable, parseBankText, toDeposits, type BankTable } from './parse-bank';

function fixture(name: string): string {
  return readFileSync(new URL(`../../test/fixtures/${name}`, import.meta.url), 'utf8');
}

// 풀에서 빌린 Buffer 의 앞뒤 바이트가 섞이지 않게 딱 맞는 ArrayBuffer 로 복사한다.
function bytesOf(data: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  return copy.buffer;
}

function sampleTable(): BankTable {
  const result = parseBankTable(fixture('bank.csv'), 'csv_file');
  if (!result.ok) throw new Error('표본 거래내역을 읽지 못했다');
  return result.table;
}

describe('decodeBankFile', () => {
  it('UTF-8 바이트는 앞의 BOM 을 떼고 읽는다', () => {
    const text = `${String.fromCharCode(0xfeff)}${fixture('bank.csv')}`;

    expect(decodeBankFile(bytesOf(new TextEncoder().encode(text)))).toBe(fixture('bank.csv'));
  });

  it('EUC-KR 바이트는 bank.csv 와 같은 글로 읽는다', () => {
    const eucKr = bytesOf(iconv.encode(fixture('bank.csv'), 'euc-kr'));

    expect(decodeBankFile(eucKr)).toBe(fixture('bank.csv'));
  });
});

describe('parseBankTable', () => {
  it('표본 CSV 를 머리 한 줄과 7행으로 나눈다', () => {
    const table = sampleTable();

    expect(table.columns).toEqual(['거래일시', '보낸분', '입금액', '출금액', '잔액']);
    expect(table.rows).toHaveLength(7);
    expect(table.rows[0]).toEqual(['2026-11-14 21:40', '김민지', '111000', '0', '1111000']);
    expect(table.rows[6]).toEqual(['2026-11-14 22:00', '쿠팡', '0', '50000', '1261000']);
  });

  it('큰따옴표로 감싼 칸 안의 쉼표로는 칸을 나누지 않는다', () => {
    const result = parseBankTable('보낸분,입금액\n"김,민지",1000\n박서준,2000', 'csv_file');

    expect(result).toEqual({
      ok: true,
      table: { columns: ['보낸분', '입금액'], rows: [['김,민지', '1000'], ['박서준', '2000']] },
    });
  });

  it('탭으로 나눈 표를 읽는다', () => {
    const result = parseBankTable('보낸분\t입금액\n김민지\t1,000\n박서준\t2,000', 'pasted_table');

    expect(result).toEqual({
      ok: true,
      table: { columns: ['보낸분', '입금액'], rows: [['김민지', '1,000'], ['박서준', '2,000']] },
    });
  });

  it('표 앞의 안내 줄은 건너뛰고 열이 둘 이상인 연속 두 줄의 첫 줄을 머리로 본다', () => {
    const text = '조회기간 2026-11-01, 2026-11-14\n\n보낸분,입금액\n김민지,1000\n박서준,2000';
    const result = parseBankTable(text, 'pasted_table');

    expect(result).toEqual({
      ok: true,
      table: { columns: ['보낸분', '입금액'], rows: [['김민지', '1000'], ['박서준', '2000']] },
    });
  });

  it('칸이 하나뿐인 글에서는 표를 찾지 못한다', () => {
    expect(parseBankTable('오늘 저녁 입금 확인 부탁', 'pasted_table')).toEqual({ ok: false });
  });

  it('머리 한 줄만 있고 그 아래 행이 없으면 표를 찾지 못한다', () => {
    expect(parseBankTable('보낸분,입금액', 'pasted_table')).toEqual({ ok: false });
  });
});

describe('parseBankText', () => {
  it.each(['bank.csv', 'i2/bank-007.csv', 'i2/bank-suggest.csv', 'i2/bank-reminder.csv'])(
    '1·2차 표본 %s 는 parseBankTable 과 같은 표를 낸다',
    (name) => {
      expect(parseBankText(fixture(name))).toEqual(parseBankTable(fixture(name), 'csv_file'));
    },
  );

  it('i3/bank-kakaobank.csv 는 안내 두 줄을 건너뛰고 셋째 줄을 열 제목으로 읽는다', () => {
    const result = parseBankText(fixture('i3/bank-kakaobank.csv'));

    expect(result.ok && result.table.columns).toEqual(['거래일시', '구분', '거래금액', '거래 후 잔액', '내용']);
    expect(result.ok && result.table.rows).toHaveLength(6);
  });

  it('쉼표를 탭으로 바꾼 i3/bank-tossbank.csv 도 같은 열 제목과 6행으로 읽는다', () => {
    const result = parseBankText(fixture('i3/bank-tossbank.csv').replaceAll(',', '\t'));

    expect(result.ok && result.table.columns).toEqual(['거래 일시', '적요', '거래 유형', '거래 금액', '거래 후 잔액']);
    expect(result.ok && result.table.rows).toHaveLength(6);
  });

  it('열 제목 낱말이 없는 표는 칸이 둘 이상인 첫 줄을 열 제목으로 읽는다', () => {
    expect(parseBankText('안내 문구\n번호,메모\n1,가\n2,나')).toEqual({
      ok: true,
      table: { columns: ['번호', '메모'], rows: [['1', '가'], ['2', '나']] },
    });
  });

  it('칸이 하나뿐인 글과 빈 글은 no_table 이다', () => {
    expect(parseBankText('오늘 저녁 입금 확인 부탁')).toEqual({ ok: false, reason: 'no_table' });
    expect(parseBankText('')).toEqual({ ok: false, reason: 'no_table' });
  });

  it('열 제목 줄 한 줄뿐인 글은 행이 없는 표로 읽는다', () => {
    expect(parseBankText('보낸분,입금액')).toEqual({ ok: true, table: { columns: ['보낸분', '입금액'], rows: [] } });
  });

  it('BOM 으로 시작해도 같은 표로 읽는다', () => {
    const text = '보낸분,입금액\n김민지,1000';

    expect(parseBankText(`${String.fromCharCode(0xfeff)}${text}`)).toEqual(parseBankText(text));
  });
});

describe('guessColumns', () => {
  it('표본 열 이름에서 이름은 보낸분, 금액은 입금액, 시각은 거래일시 열로 짐작한다', () => {
    expect(guessColumns(sampleTable().columns)).toEqual({ name: 1, amount: 2, time: 0 });
  });

  it('입금자명 열은 이름 열이고 금액 열로 잡지 않는다', () => {
    expect(guessColumns(['입금자명', '입금액'])).toEqual({ name: 0, amount: 1, time: null });
  });

  it('후보 이름이 하나도 없으면 세 열 모두 null 이다', () => {
    expect(guessColumns(['번호', '메모'])).toEqual({ name: null, amount: null, time: null });
  });
});

describe('toDeposits', () => {
  it('표본 7행에 d1 부터 d7 까지 id 를 주고 이름·금액·시각을 담는다', () => {
    const deposits = toDeposits(sampleTable(), 1, 2, 0);

    expect(deposits.map((deposit) => deposit.id)).toEqual(['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7']);
    expect(deposits[0]).toEqual({ id: 'd1', name: '김민지', amount: 111000, at: '2026-11-14 21:40' });
    expect(deposits[6]).toEqual({ id: 'd7', name: '쿠팡', amount: 0, at: '2026-11-14 22:00' });
  });

  it('금액 칸의 천 단위 쉼표와 원은 지우고 숫자가 아니면 0 으로 읽으며 시각 열이 없으면 at 은 null 이다', () => {
    const table: BankTable = { columns: ['보낸분', '입금액'], rows: [['가', '1,500원'], ['나', '30000.00'], ['다', '확인중'], ['라', '']] };

    expect(toDeposits(table, 0, 1, null)).toEqual([
      { id: 'd1', name: '가', amount: 1500, at: null },
      { id: 'd2', name: '나', amount: 30000, at: null },
      { id: 'd3', name: '다', amount: 0, at: null },
      { id: 'd4', name: '라', amount: 0, at: null },
    ]);
  });
});
