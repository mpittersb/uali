'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import { brand } from '@/config/brand';
import type { ClinicDemo } from '@/lib/demos/types';

// Sin emoji a propósito: tanto un emoji fuera del BMP (👇) como uno dentro del BMP con
// selector de variación (⬇️) llegan corrompidos como carácter desconocido al traspasar el
// texto precargado a la app de WhatsApp (protocolo whatsapp://). El texto plano sin acentos
// especiales de encoding no tiene ese problema, así que se prescinde del emoji aquí.
function saludoMsg(nombreClinica: string): string {
  return `Hola. Soy Matías de Uali Digital. He creado un agente de WhatsApp para ${nombreClinica} que agenda citas solo. Aquí os dejo la demostración:`;
}

function seguimientoMsg(nombreClinica: string): string {
  return `¿Qué tal la demo? ¿Os encaja? Hablemos 15 minutos y definimos los pasos para montarlo en ${nombreClinica}.`;
}

type DemoResult =
  | { url: string; demo: ClinicDemo; demoUrl: string; incomplete: boolean }
  | { url: string; error: string };
type CreateDemosResponse = { results: DemoResult[] } | { error: string };
type ListDemosResponse = { demos: ClinicDemo[] };

type SortField = 'nombre' | 'municipio' | 'telefono' | 'whatsapp' | 'createdAt';
type SortDirection = 'asc' | 'desc';
type SortRule = { field: SortField; direction: SortDirection };

const SORT_FIELD_LABELS: Record<SortField, string> = {
  nombre: 'Clínica',
  municipio: 'Municipio',
  telefono: 'Teléfono',
  whatsapp: 'WhatsApp',
  createdAt: 'Fecha de creación',
};

const DEFAULT_SORT_RULES: SortRule[] = [{ field: 'createdAt', direction: 'desc' }];

function compareBySortRules(a: ClinicDemo, b: ClinicDemo, rules: SortRule[]): number {
  for (const { field, direction } of rules) {
    const left = a[field] ?? '';
    const right = b[field] ?? '';
    if (left === right) continue;
    // Las filas sin valor van siempre al final, sea cual sea la dirección.
    if (left === '') return 1;
    if (right === '') return -1;
    const result = left.localeCompare(right, 'es', { numeric: true, sensitivity: 'base' });
    if (result !== 0) return direction === 'asc' ? result : -result;
  }
  return 0;
}

function sortDemos(demos: ClinicDemo[], rules: SortRule[]): ClinicDemo[] {
  const effectiveRules = rules.length > 0 ? rules : DEFAULT_SORT_RULES;
  return demos.slice().sort((a, b) => compareBySortRules(a, b, effectiveRules));
}

function whatsappHref(rawWhatsapp: string | undefined, prefilledText?: string): string | null {
  if (!rawWhatsapp) return null;
  const first = rawWhatsapp.split(',')[0]?.trim() ?? '';
  let digits = first.replace(/[^\d]/g, '');
  if (digits.startsWith('0034')) digits = digits.slice(2);
  if (digits.length === 9) digits = `34${digits}`;
  if (!digits) return null;
  const text = prefilledText ? `?text=${encodeURIComponent(prefilledText)}` : '';
  return `https://wa.me/${digits}${text}`;
}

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
  const [deleting, setDeleting] = useState<string | null>(null);
  const [sortRules, setSortRules] = useState<SortRule[]>(DEFAULT_SORT_RULES);
  const [detailsSlug, setDetailsSlug] = useState<string | null>(null);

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

  async function handleDemoAction(slug: string, action: string, extra?: { nombre?: string; municipio?: string }) {
    const key = `${slug}:${action}`;
    setActionBusy(key);
    try {
      const response = await fetch('/api/admin/demos', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, action, ...extra }),
      });
      const text = await response.text();
      let data: { demo: ClinicDemo } | { error: string } | null = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        // Respuesta no-JSON (p. ej. un 500 sin cuerpo tras un fallo de red con
        // Supabase): se trata como fallo de la acción en vez de romper la página.
      }
      if (response.ok && data && 'demo' in data) {
        setDemos((prev) => prev.map((item) => (item.slug === slug ? data.demo : item)));
        setImgVersion((prev) => ({ ...prev, [slug]: (prev[slug] ?? 0) + 1 }));
      }
      return response.ok && data !== null && 'demo' in data;
    } finally {
      setActionBusy(null);
    }
  }

  async function handleDelete(slug: string) {
    if (!window.confirm('¿Eliminar esta demo? No se puede deshacer.')) return;
    setDeleting(slug);
    try {
      const response = await fetch('/api/admin/demos', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug }),
      });
      if (response.ok) {
        setDemos((prev) => prev.filter((item) => item.slug !== slug));
      }
    } finally {
      setDeleting(null);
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
          <h2 className="text-display-xs text-ink">
            Demos generadas
            {!demosLoading && (
              <span className="ml-2 text-body-sm font-normal text-slate">({demos.length})</span>
            )}
          </h2>
          <div className="flex items-center gap-4">
            <SortMenu rules={sortRules} onChange={setSortRules} />
            <button
              type="button"
              onClick={loadDemos}
              className="text-body-sm text-jade underline disabled:opacity-50"
              disabled={demosLoading}
            >
              Actualizar
            </button>
          </div>
        </div>

        {demosLoading && <p className="text-body-sm text-slate">Cargando…</p>}

        {!demosLoading && demos.length === 0 && (
          <p className="text-body-sm text-slate">Todavía no hay demos generadas.</p>
        )}

        {!demosLoading && demos.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-ink/10">
            <table className="w-full table-fixed border-collapse text-left text-body-sm">
              <colgroup>
                <col className="w-16" />
                <col className="w-24" />
                <col className="w-32" />
                <col className="w-24" />
                <col className="w-28" />
                <col className="w-28" />
                <col className="w-36" />
                <col className="w-40" />
                <col className="w-36" />
              </colgroup>
              <thead>
                <tr className="border-b border-ink/10 text-slate">
                  <th className="px-3 py-3 align-top font-medium">Avatar</th>
                  <th className="px-3 py-3 align-top font-medium">Logo (OG)</th>
                  <th className="px-3 py-3 align-top font-medium">Clínica</th>
                  <th className="px-3 py-3 align-top font-medium">Municipio</th>
                  <th className="px-3 py-3 align-top font-medium">Teléfono</th>
                  <th className="px-3 py-3 align-top font-medium">WhatsApp</th>
                  <th className="px-3 py-3 align-top font-medium">Email</th>
                  <th className="px-3 py-3 align-top font-medium">Web original</th>
                  <th className="px-3 py-3 align-top font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {sortDemos(demos, sortRules).map((demo) => (
                    <tr key={demo.slug} className="border-b border-ink/10 last:border-0">
                      <td className="px-3 py-3 align-top">
                        <AvatarCell
                          demo={demo}
                          busy={actionBusy}
                          onAction={handleDemoAction}
                          version={imgVersion[demo.slug] ?? 0}
                        />
                      </td>
                      <td className="px-3 py-3 align-top">
                        <LogoCell
                          demo={demo}
                          busy={actionBusy}
                          onAction={handleDemoAction}
                          version={imgVersion[demo.slug] ?? 0}
                        />
                      </td>
                      <td className="break-words px-3 py-3 align-top text-ink">
                        <NombreCell demo={demo} busy={actionBusy} onAction={handleDemoAction} />
                      </td>
                      <td className="break-words px-3 py-3 align-top text-slate">
                        <MunicipioCell demo={demo} busy={actionBusy} onAction={handleDemoAction} />
                      </td>
                      <td className="break-words px-3 py-3 align-top text-slate">{demo.telefono ?? '—'}</td>
                      <td className="break-words px-3 py-3 align-top text-slate">{demo.whatsapp ?? '—'}</td>
                      <td className="break-words px-3 py-3 align-top text-slate">{demo.email ?? '—'}</td>
                      <td className="break-words px-3 py-3 align-top text-slate">
                        <a href={demo.sourceUrl} target="_blank" rel="noopener" className="break-all underline">
                          {demo.sourceUrl}
                        </a>
                      </td>
                      <td className="px-3 py-3 align-top">
                        <div className="flex flex-col items-start gap-1.5">
                          <ContactWhatsappButton demo={demo} busy={actionBusy} onAction={handleDemoAction} />
                          <button
                            type="button"
                            onClick={() => setDetailsSlug(demo.slug)}
                            className="font-medium text-jade underline"
                          >
                            Ver detalles
                          </button>
                          <a
                            href={`/demo/${demo.slug}`}
                            target="_blank"
                            rel="noopener"
                            className="text-slate underline decoration-dotted hover:text-jade"
                          >
                            Ver
                          </a>
                          <button
                            type="button"
                            onClick={() => handleRegenerate(demo.sourceUrl)}
                            disabled={regenerating === demo.sourceUrl}
                            className="text-slate underline decoration-dotted hover:text-jade disabled:opacity-50"
                          >
                            {regenerating === demo.sourceUrl ? 'Regenerando…' : 'Regenerar demo'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(demo.slug)}
                            disabled={deleting === demo.slug}
                            className="text-slate underline decoration-dotted hover:text-red-600 disabled:opacity-50"
                          >
                            {deleting === demo.slug ? 'Eliminando…' : 'Eliminar'}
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

      {detailsSlug && (
        <DetailsModal
          demo={demos.find((item) => item.slug === detailsSlug) ?? null}
          onClose={() => setDetailsSlug(null)}
          onAction={handleDemoAction}
        />
      )}
    </main>
  );
}

function ContactWhatsappButton({
  demo,
  busy,
  onAction,
}: {
  demo: ClinicDemo;
  busy: string | null;
  onAction: ImageAction;
}) {
  const [justContacted, setJustContacted] = useState(false);
  const demoUrl = `https://${brand.domain}/demo/${demo.slug}`;
  const waHref = whatsappHref(demo.whatsapp, saludoMsg(demo.nombre));
  const isBusy = busy === `${demo.slug}:mark-contacted`;

  async function handleClick() {
    if (!waHref) return;
    // El portapapeles exige que el documento tenga el foco: hay que copiar
    // ANTES de abrir la ventana de WhatsApp, que se lo roba.
    try {
      await navigator.clipboard.writeText(demoUrl);
    } catch {
      // El portapapeles puede fallar (permisos, contexto no seguro): no bloquea el flujo.
    }
    window.open(waHref, '_blank', 'noopener');
    if (!demo.contactedAt) onAction(demo.slug, 'mark-contacted');
    setJustContacted(true);
    setTimeout(() => setJustContacted(false), 1500);
  }

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={handleClick}
        disabled={!waHref || isBusy}
        title={waHref ? undefined : 'Esta clínica no tiene un número de WhatsApp guardado'}
        className="rounded-full bg-jade px-3 py-1.5 text-body-xs font-medium text-paper-warm disabled:opacity-40"
      >
        {justContacted ? 'Abierto y link copiado' : 'Contactar WhatsApp'}
      </button>
      {demo.contactedAt && !justContacted && (
        <Check size={16} strokeWidth={2} className="shrink-0 text-jade" aria-label="Clínica contactada" />
      )}
    </div>
  );
}

function CopyRow({ value, onCopied }: { value: string; onCopied?: () => void }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopied(true);
    onCopied?.();
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-ink/10 bg-paper p-4">
      <p className="whitespace-pre-wrap text-body-sm text-ink">{value}</p>
      <button
        type="button"
        onClick={handleCopy}
        disabled={!value}
        className="shrink-0 rounded-full border border-jade/30 px-4 py-1.5 text-body-xs font-medium text-jade transition-colors hover:bg-jade/5 disabled:opacity-40"
      >
        {copied ? 'Copiado' : 'Copiar'}
      </button>
    </div>
  );
}

function DetailsModal({
  demo,
  onClose,
  onAction,
}: {
  demo: ClinicDemo | null;
  onClose: () => void;
  onAction: ImageAction;
}) {
  const [msgCopied, setMsgCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const sent = Boolean(demo?.contactedAt) || (msgCopied && linkCopied);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!demo || demo.contactedAt || !(msgCopied && linkCopied)) return;
    onAction(demo.slug, 'mark-contacted');
  }, [demo, msgCopied, linkCopied, onAction]);

  if (!demo) return null;

  const demoUrl = `https://${brand.domain}/demo/${demo.slug}`;
  const saludo = saludoMsg(demo.nombre);
  const seguimiento = seguimientoMsg(demo.nombre);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-lg flex-col gap-5 rounded-2xl border border-ink/10 bg-paper-warm p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-body-md font-medium text-ink">{demo.nombre}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="text-slate hover:text-ink">
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-body-xs font-medium text-jade">Mensaje</p>
          <CopyRow value={saludo} onCopied={() => setMsgCopied(true)} />
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-body-xs font-medium text-jade">Link a la demo</p>
          <CopyRow value={demoUrl} onCopied={() => setLinkCopied(true)} />
        </div>

        <div className="flex flex-col gap-3 border-t border-ink/10 pt-5">
          <p className="text-body-md font-medium text-jade">Segunda interacción</p>
          <CopyRow value={seguimiento} />
          <CopyRow value={brand.calendlyUrl} />
        </div>

        {sent && (
          <div className="flex items-center gap-2 text-body-sm font-medium text-jade">
            <Check size={18} strokeWidth={1.5} />
            Interacción 1 enviada
          </div>
        )}
      </div>
    </div>
  );
}

function SortMenu({ rules, onChange }: { rules: SortRule[]; onChange: (rules: SortRule[]) => void }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const usedFields = new Set(rules.map((rule) => rule.field));
  const availableFields = (Object.keys(SORT_FIELD_LABELS) as SortField[]).filter((field) => !usedFields.has(field));

  function updateRule(index: number, patch: Partial<SortRule>) {
    onChange(rules.map((rule, i) => (i === index ? { ...rule, ...patch } : rule)));
  }

  function removeRule(index: number) {
    const next = rules.filter((_, i) => i !== index);
    onChange(next.length > 0 ? next : DEFAULT_SORT_RULES);
  }

  function addRule() {
    const field = availableFields[0];
    if (!field) return;
    onChange([...rules, { field, direction: 'asc' }]);
  }

  const summary =
    rules.length === 0 || (rules.length === 1 && rules[0].field === 'createdAt')
      ? 'Ordenar'
      : `Ordenar (${rules.map((rule) => SORT_FIELD_LABELS[rule.field]).join(' → ')})`;

  return (
    <div
      ref={containerRef}
      className="relative"
      onBlur={(event) => {
        if (!containerRef.current?.contains(event.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-1.5 rounded-full border border-ink/10 px-3 py-1.5 text-body-sm text-ink hover:border-jade/40"
      >
        {summary}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-20 mt-2 w-80 rounded-xl border border-ink/10 bg-paper-warm p-3 shadow-md">
          <div className="flex flex-col gap-2">
            {rules.map((rule, index) => (
              <div key={rule.field} className="flex items-center gap-2">
                <span className="text-body-xs text-slate">{index === 0 ? 'Ordenar por' : 'Después por'}</span>
                <select
                  value={rule.field}
                  onChange={(event) => updateRule(index, { field: event.target.value as SortField })}
                  className="flex-1 rounded-md border border-ink/10 bg-paper-warm px-2 py-1 text-body-sm text-ink outline-none focus:border-jade"
                >
                  <option value={rule.field}>{SORT_FIELD_LABELS[rule.field]}</option>
                  {availableFields.map((field) => (
                    <option key={field} value={field}>
                      {SORT_FIELD_LABELS[field]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => updateRule(index, { direction: rule.direction === 'asc' ? 'desc' : 'asc' })}
                  title={rule.direction === 'asc' ? 'Ascendente' : 'Descendente'}
                  className="rounded-md border border-ink/10 px-2 py-1 text-body-sm text-ink hover:border-jade/40"
                >
                  {rule.direction === 'asc' ? '↑' : '↓'}
                </button>
                <button
                  type="button"
                  onClick={() => removeRule(index)}
                  title="Quitar nivel"
                  className="rounded-md px-2 py-1 text-body-sm text-slate hover:text-red-600"
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          {availableFields.length > 0 && (
            <button
              type="button"
              onClick={addRule}
              className="mt-3 text-body-sm text-jade underline"
            >
              + Añadir otro nivel de orden
            </button>
          )}
        </div>
      )}
    </div>
  );
}

type ImageAction = (slug: string, action: string, extra?: { nombre?: string; municipio?: string }) => void;

function ImageMenuOption({
  label,
  onClick,
  busyLabel,
  danger,
}: {
  label: string;
  onClick: () => void;
  busyLabel: string | null;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={Boolean(busyLabel)}
      className={`whitespace-nowrap px-2 py-1 text-left text-body-xs disabled:opacity-50 ${
        danger ? 'text-slate hover:text-red-600' : 'text-slate hover:text-jade'
      }`}
    >
      {busyLabel ?? label}
    </button>
  );
}

function NombreCell({
  demo,
  busy,
  onAction,
}: {
  demo: ClinicDemo;
  busy: string | null;
  onAction: ImageAction;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(demo.nombre);
  const isBusy = busy === `${demo.slug}:rename`;

  useEffect(() => {
    if (!editing) setValue(demo.nombre);
  }, [demo.nombre, editing]);

  function save() {
    const trimmed = value.trim();
    if (trimmed && trimmed !== demo.nombre) {
      onAction(demo.slug, 'rename', { nombre: trimmed });
    }
    setEditing(false);
  }

  if (editing) {
    return (
      <input
        autoFocus
        type="text"
        value={value}
        disabled={isBusy}
        onChange={(event) => setValue(event.target.value)}
        onBlur={save}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            save();
          } else if (event.key === 'Escape') {
            setValue(demo.nombre);
            setEditing(false);
          }
        }}
        className="w-full rounded-md border border-jade/40 bg-paper-warm px-1.5 py-0.5 text-body-sm text-ink outline-none"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      disabled={isBusy}
      title="Editar nombre"
      className="w-full break-words rounded-md px-1.5 py-0.5 text-left hover:bg-ink/5 disabled:opacity-50"
    >
      {isBusy ? 'Guardando…' : demo.nombre}
    </button>
  );
}

function MunicipioCell({
  demo,
  busy,
  onAction,
}: {
  demo: ClinicDemo;
  busy: string | null;
  onAction: ImageAction;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(demo.municipio ?? '');
  const isBusy = busy === `${demo.slug}:set-municipio`;

  useEffect(() => {
    if (!editing) setValue(demo.municipio ?? '');
  }, [demo.municipio, editing]);

  function save() {
    const trimmed = value.trim();
    if (trimmed !== (demo.municipio ?? '')) {
      onAction(demo.slug, 'set-municipio', { municipio: trimmed });
    }
    setEditing(false);
  }

  if (editing) {
    return (
      <input
        autoFocus
        type="text"
        value={value}
        disabled={isBusy}
        onChange={(event) => setValue(event.target.value)}
        onBlur={save}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            save();
          } else if (event.key === 'Escape') {
            setValue(demo.municipio ?? '');
            setEditing(false);
          }
        }}
        className="w-full rounded-md border border-jade/40 bg-paper-warm px-1.5 py-0.5 text-body-sm text-ink outline-none"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      disabled={isBusy}
      title="Editar municipio"
      className="w-full break-words rounded-md px-1.5 py-0.5 text-left hover:bg-ink/5 disabled:opacity-50"
    >
      {isBusy ? 'Guardando…' : (demo.municipio ?? '—')}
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
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => setFailed(false), [demo.avatarUrl, version]);
  const hasAvatar = Boolean(demo.avatarUrl) && !failed;
  const busyLabel = (action: string, label: string) => (busy === `${demo.slug}:${action}` ? label : null);

  function runAction(action: string) {
    setMenuOpen(false);
    onAction(demo.slug, action);
  }

  return (
    <div
      ref={containerRef}
      className="relative inline-block"
      onBlur={(event) => {
        if (!containerRef.current?.contains(event.relatedTarget as Node)) setMenuOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setMenuOpen(false);
      }}
    >
      <button
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        title="Opciones de avatar"
        className="rounded-full"
      >
        {hasAvatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={version ? `${demo.avatarUrl}?v=${version}` : demo.avatarUrl}
            alt=""
            className="h-8 w-8 rounded-full border border-ink/10 object-contain"
            onError={() => setFailed(true)}
          />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-dashed border-ink/20 text-slate hover:border-jade/40">
            —
          </span>
        )}
      </button>

      {menuOpen && (
        <div className="absolute left-0 top-full z-20 mt-1 flex flex-col items-start rounded-lg border border-ink/10 bg-paper-warm py-1 shadow-md">
          {hasAvatar && (
            <ImageMenuOption
              label="Eliminar"
              busyLabel={busyLabel('delete-avatar', 'Eliminando…')}
              onClick={() => runAction('delete-avatar')}
              danger
            />
          )}
          {demo.logoUrl && (
            <ImageMenuOption
              label="Usar el logo"
              busyLabel={busyLabel('copy-logo-to-avatar', 'Copiando…')}
              onClick={() => runAction('copy-logo-to-avatar')}
            />
          )}
          {!hasAvatar && !demo.logoUrl && <span className="px-2 py-1 text-body-xs text-slate">Sin opciones</span>}
        </div>
      )}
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
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => setFailed(false), [demo.logoUrl, version]);
  const hasLogo = Boolean(demo.logoUrl) && !failed;
  const busyLabel = (action: string, label: string) => (busy === `${demo.slug}:${action}` ? label : null);

  function runAction(action: string) {
    setMenuOpen(false);
    onAction(demo.slug, action);
  }

  return (
    <div
      ref={containerRef}
      className="relative inline-block"
      onBlur={(event) => {
        if (!containerRef.current?.contains(event.relatedTarget as Node)) setMenuOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setMenuOpen(false);
      }}
    >
      <button type="button" onClick={() => setMenuOpen((open) => !open)} title="Opciones de logo">
        {hasLogo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={version ? `${demo.logoUrl}?v=${version}` : demo.logoUrl}
            alt=""
            className="h-8 max-w-[120px] border border-ink/10 object-contain"
            onError={() => setFailed(true)}
          />
        ) : (
          <span className="flex h-8 items-center justify-center rounded-md border border-dashed border-ink/20 px-3 text-slate hover:border-jade/40">
            —
          </span>
        )}
      </button>

      {menuOpen && (
        <div className="absolute left-0 top-full z-20 mt-1 flex flex-col items-start rounded-lg border border-ink/10 bg-paper-warm py-1 shadow-md">
          {hasLogo && (
            <ImageMenuOption
              label="Eliminar"
              busyLabel={busyLabel('delete-logo', 'Eliminando…')}
              onClick={() => runAction('delete-logo')}
              danger
            />
          )}
          {demo.avatarUrl && (
            <ImageMenuOption
              label="Usar el avatar"
              busyLabel={busyLabel('copy-avatar-to-logo', 'Copiando…')}
              onClick={() => runAction('copy-avatar-to-logo')}
            />
          )}
          {!hasLogo && !demo.avatarUrl && <span className="px-2 py-1 text-body-xs text-slate">Sin opciones</span>}
        </div>
      )}
    </div>
  );
}
