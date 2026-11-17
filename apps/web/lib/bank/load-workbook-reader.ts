// ADR-0002 6절. 엑셀 읽기 청크를 미리 받아 두고 한 번만 불러온다.

let readerPromise: Promise<typeof import('./read-workbook')> | null = null;

/** import() 를 한 번만 부르고 결과 약속을 캐시한다. 거절되면 캐시를 비워 다음 시도가 다시 받는다. */
export function loadWorkbookReader(): Promise<typeof import('./read-workbook')> {
  readerPromise ??= import('./read-workbook').catch((error: unknown) => {
    readerPromise = null;
    throw error;
  });
  return readerPromise;
}

/** 유휴 시간에 청크를 미리 받는다. 실패해도 조용히 넘어가고 읽을 때 다시 시도한다. */
export function prefetchWorkbookReader(): void {
  const start = () => {
    loadWorkbookReader().catch(() => {});
  };
  if (typeof requestIdleCallback === 'function') requestIdleCallback(start);
  else setTimeout(start, 1000);
}
