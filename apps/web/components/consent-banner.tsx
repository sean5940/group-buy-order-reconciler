'use client';

import type { JSX } from 'react';

// ADR-0001 6절 시그니처. 스텁이라 아무것도 그리지 않는다. 동의 배너는 TASK-2 가 채운다.
export function ConsentBanner(): JSX.Element | null {
  return null;
}
