declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID;

let metaLoaded = false;
let gaLoaded = false;

type FbqStub = ((...args: unknown[]) => void) & {
  queue: unknown[][];
  loaded: boolean;
  version: string;
};

function loadMetaPixel(pixelId: string): void {
  if (metaLoaded || window.fbq) return;

  const fbq: FbqStub = Object.assign(
    (...args: unknown[]) => {
      fbq.queue.push(args);
    },
    { queue: [] as unknown[][], loaded: true, version: '2.0' },
  );
  window.fbq = fbq;

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);

  window.fbq('init', pixelId);
  window.fbq('track', 'PageView');
  metaLoaded = true;
}

function loadGa4(measurementId: string): void {
  if (gaLoaded || window.gtag) return;

  window.dataLayer = window.dataLayer ?? [];
  function gtag(...args: unknown[]) {
    window.dataLayer!.push(args);
  }
  window.gtag = gtag;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(script);

  window.gtag('js', new Date());
  window.gtag('config', measurementId);
  gaLoaded = true;
}

/**
 * Carga los scripts de los proveedores configurados por variable de entorno.
 * Solo debe llamarse tras el consentimiento de cookies (ver CLAUDE.md §9).
 */
export function initAnalytics(): void {
  if (typeof window === 'undefined') return;
  if (META_PIXEL_ID) loadMetaPixel(META_PIXEL_ID);
  if (GA4_ID) loadGa4(GA4_ID);
}

export function track(event: string, props?: Record<string, unknown>): void {
  if (process.env.NODE_ENV === 'development') {
    console.debug('[analytics]', event, props ?? {});
  }

  if (typeof window === 'undefined') return;
  if (metaLoaded) window.fbq?.('trackCustom', event, props);
  if (gaLoaded) window.gtag?.('event', event, props);
}
