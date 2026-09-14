'use client';

import { useEffect, useRef, useState } from 'react';
import { clampSearchRadiusMeters, haversineDistanceMeters } from '@/lib/geo';
import type { ClinicResult } from '@/lib/places/searchDentalClinics';
import type { ClinicDemo } from '@/lib/demos/types';

type Status = 'idle' | 'loading' | 'done' | 'no-results' | 'error-key' | 'error-network';

type SearchResponse = { results: ClinicResult[] } | { error: string };
type ListDemosResponse = { demos: ClinicDemo[] };
type DemoItemResult =
  | { url: string; demo: ClinicDemo; demoUrl: string; incomplete: boolean }
  | { url: string; error: string };
type CreateDemosResponse = { results: DemoItemResult[] } | { error: string };
type RowStatus = 'idle' | 'loading' | 'error';

type PlacesLibrary = {
  PlaceAutocompleteElement: new (options: {
    includedPrimaryTypes: string[];
    includedRegionCodes: string[];
  }) => HTMLElement;
};

declare global {
  interface Window {
    google?: {
      maps: {
        importLibrary: (library: 'places') => Promise<PlacesLibrary>;
      };
    };
  }
}

type LatLngLiteral = { lat: () => number; lng: () => number };

type GmpSelectEvent = Event & {
  placePrediction: {
    toPlace: () => {
      fetchFields: (options: { fields: string[] }) => Promise<void>;
      location: LatLngLiteral;
      viewport: { getNorthEast: () => LatLngLiteral; getSouthWest: () => LatLngLiteral };
      displayName: string;
    };
  };
};

/**
 * Bootstrap loader oficial de Google (https://developers.google.com/maps/documentation/javascript/load-maps-js-api#dynamic-library-import).
 * A diferencia de un <script src> con onload, define google.maps.importLibrary,
 * que sí espera a que la librería pedida esté realmente lista antes de resolver:
 * onload del <script> inicial dispara casi al instante (solo carga un loader
 * minúsculo), mucho antes de que places.js termine de cargar en segundo plano.
 */
type ImportLibraryFn = (library: string, ...rest: unknown[]) => Promise<unknown>;
type MapsNamespace = Record<string, unknown> & { importLibrary?: ImportLibraryFn };

function ensureGoogleMapsBootstrap(apiKey: string): void {
  const googleObj = ((window as unknown as Record<string, unknown>).google ||= {}) as Record<string, unknown>;
  const maps = (googleObj.maps ||= {}) as MapsNamespace;
  if (maps.importLibrary) return;

  const requestedLibraries = new Set<string>();
  let loadPromise: Promise<void> | undefined;

  function loadScript(): Promise<void> {
    if (loadPromise) return loadPromise;
    loadPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const params = new URLSearchParams({
        key: apiKey,
        v: 'weekly',
        libraries: Array.from(requestedLibraries).join(','),
        callback: 'google.maps.__ib__',
      });
      script.src = `https://maps.googleapis.com/maps/api/js?${params}`;
      maps.__ib__ = resolve;
      script.onerror = () => {
        loadPromise = undefined;
        reject(new Error('No se pudo cargar el script de Google Maps'));
      };
      document.head.append(script);
    });
    return loadPromise;
  }

  // Al terminar de cargar, el propio script de Google sobreescribe
  // maps.importLibrary con su implementación real: por eso esta versión
  // provisional se limita a esperar la carga y reenviar la llamada.
  maps.importLibrary = (library: string, ...rest: unknown[]) => {
    requestedLibraries.add(library);
    return loadScript().then(() => maps.importLibrary!(library, ...rest));
  };
}

export default function ClinicasPage() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY;
  const autocompleteContainerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>(apiKey ? 'idle' : 'error-key');
  const [municipio, setMunicipio] = useState<string | null>(null);
  const [radiusKm, setRadiusKm] = useState<number | null>(null);
  const [results, setResults] = useState<ClinicResult[]>([]);
  const [demoUrls, setDemoUrls] = useState<Set<string>>(new Set());
  const [rowStatus, setRowStatus] = useState<Record<string, RowStatus>>({});
  const [rowError, setRowError] = useState<Record<string, string>>({});
  const [bulkStatus, setBulkStatus] = useState<'idle' | 'loading'>('idle');
  const [bulkSummary, setBulkSummary] = useState<string | null>(null);

  async function fetchDemoUrls(): Promise<Set<string>> {
    const response = await fetch('/api/admin/demos');
    const data = (await response.json()) as ListDemosResponse;
    return response.ok ? new Set(data.demos.map((demo) => demo.sourceUrl)) : new Set();
  }

  useEffect(() => {
    let ignore = false;

    fetchDemoUrls()
      .then((urls) => {
        if (!ignore) setDemoUrls(urls);
      })
      .catch(() => {
        // Si falla, simplemente no se marcan filas como "ya generadas".
      });

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!apiKey) return;

    let cancelled = false;

    ensureGoogleMapsBootstrap(apiKey);

    window.google!.maps
      .importLibrary('places')
      .then(({ PlaceAutocompleteElement }) => {
        if (cancelled || !autocompleteContainerRef.current) return;

        const autocomplete = new PlaceAutocompleteElement({
          includedPrimaryTypes: ['locality'],
          includedRegionCodes: ['es'],
        });
        // El widget usa Shadow DOM cerrado: no expone ::part() ni variables CSS,
        // así que solo se le puede ajustar el box-model por fuera (ver ancho abajo),
        // no su borde/foco/icono internos, que son los de Google.
        autocomplete.className = 'block w-full';
        autocompleteContainerRef.current.appendChild(autocomplete);

        autocomplete.addEventListener('gmp-select', async (event: Event) => {
          const { placePrediction } = event as unknown as GmpSelectEvent;
          const place = placePrediction.toPlace();
          await place.fetchFields({ fields: ['displayName', 'location', 'viewport'] });

          const center = { lat: place.location.lat(), lng: place.location.lng() };
          const northEast = place.viewport.getNorthEast();
          const southWest = place.viewport.getSouthWest();
          const north = { lat: northEast.lat(), lng: northEast.lng() };
          const south = { lat: southWest.lat(), lng: southWest.lng() };
          // El radio solo se usa para el mensaje "radio de X km": la
          // búsqueda real usa el rectángulo del viewport (ver route.ts),
          // que restringe de verdad, a diferencia de un círculo con bias.
          const radiusMeters = clampSearchRadiusMeters(haversineDistanceMeters(center, north));

          setMunicipio(place.displayName);
          setRadiusKm(radiusMeters / 1000);
          setResults([]);
          setStatus('loading');

          try {
            const response = await fetch('/api/admin/clinicas/search', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ south, north }),
            });
            const data = (await response.json()) as SearchResponse;

            if (!response.ok || 'error' in data) {
              setStatus(response.status === 401 ? 'error-key' : 'error-network');
              return;
            }

            setResults(data.results);
            setStatus(data.results.length === 0 ? 'no-results' : 'done');
          } catch {
            setStatus('error-network');
          }
        });
      })
      .catch(() => {
        if (!cancelled) setStatus('error-network');
      });

    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  async function generateDemo(result: ClinicResult) {
    if (!result.web) return;
    const web = result.web;
    setRowStatus((prev) => ({ ...prev, [web]: 'loading' }));
    setRowError((prev) => {
      const next = { ...prev };
      delete next[web];
      return next;
    });

    try {
      const response = await fetch('/api/admin/demos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [
            {
              url: web,
              telefono: result.telefono ?? undefined,
              municipio: result.municipio || undefined,
              nombre: result.nombre || undefined,
            },
          ],
        }),
      });
      const data = (await response.json()) as CreateDemosResponse;
      const item = 'results' in data ? data.results[0] : undefined;
      const ok = response.ok && item !== undefined && 'demo' in item;

      setRowStatus((prev) => ({ ...prev, [web]: ok ? 'idle' : 'error' }));
      if (ok) {
        setDemoUrls((prev) => new Set(prev).add(web));
      } else {
        const message = item && 'error' in item ? item.error : 'error' in data ? data.error : 'Error desconocido';
        setRowError((prev) => ({ ...prev, [web]: message }));
      }
    } catch (error) {
      setRowStatus((prev) => ({ ...prev, [web]: 'error' }));
      setRowError((prev) => ({ ...prev, [web]: error instanceof Error ? error.message : 'Error de red' }));
    }
  }

  async function generateAllDemos() {
    const pending = results.filter((result) => result.web && !demoUrls.has(result.web));
    const skipped = results.length - pending.length;
    if (pending.length === 0) {
      setBulkSummary(`Nada que generar: ${skipped} filas ya tenían demo o no tienen web.`);
      return;
    }

    setBulkStatus('loading');
    setBulkSummary(null);
    setRowStatus((prev) => {
      const next = { ...prev };
      for (const result of pending) next[result.web!] = 'loading';
      return next;
    });
    setRowError((prev) => {
      const next = { ...prev };
      for (const result of pending) delete next[result.web!];
      return next;
    });

    try {
      const response = await fetch('/api/admin/demos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: pending.map((result) => ({
            url: result.web,
            telefono: result.telefono ?? undefined,
            municipio: result.municipio || undefined,
            nombre: result.nombre || undefined,
          })),
        }),
      });
      const data = (await response.json()) as CreateDemosResponse;

      if (!response.ok || 'error' in data) {
        const message = 'error' in data ? data.error : `La petición falló (HTTP ${response.status}).`;
        setRowStatus((prev) => {
          const next = { ...prev };
          for (const result of pending) next[result.web!] = 'error';
          return next;
        });
        setRowError((prev) => {
          const next = { ...prev };
          for (const result of pending) next[result.web!] = message;
          return next;
        });
        setBulkSummary('No se pudieron generar las demos.');
        return;
      }

      let completeCount = 0;
      let incompleteCount = 0;
      let errorCount = 0;
      setRowStatus((prev) => {
        const next = { ...prev };
        for (const item of data.results) {
          next[item.url] = 'demo' in item ? 'idle' : 'error';
        }
        return next;
      });
      setRowError((prev) => {
        const next = { ...prev };
        for (const item of data.results) {
          if ('error' in item) next[item.url] = item.error;
          else delete next[item.url];
        }
        return next;
      });
      setDemoUrls((prev) => {
        const next = new Set(prev);
        for (const item of data.results) {
          if ('demo' in item) {
            next.add(item.url);
            if (item.incomplete) incompleteCount += 1;
            else completeCount += 1;
          } else {
            errorCount += 1;
          }
        }
        return next;
      });
      setBulkSummary(
        `${completeCount} demos completas, ${incompleteCount} incompletas, ${errorCount} con error, ${skipped} saltadas.`,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error de red';
      setRowStatus((prev) => {
        const next = { ...prev };
        for (const result of pending) next[result.web!] = 'error';
        return next;
      });
      setRowError((prev) => {
        const next = { ...prev };
        for (const result of pending) next[result.web!] = message;
        return next;
      });
      setBulkSummary('No se pudieron generar las demos.');
    } finally {
      setBulkStatus('idle');
    }
  }

  return (
    <main className="flex flex-col gap-10 py-10">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-display-sm text-ink">Buscador de clínicas por municipio</h1>
          <p className="mt-2 text-body-sm text-slate">
            Escribe un municipio español y elige una sugerencia. El radio de búsqueda se calcula solo, según
            el tamaño del municipio.
          </p>
        </div>

        <div ref={autocompleteContainerRef} className="max-w-md" />

        {status === 'loading' && radiusKm !== null && (
          <p className="text-body-sm text-slate">
            Buscando en {municipio} en un radio de {radiusKm.toFixed(1)} km…
          </p>
        )}

        {status === 'no-results' && (
          <p className="text-body-sm text-slate">No se han encontrado clínicas dentales en {municipio}.</p>
        )}

        {status === 'error-key' && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-4 text-body-sm text-ink">
            La API de Google Places rechazó la key configurada. Revisa NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY y
            GOOGLE_PLACES_SERVER_KEY.
          </div>
        )}

        {status === 'error-network' && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-4 text-body-sm text-ink">
            No se pudo completar la búsqueda. Inténtalo de nuevo.
          </div>
        )}
      </div>

      {status === 'done' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-display-xs text-ink">
              {results.length} clínicas en {municipio}
            </h2>
            <button
              type="button"
              onClick={generateAllDemos}
              disabled={bulkStatus === 'loading'}
              className="rounded-full bg-jade px-4 py-2 text-body-sm font-medium text-paper-warm disabled:opacity-50"
            >
              {bulkStatus === 'loading' ? 'Generando demos…' : 'Generar demos del listado'}
            </button>
          </div>

          {bulkSummary && <p className="text-body-sm text-slate">{bulkSummary}</p>}

          {results.length === 60 && (
            <p className="text-body-sm text-slate">
              Se han alcanzado los 60 resultados máximos de Google: es probable que haya más clínicas en este
              municipio.
            </p>
          )}

          <div className="rounded-2xl border border-ink/10">
            <table className="w-full border-collapse text-left text-body-sm">
              <thead>
                <tr className="border-b border-ink/10 text-slate">
                  <th className="px-4 py-3 align-top font-medium">Nombre</th>
                  <th className="px-4 py-3 align-top font-medium">Municipio</th>
                  <th className="px-4 py-3 align-top font-medium">Teléfono</th>
                  <th className="px-4 py-3 align-top font-medium">Valoración</th>
                  <th className="px-4 py-3 align-top font-medium">Web</th>
                  <th className="px-4 py-3 align-top font-medium">Maps</th>
                  <th className="px-4 py-3 align-top font-medium">Demo</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result, index) => {
                  const hasDemo = result.web ? demoUrls.has(result.web) : false;
                  const status = result.web ? (rowStatus[result.web] ?? 'idle') : 'idle';
                  return (
                    <tr key={`${result.nombre}-${index}`} className="border-b border-ink/10 last:border-0">
                      <td className="break-words px-4 py-3 align-top text-ink">
                        {result.nombre}
                        {hasDemo && (
                          <span
                            className="ml-2 inline-flex items-center rounded-full bg-jade/10 px-2 py-0.5 text-body-xs font-medium text-jade"
                            title="Ya tiene demo generada"
                          >
                            Con demo
                          </span>
                        )}
                      </td>
                      <td className="break-words px-4 py-3 align-top text-slate">{result.municipio}</td>
                      <td className="break-words px-4 py-3 align-top text-slate">{result.telefono ?? '—'}</td>
                      <td className="break-words px-4 py-3 align-top text-slate">
                        {result.valoracion !== null
                          ? `${result.valoracion.toFixed(1)} (${result.numeroResenas ?? 0})`
                          : '—'}
                      </td>
                      <td className="break-words px-4 py-3 align-top">
                        {result.web ? (
                          <a href={result.web} target="_blank" rel="noopener" className="font-medium text-jade underline">
                            Web
                          </a>
                        ) : (
                          <span className="text-slate">—</span>
                        )}
                      </td>
                      <td className="break-words px-4 py-3 align-top">
                        {result.googleMapsUrl ? (
                          <a
                            href={result.googleMapsUrl}
                            target="_blank"
                            rel="noopener"
                            className="font-medium text-jade underline"
                          >
                            Maps
                          </a>
                        ) : (
                          <span className="text-slate">—</span>
                        )}
                      </td>
                      <td className="break-words px-4 py-3 align-top">
                        <div className="flex flex-col items-start gap-1">
                          <button
                            type="button"
                            onClick={() => generateDemo(result)}
                            disabled={!result.web || status === 'loading'}
                            title={result.web ? undefined : 'Esta clínica no tiene web, no se puede generar demo'}
                            className="rounded-full border border-ink/10 px-3 py-1.5 text-body-sm text-ink disabled:opacity-50"
                          >
                            {status === 'loading'
                              ? 'Generando…'
                              : status === 'error'
                                ? 'Reintentar'
                                : hasDemo
                                  ? 'Regenerar demo'
                                  : 'Generar demo'}
                          </button>
                          {status === 'error' && result.web && rowError[result.web] && (
                            <p className="max-w-[220px] text-body-xs text-red-600" title={rowError[result.web]}>
                              {rowError[result.web]}
                            </p>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
