import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type PhoneFrameProps = {
  children: ReactNode;
  className?: string;
  /**
   * Mantiene la carcasa también por debajo de 480px. Uso: el hero, donde el
   * móvil es una demo ilustrativa dentro de la página (no la experiencia
   * real a pantalla completa que simula la demo de `/demo/[slug]`).
   */
  alwaysFramed?: boolean;
};

/**
 * Por encima de 480px (ancho natural del hilo de conversación) envuelve el
 * contenido en una carcasa de móvil. Por debajo no se renderiza: el
 * contenido pasa a ocupar la pantalla entera, que es la experiencia real que
 * se está simulando (§ver CLAUDE.md, un solo canal: WhatsApp). Con
 * `alwaysFramed`, la carcasa se mantiene en todos los anchos, pero por debajo
 * de `sm` ocupa todo el ancho disponible del contenedor (sin `max-w`): en
 * móvil no tiene sentido dejar aire a los lados de un widget que ya es la
 * pieza visual principal del hero.
 */
export function PhoneFrame({ children, className, alwaysFramed = false }: PhoneFrameProps) {
  return (
    <div
      className={cn(
        'relative flex flex-col overflow-hidden bg-paper',
        alwaysFramed
          ? 'h-[480px] w-full rounded-[2.25rem] border-[8px] border-ink shadow-2xl sm:h-[540px] sm:max-w-[300px] sm:rounded-[2.5rem] sm:border-[9px] lg:h-[600px] lg:max-w-[330px] lg:rounded-[2.75rem] lg:border-[10px]'
          : 'h-dvh w-full min-[480px]:h-auto min-[480px]:min-h-[600px] min-[480px]:w-[390px] min-[480px]:flex-1 min-[480px]:rounded-[2.75rem] min-[480px]:border-[10px] min-[480px]:border-ink min-[480px]:shadow-2xl',
        className,
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
