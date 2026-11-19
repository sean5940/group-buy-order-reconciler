import { describe, expect, it } from 'vitest';

import { metadata } from './page';

// ADR-0004 2.8 이 정한 글이다. 글자까지 같아야 한다.
const TITLE = '공구장부 | 공구 주문서 엑셀 정리와 입금 확인';
const DESCRIPTION =
  '공구장부는 카톡 대화나 폼 응답을 넣으면 사람별 주문표를 만들고 입금까지 맞춰 보는 도구예요. 공구 주문서 엑셀 정리, 은행 거래내역 엑셀 입금 확인을 브라우저 안에서 끝내요.';

// S6 SEO 정적 검사(title_missing_service_name)가 첫 화면 title 에 서비스 이름을 요구한다.
// 루트 page 에는 layout 의 title.template 이 붙지 않으므로 page 가 이름까지 직접 적어야 한다.
describe('첫 화면 metadata', () => {
  it('title 이 서비스 이름 공구장부를 담은 absolute 글이다', () => {
    const title = metadata.title as { absolute: string };
    expect(title.absolute).toContain('공구장부');
  });

  it('title.absolute 와 description 이 ADR 이 정한 글과 글자까지 같다', () => {
    const title = metadata.title as { absolute: string };
    expect(title.absolute).toBe(TITLE);
    expect(metadata.description).toBe(DESCRIPTION);
  });

  it('검색어 둘이 description 에 들고 title 에는 공구 주문서 엑셀 정리가 든다', () => {
    const title = metadata.title as { absolute: string };
    expect(title.absolute).toContain('공구 주문서 엑셀 정리');
    expect(metadata.description).toContain('공구 주문서 엑셀 정리');
    expect(metadata.description).toContain('은행 거래내역 엑셀 입금 확인');
  });

  it('Open Graph 제목·설명이 문서 title·description 과 같다', () => {
    const title = metadata.title as { absolute: string };
    const og = metadata.openGraph as { title: string; description: string };
    expect(og.title).toBe(title.absolute);
    expect(og.description).toBe(metadata.description);
  });
});
