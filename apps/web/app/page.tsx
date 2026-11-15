import type { Metadata } from 'next';
import type { JSX } from 'react';

import { LedgerTool } from '@/components/ledger-tool';

// 메타데이터와 WebApplication JSON-LD 는 TASK-2 가 채운다.
export const metadata: Metadata = {};

export default function ToolPage(): JSX.Element {
  return <LedgerTool />;
}
