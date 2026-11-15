// ADR-0001 6절 시그니처. 스텁이라 몸은 타입 기본값이다. 실제 gtag.js 넣기는 TASK-2 가 채운다.

export const GA4_MEASUREMENT_ID: string = process.env.GA4_MEASUREMENT_ID ?? '';

/** gtag.js 를 한 번만 넣는다. 스텁은 아무것도 하지 않는다. */
export function loadGa4(measurementId: string): void {
  void measurementId;
}
