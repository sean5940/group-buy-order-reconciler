import type { NextConfig } from 'next';

// 정적 내보내기(ADR-0001 2절). 서버 라우트와 미들웨어는 두지 않는다.
// 빌드 환경 변수는 같은 이름으로 클라이언트 번들에 옮긴다. 값이 없으면 빈 문자열이다.
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  env: {
    GA4_MEASUREMENT_ID: process.env.GA4_MEASUREMENT_ID ?? '',
    PREREGISTER_EMULATOR_HOST: process.env.PREREGISTER_EMULATOR_HOST ?? '',
    SDLC_SITE_URL: process.env.SDLC_SITE_URL ?? '',
  },
};

export default nextConfig;
