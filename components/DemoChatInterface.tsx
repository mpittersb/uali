'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ChatThread, TypingIndicator, type ChatMessage } from '@/components/ChatThread';
import { WhatsAppHeader } from '@/components/WhatsAppHeader';
import { brand } from '@/config/brand';
import { track } from '@/lib/analytics';
import { cn } from '@/lib/cn';

// Cada cuántos mensajes del paciente (sin CTA de por medio) se recuerda la
// llamada. Se repite a este ritmo durante toda la conversación: si el
// paciente sigue charlando sin reservar, vuelve a aparecer.
const CTA_EVERY_N_MESSAGES = 3;

const STARTER_CHIPS = [
  { label: 'Primera visita', texto: 'Quiero pedir una primera visita' },
  { label: 'Cambiar una cita', texto: 'Quiero cambiar mi cita' },
  { label: 'Preguntar por mi seguro', texto: '¿Trabajáis con mi seguro?' },
] as const;

const CTA_TEXTO = 'Así es como funcionaría tu agente. Puedes seguir escribiéndome, o';
const CTA_LABEL = 'reservar una llamada';
const CTA_SUFFIX = 'y te explicamos cómo lo montaríamos para tu clínica.';

function nowLabel(): string {
  return new Intl.DateTimeFormat('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Madrid',
  }).format(new Date());
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Cuanto más largo el mensaje, más tarda en "escribirse": simula el tiempo real de tecleo.
function typingDelayFor(texto: string): number {
  return Math.min(500 + texto.length * 18, 2400);
}

export function DemoChatInterface({
  slug,
  nombre,
  avatarUrl,
  endpoint,
  saludo,
}: {
  slug: string;
  nombre: string;
  avatarUrl?: string;
  /** Por defecto `/api/demo/${slug}/chat`. El hero apunta a `/api/hero-demo/chat`, que usa el mismo agente sobre una clínica ficticia en vez del store de demos reales. */
  endpoint?: string;
  /** Frase de presentación, antes de "Puedes pedirme...". Por defecto `el agente de WhatsApp de ${nombre}`. */
  saludo?: string;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      autor: 'clinica',
      texto: `Hola, soy ${saludo ?? `el agente de WhatsApp de ${nombre}`}. Puedes pedirme una primera visita, cambiar o anular una cita, o preguntarme sobre la cobertura de tu seguro.`,
      hora: nowLabel(),
      estado: 'leido',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  // Mensajes del paciente desde el último CTA mostrado: se resetea cada vez
  // que aparece, para que el recordatorio se repita a un ritmo constante.
  const [messagesSinceCta, setMessagesSinceCta] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages, sending]);

  async function sendMessage(texto: string) {
    if (!texto || sending) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { autor: 'paciente', texto, hora: nowLabel(), estado: 'leido' },
    ];
    setMessages(nextMessages);
    setInput('');
    setSending(true);

    const startedAt = Date.now();
    const nextMessagesSinceCta = messagesSinceCta + 1;
    setMessagesSinceCta(nextMessagesSinceCta);

    try {
      const response = await fetch(endpoint ?? `/api/demo/${slug}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages }),
        // Margen sobre el timeout del propio LLM (lib/llm/client.ts) para que el
        // chat nunca se quede en "escribiendo…" de forma indefinida.
        signal: AbortSignal.timeout(25_000),
      });

      if (!response.ok) throw new Error('respuesta no ok');
      const data = (await response.json()) as { message: ChatMessage };

      const elapsed = Date.now() - startedAt;
      await sleep(Math.max(typingDelayFor(data.message.texto) - elapsed, 300));

      setMessages((current) => [...current, data.message]);

      if (nextMessagesSinceCta % CTA_EVERY_N_MESSAGES === 0) {
        await sleep(typingDelayFor(CTA_TEXTO));
        setMessages((current) => [
          ...current,
          {
            autor: 'clinica' as const,
            texto: CTA_TEXTO,
            hora: nowLabel(),
            estado: 'leido' as const,
            cta: { label: CTA_LABEL, href: brand.calendlyUrl, suffix: CTA_SUFFIX },
          },
        ]);
        setMessagesSinceCta(0);
      }
    } catch {
      await sleep(Math.max(typingDelayFor('') - (Date.now() - startedAt), 300));
      setMessages((current) => [
        ...current,
        {
          autor: 'clinica',
          texto: 'Ahora mismo no puedo responder. Inténtalo de nuevo en un momento.',
          hora: nowLabel(),
          estado: 'leido',
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    sendMessage(input.trim());
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-clinical">
      <WhatsAppHeader nombre={nombre} avatarUrl={avatarUrl} subtitulo="Agente de WhatsApp" />

      <div ref={scrollRef} className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-5">
        <ChatThread
          messages={messages}
          escribiendo={false}
          tone="light"
          className="max-w-full"
          messageGap="1rem"
          onCtaClick={() => track('calendly_click', { source: 'demo', slug })}
        />

        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2">
            {STARTER_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                disabled={sending}
                onClick={() => sendMessage(chip.texto)}
                className="rounded-full border border-jade/30 bg-paper-warm px-4 py-2 text-body-xs text-jade transition-colors hover:border-jade disabled:cursor-not-allowed disabled:opacity-60"
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}

        {sending && <TypingIndicator visible tone="light" />}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-2 border-t border-ink/10 bg-paper px-3 py-3"
      >
        <input
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Escribe como si fueras un paciente…"
          // 16px exactos: por debajo, iOS Safari hace zoom y reposiciona el
          // viewport al enfocar el input. text-body-sm (14px) lo dispara.
          className="flex-1 rounded-full border border-ink/10 bg-paper-warm px-4 py-3 text-[16px] text-ink outline-none focus:border-jade"
          disabled={sending}
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className={cn(
            'shrink-0 rounded-full bg-jade px-5 py-3 text-body-sm font-medium text-paper-warm transition-opacity',
            (sending || !input.trim()) && 'opacity-50',
          )}
        >
          Enviar
        </button>
      </form>
    </div>
  );
}
