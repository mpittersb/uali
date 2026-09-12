export type StepBase = {
  id: string;
  pregunta: string;
  requerido: boolean;
};

export type SingleSelectStep = StepBase & {
  tipo: 'single-select';
  opciones: string[];
  // Si la opción marcada coincide con el último elemento de `opciones`,
  // se revela un campo de texto libre para que el usuario la concrete.
  otro?: { placeholder: string };
};

export type MultiSelectStep = StepBase & {
  tipo: 'multi-select';
  opciones: string[];
};

export type TextStep = StepBase & {
  tipo: 'text';
  placeholder?: string;
};

export type EmailStep = StepBase & {
  tipo: 'email';
  placeholder?: string;
};

export type TelStep = StepBase & {
  tipo: 'tel';
  placeholder?: string;
};

export type TextareaStep = StepBase & {
  tipo: 'textarea';
  placeholder?: string;
};

// Paso fijo de cierre: agrupa nombre, email, teléfono y el consentimiento RGPD
// en una sola pantalla, por eso no encaja en los tipos de una sola pregunta.
export type ContactStep = {
  id: string;
  tipo: 'contact';
  pregunta: string;
  requerido: true;
  nombreLabel: string;
  nombrePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  telefonoLabel: string;
  telefonoPlaceholder: string;
  consent: {
    prefix: string;
    linkLabel: string;
    suffix: string;
    href: string;
  };
};

export type Step =
  | SingleSelectStep
  | MultiSelectStep
  | TextStep
  | EmailStep
  | TelStep
  | TextareaStep
  | ContactStep;

export type FormSchema = {
  id: string;
  meta: {
    title: string;
    description: string;
  };
  intro: {
    eyebrow: string;
    heading: string;
    subheading: string;
  };
  steps: Step[];
  confirmation: {
    title: string;
    subtitle: string;
    calendlyLabel: string;
  };
};

// Claves fijas de los campos del paso de contacto en los valores del formulario.
export const CONTACT_FIELD_KEYS = {
  nombre: 'contact_nombre',
  email: 'contact_email',
  telefono: 'contact_telefono',
  consent: 'contact_consent',
} as const;
