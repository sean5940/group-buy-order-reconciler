// ADR-0002 6절. 주인 없는 입금의 이름과 비슷한 미입금·금액 불일치 주문자를 골라 제안한다.
import { remainingAmount, type ReconcileResult } from '@/lib/reconcile/reconcile';

export const MAX_SUGGESTIONS = 3;

export interface NameSuggestion {
  name: string;
  remaining: number;
  sameAmount: boolean;
}

const BRACKETED = /[(（[{][^)）\]}]*[)）\]}]/gu;
const NOT_LETTER = /[^\p{L}]/gu;

/** NFC 로 맞추고 괄호와 그 안의 글을 지운 뒤 글자(\p{L})만 남긴다. 숫자·공백·기호·이모지는 지운다. */
export function similarityKey(name: string): string {
  return name.normalize('NFC').replace(BRACKETED, '').replace(NOT_LETTER, '');
}

/** 두 키가 같거나, 짧은 쪽이 두 글자 이상이면서 다른 쪽에 들어 있거나, 길이가 같고 한 자리만 다르면 비슷하다. */
export function isSimilarName(a: string, b: string): boolean {
  const left = Array.from(similarityKey(a));
  const right = Array.from(similarityKey(b));
  if (left.length === 0 || right.length === 0) return false;
  const leftText = left.join('');
  const rightText = right.join('');
  if (leftText === rightText) return true;
  const [shorter, longer] = left.length <= right.length ? [leftText, rightText] : [rightText, leftText];
  if (Array.from(shorter).length >= 2 && longer.includes(shorter)) return true;
  return left.length === right.length && left.filter((char, index) => char !== right[index]).length === 1;
}

/** 키는 Deposit.id 다. 후보가 없는 입금은 키가 없다. */
export function suggestOrderers(result: ReconcileResult): Readonly<Record<string, readonly NameSuggestion[]>> {
  const candidates = result.orderers.filter((orderer) => orderer.status === 'unpaid' || orderer.status === 'mismatch');
  const suggestions: Record<string, readonly NameSuggestion[]> = {};
  for (const deposit of result.unmatched) {
    const found = candidates
      .filter((orderer) => isSimilarName(deposit.name, orderer.name))
      .map((orderer) => {
        // 금액 같음은 ADR-0002 2.2 대로 부호 있는 남은 금액으로 본다. 더 낸 주문자는 음수라 같을 수 없다.
        // 화면에는 「불일치 N원」 으로 크기만 보이므로 remaining 은 절댓값이다.
        const signed = remainingAmount(orderer);
        return { name: orderer.name, remaining: Math.abs(signed), sameAmount: signed === deposit.amount };
      });
    if (found.length === 0) continue;
    // Array.prototype.sort 는 안정 정렬이라 금액이 같은 후보끼리는 주문표 순서가 남는다.
    const sameFirst = [...found].sort((x, y) => Number(y.sameAmount) - Number(x.sameAmount));
    suggestions[deposit.id] = sameFirst.slice(0, MAX_SUGGESTIONS);
  }
  return suggestions;
}
