import { afterEach, describe, expect, it, vi } from 'vitest';

import { copyText } from './copy';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('copyText', () => {
  it('클립보드가 글을 받으면 그 글을 넘기고 true 를 낸다', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);

    await expect(copyText('안내 문구', { clipboard: { writeText } })).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('안내 문구');
  });

  it('클립보드가 거부하면 던지지 않고 false 를 낸다', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('NotAllowedError'));

    await expect(copyText('안내 문구', { clipboard: { writeText } })).resolves.toBe(false);
  });

  it('클립보드를 쓸 수 없는 환경이면 false 를 낸다', async () => {
    vi.stubGlobal('navigator', {});

    await expect(copyText('안내 문구')).resolves.toBe(false);
  });
});
