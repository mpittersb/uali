'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CheckCheck } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ChatMessageEstado = 'enviado' | 'entregado' | 'leido';

export type ChatMessage = {
  autor: 'paciente' | 'clinica';
  texto: string;
  hora: string;
  estado?: ChatMessageEstado;
  /** Enlace en línea, subrayado, tras el texto de la burbuja (p. ej. "Reserva una llamada"). No es un botón aparte. `suffix` continúa la frase después del enlace. */
  cta?: { label: string; href: string; suffix?: string };
};

export type Tone = 'light' | 'dark';

type ChatThreadProps = {
  messages: ChatMessage[];
  /** Muestra el indicador "escribiendo…" tras el último mensaje. */
  escribiendo?: boolean;
  /** Debe coincidir con el tone de la Section donde vive: cambia el color del texto secundario para mantener contraste AA. */
  tone?: Tone;
  className?: string;
  /** Se dispara al pulsar el enlace en línea de un mensaje con `cta`. */
  onCtaClick?: () => void;
  /** Separación vertical entre mensajes de autores/minutos distintos. Entre mensajes agrupados (mismo autor y minuto, sin hora intermedia) se usa la mitad. */
  messageGap?: string;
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
    <CheckCheck
      className={cn('h-3 w-3', leido ? 'text-jade' : 'text-slate')}
      strokeWidth={1.75}
      aria-hidden="true"
    />
  );
}

export function TypingIndicator({
  visible,
  delayMs = 0,
  tone = 'light',
  style,
}: {
  visible: boolean;
  delayMs?: number;
  tone?: Tone;
  style?: CSSProperties;
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 self-start font-mono text-mono-sm transition-all duration-500 ease-out',
        mutedTextClasses[tone],
        visible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
      )}
      style={{ ...style, transitionDelay: `${delayMs}ms` }}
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
  /** Se dispara al pulsar el enlace de `message.cta`, además de navegar. */
  onCtaClick?: () => void;
  /** Oculta la hora/doble check: se pasa false cuando el siguiente mensaje es del mismo autor y minuto. */
  showMeta?: boolean;
};

/**
 * Una burbuja + su etiqueta (autor, hora, doble check). Sin animación propia:
 * quien la usa decide cómo aparece (scroll-reveal en ChatThread, entrada
 * escalonada en HeroDemo) pasando className/style.
 */
export function ChatBubble({
  message,
  tone = 'light',
  className,
  style,
  onCtaClick,
  showMeta = true,
}: ChatBubbleProps) {
  const isPaciente = message.autor === 'paciente';
  const estado = message.estado ?? 'leido';

  return (
    <div
      className={cn('flex flex-col gap-1', isPaciente ? 'items-end' : 'items-start', className)}
      style={style}
    >
      <p
        className={cn(
          'max-w-[85%] rounded-2xl px-4 py-3 text-body-sm leading-relaxed',
          isPaciente ? 'bg-jade text-paper-warm' : 'border border-ink/10 bg-paper-warm text-ink',
        )}
      >
        {message.texto}
        {message.cta && (
          <>
            {' '}
            <a
              href={message.cta.href}
              target="_blank"
              rel="noopener"
              onClick={onCtaClick}
              className="font-medium underline underline-offset-2 hover:text-jade"
            >
              {message.cta.label}
            </a>
            {message.cta.suffix && <> {message.cta.suffix}</>}
          </>
        )}
      </p>
      {showMeta && (
        <span
          className={cn('flex items-center gap-1 px-1 font-mono text-mono-xs', mutedTextClasses[tone])}
        >
          {message.hora}
          {isPaciente && <DoubleCheck leido={estado === 'leido'} />}
        </span>
      )}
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
  onCtaClick,
  messageGap = '1.25rem',
}: ChatThreadProps) {
  const reducedMotion = usePrefersReducedMotion();
  const { ref, inView } = useInViewOnce<HTMLDivElement>(reducedMotion);
  const staggerMs = reducedMotion ? 0 : 120;

  return (
    <div ref={ref} className={cn('flex w-full max-w-md flex-col', className)}>
      {messages.map((message, index) => {
        const previous = messages[index - 1];
        const next = messages[index + 1];
        const showMeta = !next || next.autor !== message.autor || next.hora !== message.hora;
        const grouped = previous && previous.autor === message.autor && previous.hora === message.hora;

        return (
          <ChatBubble
            key={`${message.hora}-${index}`}
            message={message}
            tone={tone}
            onCtaClick={onCtaClick}
            showMeta={showMeta}
            className={cn(
              'transition-all duration-500 ease-out',
              inView ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
            )}
            style={{
              transitionDelay: `${index * staggerMs}ms`,
              marginTop: index === 0 ? undefined : grouped ? `calc(${messageGap} / 2)` : messageGap,
            }}
          />
        );
      })}
      {escribiendo && (
        <TypingIndicator
          visible={inView}
          delayMs={messages.length * staggerMs}
          tone={tone}
          style={messages.length > 0 ? { marginTop: messageGap } : undefined}
        />
      )}
    </div>
  );
}
