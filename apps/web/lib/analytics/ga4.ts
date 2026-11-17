// ADR-0001 6절 시그니처. 동의한 뒤에만 gtag.js 를 넣는다(동의 전에는 이 파일의 함수를 부르지 않는다).

export const GA4_MEASUREMENT_ID: string = process.env.GA4_MEASUREMENT_ID ?? '';

type GtagWindow = Window & { dataLayer?: unknown[] };

let loaded = false;

/** gtag.js 가 읽는 항목 꼴로 window.dataLayer 에 쌓는다. */
export function gtag(...args: unknown[]): void {
  // gtag.js 는 일반 배열이 아니라 arguments 객체를 기대한다.
  void args;
  const target = window as GtagWindow;
  target.dataLayer = target.dataLayer ?? [];
  // eslint-disable-next-line prefer-rest-params
  target.dataLayer.push(arguments);
}

/** gtag.js 를 한 번만 넣는다. 측정 ID 가 비어 있으면 아무것도 하지 않는다. */
export function loadGa4(measurementId: string): void {
  if (loaded || measurementId === '') return;
  loaded = true;
  gtag('js', new Date());
  gtag('config', measurementId);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
}
