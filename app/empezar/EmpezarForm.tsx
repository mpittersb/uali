'use client';

import { useState } from 'react';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { StepForm } from '@/components/StepForm';
import { genericFormSchema } from '@/content/forms/generic';

export function EmpezarForm() {
  const [phase, setPhase] = useState<'form' | 'submitting' | 'done'>('form');

  return (
    <>
      {phase !== 'done' && (
        <div className="mx-auto mt-12 max-w-xl text-center">
          <Eyebrow tone="light" className="justify-center">
            {genericFormSchema.intro.eyebrow}
          </Eyebrow>
          <h1 className="mt-4 text-display-lg text-ink">{genericFormSchema.intro.heading}</h1>
          <p className="mt-4 text-body-md text-slate">{genericFormSchema.intro.subheading}</p>
        </div>
      )}

      <div className="mt-12">
        <StepForm schema={genericFormSchema} sector="root" onPhaseChange={setPhase} />
      </div>
    </>
  );
}
