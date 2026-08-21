import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Tone = 'light' | 'dark';

type EyebrowProps = HTMLAttributes<HTMLParagraphElement> & {
  tone?: Tone;
};

// El jade como texto da ~4.4:1 sobre paper y ~3.7:1 sobre ink: no llega a AA
// (4.5:1) para texto normal. Se usa solo en el punto decorativo (necesita 3:1)
// y el texto toma el color secundario del tone, ya validado en otros componentes.
const textClasses: Record<Tone, string> = {
  light: 'text-slate',
  dark: 'text-paper/70',
};

export function Eyebrow({ tone = 'light', className, children, ...props }: EyebrowProps) {
  return (
    <p
      className={cn(
        'flex items-center gap-2 font-mono text-mono-sm uppercase',
        textClasses[tone],
        className,
      )}
      {...props}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-jade" aria-hidden="true" />
      {children}
    </p>
  );
}
