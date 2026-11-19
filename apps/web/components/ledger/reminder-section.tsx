'use client';

import { useRef, type JSX } from 'react';
import { Copy } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { track } from '@/lib/analytics/events';
import { copyText } from '@/lib/reminder/copy';
import { getLedgerState, updateLedgerState, useLedgerState } from '@/lib/session/ledger-store';
import { UX_KEYS } from '@/lib/ux-keys';

import { finishReminderCopy, visibleReminder } from '@/lib/session/ledger-state';
import { editReminder, footerOn, toggleFooter, type ReminderState } from '@/lib/session/reminder-state';

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring';

const COPY_RESULT: Record<ReminderState['copy'], string> = {
  idle: '',
  copied: '복사했어요. 단톡방에 붙여 넣으세요.',
  failed: '복사하지 못했어요. 칸의 글을 길게 눌러 직접 복사해 주세요.',
};

function updateReminder(change: (reminder: ReminderState) => ReminderState): void {
  updateLedgerState((s) => (s.reminder === null ? s : { ...s, reminder: change(s.reminder) }));
}

// 칸의 지금 글을 그대로 복사한다. 실패하면 직접 복사할 수 있게 칸의 글 전체를 선택해 둔다.
async function copyReminder(textArea: HTMLTextAreaElement | null): Promise<void> {
  const text = getLedgerState().reminder?.text ?? '';
  const ok = await copyText(text);
  const { state, event } = finishReminderCopy(getLedgerState(), ok, text);
  updateLedgerState(() => state);
  if (event) track(event);
  if (!ok) {
    textArea?.focus();
    textArea?.select();
  }
}

// 대조 결과 바로 아래의 미입금 안내 문구. 남은 금액이 있는 주문자가 없으면 그리지 않는다.
export function ReminderSection(): JSX.Element | null {
  const reminder = visibleReminder(useLedgerState());
  const textRef = useRef<HTMLTextAreaElement>(null);
  if (reminder === null) return null;

  return (
    <section
      aria-labelledby="reminder-title"
      data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201ReminderSection}
      className="flex flex-col gap-4 rounded-xl bg-card p-4"
    >
      <div className="flex flex-col gap-1">
        <h2
          id="reminder-title"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201ReminderTitle}
          className="border-b-2 border-foreground pb-3 text-lg font-bold"
        >
          미입금 안내 문구
        </h2>
        <p className="text-sm text-muted-foreground">
          남은 금액이 있는 주문자를 채웠어요. 칸에서 고친 뒤 복사해 단톡방에 붙여 넣으세요.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="reminder-text">안내 문구</Label>
        <Textarea
          ref={textRef}
          id="reminder-text"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201ReminderText}
          className="min-h-48"
          value={reminder.text}
          onChange={(event) => {
            const text = event.target.value;
            updateReminder((r) => editReminder(r, text));
          }}
        />
        {reminder.refilled && (
          <p role="status" className="text-sm text-muted-foreground">
            대조가 바뀌어 안내 문구를 다시 채웠어요.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201ReminderFooter}
          className="flex min-h-12 cursor-pointer items-center gap-3 font-semibold"
        >
          <input
            type="checkbox"
            checked={footerOn(reminder)}
            aria-describedby="reminder-footer-help"
            className={`size-5 shrink-0 accent-primary ${FOCUS_RING}`}
            onChange={(event) => {
              const on = event.target.checked;
              updateReminder((r) => toggleFooter(r, on));
            }}
          />
          꼬리말 붙이기
        </label>
        <p id="reminder-footer-help" className="text-sm text-muted-foreground">
          문구 끝에 공구장부 링크 한 줄이 붙어요. 끄면 그 줄이 빠져요.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Button
          type="button"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201ReminderCopy}
          className="w-full"
          onClick={() => void copyReminder(textRef.current)}
        >
          <Copy aria-hidden />
          안내 문구 복사하기
        </Button>
        <p
          role="status"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI201ReminderCopied}
          className={reminder.copy === 'failed' ? 'text-sm text-destructive' : 'text-sm'}
        >
          {COPY_RESULT[reminder.copy]}
        </p>
      </div>
    </section>
  );
}
