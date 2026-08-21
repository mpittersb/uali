import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  /** narrow: para bloques de lectura (texto legal, artículos). default: ancho estándar de sección. */
  size?: 'default' | 'narrow';
};

/**
 * Controla exclusivamente el ancho máximo y el padding horizontal.
 * Nunca añade padding vertical: eso es responsabilidad de Section.
 */
export function Container({ size = 'default', className, children, ...props }: ContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-6 sm:px-8',
        size === 'narrow' ? 'max-w-2xl' : 'max-w-[1200px]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
