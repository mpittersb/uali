import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type SectionProps = HTMLAttributes<HTMLElement> & {
  tone: 'light' | 'dark';
};

const toneClasses: Record<SectionProps['tone'], string> = {
  light: 'bg-paper text-ink',
  dark: 'bg-ink text-paper',
};

/**
 * Controla exclusivamente el padding vertical y el par de colores (tone).
 * Nunca añade padding horizontal ni max-width: eso es responsabilidad de Container,
 * que se usa dentro. Así ningún elemento recibe padding en el mismo eje desde dos
 * componentes distintos y no hay riesgo de que una utilidad anule a la otra.
 */
export function Section({ tone, className, children, ...props }: SectionProps) {
  return (
    <section className={cn('py-20 sm:py-28', toneClasses[tone], className)} {...props}>
      {children}
    </section>
  );
}
