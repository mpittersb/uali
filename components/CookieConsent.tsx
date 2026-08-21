'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { initAnalytics } from '@/lib/analytics';
import { getStoredConsent, storeConsent, type ConsentValue } from '@/lib/consent';
import { Button } from '@/components/ui/Button';

// Sin listener real: la cookie de consentimiento solo cambia desde este mismo
// componente (accept/reject), así que no hace falta notificar suscriptores.
function subscribe() {
  return () => {};
}

function getServerSnapshot(): ConsentValue | null {
  return null;
}

export function CookieConsent() {
  // useSyncExternalStore en vez de leer la cookie en un efecto: evita el
  // desajuste de hidratación (servidor no conoce cookies) sin disparar
  // setState síncrono en el primer render del cliente.
  const storedConsent = useSyncExternalStore(subscribe, getStoredConsent, getServerSnapshot);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (storedConsent === 'accepted') initAnalytics();
  }, [storedConsent]);

  function accept() {
    storeConsent('accepted');
    initAnalytics();
    setDismissed(true);
  }

  function reject() {
    storeConsent('rejected');
    setDismissed(true);
  }

  const visible = storedConsent === null && !dismissed;
  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Consentimiento de cookies"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-paper/10 bg-ink px-6 py-6 sm:px-8"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-body-sm text-paper/80">
          Usamos cookies propias, necesarias para el funcionamiento de la web, y cookies de
          medición que solo se activan si las aceptas. Puedes leer más en la{' '}
          <Link href="/legal/cookies" className="underline hover:text-paper">
            política de cookies
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-3">
          <Button type="button" variant="secondary" tone="dark" onClick={reject}>
            Rechazar
          </Button>
          <Button type="button" variant="secondary" tone="dark" onClick={accept}>
            Aceptar
          </Button>
        </div>
      </div>
    </div>
  );
}
