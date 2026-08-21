'use client';

import { useId } from 'react';
import { cn } from '@/lib/cn';

type SliderProps = {
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
  /** Sufijo del valor mostrado junto a la etiqueta, p. ej. "mensajes" o "de cada 10". */
  valueSuffix?: string;
  className?: string;
};

/**
 * Input range nativo (teclado y accesibilidad gratis) con la barra de
 * relleno pintada aparte, reutilizando el mismo patrón de "pista + relleno"
 * que la barra de progreso del formulario en vez de pelear con los
 * pseudo-elementos de cada navegador.
 */
export function Slider({ label, min, max, value, onChange, valueSuffix, className }: SliderProps) {
  const id = useId();
  const percent = ((value - min) / (max - min)) * 100;

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-body-sm text-ink">
          {label}
        </label>
        <span className="shrink-0 font-mono text-mono-md text-jade">
          {value}
          {valueSuffix ? ` ${valueSuffix}` : ''}
        </span>
      </div>
      <div className="relative mt-3 flex h-6 items-center">
        <div className="pointer-events-none absolute inset-x-0 h-1.5 rounded-full bg-ink/10" />
        <div
          className="pointer-events-none absolute h-1.5 rounded-full bg-jade"
          style={{ width: `${percent}%` }}
        />
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          className={cn(
            'relative h-6 w-full cursor-pointer appearance-none bg-transparent',
            '[&::-webkit-slider-runnable-track]:h-6 [&::-webkit-slider-runnable-track]:bg-transparent',
            '[&::-moz-range-track]:h-6 [&::-moz-range-track]:bg-transparent',
            '[&::-webkit-slider-thumb]:mt-[-7px] [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-paper-warm [&::-webkit-slider-thumb]:bg-jade [&::-webkit-slider-thumb]:shadow-sm',
            '[&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-paper-warm [&::-moz-range-thumb]:bg-jade [&::-moz-range-thumb]:shadow-sm',
          )}
        />
      </div>
    </div>
  );
}
