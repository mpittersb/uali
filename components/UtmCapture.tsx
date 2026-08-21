'use client';

import { useEffect } from 'react';
import { captureUtmsFromLocation } from '@/lib/utm';

/** Sin salida visual: solo captura utm_* al montar el layout raíz. */
export function UtmCapture() {
  useEffect(() => {
    captureUtmsFromLocation();
  }, []);

  return null;
}
