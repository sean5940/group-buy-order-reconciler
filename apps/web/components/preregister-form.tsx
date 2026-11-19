'use client';

import Link from 'next/link';
import { useRef, useState, useSyncExternalStore, type FormEvent, type JSX } from 'react';
import { Check, TriangleExclamationPoint, WifiOff } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { pricingTrigger, track, type PricingTrigger } from '@/lib/analytics/events';
import { preregisterSubmitEvents } from '@/lib/limits';
import { submitPreregistration } from '@/lib/preregister/submit';
import { cn } from '@/lib/utils';
import { UX_KEYS } from '@/lib/ux-keys';

import { stageAfterEdit, stageAfterResult, submitAction, type PreregisterStage } from './preregister-state';

const EMAIL_ERROR = '이메일 형식이 맞지 않아요. name@example.com 처럼 적어 주세요.';
const SUBMIT_FAILED = '지금은 등록되지 않았어요. 잠시 뒤 다시 눌러 주세요.';

function subscribeNothing(): () => void {
  return () => {};
}

// 서버 렌더 HTML 에서는 false, 하이드레이션 뒤에는 true 다.
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}

// ADR-0002 6절 시그니처. UX-02 알림 받기 묶음: 기본·등록하는 중·형식 오류(수신처 실패 포함)·연결 없음·완료.
// entry 는 가격 안내에 들어온 길이다. 넘기지 않으면 주소의 쿼리에서 읽는다.
export function PreregisterForm(props: { submit?: typeof submitPreregistration; entry?: PricingTrigger }): JSX.Element {
  const submit = props.submit ?? submitPreregistration;
  // 하이드레이션 전에 누르면 브라우저 기본 제출로 페이지를 다시 연다. 그동안 버튼을 막아 둔다.
  const hydrated = useHydrated();
  const inputRef = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<PreregisterStage>('idle');
  const [doneEmail, setDoneEmail] = useState('');
  const loading = stage === 'loading';

  async function onSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const value = (inputRef.current?.value ?? '').trim();
    const action = submitAction(stage, value);
    if (action === 'ignore') return;
    if (action === 'invalid') {
      setStage('invalid');
      inputRef.current?.focus();
      return;
    }
    setStage('loading');
    const next = stageAfterResult(await submit(value).catch(() => 'failed' as const));
    setStage(next);
    if (next === 'done') {
      setDoneEmail(value);
      // 이메일은 매개변수에 넣지 않는다(UX-02 done).
      preregisterSubmitEvents(props.entry ?? pricingTrigger(window.location.search)).forEach(track);
    } else if (next === 'invalid') {
      inputRef.current?.focus();
    }
  }

  if (stage === 'done') {
    return (
      <div className="flex flex-col gap-3 rounded-xl bg-card p-4">
        <p role="status" data-ux-key={UX_KEYS.groupBuyOrderReconcilerI202DoneMessage} className="flex items-start gap-2 font-semibold">
          <Check aria-hidden className="mt-0.5 size-5 shrink-0" />
          등록했어요. 구독이 열리면 이 주소로 알려 드릴게요.
        </p>
        <p className="break-all text-sm text-muted-foreground">{doneEmail}</p>
        <Button asChild variant="outline" className="w-full">
          <Link href="/">주문 정리로 돌아가기</Link>
        </Button>
      </div>
    );
  }

  const errorText = stage === 'invalid' ? EMAIL_ERROR : stage === 'failed' ? SUBMIT_FAILED : null;

  return (
    <form
      noValidate
      aria-busy={loading}
      className="flex flex-col gap-3 rounded-xl bg-card p-4"
      onSubmit={(event) => void onSubmit(event)}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="preregister-email">구독 출시 알림 받을 이메일</Label>
        <Input
          ref={inputRef}
          id="preregister-email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="name@example.com"
          readOnly={loading}
          aria-invalid={stage === 'invalid' || undefined}
          aria-describedby="preregister-email-help"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI302EmailInput}
          className="read-only:bg-background read-only:text-muted-foreground"
          onChange={() => setStage(stageAfterEdit)}
        />
        <div id="preregister-email-help">
          {errorText ? (
            <p
              role="alert"
              data-ux-key={UX_KEYS.groupBuyOrderReconcilerI302EmailError}
              className="flex items-start gap-2 text-sm text-destructive"
            >
              <TriangleExclamationPoint aria-hidden className="mt-0.5 size-4 shrink-0" />
              {errorText}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">이 주소는 구독 출시 알림에만 써요.</p>
          )}
        </div>
      </div>
      {stage === 'offline' && (
        <p
          role="status"
          data-ux-key={UX_KEYS.groupBuyOrderReconcilerI302OfflineMessage}
          className="flex items-start gap-2 rounded-lg bg-background p-3 text-sm"
        >
          <WifiOff aria-hidden className="mt-0.5 size-4 shrink-0" />
          인터넷 연결이 없어 등록하지 못했어요. 연결된 뒤 다시 눌러 주세요.
        </p>
      )}
      <Button
        type="submit"
        data-ux-key={UX_KEYS.groupBuyOrderReconcilerI302SubmitButton}
        // 하이드레이션 전에 막혀 있어도 주 버튼 색은 지킨다. 회색에서 주 색으로 넘어가는 번뜩임을 없앤다.
        className={cn('w-full', !hydrated && !loading && 'disabled:bg-primary disabled:text-primary-foreground')}
        disabled={!hydrated || loading}
      >
        {loading ? '등록하는 중' : '출시 알림 받기'}
      </Button>
    </form>
  );
}
