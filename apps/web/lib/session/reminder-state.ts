// 미입금 안내 문구 칸의 상태와 전이. React 를 모르는 순수 모듈이라 화면을 띄우지 않고 시험한다.
import type { ReconcileResult } from '@/lib/reconcile/reconcile';
import { buildReminderText, hasFooter, setFooter } from '@/lib/reminder/reminder-text';

export interface ReminderState {
  /** 꼬리말 줄. 처음 대조할 때의 사이트 주소로 만든다. */
  footer: string;
  /** 대조 결과로 만든 처음 글. 이 글이 달라질 때만 칸을 다시 채운다. */
  base: string;
  /** 칸의 지금 글 */
  text: string;
  /** 주최자가 고친 글을 대조가 바뀌어 처음 글로 다시 채웠다. */
  refilled: boolean;
  copy: 'idle' | 'copied' | 'failed';
}

/** 꼬리말 체크 칸은 칸의 마지막 줄이 꼬리말 줄인지로 정한다. */
export function footerOn(reminder: ReminderState): boolean {
  return hasFooter(reminder.text, reminder.footer);
}

/** 꼬리말을 켠 처음 글로 칸을 만든다. */
export function createReminder(result: ReconcileResult, footer: string): ReminderState {
  const text = buildReminderText(result, footer);
  return { footer, base: text, text, refilled: false, copy: 'idle' };
}

/**
 * 잇기·잇기 취소로 대조가 바뀌면 처음 글을 다시 만든다. 처음 글이 그대로면 주최자가 고친 글을 지킨다.
 * 달라졌으면 칸을 새 처음 글로 다시 채우고, 그 전에 칸을 고친 적이 있었을 때만 다시 채움 알림을 켠다.
 */
export function syncReminder(reminder: ReminderState, result: ReconcileResult): ReminderState {
  // 처음 글이 달라졌는지는 처음 글의 꼬리말 상태 그대로 견준다. 칸에서 꼬리말 줄만 지운 글은 다시 채우지 않는다.
  const sameFooterBase = buildReminderText(result, hasFooter(reminder.base, reminder.footer) ? reminder.footer : null);
  if (sameFooterBase === reminder.base) return reminder;
  // 다시 채울 글의 꼬리말은 체크 칸(칸 글의 마지막 줄)을 따른다.
  // 앞 대조에 안내할 사람이 없어 처음 글이 비었으면 체크 칸은 처음처럼 켜진 것으로 본다.
  const next = buildReminderText(result, reminder.base === '' || footerOn(reminder) ? reminder.footer : null);
  return { ...reminder, base: next, text: next, refilled: reminder.text !== reminder.base, copy: 'idle' };
}

/** 칸을 직접 고치면 다시 채움 알림과 복사 결과 문구를 지운다. */
export function editReminder(reminder: ReminderState, text: string): ReminderState {
  return { ...reminder, text, refilled: false, copy: 'idle' };
}

/** 꼬리말 체크 칸: 칸 글과 처음 글 모두 마지막 줄만 붙이거나 뗀다. 고친 나머지 글은 그대로다. */
export function toggleFooter(reminder: ReminderState, on: boolean): ReminderState {
  return {
    ...reminder,
    text: setFooter(reminder.text, reminder.footer, on),
    base: setFooter(reminder.base, reminder.footer, on),
    copy: 'idle',
  };
}

export function finishCopy(reminder: ReminderState, ok: boolean): ReminderState {
  return { ...reminder, copy: ok ? 'copied' : 'failed' };
}
