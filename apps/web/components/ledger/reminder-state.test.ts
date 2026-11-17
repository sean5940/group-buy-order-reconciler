import { describe, expect, it } from 'vitest';

import type { OrdererResult, ReconcileResult } from '@/lib/reconcile/reconcile';
import { buildReminderText, footerLine } from '@/lib/reminder/reminder-text';

import { createReminder, editReminder, syncReminder, toggleFooter } from './reminder-state';

const FOOTER = footerLine('https://gonggu.example');

function orderer(name: string, orderTotal: number, paidTotal: number, status: OrdererResult['status']): OrdererResult {
  return { name, orderTotal, paidTotal, status, manualDepositIds: [] };
}

// 김민지·최유나가 미입금인 대조와, 최유나 입금을 이어 김민지만 남은 대조.
const BEFORE: ReconcileResult = {
  orderers: [orderer('김민지', 111000, 0, 'unpaid'), orderer('최유나', 30000, 0, 'unpaid')],
  unmatched: [],
};
const AFTER: ReconcileResult = {
  orderers: [orderer('김민지', 111000, 0, 'unpaid'), orderer('최유나', 30000, 30000, 'paid')],
  unmatched: [],
};
const ALL_PAID: ReconcileResult = {
  orderers: [orderer('김민지', 111000, 111000, 'paid'), orderer('최유나', 30000, 30000, 'paid')],
  unmatched: [],
};

describe('안내 문구 다시 채우기', () => {
  it('처음 글이 그대로인 대조로 다시 맞추면 주최자가 고친 글을 그대로 두고 알림을 켜지 않는다', () => {
    const edited = editReminder(createReminder(BEFORE, FOOTER), '계좌는 국민 123 으로 보내 주세요');
    const synced = syncReminder(edited, BEFORE);
    expect(synced.text).toBe('계좌는 국민 123 으로 보내 주세요');
    expect(synced.refilled).toBe(false);
  });

  it.each([
    ['고친 적이 있으면', '켠다', true],
    ['고친 적이 없으면', '켜지 않는다', false],
  ] as const)('처음 글이 달라진 대조로 다시 맞추면 칸을 새 글로 채우고 %s 다시 채움 알림을 %s', (_when, _result, edit) => {
    const created = createReminder(BEFORE, FOOTER);
    const before = edit ? editReminder(created, `계좌는 국민 123 으로 보내 주세요\n${created.text}`) : created;
    const synced = syncReminder(before, AFTER);
    expect(synced.text).toBe(buildReminderText(AFTER, FOOTER));
    expect(synced.refilled).toBe(edit);
  });

  it('다시 채움 알림과 복사 결과가 보이는 칸을 직접 고치면 둘 다 사라진다', () => {
    const shown = { ...createReminder(BEFORE, FOOTER), refilled: true, copy: 'copied' as const };
    const edited = editReminder(shown, '고친 글');
    expect(edited.refilled).toBe(false);
    expect(edited.copy).toBe('idle');
  });

  it('앞 대조에 안내할 사람이 없다가 생기면 꼬리말을 붙인 처음 글로 채운다', () => {
    const empty = createReminder(ALL_PAID, FOOTER);
    expect(syncReminder(empty, BEFORE).text).toBe(buildReminderText(BEFORE, FOOTER));
  });
});

describe('꼬리말', () => {
  it('칸에서 꼬리말 줄을 손으로 지운 뒤 대조가 바뀌면 꼬리말 없이 다시 채운다', () => {
    const created = createReminder(BEFORE, FOOTER);
    const removed = editReminder(created, created.text.split('\n').slice(0, -1).join('\n'));
    expect(syncReminder(removed, AFTER).text).toBe(buildReminderText(AFTER, null));
  });

  it('체크 칸으로 꼬리말만 끈 뒤 대조가 바뀌면 고친 글로 치지 않아 다시 채움 알림을 켜지 않는다', () => {
    const off = toggleFooter(createReminder(BEFORE, FOOTER), false);
    const synced = syncReminder(off, AFTER);
    expect(synced.text).toBe(buildReminderText(AFTER, null));
    expect(synced.refilled).toBe(false);
  });
});
