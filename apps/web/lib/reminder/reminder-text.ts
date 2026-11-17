// ADR-0002 6절. 미입금 안내 문구의 글과 꼬리말을 만든다. 네트워크에는 닿지 않는다.
import { reminderTargets, remainingAmount, type ReconcileResult } from '@/lib/reconcile/reconcile';

export const REMINDER_UTM_SOURCE = 'reminder_footer';

const WON = new Intl.NumberFormat('ko-KR');

/** 예: '51,000원' */
export function formatWon(amount: number): string {
  return `${WON.format(amount)}원`;
}

/** 예: '공구장부로 정리했어요 <origin>/?utm_source=reminder_footer' */
export function footerLine(siteOrigin: string): string {
  return `공구장부로 정리했어요 ${siteOrigin}/?utm_source=${REMINDER_UTM_SOURCE}`;
}

/** 줄은 '\n' 으로 잇고 안내할 대상이 없으면 ''. */
export function buildReminderText(result: ReconcileResult, footer: string | null): string {
  const targets = reminderTargets(result);
  if (targets.length === 0) return '';
  const lines = [
    '공구 입금 안내드려요.',
    '아래 분들은 아직 입금이 확인되지 않았어요.',
    ...targets.map((orderer) => `${orderer.name} 님 ${formatWon(remainingAmount(orderer))}`),
    '입금하신 분은 말씀해 주세요.',
  ];
  if (footer !== null) lines.push(footer);
  return lines.join('\n');
}

/** 글의 마지막 줄이 꼬리말과 같은지 본다. */
export function hasFooter(text: string, footer: string): boolean {
  return text.split('\n').at(-1) === footer;
}

/** 켜면 끝에 꼬리말 줄을 붙이고 끄면 끝 줄이 꼬리말일 때만 그 줄과 앞의 줄바꿈을 지운다. 나머지 글은 그대로 둔다. */
export function setFooter(text: string, footer: string, on: boolean): string {
  if (on) {
    if (hasFooter(text, footer)) return text;
    return text.endsWith('\n') ? `${text}${footer}` : `${text}\n${footer}`;
  }
  if (!hasFooter(text, footer)) return text;
  return text.split('\n').slice(0, -1).join('\n');
}
