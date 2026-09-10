'use client';

import { useId } from 'react';

type StepperProps = {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  className?: string;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Tarjeta con número editable por teclado y botones de +/- para ajustarlo a
 * saltos fijos, sin depender del arrastre fino de un slider.
 */
export function Stepper({ label, min, max, step, value, onChange, className }: StepperProps) {
  const id = useId();

  return (
    <div
      className={`flex flex-col rounded-2xl border border-ink/10 bg-paper-warm p-6 ${className ?? ''}`}
    >
      <label htmlFor={id} className="text-body-sm text-slate">
        {label}
      </label>
      <div className="flex flex-1 items-center justify-center gap-4 py-4">
        <button
          type="button"
          aria-label="Restar"
          onClick={() => onChange(clamp(value - step, min, max))}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-jade focus-visible:border-jade"
        >
          −
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => {
            const parsed = Number(event.target.value);
            if (!Number.isNaN(parsed)) {
              onChange(clamp(parsed, min, max));
            }
          }}
          className="w-full min-w-0 flex-1 bg-transparent text-center text-display-xl text-jade [appearance:textfield] focus-visible:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <button
          type="button"
          aria-label="Sumar"
          onClick={() => onChange(clamp(value + step, min, max))}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-jade focus-visible:border-jade"
        >
          +
        </button>
      </div>
    </div>
  );
}
