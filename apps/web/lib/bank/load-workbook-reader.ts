// ADR-0002 6절 스텁. 미리 불러 두는 몸은 TASK-1/TASK-2 가 채운다.

let readerPromise: Promise<typeof import('./read-workbook')> | null = null;

/** import() 를 한 번만 부르고 결과 약속을 캐시한다. */
export function loadWorkbookReader(): Promise<typeof import('./read-workbook')> {
  readerPromise ??= import('./read-workbook');
  return readerPromise;
}

export function prefetchWorkbookReader(): void {}
