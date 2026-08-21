import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type AccordionItemData = {
  id: string;
  pregunta: string;
  respuesta: ReactNode;
};

type AccordionProps = {
  items: AccordionItemData[];
  tone?: 'light' | 'dark';
  className?: string;
};

const toneClasses: Record<NonNullable<AccordionProps['tone']>, string> = {
  light: 'divide-ink/10',
  dark: 'divide-paper/10',
};

// text-slate da ~3.2:1 sobre fondo ink (falla AA 4.5:1 para texto normal),
// por eso en dark usamos paper a opacidad reducida en su lugar.
const answerTextClasses: Record<NonNullable<AccordionProps['tone']>, string> = {
  light: 'text-slate',
  dark: 'text-paper/70',
};

/**
 * Usa <details>/<summary> nativos: foco, teclado y semántica de disclosure
 * vienen gratis del navegador, sin JS ni aria-* manual.
 */
export function Accordion({ items, tone = 'light', className }: AccordionProps) {
  return (
    <div className={cn('divide-y', toneClasses[tone], className)}>
      {items.map((item) => (
        <details key={item.id} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-display-xs marker:content-none [&::-webkit-details-marker]:hidden">
            {item.pregunta}
            <svg
              className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 6l4 4 4-4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </summary>
          <div className={cn('pt-3 text-body-md', answerTextClasses[tone])}>
            {item.respuesta}
          </div>
        </details>
      ))}
    </div>
  );
}
