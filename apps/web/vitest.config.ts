import { fileURLToPath } from 'node:url';
import { configDefaults, defineConfig } from 'vitest/config';

// 단위 시험은 node 환경에서 돈다(jsdom 아님). lib/ 함수는 DOM 에 닿지 않는 순수 함수다.
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./', import.meta.url)) },
  },
  test: {
    environment: 'node',
    exclude: [...configDefaults.exclude, '.next/**', 'out/**'],
  },
});
