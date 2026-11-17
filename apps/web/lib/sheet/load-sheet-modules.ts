// ADR-0003 6절. 엑셀 읽기·쓰기 청크를 한 곳에서 불러온다(ADR-0002 의 load-workbook-reader.ts 를 대신한다).

let readerPromise: Promise<typeof import('../bank/read-workbook')> | null = null;

/** import() 를 한 번만 부르고 결과 약속을 캐시한다. 거절되면 캐시를 비워 다음 시도가 다시 받는다. */
export function loadWorkbookReader(): Promise<typeof import('../bank/read-workbook')> {
  readerPromise ??= import('../bank/read-workbook').catch((error: unknown) => {
    readerPromise = null;
    throw error;
  });
  return readerPromise;
}

let writerPromise: Promise<typeof import('../export/order-xlsx')> | null = null;

/** 읽기와 같이 한 번만 받고 거절되면 캐시를 비운다. */
export function loadWorkbookWriter(): Promise<typeof import('../export/order-xlsx')> {
  writerPromise ??= import('../export/order-xlsx').catch((error: unknown) => {
    writerPromise = null;
    throw error;
  });
  return writerPromise;
}

/** 유휴 시간(없으면 1초 뒤)에 읽기·쓰기 청크를 함께 미리 받는다. 실패해도 조용히 넘어가고 누를 때 다시 시도한다. */
export function prefetchSheetModules(): void {
  const start = () => {
    loadWorkbookReader().catch(() => {});
    loadWorkbookWriter().catch(() => {});
  };
  if (typeof requestIdleCallback === 'function') requestIdleCallback(start);
  else setTimeout(start, 1000);
}

export const XLSX_BUSY_DELAY_MS = 300;

/** 유휴 시간에 읽기 청크를 미리 받는다. 실패해도 조용히 넘어가고 읽을 때 다시 시도한다. prefetchSheetModules 가 채워지면 TASK-2 가 지운다. */
export function prefetchWorkbookReader(): void {
  const start = () => {
    loadWorkbookReader().catch(() => {});
  };
  if (typeof requestIdleCallback === 'function') requestIdleCallback(start);
  else setTimeout(start, 1000);
}
