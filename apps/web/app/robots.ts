import type { MetadataRoute } from 'next';

// 정적 내보내기가 통과하는 최소 스텁. 실제 규칙은 TASK-2 가 채운다.
export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/' }] };
}
