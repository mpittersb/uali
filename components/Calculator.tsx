'use client';

import { useEffect, useState } from 'react';
import { Stepper } from '@/components/ui/Stepper';
import { track } from '@/lib/analytics';
import type { CalculatorContent } from '@/content/landing-dental';

type CalculatorProps = {
  content: CalculatorContent;
};

const WEEKS_PER_MONTH = 52 / 12;

const euroFormatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

export function Calculator({ content }: CalculatorProps) {
  const [weeklyMissed, setWeeklyMissed] = useState(content.weeklyMissedMessages.default);
  const [avgPatientValue, setAvgPatientValue] = useState(content.avgPatientValue.default);

  const monthlyMissed = weeklyMissed * WEEKS_PER_MONTH;
  const eurosLostPerMonth = monthlyMissed * avgPatientValue;
  const eurosLostPerYear = eurosLostPerMonth * 12;

  // Trackea el uso una vez que el visitante deja de tocar los controles, no
  // en cada pulsación: así no se inunda el evento mientras ajusta el valor.
  useEffect(() => {
    const timeout = setTimeout(() => {
      track('calculadora_uso', {
        weeklyMissed,
        avgPatientValue,
      });
    }, 600);
    return () => clearTimeout(timeout);
  }, [weeklyMissed, avgPatientValue]);

  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
      <Stepper
        label={content.weeklyMissedMessages.label}
        min={content.weeklyMissedMessages.min}
        max={content.weeklyMissedMessages.max}
        step={content.weeklyMissedMessages.step}
        value={weeklyMissed}
        onChange={setWeeklyMissed}
      />
      <Stepper
        label={content.avgPatientValue.label}
        min={content.avgPatientValue.min}
        max={content.avgPatientValue.max}
        step={content.avgPatientValue.step}
        value={avgPatientValue}
        onChange={setAvgPatientValue}
      />

      <div className="flex flex-col justify-center rounded-2xl border border-ink/10 bg-paper-warm p-8 sm:col-span-2 lg:col-span-2">
        <div className="flex flex-col gap-6">
          <div>
            <p className="font-mono text-mono-sm uppercase text-slate">Ingresos perdidos al mes</p>
            <p className="mt-1 text-display-lg text-ink">{euroFormatter.format(eurosLostPerMonth)}</p>
          </div>
          <div>
            <p className="font-mono text-mono-sm uppercase text-slate">Ingresos perdidos al año</p>
            <p className="mt-1 text-display-lg text-ink">{euroFormatter.format(eurosLostPerYear)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
