// 정적 내보내기가 통과하는 최소 스텁. 실제 본문은 TASK-2 가 채운다.
export const dynamic = 'force-static';

export function GET(): Response {
  return new Response('# 공구장부\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
