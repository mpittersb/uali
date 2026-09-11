'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { ClinicDemo } from '@/lib/demos/types';

type DemoResult = { url: string; demo: ClinicDemo; demoUrl: string } | { url: string; error: string };
type CreateDemosResponse = { results: DemoResult[] } | { error: string };
type ListDemosResponse = { demos: ClinicDemo[] };

function parseUrls(input: string): string[] {
  const urls = input
    .split(',')
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
  return Array.from(new Set(urls));
}

export default function AdminDemosPage() {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [results, setResults] = useState<DemoResult[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [demos, setDemos] = useState<ClinicDemo[]>([]);
  const [demosLoading, setDemosLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const [imgVersion, setImgVersion] = useState<Record<string, number>>({});
  const [regenerating, setRegenerating] = useState<string | null>(null);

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

  async function handleDemoAction(slug: string, action: string) {
    const key = `${slug}:${action}`;
    setActionBusy(key);
    try {
      const response = await fetch('/api/admin/demos', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, action }),
      });
      const data = (await response.json()) as { demo: ClinicDemo } | { error: string };
      if (response.ok && 'demo' in data) {
        setDemos((prev) => prev.map((item) => (item.slug === slug ? data.demo : item)));
        setImgVersion((prev) => ({ ...prev, [slug]: (prev[slug] ?? 0) + 1 }));
      }
    } finally {
      setActionBusy(null);
    }
  }

  async function handleRegenerate(sourceUrl: string) {
    setRegenerating(sourceUrl);
    try {
      const response = await fetch('/api/admin/demos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: [{ url: sourceUrl }] }),
      });
      const data = (await response.json()) as CreateDemosResponse;
      const result = response.ok && 'results' in data ? data.results[0] : undefined;

      if (result && 'demo' in result) {
        setDemos((prev) => prev.map((item) => (item.slug === result.demo.slug ? result.demo : item)));
        setImgVersion((prev) => ({ ...prev, [result.demo.slug]: (prev[result.demo.slug] ?? 0) + 1 }));
      }
    } finally {
      setRegenerating(null);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const urls = parseUrls(url);
    if (urls.length === 0) return;

    setStatus('loading');
    setErrorMessage(null);
    setResults([]);

    try {
      const response = await fetch('/api/admin/demos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: urls.map((url) => ({ url })) }),
      });
      const data = (await response.json()) as CreateDemosResponse;

      if (!response.ok || 'error' in data) {
        setStatus('error');
        setErrorMessage('error' in data ? data.error : 'Fallo desconocido');
        return;
      }

      setStatus('done');
      setResults(data.results);
      setUrl('');
      loadDemos();
    } catch {
      setStatus('error');
      setErrorMessage('No se pudo conectar con el servidor');
    }
  }

  return (
    <main className="flex flex-col gap-10 py-10">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-display-sm text-ink">Generar demo de clínica</h1>
          <p className="mt-2 text-body-sm text-slate">
            Pega la URL de la web de la clínica, o varias separadas por comas. Cada una se escanea para
            obtener su nombre y su logotipo, y se genera un enlace de demo. Si una URL ya está en el listado,
            solo se vuelve a escanear. Al guardar se hace un commit al repositorio, así que las demos tardan
            ~1 minuto en quedar disponibles tras el redeploy.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            required
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://clinicaejemplo.com, https://otraclinica.com"
            className="flex-1 rounded-full border border-ink/10 px-4 py-3 text-body-sm outline-none focus:border-jade"
            disabled={status === 'loading'}
          />
          <button
            type="submit"
            disabled={status === 'loading' || parseUrls(url).length === 0}
            className="rounded-full bg-jade px-5 py-3 text-body-sm font-medium text-paper-warm disabled:opacity-50"
          >
            {status === 'loading' ? 'Generando…' : 'Generar demos'}
          </button>
        </form>

        {status === 'done' && results.length > 0 && (
          <div className="flex flex-col gap-2">
            {results.map((item) => (
              <div
                key={item.url}
                className={`rounded-2xl border p-4 text-body-sm text-ink ${
                  'error' in item ? 'border-red-500/30 bg-red-500/5' : 'border-jade/30 bg-jade/5'
                }`}
              >
                <span className="text-slate">{item.url}</span>
                {' — '}
                {'error' in item ? (
                  item.error
                ) : (
                  <a href={item.demoUrl} target="_blank" rel="noopener" className="font-medium text-jade underline">
                    {item.demoUrl}
                  </a>
                )}
              </div>
            ))}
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
          <div className="overflow-x-auto rounded-2xl border border-ink/10">
            <table className="w-full min-w-max border-collapse text-left text-body-sm">
              <thead>
                <tr className="border-b border-ink/10 text-slate">
                  <th className="whitespace-nowrap px-4 py-3 align-top font-medium">Avatar</th>
                  <th className="whitespace-nowrap px-4 py-3 align-top font-medium">Logo (OG)</th>
                  <th className="whitespace-nowrap px-4 py-3 align-top font-medium">Clínica</th>
                  <th className="whitespace-nowrap px-4 py-3 align-top font-medium">Municipio</th>
                  <th className="whitespace-nowrap px-4 py-3 align-top font-medium">Teléfono</th>
                  <th className="whitespace-nowrap px-4 py-3 align-top font-medium">WhatsApp</th>
                  <th className="whitespace-nowrap px-4 py-3 align-top font-medium">Email</th>
                  <th className="whitespace-nowrap px-4 py-3 align-top font-medium">Web original</th>
                  <th className="whitespace-nowrap px-4 py-3 align-top font-medium">Demo</th>
                </tr>
              </thead>
              <tbody>
                {demos
                  .slice()
                  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                  .map((demo) => (
                    <tr key={demo.slug} className="border-b border-ink/10 last:border-0">
                      <td className="px-4 py-3 align-top">
                        <AvatarCell
                          demo={demo}
                          busy={actionBusy}
                          onAction={handleDemoAction}
                          version={imgVersion[demo.slug] ?? 0}
                        />
                      </td>
                      <td className="px-4 py-3 align-top">
                        <LogoCell
                          demo={demo}
                          busy={actionBusy}
                          onAction={handleDemoAction}
                          version={imgVersion[demo.slug] ?? 0}
                        />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 align-top text-ink">{demo.nombre}</td>
                      <td className="whitespace-nowrap px-4 py-3 align-top text-slate">{demo.municipio ?? '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 align-top text-slate">{demo.telefono ?? '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 align-top text-slate">{demo.whatsapp ?? '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 align-top text-slate">{demo.email ?? '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 align-top text-slate">
                        <a href={demo.sourceUrl} target="_blank" rel="noopener" className="underline">
                          {demo.sourceUrl}
                        </a>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 align-top">
                        <div className="flex items-center gap-3">
                          <a
                            href={`/demo/${demo.slug}`}
                            target="_blank"
                            rel="noopener"
                            className="font-medium text-jade underline"
                          >
                            Ver
                          </a>
                          <button
                            type="button"
                            onClick={() => handleRegenerate(demo.sourceUrl)}
                            disabled={regenerating === demo.sourceUrl}
                            className="text-slate underline decoration-dotted hover:text-jade disabled:opacity-50"
                          >
                            {regenerating === demo.sourceUrl ? 'Regenerando…' : 'Regenerar'}
                          </button>
                        </div>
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

type ImageAction = (slug: string, action: string) => void;

function ImageActionButton({
  title,
  onClick,
  busy,
  variant = 'default',
}: {
  title: string;
  onClick: () => void;
  busy: boolean;
  variant?: 'default' | 'danger';
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={busy}
      onClick={onClick}
      className={`flex h-5 w-5 items-center justify-center rounded-full border border-ink/10 bg-paper-warm text-[11px] leading-none text-slate shadow-sm transition-colors disabled:opacity-50 ${
        variant === 'danger' ? 'hover:border-red-500/40 hover:text-red-600' : 'hover:border-jade/40 hover:text-jade'
      }`}
    >
      {busy ? '…' : title === 'Eliminar' ? '✕' : '⇄'}
    </button>
  );
}

function AvatarCell({
  demo,
  busy,
  onAction,
  version,
}: {
  demo: ClinicDemo;
  busy: string | null;
  onAction: ImageAction;
  version: number;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [demo.avatarUrl, version]);
  const hasAvatar = Boolean(demo.avatarUrl) && !failed;
  const isBusy = (action: string) => busy === `${demo.slug}:${action}`;

  return (
    <div className="group/cell flex items-center gap-1.5">
      {hasAvatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={version ? `${demo.avatarUrl}?v=${version}` : demo.avatarUrl}
          alt=""
          className="h-8 w-8 rounded-full border border-ink/10 object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="flex h-8 w-8 items-center justify-center text-slate">—</span>
      )}
      <div className="flex gap-1 opacity-0 transition-opacity group-hover/cell:opacity-100 group-focus-within/cell:opacity-100">
        {hasAvatar && (
          <ImageActionButton
            title="Eliminar"
            busy={isBusy('delete-avatar')}
            onClick={() => onAction(demo.slug, 'delete-avatar')}
            variant="danger"
          />
        )}
        {demo.logoUrl && (
          <ImageActionButton
            title="Usar el logo como avatar"
            busy={isBusy('copy-logo-to-avatar')}
            onClick={() => onAction(demo.slug, 'copy-logo-to-avatar')}
          />
        )}
      </div>
    </div>
  );
}

function LogoCell({
  demo,
  busy,
  onAction,
  version,
}: {
  demo: ClinicDemo;
  busy: string | null;
  onAction: ImageAction;
  version: number;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [demo.logoUrl, version]);
  const hasLogo = Boolean(demo.logoUrl) && !failed;
  const isBusy = (action: string) => busy === `${demo.slug}:${action}`;

  return (
    <div className="group/cell flex items-center gap-1.5">
      {hasLogo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={version ? `${demo.logoUrl}?v=${version}` : demo.logoUrl}
          alt=""
          className="h-8 max-w-[120px] border border-ink/10 object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="flex h-8 items-center text-slate">—</span>
      )}
      <div className="flex gap-1 opacity-0 transition-opacity group-hover/cell:opacity-100 group-focus-within/cell:opacity-100">
        {hasLogo && (
          <ImageActionButton
            title="Eliminar"
            busy={isBusy('delete-logo')}
            onClick={() => onAction(demo.slug, 'delete-logo')}
            variant="danger"
          />
        )}
        {demo.avatarUrl && (
          <ImageActionButton
            title="Usar el avatar como logo"
            busy={isBusy('copy-avatar-to-logo')}
            onClick={() => onAction(demo.slug, 'copy-avatar-to-logo')}
          />
        )}
      </div>
    </div>
  );
}
