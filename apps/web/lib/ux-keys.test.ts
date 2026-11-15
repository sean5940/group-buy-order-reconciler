import { describe, expect, it } from 'vitest';

import { UX_KEYS } from './ux-keys';

const KEY_PREFIX = 'ux.group_buy_order_reconciler.';

// 속성 이름은 Key 에서 'ux.' 를 떼고 '.'·'_' 뒤 글자를 대문자로 이은 이름이어야 한다.
function expectedPropertyName(key: string): string {
  return key
    .replace(/^ux\./, '')
    .replace(/[._]([a-z0-9])/g, (_match, ch: string) => ch.toUpperCase());
}

describe('UX_KEYS 레지스트리', () => {
  const entries = Object.entries(UX_KEYS);
  const values = Object.values(UX_KEYS) as string[];

  it('keys.md 의 Key 51개를 모두 담는다(UX-01 42개, UX-02 9개)', () => {
    expect(values).toHaveLength(51);
    expect(values.filter((v) => v.startsWith(`${KEY_PREFIX}01.`))).toHaveLength(42);
    expect(values.filter((v) => v.startsWith(`${KEY_PREFIX}02.`))).toHaveLength(9);
  });

  it('모든 값이 ux.group_buy_order_reconciler. 로 시작한다', () => {
    for (const value of values) {
      expect(value.startsWith(KEY_PREFIX)).toBe(true);
    }
  });

  it('값이 서로 겹치지 않는다', () => {
    expect(new Set(values).size).toBe(values.length);
  });

  it('속성 이름이 값에서 나온 낙타 표기 이름과 같다', () => {
    for (const [name, value] of entries) {
      expect(name).toBe(expectedPropertyName(value));
    }
  });
});
