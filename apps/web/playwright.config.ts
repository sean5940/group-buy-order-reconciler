import { defineConfig, devices } from '@playwright/test';

// 인수 시험(CIC-0005) 실행 설정. 테스트 계획 4절의 브라우저·시간대·로케일을 그대로 쓴다.
// 정적 내보내기 결과(out/)를 띄워 사용자처럼 다룬다. 빌드는 test:acceptance 가 먼저 한다.
export default defineConfig({
  testDir: 'e2e',
  // 사전 등록 시험이 같은 Firestore 에뮬레이터를 비우고 읽어서 한 번에 하나씩 돈다.
  workers: 1,
  expect: { timeout: 5000 },
  reporter: [['list'], ['json', { outputFile: 'playwright-report.json' }]],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    timezoneId: 'Asia/Seoul',
    locale: 'ko-KR',
    acceptDownloads: true,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } },
    },
  ],
  webServer: {
    command: 'python3 -m http.server 4173 --directory out',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: false,
  },
});
