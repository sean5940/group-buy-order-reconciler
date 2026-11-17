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
  // 서버를 띄우기 전에 측정 ID 를 넣은 build:acceptance 로 out/ 을 다시 만든다. test:acceptance 를 거치지 않고
  // playwright 만 부르는 실행(검증 하네스)에서도 out/ 이 없거나 측정 ID 없는 일반 빌드로 남아 있지 않게 하려는 것이다.
  // 정적 서버는 e2e/serve-static.py 다. `python3 -m http.server` 는 접속 대기열이 5 라 브라우저가 JS 청크를 한꺼번에
  // 받을 때 연결을 끊어 화면이 하이드레이션되지 않고 시험이 가끔 시간 초과로 흔들렸다.
  webServer: {
    command: 'npm run build:acceptance && python3 e2e/serve-static.py 4173 out',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
