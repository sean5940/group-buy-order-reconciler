// ADR-0004 2.4 의 본문 그릇 클래스. 머리줄 안쪽·main·바닥 링크·동의 띠 안쪽이 같은 값을 써서 왼쪽 끝이 한 세로선에 선다.
// 숫자는 lib/layout.ts 의 CONTAINER_MAX_WIDTH(640·1120)·CONTAINER_PADDING_X(16·32)와 같다.
// Tailwind 가 클래스를 글자 그대로 읽으므로 상수를 이어 붙이지 않고 값을 적는다.
export const PAGE_CONTAINER_CLASS = 'mx-auto w-full max-w-[640px] px-4 lg:max-w-[1120px] lg:px-8';
