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
    `- [카톡 주문 정리와 공구 입금 확인](${siteUrl('/')}): 카톡 대화 내보내기나 폼 응답 CSV 와 상품표로 사람별 주문표를 만들고, 은행 거래내역으로 입금을 확인한 뒤 미입금 안내 문구를 복사해요.`,
    `- [가격 안내](${siteUrl('/pricing/')}): 지금은 모든 기능이 무료예요. 구독 출시 알림을 이메일로 받을 수 있어요.`,
    '',
    '## 읽는 파일',
    '',
    '- 카톡 대화: 모바일 txt, PC txt, PC csv(한국어·영어 설정)',
    '- 폼 응답: 구글폼 같은 폼의 응답 CSV',
    '- 은행 거래내역: CSV, xls, xlsx 파일이나 거래내역 화면에서 복사해 붙여 넣은 표. 암호가 걸린 파일은 열 수 없어요.',
    '',
    '## 미입금 안내 문구',
    '',
    '입금 대조가 끝나면 남은 금액이 있는 사람과 금액을 채운 안내 문구가 나와요. 칸에서 고친 뒤 복사해 단톡방에 직접 붙여 넣어요.',
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
