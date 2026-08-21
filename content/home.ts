import type { ChatMessage } from '@/components/ChatThread';

export type HomeContent = {
  meta: {
    title: string;
    description: string;
  };
  ctaLabel: string;
  ctaHref: string;
  hero: {
    eyebrow: string;
    headline: string;
    subhead: string;
    chat: ChatMessage[];
  };
  problem: {
    eyebrow: string;
    title: string;
    scenarios: { title: string; description: string }[];
  };
  solution: {
    eyebrow: string;
    title: string;
    services: { title: string; description: string }[];
  };
  howItWorks: {
    eyebrow: string;
    title: string;
    steps: { title: string; description: string }[];
  };
  integrations: {
    eyebrow: string;
    title: string;
    description: string;
    categories: string[];
  };
  faq: {
    eyebrow: string;
    title: string;
    items: { id: string; pregunta: string; respuesta: string }[];
  };
  closing: {
    title: string;
  };
};

export const homeContent: HomeContent = {
  meta: {
    title: 'Contesta cada mensaje de WhatsApp a tiempo',
    description:
      'Automatización de WhatsApp, captación de leads y atención al cliente para pymes. Cada mensaje recibe respuesta en menos de un minuto, a cualquier hora.',
  },
  ctaLabel: 'Ver si encaja',
  ctaHref: '/empezar',
  hero: {
    eyebrow: 'Atención por WhatsApp',
    headline: 'Mientras tú duermes, tu cliente ya le ha escrito a otro.',
    subhead:
      'Cada mensaje recibe respuesta en menos de un minuto, a cualquier hora, sin sumar una persona más al equipo.',
    chat: [
      {
        autor: 'cliente',
        texto: 'Hola, ¿seguís teniendo hueco esta semana?',
        hora: '23:12',
      },
      {
        autor: 'negocio',
        texto: 'Hola. Sí, tenemos hueco el jueves a las 10:00 o el viernes a las 17:30, ¿cuál te viene mejor?',
        hora: '23:12',
        estado: 'leido',
      },
      {
        autor: 'cliente',
        texto: 'El viernes a las 17:30 me viene perfecto',
        hora: '23:13',
      },
      {
        autor: 'negocio',
        texto: 'Quedas apuntado para el viernes a las 17:30. Te escribimos un recordatorio el día antes.',
        hora: '23:13',
        estado: 'entregado',
      },
    ],
  },
  problem: {
    eyebrow: 'El problema',
    title: 'No es falta de clientes. Es que no llegas a todos a tiempo.',
    scenarios: [
      {
        title: 'Las 22:40 de un martes',
        description:
          'Un cliente escribe preguntando precio, horario o disponibilidad. Nadie lo ve hasta la mañana siguiente. Para entonces ya ha escrito a dos negocios más y ha quedado con el que respondió primero.',
      },
      {
        title: 'El sábado que nadie mira el móvil',
        description:
          'Fin de semana, festivo o vacaciones: los mensajes se van acumulando sin que nadie se dé cuenta. El lunes hay quince conversaciones sin abrir y a varias ya no tiene sentido responder.',
      },
      {
        title: 'La misma pregunta, la enésima vez',
        description:
          'Horario, precio, dirección, disponibilidad. Alguien del equipo se pasa media mañana escribiendo lo mismo una y otra vez, en lugar de atender lo que de verdad necesita a una persona.',
      },
      {
        title: 'El lead que se enfría en una hora',
        description:
          'Alguien rellena un formulario o escribe con intención real de contratar. Si la respuesta tarda más de un rato, la urgencia con la que escribió ya ha desaparecido y prueba con otro.',
      },
    ],
  },
  solution: {
    eyebrow: 'La solución',
    title: 'Tres piezas, un mismo objetivo: que ningún cliente se quede esperando.',
    services: [
      {
        title: 'Automatización de WhatsApp',
        description:
          'Cada mensaje recibe respuesta al momento, de día y de noche, sin que nadie tenga que estar pendiente del teléfono.',
      },
      {
        title: 'Captación de leads',
        description:
          'Cada visita a tu web o a tus redes se convierte en una conversación real, en lugar de perderse en un formulario que nadie revisa a tiempo.',
      },
      {
        title: 'Atención al cliente',
        description:
          'Las preguntas de siempre se resuelven solas. Tu equipo entra solo cuando la conversación necesita de verdad a una persona.',
      },
    ],
  },
  howItWorks: {
    eyebrow: 'Cómo funciona',
    title: 'De la primera llamada al primer mensaje contestado solo',
    steps: [
      {
        title: 'Hablamos de tu negocio',
        description:
          'Vemos cómo gestionas hoy WhatsApp, qué preguntas se repiten y en qué momentos se están perdiendo clientes.',
      },
      {
        title: 'Montamos el sistema contigo',
        description:
          'Definimos qué contesta el sistema por su cuenta y qué conversaciones pasan directamente a tu equipo.',
      },
      {
        title: 'Lo conectamos y lo probamos',
        description:
          'Se conecta a tu número de WhatsApp y lo probamos juntos antes de que reciba un solo mensaje real.',
      },
      {
        title: 'Ajustamos con lo que ves',
        description:
          'Revisamos las conversaciones contigo y afinamos las respuestas con lo que va pasando cada semana.',
      },
    ],
  },
  integrations: {
    eyebrow: 'Encaja con lo que ya usas',
    title: 'No hace falta cambiar de herramientas',
    description:
      'Se conecta con tu calendario, tu hoja de cálculo o el CRM que ya usas, para que cada cita y cada lead queden donde ya los buscas.',
    categories: ['Calendario', 'Hoja de cálculo', 'CRM', 'Gestión de reservas'],
  },
  faq: {
    eyebrow: 'Preguntas frecuentes',
    title: 'Antes de que preguntes',
    items: [
      {
        id: 'precio',
        pregunta: '¿Cuánto cuesta?',
        respuesta:
          'Depende del volumen de mensajes y de qué partes del proceso quieras automatizar. Te damos un presupuesto cerrado después de ver tu caso concreto en la llamada.',
      },
      {
        id: 'permanencia',
        pregunta: '¿Hay permanencia?',
        respuesta:
          'No. Al ser de los primeros proyectos, trabajamos sin permanencia forzosa: si en algún momento decides dejarlo, lo dejamos sin más.',
      },
      {
        id: 'prefiere-persona',
        pregunta: '¿Y si mi cliente prefiere hablar con una persona?',
        respuesta:
          'Puede pedirlo en cualquier momento y la conversación pasa a alguien de tu equipo. El sistema está para agilizar, no para sustituir a nadie que quiera hablar contigo.',
      },
      {
        id: 'no-sabe-responder',
        pregunta: '¿Qué pasa cuando el sistema no sabe qué responder?',
        respuesta:
          'Detecta que no puede resolverlo y deriva la conversación a una persona, con todo el contexto ya escrito. Nadie recibe una respuesta inventada ni se queda sin contestar.',
      },
      {
        id: 'tiempo-implantacion',
        pregunta: '¿Cuánto se tarda en tenerlo funcionando?',
        respuesta:
          'Primero definimos juntos qué preguntas y procesos automatizar, después lo conectamos y lo probamos contigo antes de ponerlo en marcha. El ritmo lo marca lo que necesites revisar, no un plazo fijo.',
      },
      {
        id: 'sustituye-equipo',
        pregunta: '¿Sustituye a mi equipo?',
        respuesta:
          'No. Se encarga de lo repetitivo y de las horas en las que nadie puede contestar. Las conversaciones que de verdad necesitan a una persona siguen llegando a tu equipo.',
      },
    ],
  },
  closing: {
    title:
      'El próximo mensaje puede llegar un sábado a las 22:40. Que alguien conteste no debería depender de quién esté mirando el móvil en ese momento.',
  },
};
