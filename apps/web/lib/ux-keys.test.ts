import { describe, expect, it } from 'vitest';

import { UX_KEYS } from './ux-keys';

const I2_PREFIX = 'ux.group_buy_order_reconciler_i2.';
const I3_PREFIX = 'ux.group_buy_order_reconciler_i3.';
const FIRST_PREFIX = 'ux.group_buy_order_reconciler.';
const EPIC_PREFIX = 'ux.epic_20261119.';

// 3차 레지스트리에 같은 요소가 없어 화면이 그대로 다는 2차 Key 28개(UX-i2-01 27개, UX-i2-02 1개).
const I2_KEYS_KEPT = [
  'ux.group_buy_order_reconciler_i2.01.empty_guide',
  'ux.group_buy_order_reconciler_i2.01.privacy_note',
  'ux.group_buy_order_reconciler_i2.01.order_source_title',
  'ux.group_buy_order_reconciler_i2.01.form_name_column',
  'ux.group_buy_order_reconciler_i2.01.form_name_column_label',
  'ux.group_buy_order_reconciler_i2.01.loading_status',
  'ux.group_buy_order_reconciler_i2.01.format_error',
  'ux.group_buy_order_reconciler_i2.01.reset_button',
  'ux.group_buy_order_reconciler_i2.01.limit_notice',
  'ux.group_buy_order_reconciler_i2.01.limit_title',
  'ux.group_buy_order_reconciler_i2.01.limit_text',
  'ux.group_buy_order_reconciler_i2.01.upgrade_button',
  'ux.group_buy_order_reconciler_i2.01.suggest_list',
  'ux.group_buy_order_reconciler_i2.01.suggest_title',
  'ux.group_buy_order_reconciler_i2.01.suggest_accept',
  'ux.group_buy_order_reconciler_i2.01.link_button',
  'ux.group_buy_order_reconciler_i2.01.link_picker',
  'ux.group_buy_order_reconciler_i2.01.link_picker_title',
  'ux.group_buy_order_reconciler_i2.01.link_confirm',
  'ux.group_buy_order_reconciler_i2.01.amount_check_group',
  'ux.group_buy_order_reconciler_i2.01.amount_check_title',
  'ux.group_buy_order_reconciler_i2.01.reminder_section',
  'ux.group_buy_order_reconciler_i2.01.reminder_title',
  'ux.group_buy_order_reconciler_i2.01.reminder_text',
  'ux.group_buy_order_reconciler_i2.01.reminder_footer',
  'ux.group_buy_order_reconciler_i2.01.reminder_copy',
  'ux.group_buy_order_reconciler_i2.01.reminder_copied',
  'ux.group_buy_order_reconciler_i2.02.done_message',
];

// brief 4.1 표(UX-i3-01 46개)와 4.2 표(UX-i3-02 8개)의 Key 를 글자 그대로 옮겼다.
const I3_KEYS_FROM_BRIEF = [
  'ux.group_buy_order_reconciler_i3.01.pricing_link',
  'ux.group_buy_order_reconciler_i3.01.consent_banner',
  'ux.group_buy_order_reconciler_i3.01.consent_text',
  'ux.group_buy_order_reconciler_i3.01.consent_accept',
  'ux.group_buy_order_reconciler_i3.01.consent_reject',
  'ux.group_buy_order_reconciler_i3.01.order_source',
  'ux.group_buy_order_reconciler_i3.01.source_chat',
  'ux.group_buy_order_reconciler_i3.01.source_form',
  'ux.group_buy_order_reconciler_i3.01.chat_file',
  'ux.group_buy_order_reconciler_i3.01.chat_paste',
  'ux.group_buy_order_reconciler_i3.01.form_file',
  'ux.group_buy_order_reconciler_i3.01.form_order_columns',
  'ux.group_buy_order_reconciler_i3.01.form_order_columns_title',
  'ux.group_buy_order_reconciler_i3.01.product_table',
  'ux.group_buy_order_reconciler_i3.01.process_button',
  'ux.group_buy_order_reconciler_i3.01.order_section',
  'ux.group_buy_order_reconciler_i3.01.order_title',
  'ux.group_buy_order_reconciler_i3.01.download_xlsx_button',
  'ux.group_buy_order_reconciler_i3.01.download_button',
  'ux.group_buy_order_reconciler_i3.01.upsell_notice',
  'ux.group_buy_order_reconciler_i3.01.upsell_title',
  'ux.group_buy_order_reconciler_i3.01.upsell_text',
  'ux.group_buy_order_reconciler_i3.01.upsell_button',
  'ux.group_buy_order_reconciler_i3.01.needs_check_section',
  'ux.group_buy_order_reconciler_i3.01.needs_check_title',
  'ux.group_buy_order_reconciler_i3.01.bank_section',
  'ux.group_buy_order_reconciler_i3.01.bank_title',
  'ux.group_buy_order_reconciler_i3.01.bank_file',
  'ux.group_buy_order_reconciler_i3.01.bank_paste',
  'ux.group_buy_order_reconciler_i3.01.bank_error',
  'ux.group_buy_order_reconciler_i3.01.bank_preset',
  'ux.group_buy_order_reconciler_i3.01.name_column',
  'ux.group_buy_order_reconciler_i3.01.name_column_label',
  'ux.group_buy_order_reconciler_i3.01.amount_column',
  'ux.group_buy_order_reconciler_i3.01.amount_column_label',
  'ux.group_buy_order_reconciler_i3.01.reconcile_button',
  'ux.group_buy_order_reconciler_i3.01.reconcile_section',
  'ux.group_buy_order_reconciler_i3.01.reconcile_title',
  'ux.group_buy_order_reconciler_i3.01.unmatched_group',
  'ux.group_buy_order_reconciler_i3.01.unmatched_title',
  'ux.group_buy_order_reconciler_i3.01.mismatch_group',
  'ux.group_buy_order_reconciler_i3.01.mismatch_title',
  'ux.group_buy_order_reconciler_i3.01.unpaid_group',
  'ux.group_buy_order_reconciler_i3.01.unpaid_title',
  'ux.group_buy_order_reconciler_i3.01.paid_group',
  'ux.group_buy_order_reconciler_i3.01.paid_title',
  'ux.group_buy_order_reconciler_i3.02.tool_link',
  'ux.group_buy_order_reconciler_i3.02.pricing_title',
  'ux.group_buy_order_reconciler_i3.02.free_title',
  'ux.group_buy_order_reconciler_i3.02.paid_title',
  'ux.group_buy_order_reconciler_i3.02.email_input',
  'ux.group_buy_order_reconciler_i3.02.submit_button',
  'ux.group_buy_order_reconciler_i3.02.email_error',
  'ux.group_buy_order_reconciler_i3.02.offline_message',
];

// 에픽 20261119 레지스트리의 Key 12개(UX-epic-20261119-01 9개, -02 3개)를 글자 그대로 옮겼다.
const EPIC_KEYS_FROM_BRIEF = [
  'ux.epic_20261119.01.site_header',
  'ux.epic_20261119.01.brand',
  'ux.epic_20261119.01.pricing_link',
  'ux.epic_20261119.01.page_body',
  'ux.epic_20261119.01.value_line',
  'ux.epic_20261119.01.consent_banner',
  'ux.epic_20261119.01.consent_text',
  'ux.epic_20261119.01.consent_accept',
  'ux.epic_20261119.01.consent_reject',
  'ux.epic_20261119.02.site_header',
  'ux.epic_20261119.02.brand',
  'ux.epic_20261119.02.tool_link',
];

// 속성 이름은 Key 에서 'ux.' 를 떼고 '.'·'_' 뒤 글자를 대문자로 이은 이름이어야 한다.
function expectedPropertyName(key: string): string {
  return key
    .replace(/^ux\./, '')
    .replace(/[._]([a-z0-9])/g, (_match, ch: string) => ch.toUpperCase());
}

describe('UX_KEYS 레지스트리', () => {
  const entries = Object.entries(UX_KEYS);
  const values = Object.values(UX_KEYS) as string[];
  const i2Values = values.filter((v) => v.startsWith(I2_PREFIX));
  const i3Values = values.filter((v) => v.startsWith(I3_PREFIX));
  const epicValues = values.filter((v) => v.startsWith(EPIC_PREFIX));

  it('2차 Key 는 3차에 없는 요소의 28개만 남는다(UX-i2-01 27개, UX-i2-02 1개)', () => {
    expect(i2Values).toHaveLength(28);
    expect(i2Values.filter((v) => v.startsWith(`${I2_PREFIX}01.`))).toHaveLength(27);
    expect(i2Values.filter((v) => v.startsWith(`${I2_PREFIX}02.`))).toHaveLength(1);
    expect([...i2Values].sort()).toEqual([...I2_KEYS_KEPT].sort());
  });

  it('남은 2차 Key 의 요소 이름은 3차 Key 어디에도 없다', () => {
    const elementName = (key: string): string => key.slice(key.lastIndexOf('.') + 1);
    const i3Elements = new Set(i3Values.map(elementName));
    expect(i2Values.map(elementName).filter((name) => i3Elements.has(name))).toEqual([]);
  });

  it('3차 Key 가 brief 표의 54개와 하나도 다르지 않다(UX-i3-01 46개, UX-i3-02 8개)', () => {
    expect(i3Values).toHaveLength(54);
    expect(i3Values.filter((v) => v.startsWith(`${I3_PREFIX}01.`))).toHaveLength(46);
    expect(i3Values.filter((v) => v.startsWith(`${I3_PREFIX}02.`))).toHaveLength(8);
    expect([...i3Values].sort()).toEqual([...I3_KEYS_FROM_BRIEF].sort());
  });

  it('에픽 20261119 Key 가 brief 목록의 12개와 하나도 다르지 않다(01 이 9개, 02 가 3개)', () => {
    expect(epicValues).toHaveLength(12);
    expect(epicValues.filter((v) => v.startsWith(`${EPIC_PREFIX}01.`))).toHaveLength(9);
    expect(epicValues.filter((v) => v.startsWith(`${EPIC_PREFIX}02.`))).toHaveLength(3);
    expect([...epicValues].sort()).toEqual([...EPIC_KEYS_FROM_BRIEF].sort());
  });

  it('1차 Key 가 하나도 남지 않고 전체가 94개다', () => {
    const firstValues = values.filter((v) => v.startsWith(FIRST_PREFIX));
    expect(firstValues).toHaveLength(0);
    expect(values).toHaveLength(94);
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
