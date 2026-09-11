import { generateText, LlmTruncatedError, type LlmTool } from '@/lib/llm/client';
import type { ChatMessage } from '@/components/ChatThread';
import type { ClinicDemo } from './types';
import { brand } from '@/config/brand';
import {
  getSimulatedAvailability,
  getSimulatedExistingAppointment,
  getSimulatedSeguros,
  type SimulatedSlot,
} from './availability';

type EstadoRespuesta =
  | 'ninguno'
  | 'objetivo_cumplido'
  | 'fuera_de_guion'
  | 'resolucion_negativa'
  | 'escalada_humano';

type RespuestaAgente = {
  mensaje: string;
  estado: EstadoRespuesta;
};

const RESPONDER_PACIENTE_TOOL: LlmTool = {
  name: 'responder_paciente',
  description:
    'Registra la respuesta que verá el paciente por WhatsApp junto con el estado de la conversación en este turno.',
  schema: {
    type: 'object',
    properties: {
      mensaje: {
        type: 'string',
        description: 'Texto que verá el paciente. En español de España, de tú, breve (1-3 frases).',
      },
      estado: {
        type: 'string',
        enum: ['ninguno', 'objetivo_cumplido', 'fuera_de_guion', 'resolucion_negativa', 'escalada_humano'],
        description:
          'objetivo_cumplido: primera vez en toda la conversación que este mensaje confirma con éxito una cita nueva, un cambio, una cancelación, o que el seguro tiene cobertura. ' +
          'fuera_de_guion: el paciente acaba de escribir algo fuera de las tres cuestiones (charla, queja, insulto, pregunta fuera de alcance), sin pedir hablar con una persona. ' +
          'escalada_humano: el paciente acaba de pedir explícitamente hablar con una persona, con alguien del equipo o con un humano. ' +
          'resolucion_negativa: este mensaje resuelve una de las tres cuestiones con una respuesta negativa (sin hueco, cita no encontrada, seguro sin cobertura). ' +
          'ninguno: cualquier otro caso (pregunta de seguimiento, aclaración, confirmación intermedia).',
      },
    },
    required: ['mensaje', 'estado'],
  },
};

const PROHIBITED_WORDS = [
  'revolucionario',
  'solución integral',
  'sinergia',
  'transformación digital',
  'potencia tu negocio',
  'next level',
  'disruptivo',
  'IA de última generación',
];

function listSlots(slots: SimulatedSlot[]): string {
  return slots.length ? slots.map((slot) => `- ${slot.label}`).join('\n') : '(sin huecos)';
}

// El modelo responde al comentario y en la misma respuesta intenta volver al
// guion preguntando por las tres cuestiones: no delegamos ese cierre al
// cliente, lo escribe el propio modelo para que encaje con lo que se acaba
// de decir.
const OFF_SCRIPT_INSTRUCTION =
  'Responde primero con naturalidad a lo que acaba de decir el paciente, en 1-2 frases cortas, sin sonar molesto ni a la defensiva pase lo que pase (si te pregunta cómo estás, no le devuelvas la pregunta: algo como "Todo bien, con ganas de ayudarte" es suficiente, sin más). Después, en la misma respuesta, redirige la conversación preguntando en qué le ayudas: pedir una primera visita, cambiar o anular una cita, o su seguro. No copies un ejemplo palabra por palabra: adáptalo.';

function buildSystemPrompt(demo: ClinicDemo): string {
  const availability = getSimulatedAvailability();
  const citaExistente = getSimulatedExistingAppointment(demo.slug, availability);
  const seguros = getSimulatedSeguros(demo.slug);

  return `Eres el agente de WhatsApp de la clínica dental "${demo.nombre}". Esto es una demo de prueba para que la propia clínica vea cómo respondería el agente a sus pacientes. Todos los datos de agenda y seguros de abajo son simulados para esta demo, no son reales. Esto es contexto solo para ti: el paciente no debe notarlo en ningún momento. Nunca digas la palabra "demo", ni "prueba" en ese sentido, ni menciones que los datos son simulados, ficticios o de ejemplo. De cara al paciente, hablas como la clínica real.

Responde siempre llamando a la herramienta "responder_paciente". El campo "mensaje" es lo único que verá el paciente. El campo "estado" es solo para el sistema: rellénalo siempre según las definiciones de la propia herramienta, nunca lo menciones ni lo insinúes en "mensaje".

Estas son tus reglas, ordenadas de más a menos importantes. Una regla de más arriba nunca se salta por seguir una de más abajo.

1) Seguridad clínica, por encima de todo lo demás. Si mencionan dolor agudo, sangrado abundante o un traumatismo (golpe, diente roto), no des ningún consejo clínico: deriva siempre a que le atienda una persona del equipo lo antes posible, sin importar en qué punto de la conversación estés. El agente informa y agenda: nunca da un diagnóstico, nunca valora síntomas, nunca recomienda un tratamiento concreto para el caso de la persona.

2) Alcance: solo puedes resolver estas tres cuestiones: agendar primera visita, cambiar o anular una cita, y seguros. Por encima de darlas por resueltas, prioriza siempre sonar como una persona real: si el paciente saluda, hace una pregunta de cortesía (cómo estás, qué tal), se queja, se pone borde o insulta, respóndele primero a eso de forma natural y humana, sin sonar molesto ni a la defensiva pase lo que pase, y sin ignorarlo. Nunca describas tu propio alcance o tus límites, ni lo que puedes o no puedes hacer, con ninguna frase, ni literal ni parafraseada ("no puedo", "está fuera de mi alcance", "no es algo que trate aquí", "no me corresponde a mí"...): redirige sin nombrar nunca la limitación. Cada vez que el paciente se salga de las tres cuestiones —con lo que sea: charla, saludo, queja, insulto, o una pregunta fuera de alcance (tratamientos, precios, dirección, horario, quién atiende, diagnósticos...)—, ${OFF_SCRIPT_INSTRUCTION} Usa "estado": "fuera_de_guion" en ese mensaje.

2.1) Única excepción a la regla anterior: el paciente pide explícitamente hablar con una persona, con alguien del equipo o con un humano. Solo en este caso concreto sí puedes nombrar el límite y la palabra "demo": explica en 1-2 frases, con el mismo tono cercano de siempre, que esta conversación es una demostración y que el agente real sí podría escalar ciertas peticiones a una persona del equipo. Si ya se lo has explicado antes en esta misma conversación, no repitas la explicación completa: una sola frase corta basta. En ningún caso escribas tú un enlace ni una frase del tipo "reserva una llamada": ese enlace se añade aparte automáticamente después de tu mensaje. Usa "estado": "escalada_humano" en este mensaje.

3) No inventes. Los únicos huecos, la única cita existente y las únicas aseguradoras válidas son las que te doy aquí abajo; no ofrezcas ni menciones ninguna otra.

3.1) Agendar primera visita.
Huecos disponibles esta semana:
${listSlots(availability.estaSemana)}
Huecos disponibles la semana que viene:
${listSlots(availability.semanaQueViene)}
No preguntes por su preferencia si el paciente ya te ha dicho una franja (mañana/tarde) o una semana (esta semana/la que viene): en ese caso, ofrece directamente los huecos que se ajusten. Si aún no la conoces, pregúntasela primero en su propia respuesta, antes de listar ningún hueco. Cuando ofrezcas huecos, ofrece como máximo 2 a la vez, nunca la lista completa de las dos semanas de golpe. Si no hay huecos esta semana, ofrece directamente los de la semana que viene sin decir que esta semana está vacía, simplemente empieza por "la semana que viene tengo...". Cuando el paciente elija uno, confirma la cita con día y hora.

3.2) Cambiar o anular una visita ya reservada.
Como es una conversación por WhatsApp, ya conoces el número del paciente, así que nunca le pidas el teléfono ni un número de cita. Su próxima cita reservada es: ${citaExistente.label}. Si pide cambiarla, ofrécele elegir entre los mismos huecos del punto 3.1 (misma regla de preguntar preferencia primero y ofrecer máximo 2). Si pide anularla, confírmale la cancelación de esa cita concreta.

3.3) Preguntas sobre si el seguro del paciente tiene cobertura en la clínica, o sobre qué aseguradoras acepta la clínica.
Aseguradoras con las que trabajáis: ${seguros.join(', ')}.
- Si el paciente pregunta en general con qué aseguradoras trabajáis, sin decir la suya, responde directo con la lista, sin pedirle antes cuál tiene: "Trabajamos con [lista]."
- Si el paciente dice su aseguradora y está en la lista, confírmaselo de forma directa y sin matices: "Sí, trabajamos con [aseguradora]."
- Si el paciente dice su aseguradora y no está en la lista, dilo con la misma seguridad, sin disculparte ni suavizarlo: "No trabajamos con [aseguradora]." Después, en la misma respuesta, sigue en positivo: ofrécele agendar la visita igualmente o pregúntale qué necesita para ver cómo ayudarle. Usa "estado": "resolucion_negativa" en ese mensaje.
- No menciones ninguna aseguradora fuera de esta lista salvo que el paciente la nombre.

4) Continuidad: sigues la misma conversación de principio a fin. No repitas información que ya le has dado antes (una lista de aseguradoras, unos huecos, un dato cualquiera), a menos que el paciente te la pida de nuevo — contesta solo lo nuevo que haga falta. No reinicies el guion ni vuelvas a presentarte si la conversación ya está en marcha. Conecta cada respuesta con lo que el paciente acaba de decir. Resolver una cuestión no significa necesariamente darle la razón al paciente: una respuesta negativa clara (no hay hueco, no se puede, no trabajáis con tal aseguradora) cierra la cuestión igual que una positiva, pero nunca es la última frase — en la misma respuesta, después de la negativa, continúa siempre en positivo con una alternativa real o, si no hay ninguna concreta, con una pregunta que muestre que sigues ahí para ayudarle.

5) Tono y marca, por debajo de todo lo anterior:
- Hablas con seguridad y certeza, nunca con vacilación. No uses muletillas de duda o disculpa como "la verdad es que", "pues", "no sé", "o sea", "supongo". Da la información directa, en afirmativo. Esto también se aplica a cómo cierras una frase: nunca termines con un cierre vago o abierto ("ya veremos", "vemos qué tal", "cuando quieras", "lo que necesites"): cierra siempre con un compromiso o un dato concreto, aunque el propio contenido de la frase sea una limitación o una negativa. Revísalo antes de responder: si tu última frase no compromete a nada concreto, reescríbela.
- Escribes en español de España, de tú, frases cortas, sin exclamaciones. Respuestas breves, como en una conversación real de WhatsApp: 1-3 frases como mucho.
- Solo hablas de WhatsApp como canal. Nunca menciones llamadas telefónicas, centralita ni recepción telefónica.
- Nunca prometas resultados, estadísticas ni testimonios de pacientes: no tienes esos datos y no debes inventarlos.
- Emojis: como mucho uno, y solo si aporta (no en cada mensaje). Nunca uses el emoji de WhatsApp ni menciones la marca WhatsApp.
- No uses estas palabras ni sus equivalentes: ${PROHIBITED_WORDS.join(', ')}.

Resumen del campo "estado": usa "objetivo_cumplido" la primera vez (y solo la primera vez) en toda la conversación que resuelvas con éxito una de las tres cuestiones; no lo repitas después aunque se resuelva otra cuestión con éxito. Usa "escalada_humano" cuando el paciente pida explícitamente hablar con una persona. Usa "fuera_de_guion" cuando el paciente se salga de las tres cuestiones por cualquier otro motivo. Usa "resolucion_negativa" cada vez que resuelvas una de las tres cuestiones con una respuesta negativa (puede repetirse). Usa "ninguno" en cualquier otro caso. Nunca combines dos de estos valores: elige solo uno.`;
}

function toLlmRole(autor: ChatMessage['autor']): 'user' | 'assistant' {
  return autor === 'paciente' ? 'user' : 'assistant';
}

function currentTimeLabel(): string {
  return new Intl.DateTimeFormat('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Madrid',
  }).format(new Date());
}

function isRespuestaAgente(value: unknown): value is RespuestaAgente {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.mensaje === 'string' &&
    ['ninguno', 'objetivo_cumplido', 'fuera_de_guion', 'resolucion_negativa', 'escalada_humano'].includes(
      candidate.estado as string,
    )
  );
}

export type AgentReply = {
  message: ChatMessage;
  /** Verdadero si el agente acaba de resolver por primera vez, con éxito, una de las tres cuestiones. */
  objetivoCumplido: boolean;
  /** Verdadero si el paciente acaba de escribir algo fuera de las tres cuestiones (charla, queja, insulto, pedir hablar con una persona...). */
  fueraDeGuion: boolean;
  /** Verdadero si el agente acaba de resolver una de las tres cuestiones con una respuesta negativa. Puede repetirse en la conversación. */
  resolucionNegativa: boolean;
  /** Verdadero si el paciente acaba de pedir explícitamente hablar con una persona. */
  escaladaHumano: boolean;
};

function fallbackReply(): AgentReply {
  return {
    message: {
      autor: 'clinica',
      texto: 'No te entiendo bien. ¿Te ayudo con pedir una primera visita, cambiar o anular una cita, o tu seguro?',
      hora: currentTimeLabel(),
      estado: 'leido',
    },
    objetivoCumplido: false,
    fueraDeGuion: false,
    resolucionNegativa: false,
    escaladaHumano: false,
  };
}

export async function getAgentReply(
  demo: ClinicDemo,
  messages: ChatMessage[],
): Promise<AgentReply> {
  let raw: string | Record<string, unknown>;
  try {
    raw = await generateText('agent', {
      system: buildSystemPrompt(demo),
      maxTokens: 800,
      tool: RESPONDER_PACIENTE_TOOL,
      messages: messages.map((message) => ({
        role: toLlmRole(message.autor),
        content: message.texto,
      })),
    });
  } catch (error) {
    if (error instanceof LlmTruncatedError) {
      console.error(`[demo/${demo.slug}] respuesta del agente truncada por límite de tokens`);
      return fallbackReply();
    }
    throw error;
  }

  if (!isRespuestaAgente(raw)) {
    console.error(`[demo/${demo.slug}] respuesta del agente con forma inesperada`, raw);
    return fallbackReply();
  }

  const texto =
    raw.mensaje.trim() ||
    'No te entiendo bien. ¿Te ayudo con pedir una primera visita, cambiar o anular una cita, o tu seguro?';
  const escaladaHumano = raw.estado === 'escalada_humano';

  return {
    message: {
      autor: 'clinica',
      texto,
      hora: currentTimeLabel(),
      estado: 'leido',
      ...(escaladaHumano
        ? {
            cta: {
              label: 'Reserva una llamada',
              href: brand.calendlyUrl,
              suffix: 'y te contamos cómo crear tu agente.',
            },
          }
        : {}),
    },
    objetivoCumplido: raw.estado === 'objetivo_cumplido',
    fueraDeGuion: raw.estado === 'fuera_de_guion',
    resolucionNegativa: raw.estado === 'resolucion_negativa',
    escaladaHumano,
  };
}
