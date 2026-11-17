import type { MetadataRoute } from 'next';

import { siteUrl } from '@/lib/site-url';

// 정적 내보내기에서 빌드 때 한 번 만든다.
export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/' }], sitemap: siteUrl('/sitemap.xml') };
}
