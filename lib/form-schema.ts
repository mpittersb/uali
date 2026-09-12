import { z, type ZodTypeAny } from 'zod';
import type { Resolver } from 'react-hook-form';
import { CONTACT_FIELD_KEYS, type Step } from '@/lib/form-types';

export type FormValues = Record<string, string | string[] | boolean>;

/**
 * Construye el zod schema completo a partir de los pasos. Cada pregunta
 * mapea a un campo por su id; el paso de contacto expande a sus cuatro
 * campos fijos (CONTACT_FIELD_KEYS).
 */
export function buildFormSchema(steps: Step[]) {
  const shape: Record<string, ZodTypeAny> = {};
  const otroSteps: { id: string; otroKey: string; ultimaOpcion: string }[] = [];

  for (const step of steps) {
    switch (step.tipo) {
      case 'single-select':
        shape[step.id] = step.requerido
          ? z.string().min(1, 'Elige una opción')
          : z.string().optional();
        if (step.otro) {
          const otroKey = otroFieldId(step.id);
          shape[otroKey] = z.string().optional();
          otroSteps.push({
            id: step.id,
            otroKey,
            ultimaOpcion: step.opciones[step.opciones.length - 1],
          });
        }
        break;
      case 'multi-select':
        shape[step.id] = step.requerido
          ? z.array(z.string()).min(1, 'Elige al menos una opción')
          : z.array(z.string()).optional();
        break;
      case 'text':
      case 'textarea':
        shape[step.id] = step.requerido
          ? z.string().min(1, 'Este campo es obligatorio')
          : z.string().optional();
        break;
      case 'email':
        shape[step.id] = step.requerido
          ? z.string().min(1, 'Introduce tu email').email('Ese email no parece válido')
          : z.string().optional();
        break;
      case 'tel':
        shape[step.id] = step.requerido
          ? z.string().min(6, 'Introduce un teléfono válido')
          : z.string().optional();
        break;
      case 'contact':
        shape[CONTACT_FIELD_KEYS.nombre] = z.string().min(1, 'Introduce tu nombre');
        shape[CONTACT_FIELD_KEYS.email] = z
          .string()
          .min(1, 'Introduce tu email')
          .email('Ese email no parece válido');
        shape[CONTACT_FIELD_KEYS.telefono] = z.string().min(6, 'Introduce un teléfono válido');
        shape[CONTACT_FIELD_KEYS.consent] = z.literal(true, {
          errorMap: () => ({ message: 'Tienes que aceptar la política de privacidad' }),
        });
        break;
    }
  }

  const schema = z.object(shape);
  if (otroSteps.length === 0) return schema;

  return schema.superRefine((values, ctx) => {
    for (const { id, otroKey, ultimaOpcion } of otroSteps) {
      const otroValor = values[otroKey];
      if (values[id] === ultimaOpcion && !(typeof otroValor === 'string' && otroValor.trim())) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: [otroKey], message: 'Cuéntanos cuál' });
      }
    }
  });
}

/** Id del campo de texto libre asociado a la opción "Otro" de un paso. */
export function otroFieldId(stepId: string): string {
  return `${stepId}_otro`;
}

export function buildDefaultValues(steps: Step[]): FormValues {
  const values: FormValues = {};

  for (const step of steps) {
    switch (step.tipo) {
      case 'single-select':
        values[step.id] = '';
        if (step.otro) values[otroFieldId(step.id)] = '';
        break;
      case 'text':
      case 'email':
      case 'tel':
      case 'textarea':
        values[step.id] = '';
        break;
      case 'multi-select':
        values[step.id] = [];
        break;
      case 'contact':
        values[CONTACT_FIELD_KEYS.nombre] = '';
        values[CONTACT_FIELD_KEYS.email] = '';
        values[CONTACT_FIELD_KEYS.telefono] = '';
        values[CONTACT_FIELD_KEYS.consent] = false;
        break;
    }
  }

  return values;
}

/** Devuelve los nombres de campo que un paso concreto valida. */
export function fieldsForStep(step: Step): string[] {
  if (step.tipo === 'contact') {
    return [
      CONTACT_FIELD_KEYS.nombre,
      CONTACT_FIELD_KEYS.email,
      CONTACT_FIELD_KEYS.telefono,
      CONTACT_FIELD_KEYS.consent,
    ];
  }

  if (step.tipo === 'single-select' && step.otro) {
    return [step.id, otroFieldId(step.id)];
  }

  return [step.id];
}

/**
 * Resolver mínimo para conectar zod con react-hook-form sin añadir la
 * dependencia @hookform/resolvers: solo necesitamos mapear un ZodError plano
 * (schema sin anidar) al formato { type, message } que espera RHF.
 */
export function zodResolver(schema: z.ZodTypeAny): Resolver<FormValues> {
  return async (values) => {
    const result = schema.safeParse(values);
    if (result.success) {
      return { values: result.data as FormValues, errors: {} };
    }

    const errors: Record<string, { type: string; message: string }> = {};
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] ?? '');
      if (key && !errors[key]) {
        errors[key] = { type: issue.code, message: issue.message };
      }
    }

    return { values: {}, errors };
  };
}
