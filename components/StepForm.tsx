'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useForm } from 'react-hook-form';
import { brand } from '@/config/brand';
import { track } from '@/lib/analytics';
import { getStoredUtms } from '@/lib/utm';
import { CONTACT_FIELD_KEYS, type FormSchema, type Step } from '@/lib/form-types';
import {
  buildDefaultValues,
  buildFormSchema,
  fieldsForStep,
  otroFieldId,
  zodResolver,
  type FormValues,
} from '@/lib/form-schema';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/Button';

type StepFormProps = {
  schema: FormSchema;
  sector: string;
  onPhaseChange?: (phase: 'form' | 'submitting' | 'done') => void;
};

// El input va anidado dentro del label (no como hermano), por eso el estado
// se detecta con has-[:checked]/has-[:focus-visible] (pseudo-clase de
// ancestro) y no con peer-*, que exige que el elemento marcado sea un hermano.
const optionCard =
  'has-[:checked]:border-jade has-[:checked]:bg-jade/5 has-[:focus-visible]:outline ' +
  'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-jade ' +
  'flex cursor-pointer items-center rounded-xl border border-ink/15 px-5 py-4 text-body-md text-ink ' +
  'transition-colors hover:border-ink/30';

const fieldLabel = 'block text-body-sm font-medium text-ink';
const fieldInput =
  'mt-2 w-full rounded-xl border border-ink/15 bg-paper-warm px-4 py-3 text-body-md text-ink ' +
  'placeholder:text-slate/70 focus-visible:border-jade';
const fieldError = 'mt-2 text-body-xs text-ink';

function StepPane({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      className={cn(
        'transition-all duration-300 ease-out',
        visible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
      )}
    >
      {children}
    </div>
  );
}

function handleEnterAdvance(event: KeyboardEvent<HTMLInputElement>, onAdvance: () => void) {
  if (event.key === 'Enter') {
    event.preventDefault();
    onAdvance();
  }
}

export function StepForm({ schema, sector, onPhaseChange }: StepFormProps) {
  const zodSchema = useMemo(() => buildFormSchema(schema.steps), [schema]);
  const defaultValues = useMemo(() => buildDefaultValues(schema.steps), [schema]);

  const form = useForm<FormValues>({
    resolver: zodResolver(zodSchema),
    defaultValues,
    mode: 'onSubmit',
  });

  const [stepIndex, setStepIndex] = useState(0);
  const [phase, setPhase] = useState<'form' | 'submitting' | 'done'>('form');

  const steps = schema.steps;
  const currentStep = steps[stepIndex];
  const totalSteps = steps.length;
  const isLastStep = stepIndex === totalSteps - 1;

  const headingRef = useRef<HTMLHeadingElement>(null);
  const openedRef = useRef(false);
  const completedRef = useRef(false);
  const stepIndexRef = useRef(stepIndex);

  useEffect(() => {
    stepIndexRef.current = stepIndex;
  });

  useEffect(() => {
    if (openedRef.current) return;
    openedRef.current = true;
    track('form_open', { formId: schema.id, sector });
  }, [schema.id, sector]);

  useEffect(() => {
    onPhaseChange?.(phase);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const prevStepIndexRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase !== 'form') return;
    track('form_step_view', { step: stepIndex + 1, id: currentStep.id });

    // No robamos el foco en la carga inicial de la página: solo cuando el
    // paso cambia de verdad (avanzar o volver), para anunciarlo a lectores
    // de pantalla. Comparar contra el índice anterior (en vez de un flag de
    // "primera vez") evita que el doble efecto de React StrictMode en
    // desarrollo lo dispare igualmente al montar.
    const esNavegacion =
      prevStepIndexRef.current !== null && prevStepIndexRef.current !== stepIndex;
    prevStepIndexRef.current = stepIndex;

    if (esNavegacion) headingRef.current?.focus();
  }, [stepIndex, phase, currentStep.id]);

  useEffect(() => {
    return () => {
      if (!completedRef.current) {
        track('form_abandon', { step: stepIndexRef.current + 1 });
      }
    };
  }, []);

  async function goNext() {
    const valid = await form.trigger(fieldsForStep(currentStep));
    if (!valid) return;

    track('form_step_complete', { step: stepIndex + 1, id: currentStep.id });

    if (isLastStep) {
      await submitForm();
    } else {
      setStepIndex((index) => index + 1);
    }
  }

  function goBack() {
    if (stepIndex === 0) return;
    setStepIndex((index) => index - 1);
  }

  async function submitForm() {
    setPhase('submitting');
    completedRef.current = true;

    const values = form.getValues();
    const responses: Record<string, unknown> = {};
    for (const step of steps) {
      for (const field of fieldsForStep(step)) {
        responses[field] = values[field];
      }
    }

    const utm = getStoredUtms();

    const payload = {
      responses,
      sector,
      utm,
      referrer: document.referrer || null,
      landingPath: window.location.pathname,
      timestamp: new Date().toISOString(),
    };

    track('form_submit', { formId: schema.id, sector });

    try {
      await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // El fallo del webhook no debe impedir la confirmación: ver CLAUDE.md §7.
    }

    setPhase('done');
  }

  if (phase === 'done') {
    return (
      <div className="mx-auto w-full max-w-xl text-center">
        <h2 className="text-display-md text-ink">{schema.confirmation.title}</h2>
        <p className="mt-4 text-body-md text-slate">{schema.confirmation.subtitle}</p>
        <div className="mt-8 flex justify-center">
          <Button
            href={brand.calendlyUrl}
            target="_blank"
            rel="noopener"
            variant="primary"
            tone="light"
            onClick={() => track('calendly_click', { formId: schema.id, sector })}
          >
            {schema.confirmation.calendlyLabel}
          </Button>
        </div>
      </div>
    );
  }

  const errors = form.formState.errors;
  const submitting = phase === 'submitting';

  const singleSelectOtroActivo =
    currentStep.tipo === 'single-select' &&
    !!currentStep.otro &&
    form.watch(currentStep.id) === currentStep.opciones[currentStep.opciones.length - 1];

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-8">
        <div className="flex h-6 items-center justify-between">
          {stepIndex > 0 ? (
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1 text-body-sm text-slate hover:text-ink"
            >
              <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M10 3L5 8l5 5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Volver
            </button>
          ) : (
            <span />
          )}
          <span className="font-mono text-mono-sm uppercase text-slate">
            Paso {stepIndex + 1} de {totalSteps}
          </span>
        </div>
        <div
          className="mt-3 h-1 w-full overflow-hidden rounded-full bg-ink/10"
          role="progressbar"
          aria-valuenow={stepIndex + 1}
          aria-valuemin={1}
          aria-valuemax={totalSteps}
          aria-label={`Paso ${stepIndex + 1} de ${totalSteps}`}
        >
          <div
            className="h-full rounded-full bg-jade transition-all duration-300 ease-out"
            style={{ width: `${((stepIndex + 1) / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      <form onSubmit={(event) => event.preventDefault()}>
        <StepPane key={currentStep.id}>
          <h2 ref={headingRef} tabIndex={-1} className="text-display-sm text-ink outline-none">
            {currentStep.pregunta}
          </h2>

          <div className="mt-6">
            {currentStep.tipo === 'single-select' && (
              <SingleSelectField step={currentStep} form={form} onSelect={() => void goNext()} />
            )}

            {currentStep.tipo === 'multi-select' && (
              <MultiSelectField step={currentStep} form={form} />
            )}

            {(currentStep.tipo === 'text' ||
              currentStep.tipo === 'email' ||
              currentStep.tipo === 'tel') && (
              <div>
                <input
                  type={currentStep.tipo}
                  placeholder={currentStep.placeholder}
                  className={fieldInput}
                  {...form.register(currentStep.id)}
                  onKeyDown={(event) => handleEnterAdvance(event, () => void goNext())}
                />
                {errors[currentStep.id] && (
                  <p className={fieldError} role="alert">
                    ⚠ {errors[currentStep.id]?.message as string}
                  </p>
                )}
              </div>
            )}

            {currentStep.tipo === 'textarea' && (
              <div>
                <textarea
                  placeholder={currentStep.placeholder}
                  rows={4}
                  className={fieldInput}
                  {...form.register(currentStep.id)}
                />
                {errors[currentStep.id] && (
                  <p className={fieldError} role="alert">
                    ⚠ {errors[currentStep.id]?.message as string}
                  </p>
                )}
              </div>
            )}

            {currentStep.tipo === 'contact' && (
              <ContactFields step={currentStep} form={form} onAdvance={() => void goNext()} />
            )}

            {(currentStep.tipo !== 'single-select' || singleSelectOtroActivo) && (
              <div className="mt-8">
                <Button
                  type="button"
                  variant="primary"
                  tone="light"
                  disabled={submitting}
                  onClick={() => void goNext()}
                >
                  {isLastStep ? 'Enviar' : 'Continuar'}
                </Button>
              </div>
            )}
          </div>
        </StepPane>
      </form>
    </div>
  );
}

type FieldProps<T extends Step> = {
  step: T;
  form: ReturnType<typeof useForm<FormValues>>;
};

function SingleSelectField({
  step,
  form,
  onSelect,
}: FieldProps<Extract<Step, { tipo: 'single-select' }>> & { onSelect: () => void }) {
  const error = form.formState.errors[step.id];
  const ultimaOpcion = step.opciones[step.opciones.length - 1];
  const seleccionada = form.watch(step.id);
  const otroActivo = !!step.otro && seleccionada === ultimaOpcion;
  const otroKey = otroFieldId(step.id);
  const otroError = form.formState.errors[otroKey];

  return (
    <div>
      <div role="radiogroup" aria-label={step.pregunta} className="grid gap-3">
        {step.opciones.map((opcion) => {
          const inputId = `${step.id}-${opcion}`;
          const registered = form.register(step.id);
          const esOtro = !!step.otro && opcion === ultimaOpcion;

          return (
            <label key={opcion} htmlFor={inputId} className={optionCard}>
              <input
                type="radio"
                id={inputId}
                value={opcion}
                className="sr-only"
                {...registered}
                onChange={(event) => {
                  void registered.onChange(event);
                  if (!esOtro) window.setTimeout(onSelect, 180);
                }}
              />
              {opcion}
            </label>
          );
        })}
      </div>
      {error && (
        <p className={fieldError} role="alert">
          ⚠ {error.message as string}
        </p>
      )}
      {otroActivo && (
        <div className="mt-3">
          <input
            type="text"
            placeholder={step.otro?.placeholder}
            className={fieldInput}
            {...form.register(otroKey)}
          />
          {otroError && (
            <p className={fieldError} role="alert">
              ⚠ {otroError.message as string}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function MultiSelectField({ step, form }: FieldProps<Extract<Step, { tipo: 'multi-select' }>>) {
  const error = form.formState.errors[step.id];

  return (
    <div>
      <div className="grid gap-3">
        {step.opciones.map((opcion) => {
          const inputId = `${step.id}-${opcion}`;

          return (
            <label key={opcion} htmlFor={inputId} className={optionCard}>
              <input
                type="checkbox"
                id={inputId}
                value={opcion}
                className="sr-only"
                {...form.register(step.id)}
              />
              {opcion}
            </label>
          );
        })}
      </div>
      {error && (
        <p className={fieldError} role="alert">
          ⚠ {error.message as string}
        </p>
      )}
    </div>
  );
}

function ContactFields({
  step,
  form,
  onAdvance,
}: FieldProps<Extract<Step, { tipo: 'contact' }>> & { onAdvance: () => void }) {
  const errors = form.formState.errors;

  return (
    <div className="grid gap-5">
      <div>
        <label htmlFor={CONTACT_FIELD_KEYS.nombre} className={fieldLabel}>
          {step.nombreLabel}
        </label>
        <input
          id={CONTACT_FIELD_KEYS.nombre}
          type="text"
          placeholder={step.nombrePlaceholder}
          className={fieldInput}
          {...form.register(CONTACT_FIELD_KEYS.nombre)}
          onKeyDown={(event) => handleEnterAdvance(event, onAdvance)}
        />
        {errors[CONTACT_FIELD_KEYS.nombre] && (
          <p className={fieldError} role="alert">
            ⚠ {errors[CONTACT_FIELD_KEYS.nombre]?.message as string}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={CONTACT_FIELD_KEYS.email} className={fieldLabel}>
          {step.emailLabel}
        </label>
        <input
          id={CONTACT_FIELD_KEYS.email}
          type="email"
          placeholder={step.emailPlaceholder}
          className={fieldInput}
          {...form.register(CONTACT_FIELD_KEYS.email)}
          onKeyDown={(event) => handleEnterAdvance(event, onAdvance)}
        />
        {errors[CONTACT_FIELD_KEYS.email] && (
          <p className={fieldError} role="alert">
            ⚠ {errors[CONTACT_FIELD_KEYS.email]?.message as string}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={CONTACT_FIELD_KEYS.telefono} className={fieldLabel}>
          {step.telefonoLabel}
        </label>
        <input
          id={CONTACT_FIELD_KEYS.telefono}
          type="tel"
          placeholder={step.telefonoPlaceholder}
          className={fieldInput}
          {...form.register(CONTACT_FIELD_KEYS.telefono)}
          onKeyDown={(event) => handleEnterAdvance(event, onAdvance)}
        />
        {errors[CONTACT_FIELD_KEYS.telefono] && (
          <p className={fieldError} role="alert">
            ⚠ {errors[CONTACT_FIELD_KEYS.telefono]?.message as string}
          </p>
        )}
      </div>

      <div>
        <label className="flex items-start gap-3 text-body-sm text-ink">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-ink/30"
            {...form.register(CONTACT_FIELD_KEYS.consent)}
          />
          <span>
            {step.consent.prefix}
            <a
              href={step.consent.href}
              target="_blank"
              rel="noopener"
              className="underline hover:text-jade"
            >
              {step.consent.linkLabel}
            </a>
            {step.consent.suffix}
          </span>
        </label>
        {errors[CONTACT_FIELD_KEYS.consent] && (
          <p className={fieldError} role="alert">
            ⚠ {errors[CONTACT_FIELD_KEYS.consent]?.message as string}
          </p>
        )}
      </div>
    </div>
  );
}
