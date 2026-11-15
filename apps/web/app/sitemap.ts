import type { MetadataRoute } from 'next';

import { SITE_URL } from '@/lib/site-url';

// 정적 내보내기가 통과하는 최소 스텁. 실제 목록은 TASK-2 가 채운다.
export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE_URL}/` }];
}
