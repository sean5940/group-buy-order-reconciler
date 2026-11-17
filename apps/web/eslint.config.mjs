import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

// 네트워크 경계(REQ-005, CIC-0001): 네트워크 API 는 lib/analytics/**·lib/preregister/** 에서만 쓴다.
const networkGlobals = [
  { name: 'fetch', message: '네트워크 요청은 lib/analytics/**·lib/preregister/** 에서만 보낸다(CIC-0001).' },
  { name: 'XMLHttpRequest', message: '네트워크 요청은 lib/analytics/**·lib/preregister/** 에서만 보낸다(CIC-0001).' },
  { name: 'WebSocket', message: '네트워크 요청은 lib/analytics/**·lib/preregister/** 에서만 보낸다(CIC-0001).' },
  { name: 'EventSource', message: '네트워크 요청은 lib/analytics/**·lib/preregister/** 에서만 보낸다(CIC-0001).' },
];

const networkProperties = [
  { object: 'navigator', property: 'sendBeacon', message: '네트워크 요청은 lib/analytics/**·lib/preregister/** 에서만 보낸다(CIC-0001).' },
  { object: 'window', property: 'fetch', message: '네트워크 요청은 lib/analytics/**·lib/preregister/** 에서만 보낸다(CIC-0001).' },
  { object: 'window', property: 'XMLHttpRequest', message: '네트워크 요청은 lib/analytics/**·lib/preregister/** 에서만 보낸다(CIC-0001).' },
  { object: 'window', property: 'WebSocket', message: '네트워크 요청은 lib/analytics/**·lib/preregister/** 에서만 보낸다(CIC-0001).' },
  { object: 'window', property: 'EventSource', message: '네트워크 요청은 lib/analytics/**·lib/preregister/** 에서만 보낸다(CIC-0001).' },
  { object: 'globalThis', property: 'fetch', message: '네트워크 요청은 lib/analytics/**·lib/preregister/** 에서만 보낸다(CIC-0001).' },
];

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      'no-restricted-globals': ['error', ...networkGlobals],
      'no-restricted-properties': ['error', ...networkProperties],
    },
  },
  {
    files: ['lib/analytics/**', 'lib/preregister/**'],
    rules: {
      'no-restricted-globals': 'off',
      'no-restricted-properties': 'off',
    },
  },
  {
    // lib 은 화면(components)을 모른다(CIC-0011). 상태·판정은 lib/session 에 두고 화면이 가져다 쓴다.
    files: ['lib/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/components', '@/components/**', '**/components', '**/components/**'],
              message: 'lib 은 components 를 import 하지 않는다(CIC-0011).',
            },
          ],
        },
      ],
    },
  },
  {
    // 시험·스크립트는 Node fetch 로 에뮬레이터를 읽을 수 있다. 앱 코드(app·components·lib) 경계는 그대로다.
    files: ['test/**', 'e2e/**', 'scripts/**', 'playwright.config.ts'],
    rules: {
      'no-restricted-globals': 'off',
      'no-restricted-properties': 'off',
    },
  },
  globalIgnores(['.next/**', 'out/**', 'node_modules/**', 'next-env.d.ts', 'playwright-report/**', 'test-results/**']),
]);
