import { siteUrl } from '@/lib/site-url';

// 정적 내보내기에서 빌드 때 한 번 만든다.
export const dynamic = 'force-static';

export function GET(): Response {
  const body = [
    '# 공구장부',
    '',
    '카톡 공구 주문 정리와 입금 확인. 파일은 이 브라우저 안에서만 읽고 어디에도 보내지 않아요.',
    '',
    '## 화면',
    '',
    `- [카톡 주문 정리와 공구 입금 확인](${siteUrl('/')}): 카톡 대화 내보내기 txt 와 상품표로 사람별 주문표를 만들고, 은행 거래내역으로 입금을 확인해요.`,
    `- [가격 안내](${siteUrl('/pricing/')}): 지금은 모든 기능이 무료예요. 구독 출시 알림을 이메일로 받을 수 있어요.`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
