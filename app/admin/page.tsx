'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { ClinicDemo } from '@/lib/demos/types';

type CreateDemoResponse = { demoUrl: string } | { error: string };
type ListDemosResponse = { demos: ClinicDemo[] };

export default function AdminDemosPage() {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [result, setResult] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [demos, setDemos] = useState<ClinicDemo[]>([]);
  const [demosLoading, setDemosLoading] = useState(true);

  async function fetchDemos(): Promise<ClinicDemo[]> {
    const response = await fetch('/api/admin/demos');
    const data = (await response.json()) as ListDemosResponse;
    return response.ok ? data.demos : [];
  }

  async function loadDemos() {
    setDemosLoading(true);
    try {
      setDemos(await fetchDemos());
    } catch {
      setDemos([]);
    } finally {
      setDemosLoading(false);
    }
  }

  useEffect(() => {
    let ignore = false;

    fetchDemos()
      .then((demos) => {
        if (!ignore) setDemos(demos);
      })
      .catch(() => {
        if (!ignore) setDemos([]);
      })
      .finally(() => {
        if (!ignore) setDemosLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus('loading');
    setErrorMessage(null);
    setResult(null);

    try {
      const response = await fetch('/api/admin/demos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const data = (await response.json()) as CreateDemoResponse;

      if (!response.ok || 'error' in data) {
        setStatus('error');
        setErrorMessage('error' in data ? data.error : 'Fallo desconocido');
        return;
      }

      setStatus('done');
      setResult(data.demoUrl);
      setUrl('');
      loadDemos();
    } catch {
      setStatus('error');
      setErrorMessage('No se pudo conectar con el servidor');
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-[1600px] flex-col gap-10 px-4 py-16">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-display-sm text-ink">Generar demo de clínica</h1>
          <p className="mt-2 text-body-sm text-slate">
            Pega la URL de la web de la clínica. Se escanea para obtener su nombre y su logotipo, y se genera
            un enlace de demo. Al guardar se hace un commit al repositorio, así que la demo tarda ~1 minuto en
            quedar disponible tras el redeploy.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="url"
            required
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://clinicaejemplo.com"
            className="flex-1 rounded-full border border-ink/10 px-4 py-3 text-body-sm outline-none focus:border-jade"
            disabled={status === 'loading'}
          />
          <button
            type="submit"
            disabled={status === 'loading' || !url}
            className="rounded-full bg-jade px-5 py-3 text-body-sm font-medium text-paper-warm disabled:opacity-50"
          >
            {status === 'loading' ? 'Generando…' : 'Generar demo'}
          </button>
        </form>

        {status === 'done' && result && (
          <div className="rounded-2xl border border-jade/30 bg-jade/5 p-4 text-body-sm text-ink">
            Demo lista (disponible tras el redeploy):{' '}
            <a href={result} target="_blank" rel="noopener" className="font-medium text-jade underline">
              {result}
            </a>
          </div>
        )}

        {status === 'error' && errorMessage && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-4 text-body-sm text-ink">
            {errorMessage}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-display-xs text-ink">Demos generadas</h2>
          <button
            type="button"
            onClick={loadDemos}
            className="text-body-sm text-jade underline disabled:opacity-50"
            disabled={demosLoading}
          >
            Actualizar
          </button>
        </div>

        {demosLoading && <p className="text-body-sm text-slate">Cargando…</p>}

        {!demosLoading && demos.length === 0 && (
          <p className="text-body-sm text-slate">Todavía no hay demos generadas.</p>
        )}

        {!demosLoading && demos.length > 0 && (
          <div className="rounded-2xl border border-ink/10">
            <table className="w-full border-collapse text-left text-body-sm">
              <thead>
                <tr className="border-b border-ink/10 text-slate">
                  <th className="px-4 py-3 align-top font-medium">Avatar</th>
                  <th className="px-4 py-3 align-top font-medium">Logo (OG)</th>
                  <th className="px-4 py-3 align-top font-medium">Clínica</th>
                  <th className="px-4 py-3 align-top font-medium">Slug</th>
                  <th className="px-4 py-3 align-top font-medium">Web original</th>
                  <th className="px-4 py-3 align-top font-medium">Creada</th>
                  <th className="px-4 py-3 align-top font-medium">Demo</th>
                </tr>
              </thead>
              <tbody>
                {demos
                  .slice()
                  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                  .map((demo) => (
                    <tr key={demo.slug} className="border-b border-ink/10 last:border-0">
                      <td className="px-4 py-3 align-top">
                        <AvatarCell avatarUrl={demo.avatarUrl} />
                      </td>
                      <td className="px-4 py-3 align-top">
                        <LogoCell logoUrl={demo.logoUrl} />
                      </td>
                      <td className="break-words px-4 py-3 align-top text-ink">{demo.nombre}</td>
                      <td className="break-words px-4 py-3 align-top text-slate">{demo.slug}</td>
                      <td className="break-words px-4 py-3 align-top text-slate">
                        <a href={demo.sourceUrl} target="_blank" rel="noopener" className="underline">
                          {demo.sourceUrl}
                        </a>
                      </td>
                      <td className="break-words px-4 py-3 align-top text-slate">
                        {new Date(demo.createdAt).toLocaleString('es-ES')}
                      </td>
                      <td className="break-words px-4 py-3 align-top">
                        <a
                          href={`/demo/${demo.slug}`}
                          target="_blank"
                          rel="noopener"
                          className="font-medium text-jade underline"
                        >
                          Ver
                        </a>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

function AvatarCell({ avatarUrl }: { avatarUrl?: string }) {
  const [failed, setFailed] = useState(false);

  if (!avatarUrl || failed) {
    return <span className="text-slate">—</span>;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={avatarUrl}
      alt=""
      className="h-8 w-8 rounded-full border border-ink/10 object-contain"
      onError={() => setFailed(true)}
    />
  );
}

function LogoCell({ logoUrl }: { logoUrl?: string }) {
  const [failed, setFailed] = useState(false);

  if (!logoUrl || failed) {
    return <span className="text-slate">—</span>;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={logoUrl}
      alt=""
      className="h-8 max-w-[120px] border border-ink/10 object-contain"
      onError={() => setFailed(true)}
    />
  );
}
