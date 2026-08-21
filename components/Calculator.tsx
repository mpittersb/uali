'use client';

import { useEffect, useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { Button } from '@/components/ui/Button';
import { track } from '@/lib/analytics';
import type { CalculatorContent } from '@/content/landing-dental';

type CalculatorProps = {
  content: CalculatorContent;
  ctaLabel: string;
  ctaHref: string;
};

const WEEKS_PER_MONTH = 52 / 12;

const euroFormatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

export function Calculator({ content, ctaLabel, ctaHref }: CalculatorProps) {
  const [weeklyMissed, setWeeklyMissed] = useState(content.weeklyMissedMessages.default);
  const [lostOutOfTen, setLostOutOfTen] = useState(content.lostOutOfTen.default);
  const [avgPatientValue, setAvgPatientValue] = useState<number>(content.avgPatientValue.default);
  const [conversionRate, setConversionRate] = useState(content.chatToVisitConversionRate.default);

  const monthlyMissed = weeklyMissed * WEEKS_PER_MONTH;
  const lostPatientsPerMonth = monthlyMissed * (lostOutOfTen / 10);
  const eurosLostPerMonth = lostPatientsPerMonth * avgPatientValue;
  const realFirstVisits = lostPatientsPerMonth * (conversionRate / 10);

  // Trackea el uso una vez que el visitante deja de tocar los controles, no
  // en cada tick del slider: así no se inunda el evento mientras arrastra.
  useEffect(() => {
    const timeout = setTimeout(() => {
      track('calculadora_uso', {
        weeklyMissed,
        lostOutOfTen,
        avgPatientValue,
        conversionRate,
      });
    }, 600);
    return () => clearTimeout(timeout);
  }, [weeklyMissed, lostOutOfTen, avgPatientValue, conversionRate]);

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="flex flex-col gap-8">
        <Slider
          label={content.weeklyMissedMessages.label}
          min={content.weeklyMissedMessages.min}
          max={content.weeklyMissedMessages.max}
          value={weeklyMissed}
          onChange={setWeeklyMissed}
        />
        <Slider
          label={content.lostOutOfTen.label}
          min={content.lostOutOfTen.min}
          max={content.lostOutOfTen.max}
          value={lostOutOfTen}
          onChange={setLostOutOfTen}
          valueSuffix="de cada 10"
        />
        <Slider
          label={content.chatToVisitConversionRate.label}
          min={content.chatToVisitConversionRate.min}
          max={content.chatToVisitConversionRate.max}
          value={conversionRate}
          onChange={setConversionRate}
          valueSuffix="de cada 10"
        />
        <div>
          <label htmlFor="avg-patient-value" className="text-body-sm text-ink">
            {content.avgPatientValue.label}
          </label>
          <div className="relative mt-2">
            <input
              id="avg-patient-value"
              type="number"
              inputMode="numeric"
              min={content.avgPatientValue.min}
              value={avgPatientValue}
              onChange={(event) => setAvgPatientValue(Math.max(0, Number(event.target.value)))}
              placeholder="0"
              className="w-full rounded-xl border border-ink/15 bg-paper-warm px-4 py-3 pr-10 text-body-md text-ink placeholder:text-slate/70 focus-visible:border-jade"
            />
            <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-body-md text-slate">
              €
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-center rounded-2xl border border-ink/10 bg-paper-warm p-8">
        <div className="flex flex-col gap-6">
          <div>
            <p className="font-mono text-mono-sm uppercase text-slate">Pacientes potenciales perdidos al mes</p>
            <p className="mt-1 text-display-lg text-ink">{Math.round(lostPatientsPerMonth)}</p>
          </div>
          <div>
            <p className="font-mono text-mono-sm uppercase text-slate">Estimación en euros al mes</p>
            <p className="mt-1 text-display-lg text-ink">{euroFormatter.format(eurosLostPerMonth)}</p>
          </div>
          <div>
            <p className="font-mono text-mono-sm uppercase text-slate">
              Primeras visitas reales que serían
            </p>
            <p className="mt-1 text-display-md text-jade">{Math.round(realFirstVisits)}</p>
          </div>
        </div>
        <p className="mt-6 text-body-xs text-slate">{content.disclaimer}</p>
        <div className="mt-6 border-t border-ink/10 pt-6">
          <p className="text-body-sm text-slate">{content.bridgeCopy}</p>
          <div className="mt-4">
            <Button href={ctaHref} variant="primary" tone="light">
              {ctaLabel}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
