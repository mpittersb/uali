'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';

export type ChatMessageEstado = 'enviado' | 'entregado' | 'leido';

export type ChatMessage = {
  autor: 'paciente' | 'clinica';
  texto: string;
  hora: string;
  estado?: ChatMessageEstado;
};

export type Tone = 'light' | 'dark';

type ChatThreadProps = {
  messages: ChatMessage[];
  /** Muestra el indicador "escribiendo…" tras el último mensaje. */
  escribiendo?: boolean;
  /** Debe coincidir con el tone de la Section donde vive: cambia el color del texto secundario para mantener contraste AA. */
  tone?: Tone;
  className?: string;
};

// text-slate da ~3.2:1 sobre fondo ink (falla AA 4.5:1 para texto normal).
// En dark usamos paper a opacidad reducida, que sobre ink da >8:1.
const mutedTextClasses: Record<Tone, string> = {
  light: 'text-slate',
  dark: 'text-paper/70',
};

const dotClasses: Record<Tone, string> = {
  light: 'bg-slate/70',
  dark: 'bg-paper/60',
};

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const listener = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener('change', listener);
    return () => query.removeEventListener('change', listener);
  }, []);

  return reduced;
}

function useInViewOnce<T extends HTMLElement>(reducedMotion: boolean) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setInView(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return { ref, inView };
}

function DoubleCheck({ leido }: { leido: boolean }) {
  return (
    <svg
      className={cn('h-3.5 w-3.5', leido ? 'text-jade' : 'text-slate')}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M1 8.5l2.5 2.5L8 6"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.5 8.5L8 11 14 4.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TypingIndicator({
  visible,
  delayMs = 0,
  tone = 'light',
}: {
  visible: boolean;
  delayMs?: number;
  tone?: Tone;
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 self-end font-mono text-mono-sm transition-all duration-500 ease-out',
        mutedTextClasses[tone],
        visible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
      )}
      style={{ transitionDelay: `${delayMs}ms` }}
      aria-live="polite"
    >
      <span className="flex items-center gap-1">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className={cn('h-1.5 w-1.5 animate-bounce rounded-full', dotClasses[tone])}
            style={{ animationDelay: `${dot * 150}ms` }}
          />
        ))}
      </span>
      escribiendo…
    </div>
  );
}

type ChatBubbleProps = {
  message: ChatMessage;
  tone?: Tone;
  className?: string;
  style?: CSSProperties;
};

/**
 * Una burbuja + su etiqueta (autor, hora, doble check). Sin animación propia:
 * quien la usa decide cómo aparece (scroll-reveal en ChatThread, entrada
 * escalonada en HeroDemo) pasando className/style.
 */
export function ChatBubble({ message, tone = 'light', className, style }: ChatBubbleProps) {
  const isClinica = message.autor === 'clinica';
  const estado = message.estado ?? 'leido';

  return (
    <div
      className={cn('flex flex-col gap-1.5', isClinica ? 'items-end' : 'items-start', className)}
      style={style}
    >
      <span
        className={cn(
          'flex items-center gap-1.5 px-1 font-mono text-mono-sm uppercase',
          mutedTextClasses[tone],
        )}
      >
        {isClinica ? 'Clínica' : 'Paciente'} · {message.hora}
        {isClinica && <DoubleCheck leido={estado === 'leido'} />}
      </span>
      <p
        className={cn(
          'max-w-[85%] rounded-2xl px-4 py-3 text-body-sm leading-relaxed',
          isClinica ? 'bg-jade text-paper-warm' : 'border border-ink/10 bg-paper-warm text-ink',
        )}
      >
        {message.texto}
      </p>
    </div>
  );
}

/**
 * Componente firma del proyecto: una conversación de WhatsApp en CSS puro.
 * Sin marco de app, sin verde de WhatsApp: burbujas flotando sobre el fondo
 * de la Section (clara u oscura), con aparición escalonada al entrar en
 * viewport. Con prefers-reduced-motion, todo se muestra visible de inmediato.
 */
export function ChatThread({
  messages,
  escribiendo = true,
  tone = 'light',
  className,
}: ChatThreadProps) {
  const reducedMotion = usePrefersReducedMotion();
  const { ref, inView } = useInViewOnce<HTMLDivElement>(reducedMotion);
  const staggerMs = reducedMotion ? 0 : 120;

  return (
    <div ref={ref} className={cn('flex w-full max-w-md flex-col gap-5', className)}>
      {messages.map((message, index) => (
        <ChatBubble
          key={`${message.hora}-${index}`}
          message={message}
          tone={tone}
          className={cn(
            'transition-all duration-500 ease-out',
            inView ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
          )}
          style={{ transitionDelay: `${index * staggerMs}ms` }}
        />
      ))}
      {escribiendo && (
        <TypingIndicator visible={inView} delayMs={messages.length * staggerMs} tone={tone} />
      )}
    </div>
  );
}
