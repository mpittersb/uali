'use client';

import { useEffect, useRef, useState } from 'react';
import { ChatBubble, TypingIndicator, usePrefersReducedMotion } from '@/components/ChatThread';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { createScriptedAgentReply } from '@/lib/hero-demo';
import type { DemoChip, DemoMessage, HeroDemoContent } from '@/content/landing-dental';

type HeroDemoProps = {
  content: HeroDemoContent;
  ctaLabel: string;
  ctaHref: string;
  className?: string;
};

/**
 * Demo guionizada del hero (§8.1). Sin backend: cada chip reproduce su rama
 * fija con retardos realistas. El campo de texto libre nunca se activa —
 * un agente falso que "entiende" cualquier cosa escrita hace más daño que
 * no tenerlo.
 */
export function HeroDemo({ content, ctaLabel, ctaHref, className }: HeroDemoProps) {
  const reducedMotion = usePrefersReducedMotion();
  const playbackId = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [activeChipId, setActiveChipId] = useState<string | null>(null);
  const [messages, setMessages] = useState<DemoMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasFinishedAny, setHasFinishedAny] = useState(false);

  // Sincroniza el scroll del hilo con el DOM cada vez que crece: sin esto,
  // los mensajes nuevos se revelan por debajo del recorte del widget.
  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [messages, isTyping, reducedMotion]);

  async function playBranch(chip: DemoChip) {
    const id = ++playbackId.current;
    setActiveChipId(chip.id);
    setMessages([]);
    setIsTyping(false);

    if (reducedMotion) {
      setMessages(chip.mensajes);
      setHasFinishedAny(true);
      return;
    }

    setIsPlaying(true);
    const getAgentReply = createScriptedAgentReply(chip);
    let current: DemoMessage[] = [];

    while (current.length < chip.mensajes.length) {
      if (playbackId.current !== id) return;
      const upcoming = chip.mensajes[current.length];
      const isFirstMessage = current.length === 0;
      if (upcoming.autor === 'clinica') setIsTyping(true);

      // El primer mensaje repite la pregunta del chip que el paciente ya
      // pulsó: se muestra casi al instante en vez de esperar el retardo de
      // "respuesta del agente", que solo aplica a partir de aquí.
      const next = isFirstMessage
        ? await new Promise<DemoMessage>((resolve) => setTimeout(() => resolve(upcoming), 150))
        : await getAgentReply(current);
      if (playbackId.current !== id) return;
      setIsTyping(false);
      if (!next) break;

      current = [...current, next];
      setMessages(current);
    }

    if (playbackId.current === id) {
      setIsPlaying(false);
      setHasFinishedAny(true);
    }
  }

  return (
    <div
      className={cn(
        'flex h-[420px] w-full max-w-md flex-col rounded-2xl border border-ink/10 bg-paper-warm p-5 shadow-sm lg:h-[480px]',
        className,
      )}
    >
      <p className="shrink-0 font-mono text-mono-sm uppercase text-slate">
        Ejemplo · {content.clinicaFicticia}
      </p>

      <div ref={scrollRef} className="mt-4 flex flex-1 flex-col overflow-y-auto">
        {messages.length === 0 && (
          <p className="my-auto text-center text-body-sm text-slate">
            Elige una pregunta para ver cómo responde.
          </p>
        )}
        {messages.map((message, index) => {
          const previous = messages[index - 1];
          const next = messages[index + 1];
          const showMeta = !next || next.autor !== message.autor || next.hora !== message.hora;
          const grouped = previous && previous.autor === message.autor && previous.hora === message.hora;

          return (
            <ChatBubble
              key={`${activeChipId}-${index}`}
              message={message}
              tone="light"
              showMeta={showMeta}
              className="animate-[message-in_400ms_ease-out_both]"
              style={index === 0 ? undefined : { marginTop: grouped ? '0.5rem' : '1rem' }}
            />
          );
        })}
        {isTyping && (
          <TypingIndicator visible tone="light" style={messages.length > 0 ? { marginTop: '1rem' } : undefined} />
        )}
      </div>

      <div className="mt-4 flex shrink-0 flex-wrap gap-2">
        {content.chips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            disabled={isPlaying}
            onClick={() => playBranch(chip)}
            className={cn(
              'rounded-full border px-4 py-2 text-body-xs transition-colors disabled:cursor-not-allowed disabled:opacity-60',
              activeChipId === chip.id
                ? 'border-jade bg-jade/10 text-jade'
                : 'border-ink/15 text-ink hover:border-ink/30',
            )}
          >
            {chip.pregunta}
          </button>
        ))}
      </div>

      <div className="mt-4 shrink-0">
        {hasFinishedAny ? (
          <div>
            <p className="text-body-xs text-slate">{content.ctaBridgeCopy}</p>
            <div className="mt-3">
              <Button href={ctaHref} variant="primary" tone="light">
                {ctaLabel}
              </Button>
            </div>
          </div>
        ) : (
          <input
            type="text"
            disabled
            placeholder={content.inputPlaceholderDisabled}
            className="w-full rounded-xl border border-ink/15 bg-paper px-4 py-3 text-body-sm text-ink placeholder:text-slate/70 disabled:cursor-not-allowed"
          />
        )}
      </div>
    </div>
  );
}
