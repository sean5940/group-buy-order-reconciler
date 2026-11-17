import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// 모듈 안 캐시가 시험 사이에 새지 않게 매번 새로 불러온다.
async function loadFresh() {
  vi.resetModules();
  return import('./load-sheet-modules');
}

// 읽기·쓰기 모듈이 실제로 몇 번 불러졌는지 센다. 쓰기 모듈은 failFirstWriterLoad 가 참이면 첫 불러오기를 거절한다.
function mockSheetModules(failFirstWriterLoad = false) {
  const loads = { reader: 0, writer: 0 };
  vi.doMock('../bank/read-workbook', () => {
    loads.reader += 1;
    return { readBankWorkbook: () => ({ ok: false, reason: 'unreadable' }) };
  });
  vi.doMock('../export/order-xlsx', () => {
    loads.writer += 1;
    if (failFirstWriterLoad && loads.writer === 1) throw new Error('청크를 받지 못했다');
    return { buildOrderWorkbook: () => new Uint8Array() };
  });
  return loads;
}

describe('prefetchSheetModules', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.doUnmock('../bank/read-workbook');
    vi.doUnmock('../export/order-xlsx');
  });

  it('유휴 콜백이 있으면 그 콜백이 돌 때 읽기·쓰기 모듈을 함께 불러온다', async () => {
    const loads = mockSheetModules();
    let idleCallback: (() => void) | undefined;
    vi.stubGlobal('requestIdleCallback', (callback: () => void) => {
      idleCallback = callback;
    });
    const { prefetchSheetModules } = await loadFresh();

    prefetchSheetModules();
    expect(loads).toEqual({ reader: 0, writer: 0 });

    idleCallback?.();
    await vi.dynamicImportSettled();
    expect(loads).toEqual({ reader: 1, writer: 1 });
  });

  it('유휴 콜백이 없으면 999ms 에는 불러오지 않고 1000ms 에 읽기·쓰기 모듈을 함께 불러온다', async () => {
    const loads = mockSheetModules();
    const { prefetchSheetModules } = await loadFresh();

    prefetchSheetModules();
    vi.advanceTimersByTime(999);
    await vi.dynamicImportSettled();
    expect(loads).toEqual({ reader: 0, writer: 0 });

    vi.advanceTimersByTime(1);
    await vi.dynamicImportSettled();
    expect(loads).toEqual({ reader: 1, writer: 1 });
  });

  it('쓰기 모듈을 못 받아도 오류 없이 끝나고 다음에 쓰기 모듈을 누르면 다시 받는다', async () => {
    const loads = mockSheetModules(true);
    const { prefetchSheetModules, loadWorkbookWriter } = await loadFresh();

    prefetchSheetModules();
    vi.advanceTimersByTime(1000);
    await vi.dynamicImportSettled();
    expect(loads.writer).toBe(1);

    await expect(loadWorkbookWriter()).resolves.toHaveProperty('buildOrderWorkbook');
    expect(loads.writer).toBe(2);
  });
});
