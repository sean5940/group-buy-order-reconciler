'use client';

import type { JSX } from 'react';

// ADR-0001 6절 시그니처. 스텁이라 빈 묶음을 그린다. UX-01 요소는 TASK-1 이 채운다.
export function LedgerTool(): JSX.Element {
  return <div />;
}
