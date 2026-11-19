import Link from 'next/link';
import type { JSX } from 'react';

import { PAGE_CONTAINER_CLASS } from '@/components/page-container';

const LINK_CLASS =
  'inline-flex min-h-11 items-center rounded-md underline underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring';

// 모든 화면 바닥의 법적 링크. 두 페이지는 아직 없어(S6 가 만든다) 미리 읽기를 끈다.
export function SiteFooter(): JSX.Element {
  return (
    <footer className="border-t">
      <nav className={`${PAGE_CONTAINER_CLASS} flex flex-wrap gap-x-4 py-6 text-sm text-muted-foreground`}>
        <Link href="/privacy/" prefetch={false} className={LINK_CLASS}>
          개인정보처리방침
        </Link>
        <Link href="/operator/" prefetch={false} className={LINK_CLASS}>
          운영자 정보
        </Link>
      </nav>
    </footer>
  );
}
