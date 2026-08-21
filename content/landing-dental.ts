/**
 * Copy de la landing dental, extraído de LANDING-DENTAL.md.
 *
 * Canal único: WhatsApp. El agente NO atiende llamadas de voz. No introducir
 * "y llamadas", "por voz", "centralita" ni "recepcionista telefónica" en
 * ningún texto de este archivo.
 *
 * Los `⚠️ PENDIENTE` del documento fuente se dejan aquí marcados como `TODO`
 * y no se han redactado a ojo — no sustituir estos textos sin la confirmación
 * humana que pide cada uno.
 */

// ---------------------------------------------------------------------------
// CTA (§3)
// ---------------------------------------------------------------------------

export type CtaContent = {
  /** Texto único del CTA primario en toda la página: hero, tras calculadora, tras entregable y cierre. */
  primaryLabel: string;
  primaryMicrocopy: string;
  /** Solo aparece en el footer. Abre Calendly (brand.calendlyUrl) en pestaña nueva. */
  secondaryLabel: string;
};

export const cta: CtaContent = {
  primaryLabel: 'Prueba cómo sería tu agente',
  primaryMicrocopy:
    'Nos das la web de tu clínica. En un minuto tienes un agente con tus tratamientos, tu horario y tu tono para hablar con él.',
  secondaryLabel: 'Hablar con nosotros',
};

// TODO (§3, §8.3): el flujo real de "escanear web → montar agente de prueba"
// está sin definir. El CTA primario debe abrir el modal por pasos existente
// con paso 1 = URL de la clínica (campo único) y datos de contacto al final,
// tras una interfaz `onSubmitClinicUrl(url)` aislada. No inventar el escaneo
// ni prometer un plazo.

// ---------------------------------------------------------------------------
// Meta (no especificado en LANDING-DENTAL.md)
// ---------------------------------------------------------------------------

export type MetaContent = {
  title: string;
  description: string;
};

// LANDING-DENTAL.md no fija un title/description de <head>. Redactado aquí
// siguiendo sus reglas de copy y vocabulario (§5, §1); revisar con Matt si
// hace falta un enfoque distinto para SEO.
export const meta: MetaContent = {
  title: 'Agente de WhatsApp para clínicas dentales',
  description:
    'Un agente que contesta el WhatsApp de tu clínica, da hora para primera visita y avisa a tu equipo cuando hace falta. Sin cambiar tu agenda ni tu programa de gestión.',
};

// ---------------------------------------------------------------------------
// S1 — Hero (§6 S1, §8.1)
// ---------------------------------------------------------------------------

export type HeroContent = {
  eyebrow: string;
  headline: string;
  subhead: string;
};

export const hero: HeroContent = {
  eyebrow: 'Agente de WhatsApp para clínicas dentales',
  headline: 'Un paciente que escribe y no recibe respuesta, escribe a la clínica siguiente.',
  subhead:
    'Un agente que contesta el WhatsApp de tu clínica, da hora y avisa a tu equipo cuando hace falta una persona. Sin cambiar tu agenda ni tu programa.',
};

// --- S1 / §8.1 — Demo guionizada del hero, sin backend ---------------------

export type DemoActor = 'paciente' | 'clinica';

export type DemoMessage = {
  autor: DemoActor;
  texto: string;
  hora: string;
};

export type DemoChip = {
  id: string;
  /** Texto del chip de sugerencia, también primera pregunta de la rama. */
  pregunta: string;
  mensajes: DemoMessage[];
  /** La rama del dolor agudo termina derivando a una persona. */
  derivaAPersona?: boolean;
};

export type HeroDemoContent = {
  /** Clínica ficticia, nombre neutro, claramente de ejemplo. */
  clinicaFicticia: string;
  chips: DemoChip[];
  /** Placeholder del campo de texto libre, siempre deshabilitado. */
  inputPlaceholderDisabled: string;
  /** Copy que sustituye el área de entrada tras la última rama. */
  ctaBridgeCopy: string;
};

export const heroDemo: HeroDemoContent = {
  clinicaFicticia: 'Clínica Dental Demo',
  inputPlaceholderDisabled: 'Elige una pregunta para ver el ejemplo',
  ctaBridgeCopy: 'Este es un ejemplo. El siguiente puede ser el de tu clínica.',
  chips: [
    {
      id: 'precio-primera-visita',
      pregunta: '¿Cuánto cuesta la primera visita?',
      mensajes: [
        { autor: 'paciente', texto: '¿Cuánto cuesta la primera visita?', hora: '10:14' },
        {
          autor: 'clinica',
          texto:
            'La primera visita cuesta 40 €. Incluye revisión y una radiografía si hace falta. ¿Quieres que te dé hora?',
          hora: '10:14',
        },
        { autor: 'paciente', texto: 'Sí, esta semana si puede ser', hora: '10:15' },
        {
          autor: 'clinica',
          texto: 'Tengo hueco el jueves a las 12:30 o el viernes a las 17:00. ¿Cuál te viene mejor?',
          hora: '10:15',
        },
      ],
    },
    {
      id: 'dolor-fuerte',
      pregunta: 'Tengo un dolor fuerte, ¿me podéis ver hoy?',
      derivaAPersona: true,
      mensajes: [
        { autor: 'paciente', texto: 'Tengo un dolor fuerte, ¿me podéis ver hoy?', hora: '19:52' },
        {
          autor: 'clinica',
          texto:
            'Siento que tengas dolor. Para una urgencia así aviso ahora mismo al equipo para que lo vean ellos. ¿Me confirmas tu nombre?',
          hora: '19:52',
        },
        { autor: 'paciente', texto: 'Sí, soy Marta Ruiz', hora: '19:53' },
        {
          autor: 'clinica',
          texto: 'Gracias, Marta. Ya está avisado el equipo y te escriben enseguida por aquí.',
          hora: '19:53',
        },
      ],
    },
    {
      id: 'seguro',
      pregunta: '¿Trabajáis con mi seguro?',
      mensajes: [
        { autor: 'paciente', texto: '¿Trabajáis con mi seguro?', hora: '09:03' },
        {
          autor: 'clinica',
          texto: 'Depende de la aseguradora. Dime cuál tienes y te confirmo si trabajamos con ella.',
          hora: '09:03',
        },
        { autor: 'paciente', texto: 'Adeslas', hora: '09:04' },
        {
          autor: 'clinica',
          texto:
            'Sí, trabajamos con Adeslas. La primera visita y la revisión están cubiertas; el resto depende de tu póliza.',
          hora: '09:04',
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// S2 — Barra de credibilidad (§6 S2)
// ---------------------------------------------------------------------------

export type CredibilityContent = {
  items: string[];
};

export const credibility: CredibilityContent = {
  items: [
    'Responde en segundos, 24/7',
    'Solo clínicas dentales',
    'En el WhatsApp que ya usas',
    'Sin permanencia',
  ],
};

// TODO (§6 S2): en cuanto haya clínicas reales funcionando, sustituir estos
// hechos por números reales (mensajes contestados fuera de horario, primeras
// visitas agendadas). No inventar cifras mientras tanto.

// ---------------------------------------------------------------------------
// S3 — El problema (§6 S3)
// ---------------------------------------------------------------------------

export type ProblemScenario = {
  /** El título es un momento anclado a una hora concreta. */
  title: string;
  description: string;
};

export type ProblemContent = {
  eyebrow: string;
  title: string;
  scenarios: ProblemScenario[];
};

export const problem: ProblemContent = {
  eyebrow: 'El problema',
  title: 'No es que falten pacientes. Es que no llegas a tiempo.',
  scenarios: [
    {
      title: 'Las 13:40, hora de comer',
      description:
        'Entra un mensaje mientras recepción cierra una caja y hay dos pacientes esperando. Se lee a las cinco. Para entonces ese paciente ya tiene hora en otro sitio.',
    },
    {
      title: 'El domingo con un provisional caído',
      description:
        'Una urgencia escribe fuera de horario. El lunes por la mañana ya la ha resuelto otra clínica.',
    },
    {
      title: 'La quinta vez esta mañana',
      description:
        'Precio de la primera visita, seguros, aparcamiento, financiación. Las mismas preguntas, todo el día, robando tiempo al paciente que está delante.',
    },
    {
      title: 'El sillón que se queda vacío',
      description:
        'Una ausencia sin avisar deja una hora muerta que ya no se recupera y que nadie ha tenido tiempo de rellenar.',
    },
  ],
};

// ---------------------------------------------------------------------------
// S4 — La solución (§6 S4)
// ---------------------------------------------------------------------------

export type SolutionCard = {
  title: string;
  description: string;
};

export type SolutionContent = {
  eyebrow: string;
  title: string;
  cards: SolutionCard[];
};

export const solution: SolutionContent = {
  eyebrow: 'La solución',
  title: 'Un agente que conoce tu clínica y contesta lo que tu equipo no llega a contestar.',
  cards: [
    {
      title: 'Contesta y agenda',
      description:
        'Da hora para primera visita, revisión o urgencia según tus huecos reales y tus tiempos por tratamiento.',
    },
    {
      title: 'Responde lo de siempre',
      description:
        'Precio de la primera visita, seguros con los que trabajas, dirección, aparcamiento y financiación, con tus condiciones.',
    },
    {
      title: 'Te pasa lo importante',
      description:
        'Cuando la conversación necesita a una persona, la deriva a recepción con todo el contexto ya recogido.',
    },
  ],
};

// Nota (§6 S4): cada tarjeta lleva un icono de línea (24px, trazo 1.5) sobre
// el título. La elección de icono concreto se hace en la fase de
// componentes, no es copy.

// ---------------------------------------------------------------------------
// S5 — Qué sabe hacer / features (§6 S5)
// ---------------------------------------------------------------------------

export type FeatureItem = {
  title: string;
  description: string;
};

export type FeaturesContent = {
  eyebrow: string;
  title: string;
  items: FeatureItem[];
};

export const features: FeaturesContent = {
  eyebrow: 'Qué hace',
  title: 'Lo que hace tu recepción cuando puede. Aquí, siempre.',
  items: [
    { title: 'Contesta 24/7', description: 'Noches, fines de semana, festivos y agosto incluidos.' },
    {
      title: 'Tu número de siempre',
      description: 'Funciona en el WhatsApp que tus pacientes ya tienen guardado. Ni número nuevo ni app que instalar.',
    },
    { title: 'Agenda y reprograma', description: 'Da hora, cambia una cita y libera el hueco si el paciente cancela.' },
    {
      title: 'Deriva cuando toca',
      description: 'Si es clínico, delicado o no lo tiene claro, pasa a una persona con el contexto.',
    },
    { title: 'Reconoce al paciente', description: 'Sabe si ya ha estado en la clínica y qué tenía pendiente.' },
    { title: 'Recuerda la cita', description: 'Aviso el día antes y confirmación, para reducir ausencias.' },
  ],
};

// ---------------------------------------------------------------------------
// S6 — Lo humano (§6 S6)
// ---------------------------------------------------------------------------

export type HumanContent = {
  eyebrow: string;
  title: string;
  /** Dos o tres párrafos cortos, sin tarjetas. Responde a la objeción nº1 de §2. */
  paragraphs: string[];
  /** Fragmento real de conversación (4 mensajes) donde el agente deriva a una persona. */
  derivationExample: DemoMessage[];
};

export const human: HumanContent = {
  eyebrow: 'Hablar con él',
  title: 'Escribe como tu clínica, no como un formulario automático.',
  paragraphs: [
    'Antes de ponerlo en marcha, le enseñamos tu tono y la forma en que tu clínica nombra cada tratamiento.',
    'Sabe también qué no debe decir: ante una duda clínica o un asunto delicado, no improvisa una respuesta. Deriva a tu equipo.',
    'Un paciente con dolor un domingo prefiere una respuesta clara en treinta segundos a un mensaje que se queda en visto hasta el lunes. Eso es lo que recibe.',
  ],
  derivationExample: [
    { autor: 'paciente', texto: 'Se me ha caído un empaste y me duele bastante, es domingo', hora: '20:47' },
    {
      autor: 'clinica',
      texto:
        'Entiendo, una urgencia así es mejor que la vea el equipo directamente. Les aviso ahora y te escriben para darte hora.',
      hora: '20:47',
    },
    { autor: 'paciente', texto: 'Vale, gracias', hora: '20:48' },
    { autor: 'clinica', texto: 'Ya está avisado el equipo de guardia. Te escriben en breve por aquí.', hora: '20:48' },
  ],
};

// ---------------------------------------------------------------------------
// S7 — Encaja con lo que ya usas (§6 S7)
// ---------------------------------------------------------------------------

export type IntegrationsContent = {
  eyebrow: string;
  title: string;
  subhead: string;
  /** Formulación honesta sin marcas, ver TODO. */
  chips: string[];
  note: string;
};

export const integrations: IntegrationsContent = {
  eyebrow: 'Tu sistema actual',
  title: 'No cambias de programa. Se conecta al que ya tienes.',
  subhead: 'La cita entra en tu agenda de siempre y el paciente queda registrado donde ya lo buscas.',
  chips: ['Tu programa de gestión', 'Tu agenda', 'Tu hoja de pacientes'],
  note: '¿Usas otro? Lo miramos en la llamada.',
};

// TODO (§6 S7, importante): no poner ningún nombre concreto de software de
// gestión dental (Gesden, Dentalink, Klinikare, Clinicbox, Odontonet, etc.)
// hasta que Matt confirme con cuál hay integración real. Los chips de arriba
// son la formulación honesta mientras tanto — no sustituir a ojo.

// ---------------------------------------------------------------------------
// S8 — Calculadora de mensajes sin contestar (§6 S8, §8.2)
// ---------------------------------------------------------------------------

export type CalculatorSliderControl = {
  id: string;
  label: string;
  min: number;
  max: number;
  /** Valor por defecto, editable por el usuario. */
  default: number;
};

export type CalculatorEuroControl = {
  id: string;
  label: string;
  unit: '€';
  min: number;
  /** 0 por diseño: obliga al usuario a poner su propio número. */
  default: 0;
};

export type CalculatorContent = {
  eyebrow: string;
  title: string;
  weeklyMissedMessages: CalculatorSliderControl;
  lostOutOfTen: CalculatorSliderControl;
  avgPatientValue: CalculatorEuroControl;
  /** Tasa de conversión de conversación a primera visita agendada, también editable. */
  chatToVisitConversionRate: CalculatorSliderControl;
  disclaimer: string;
  /** CTA justo debajo del resultado, con puente hacia la demo. */
  bridgeCopy: string;
};

export const calculator: CalculatorContent = {
  eyebrow: 'Haz el cálculo',
  title: '¿Cuánto te cuesta al mes lo que no llegas a contestar?',
  weeklyMissedMessages: {
    id: 'weekly-missed-messages',
    label: 'Mensajes que no llegáis a contestar a tiempo cada semana',
    min: 5,
    max: 60,
    default: 15,
  },
  lostOutOfTen: {
    id: 'lost-out-of-ten',
    label: 'De cada 10 que no contestas a tiempo, cuántos no vuelven a escribir',
    min: 1,
    max: 10,
    default: 6,
  },
  avgPatientValue: {
    id: 'avg-patient-value',
    label: 'Valor medio de un paciente nuevo en tu clínica',
    unit: '€',
    min: 0,
    default: 0,
  },
  // Valor por defecto no especificado en LANDING-DENTAL.md; asunción
  // razonable y editable, a validar si hace falta más precisión.
  chatToVisitConversionRate: {
    id: 'chat-to-visit-conversion-rate',
    label: 'De cada 10 que sí contestas, cuántos acaban agendando primera visita',
    min: 1,
    max: 10,
    default: 4,
  },
  disclaimer: 'Es una estimación con los datos que has puesto, no una promesa de resultados.',
  bridgeCopy: 'Ese cálculo es una estimación. El agente sí puedes probarlo.',
};

// ---------------------------------------------------------------------------
// S9 — Qué te entregamos (§6 S9)
// ---------------------------------------------------------------------------

export type DeliverablesContent = {
  eyebrow: string;
  title: string;
  items: string[];
};

export const deliverables: DeliverablesContent = {
  eyebrow: 'Qué recibes',
  title: 'Qué hay exactamente cuando esto está en marcha.',
  items: [
    'El agente configurado con los tratamientos, precios y horarios de tu clínica',
    'Conexión con tu agenda',
    'El WhatsApp de tu clínica funcionando con el agente',
    'Guion de derivación a recepción acordado contigo',
    'Pruebas con tu equipo antes de que lo vea un paciente',
    'Revisión de conversaciones y ajustes las primeras semanas',
    'Un contacto directo, no un ticket',
  ],
};

// TODO (§6 S9): plazos y alcance exacto los confirma Matt. No inventar
// "en 7 días" ni ningún otro compromiso de tiempo.

// ---------------------------------------------------------------------------
// S10 — Cómo funciona / proceso (§6 S10)
// ---------------------------------------------------------------------------

export type ProcessStep = {
  title: string;
  description: string;
};

export type ProcessContent = {
  eyebrow: string;
  title: string;
  steps: ProcessStep[];
};

export const process: ProcessContent = {
  eyebrow: 'Cómo empezamos',
  title: 'De la primera conversación a la primera cita agendada sola.',
  steps: [
    {
      title: 'Hablamos de tu clínica',
      description: 'Vemos cómo gestionáis hoy el WhatsApp y en qué momentos se pierden pacientes.',
    },
    {
      title: 'Lo montamos con tus tratamientos',
      description: 'Configuramos el agente con tus tratamientos, tus precios y los tiempos de tu agenda.',
    },
    {
      title: 'Lo conectamos y lo probáis vosotros',
      description:
        'Se conecta al WhatsApp de tu clínica y a tu agenda, y lo revisa tu equipo antes de que lo vea un paciente.',
    },
    {
      title: 'Lo afinamos con las conversaciones reales',
      description: 'Revisamos juntos lo que va pasando cada semana y ajustamos las respuestas.',
    },
  ],
};

// ---------------------------------------------------------------------------
// S11 — FAQ (§6 S11)
// ---------------------------------------------------------------------------

export type FaqItem = {
  id: string;
  pregunta: string;
  /** TODO: sin redactar, ver nota bajo el array. */
  respuesta: string;
};

export type FaqContent = {
  eyebrow: string;
  title: string;
  items: FaqItem[];
};

// TODO (§6 S11, §9.4): LANDING-DENTAL.md solo fija las preguntas, no las
// respuestas. Las de precio, permanencia y datos de paciente las valida Matt
// explícitamente antes de publicar; el resto tampoco tiene texto fuente, así
// que se dejan igual de vacías para no inventar tono ni contenido a ojo.
export const faq: FaqContent = {
  eyebrow: 'Preguntas frecuentes',
  title: 'Antes de que preguntes',
  items: [
    { id: 'saben-que-no-es-persona', pregunta: '¿Mis pacientes van a saber que no es una persona?', respuesta: '' },
    { id: 'datos-pacientes', pregunta: '¿Qué pasa con los datos de mis pacientes?', respuesta: '' },
    { id: 'urgencia-dentista', pregunta: '¿Y si una urgencia necesita hablar con el dentista?', respuesta: '' },
    { id: 'precios-tratamientos', pregunta: '¿Puede dar precios de tratamientos?', respuesta: '' },
    { id: 'conecta-programa-gestion', pregunta: '¿Se conecta con mi programa de gestión?', respuesta: '' },
    { id: 'precio-permanencia', pregunta: '¿Cuánto cuesta y hay permanencia?', respuesta: '' },
    { id: 'trabajo-equipo', pregunta: '¿Cuánto trabajo tiene esto para mi equipo?', respuesta: '' },
    // Añadida: con canal único, un dentista pregunta por el teléfono sí o sí.
    // Mejor responderla en la página que dejar que la piense en silencio.
    { id: 'y-el-telefono', pregunta: '¿Y las llamadas de teléfono?', respuesta: '' },
  ],
};

// ---------------------------------------------------------------------------
// S12 — Cierre (§6 S12)
// ---------------------------------------------------------------------------

export type ClosingContent = {
  title: string;
};

export const closing: ClosingContent = {
  title: 'La clínica que contesta primero se queda al paciente. Que sea la tuya.',
};

// ---------------------------------------------------------------------------
// Agregado
// ---------------------------------------------------------------------------

export type LandingDentalContent = {
  meta: MetaContent;
  cta: CtaContent;
  hero: HeroContent;
  heroDemo: HeroDemoContent;
  credibility: CredibilityContent;
  problem: ProblemContent;
  solution: SolutionContent;
  features: FeaturesContent;
  human: HumanContent;
  integrations: IntegrationsContent;
  calculator: CalculatorContent;
  deliverables: DeliverablesContent;
  process: ProcessContent;
  faq: FaqContent;
  closing: ClosingContent;
};

export const landingDentalContent: LandingDentalContent = {
  meta,
  cta,
  hero,
  heroDemo,
  credibility,
  problem,
  solution,
  features,
  human,
  integrations,
  calculator,
  deliverables,
  process,
  faq,
  closing,
};
