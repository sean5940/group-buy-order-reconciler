import { fileURLToPath } from 'node:url';
import { configDefaults, defineConfig } from 'vitest/config';

// 단위 시험은 node 환경에서 돈다(jsdom 아님). lib/ 함수는 DOM 에 닿지 않는 순수 함수다.
// e2e/ 는 Playwright 시험이다. `npm test` 스크립트의 --exclude 없이 `vitest run` 을 바로 불러도
// vitest 가 그 spec 을 읽다 로딩 오류를 내지 않게 설정에서 뺀다.
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./', import.meta.url)) },
  },
  test: {
    environment: 'node',
    exclude: [...configDefaults.exclude, '.next/**', 'out/**', 'e2e/**'],
  },
});
