'use client';

import type { JSX } from 'react';

import type { submitPreregistration } from '@/lib/preregister/submit';

// ADR-0001 6절 시그니처. 스텁이라 빈 묶음을 그린다. 사전 등록 폼은 TASK-2 가 채운다.
export function PreregisterForm(props: { submit?: typeof submitPreregistration }): JSX.Element {
  void props;
  return <div />;
}
