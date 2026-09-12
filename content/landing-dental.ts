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
  /** Solo aparece en el footer. Abre Calendly (brand.calendlyUrl) en pestaña nueva. */
  secondaryLabel: string;
};

export const cta: CtaContent = {
  primaryLabel: 'Habla con nosotros',
  secondaryLabel: 'Hablar con nosotros',
};

// TODO (§3, §8.3, decisión de Matt): mientras no esté definido dónde
// aterrizan las respuestas de /empezar (webhook/Notion sin configurar), el
// CTA primario salta ese formulario y va directo a Calendly (ver
// CalendlyButton). Cuando el destino de leads esté resuelto, retomar el
// flujo original: paso 1 = URL de la clínica (campo único) y datos de
// contacto al final, tras una interfaz `onSubmitClinicUrl(url)` aislada. No
// inventar el escaneo ni prometer un plazo.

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
  eyebrow: 'Tu WhatsApp, atendido a cualquier hora',
  headline: 'Más pacientes, solo por contestar a tiempo.',
  subhead:
    'Un agente que contesta el WhatsApp de tu clínica con tu tono, resuelve dudas y agenda la cita. De día, de noche y en fin de semana.',
};

// --- S1 / §8.1 — Demo del hero: misma interfaz de chat y mismo agente en vivo
// que /demo/[slug] (ver components/DemoChatInterface.tsx y
// app/api/hero-demo/chat/route.ts), sobre una clínica ficticia sin datos
// reales. -----------------------------------------------------------------

export type HeroDemoContent = {
  /** Clínica ficticia, nombre neutro, claramente de ejemplo. Se muestra en la cabecera del móvil. */
  clinicaFicticia: string;
};

export const heroDemo: HeroDemoContent = {
  clinicaFicticia: 'Clínica Dental Demo',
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
  title: 'Cuando contestas, el paciente ya tiene cita en otra clínica',
  scenarios: [
    {
      title: 'Respuesta tarde',
      description:
        'El paciente escribe a las dos. Recepción lo lee a las cinco. Ya tiene cita en otra clínica.',
    },
    {
      title: 'Urgencias en fin de semana',
      description:
        'Te escriben el domingo. El lunes ya no te necesitan.',
    },
    {
      title: 'Preguntas en bucle',
      description:
        'Precio, seguros, parking. Demasiado tiempo invertido en responder las mismas preguntas.',
    },
    {
      title: 'Horas muertas',
      description:
        'Una ausencia sin avisar y una hora que nadie llega a rellenar',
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
  title: 'Un agente que atiende tu WhatsApp como lo haría tu equipo.',
  cards: [
    {
      title: 'Contesta y agenda',
      description:
        'Da hora para primera visita, revisión o urgencia según tus huecos reales y tus tiempos por tratamiento.',
    },
    {
      title: 'Responde lo de siempre',
      description:
        'Precio de la primera visita, seguros con los que trabajas, dirección, parking y financiación. Con tus condiciones, no con las de un chatbot genérico.',
    },
    {
      title: 'Una persona cuando hace falta',
      description:
        'Cuando la conversación necesita a una persona, el agente avisa a tu equipo con toda la información necesaria.',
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
  eyebrow: 'En la práctica',
  title: 'Más pacientes. Menos trabajo.',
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
// S7 — Encaja con lo que ya usas (§6 S7)
// ---------------------------------------------------------------------------

export type IntegrationsContent = {
  eyebrow: string;
  title: string;
  subhead: string;
  /** Formulación honesta sin marcas, ver TODO. */
  chips: string[];
};

export const integrations: IntegrationsContent = {
  eyebrow: 'Tu sistema actual',
  title: 'No cambiamos tu sistema, construimos sobre lo que ya existe.',
  subhead:
    'Nos adaptamos a tu programa de gestión, tu agenda y cómo ya trabaja tu equipo.',
  chips: ['Tu programa de gestión', 'Tu agenda', 'Tu hoja de pacientes'],
};

// TODO (§6 S7, importante): no poner ningún nombre concreto de software de
// gestión dental (Gesden, Dentalink, Klinikare, Clinicbox, Odontonet, etc.)
// hasta que Matt confirme con cuál hay integración real. Los chips de arriba
// son la formulación honesta mientras tanto — no sustituir a ojo.

// ---------------------------------------------------------------------------
// S8 — Calculadora de mensajes sin contestar (§6 S8, §8.2)
// ---------------------------------------------------------------------------

export type CalculatorStepperControl = {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  /** Valor por defecto, editable por el usuario. */
  default: number;
};

export type CalculatorContent = {
  eyebrow: string;
  title: string;
  paragraph: string;
  weeklyMissedMessages: CalculatorStepperControl;
  avgPatientValue: CalculatorStepperControl;
};

export const calculator: CalculatorContent = {
  eyebrow: 'Haz el cálculo',
  title: 'Estás perdiendo dinero',
  paragraph:
    'Pon tus números y calcula cuánto te cuesta al mes no contestar a tiempo.',
  weeklyMissedMessages: {
    id: 'weekly-missed-messages',
    label: 'Mensajes no contestados a tiempo en una semana',
    min: 5,
    max: 60,
    step: 1,
    default: 15,
  },
  avgPatientValue: {
    id: 'avg-patient-value',
    label: 'Ticket medio de cada paciente (€)',
    min: 0,
    max: 500,
    step: 5,
    default: 120,
  },
};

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
  respuesta: string;
};

export type FaqContent = {
  eyebrow: string;
  title: string;
  items: FaqItem[];
};

export const faq: FaqContent = {
  eyebrow: 'Preguntas frecuentes',
  title: 'Antes de que preguntes',
  items: [
    {
      id: 'saben-que-no-es-persona',
      pregunta: '¿Mis pacientes van a saber que no es una persona?',
      respuesta:
        'Sí, y a propósito. Se presenta como el asistente de la clínica en el primer mensaje, así nadie se siente engañado. Lo que el paciente nota de verdad es que le contestan en segundos. Y en cuanto pide algo que se sale de citas o información, la conversación pasa a tu equipo.',
    },
    {
      id: 'datos-pacientes',
      pregunta: '¿Qué pasa con los datos de mis pacientes?',
      respuesta:
        'Se maneja lo mínimo para dar una cita: nombre, teléfono y el motivo en una frase. Nada de historia clínica.',
    },
    {
      id: 'urgencia-dentista',
      pregunta: '¿Y si una urgencia necesita hablar con el dentista?',
      respuesta:
        'El asistente reconoce las señales de urgencia — dolor fuerte, golpe, sangrado, hinchazón — y hace dos cosas a la vez: le da al paciente el teléfono directo de la clínica y avisa a tu equipo en ese momento. No intenta resolverla ni da consejo clínico. Nunca.',
    },
    {
      id: 'precios-tratamientos',
      pregunta: '¿Puede dar precios de tratamientos?',
      respuesta:
        'Los que tú decidas. En lo que ya tiene un precio claro — primera visita, limpieza, blanqueamiento — lo dice sin rodeos. En lo demás responde que depende de la revisión y ofrece cita de valoración. Si una cifra no está en tu lista, no la dice. No se la inventa.',
    },
    {
      id: 'conecta-programa-gestion',
      pregunta: '¿Se conecta con mi programa de gestión?',
      respuesta:
        'Depende del tuyo. Si tiene una API abierta a terceros, la cita entra sola en tu agenda y no tocáis nada. Y si no la tiene, tampoco es un problema: montamos un sistema de solicitudes de cita donde tu equipo solo tiene que darle a confirmar.',
    },
    {
      id: 'precio-permanencia',
      pregunta: '¿Cuánto cuesta y hay permanencia?',
      respuesta:
        'El precio va de 200 € a 500 €, según cada clínica, más una pequeña cuota mensual. Te lo decimos cerrado antes de empezar, sin sorpresas. No hay permanencia: si un mes decides parar, paras.',
    },
    {
      id: 'trabajo-equipo',
      pregunta: '¿Cuánto trabajo tiene esto para mi equipo?',
      respuesta:
        'Una reunión de 40 minutos contigo: horarios, tratamientos, precios y las cinco preguntas que más os repiten. El resto lo montamos nosotros, y en unos 7 días lo tienes funcionando (si tu clínica tiene algo especial entre manos, puede irse un poco más). Tú lo pruebas, nos dices qué suena raro y lo ajustamos. Después tu equipo solo entra cuando el asistente le pasa una conversación.',
    },
    // Añadida: con canal único, un dentista pregunta por el teléfono sí o sí.
    // Mejor responderla en la página que dejar que la piense en silencio.
    {
      id: 'y-el-telefono',
      pregunta: '¿Y las llamadas de teléfono?',
      respuesta:
        'Esto es solo WhatsApp. Las llamadas se siguen cogiendo igual que ahora — con la diferencia de que recepción tiene las manos libres para cogerlas, porque ya no está tecleando mensajes entre paciente y paciente.',
    },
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
  integrations: IntegrationsContent;
  calculator: CalculatorContent;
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
  integrations,
  calculator,
  process,
  faq,
  closing,
};
