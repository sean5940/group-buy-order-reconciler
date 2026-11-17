import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// 두 검사는 task V4 의 grep 두 개와 같은 범위·낱말을 읽는다. 이 파일은 검사 대상 밖(test/)에 있어서 낱말을 써도 된다.
const WEB_ROOT = fileURLToPath(new URL('../../', import.meta.url));

const NETWORK_WORDS = /\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b/;
const STORAGE_WORDS = /localStorage|sessionStorage|indexedDB/;

const NETWORK_FREE_PATHS = [
  'lib/chat',
  'lib/products',
  'lib/orders',
  'lib/export',
  'lib/bank',
  'lib/reconcile',
  'components/ledger-tool.tsx',
  'components/ledger',
];
const STORAGE_SCAN_PATHS = ['lib', 'components'];
const CONSENT_FILE = 'lib/analytics/consent.ts';

// 아직 만들지 않은 폴더(components/ledger)는 파일 0개로 센다.
function listFiles(path: string): string[] {
  const full = join(WEB_ROOT, path);
  if (!existsSync(full)) return [];
  if (statSync(full).isFile()) return [path];
  return readdirSync(full).flatMap((name) => listFiles(`${path}/${name}`));
}

function matchingLines(text: string, pattern: RegExp): number[] {
  return text
    .split('\n')
    .flatMap((line, index) => (pattern.test(line) ? [index + 1] : []));
}

function scan(paths: string[], pattern: RegExp): { fileCount: number; hits: string[] } {
  const files = paths.flatMap(listFiles);
  const hits = files.flatMap((file) =>
    matchingLines(readFileSync(join(WEB_ROOT, file), 'utf8'), pattern).map((line) => `${file}:${line}`),
  );
  return { fileCount: files.length, hits };
}

describe('소스 낱말 경계', () => {
  it('순수 함수 폴더와 화면 파일에는 네트워크 호출 낱말이 한 줄도 없다', () => {
    const { fileCount, hits } = scan(NETWORK_FREE_PATHS, NETWORK_WORDS);
    expect(fileCount).toBeGreaterThan(0);
    expect(hits).toEqual([]);
  });

  it('브라우저 저장소 낱말이 든 파일은 lib/analytics/consent.ts 뿐이다', () => {
    const { fileCount, hits } = scan(STORAGE_SCAN_PATHS, STORAGE_WORDS);
    const otherFiles = hits.filter((hit) => !hit.startsWith(`${CONSENT_FILE}:`));
    expect(fileCount).toBeGreaterThan(0);
    expect(otherFiles).toEqual([]);
  });

  it('검사 함수는 낱말이 든 줄 번호를 돌려준다', () => {
    const sample = ['const a = 1;', 'await fetch(url);', 'navigator.sendBeacon(url);', 'localStorage.getItem(k);'].join('\n');
    expect(matchingLines(sample, NETWORK_WORDS)).toEqual([2, 3]);
    expect(matchingLines(sample, STORAGE_WORDS)).toEqual([4]);
  });
});
