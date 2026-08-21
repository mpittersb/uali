import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type SectionProps = HTMLAttributes<HTMLElement> & {
  tone: 'light' | 'dark' | 'clinical' | 'sky';
};

// clinical y sky son tintas planas de fondo de sección (§7.1 LANDING-DENTAL.md):
// nunca se usan en texto, bordes ni iconos, así que su texto por defecto es ink.
const toneClasses: Record<SectionProps['tone'], string> = {
  light: 'bg-paper text-ink',
  dark: 'bg-ink text-paper',
  clinical: 'bg-clinical text-ink',
  sky: 'bg-sky text-ink',
};

/**
 * Controla exclusivamente el padding vertical y el par de colores (tone).
 * Nunca añade padding horizontal ni max-width: eso es responsabilidad de Container,
 * que se usa dentro. Así ningún elemento recibe padding en el mismo eje desde dos
 * componentes distintos y no hay riesgo de que una utilidad anule a la otra.
 */
export function Section({ tone, className, children, ...props }: SectionProps) {
  return (
    <section className={cn('py-[72px] sm:py-[120px]', toneClasses[tone], className)} {...props}>
      {children}
    </section>
  );
}
