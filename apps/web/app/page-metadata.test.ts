import { describe, expect, it } from 'vitest';

import { metadata } from './page';

// S6 SEO 정적 검사(title_missing_service_name)가 첫 화면 title 에 서비스 이름을 요구한다.
// 루트 page 에는 layout 의 title.template 이 붙지 않으므로 page 가 이름까지 직접 적어야 한다.
describe('첫 화면 metadata', () => {
  it('title 이 서비스 이름 공구장부를 담은 absolute 글이다', () => {
    const title = metadata.title as { absolute: string };
    expect(title.absolute).toContain('공구장부');
  });

  it('Open Graph title 이 문서 title 과 같다', () => {
    const title = metadata.title as { absolute: string };
    const og = metadata.openGraph as { title: string };
    expect(og.title).toBe(title.absolute);
  });
});
