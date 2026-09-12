import type { FormSchema } from '@/lib/form-types';

export const genericFormSchema: FormSchema = {
  id: 'generic',
  meta: {
    title: 'Cuéntanos sobre tu clínica',
    description:
      'Unas preguntas rápidas sobre cómo gestionas WhatsApp hoy, para llegar a la llamada con lo importante ya claro.',
  },
  intro: {
    eyebrow: 'Antes de la llamada',
    heading: 'Cuéntanos sobre tu clínica',
    subheading: 'Menos de dos minutos, para que la llamada vaya directa a lo que importa.',
  },
  steps: [
    {
      id: 'current_handling',
      tipo: 'single-select',
      pregunta: '¿Cómo contestáis hoy los mensajes de WhatsApp?',
      opciones: [
        'Los contesto yo',
        'Los contesta alguien de mi equipo',
        'Se nos acumulan y contestamos tarde',
        'Todavía no usamos WhatsApp en la clínica',
      ],
      requerido: true,
    },
    {
      id: 'weekly_volume',
      tipo: 'single-select',
      pregunta: '¿Cuántos mensajes de WhatsApp recibís a la semana aproximadamente?',
      opciones: ['Menos de 20', 'Entre 20 y 100', 'Más de 100', 'No lo sé con exactitud'],
      requerido: true,
    },
    {
      id: 'main_goal',
      tipo: 'single-select',
      pregunta: '¿Qué te gustaría mejorar?',
      opciones: [
        'Responder más rápido',
        'Captar más pacientes',
        'Reducir el trabajo manual',
        'Hacer mejor seguimiento de cada paciente',
      ],
      requerido: true,
    },
    {
      id: 'current_tools',
      tipo: 'single-select',
      pregunta: '¿Qué usáis para gestionar pacientes y citas?',
      opciones: [
        'Gesden G5',
        'Gesden One',
        'Doctoralia',
        'Odontonet',
        'Dentalink',
        'Nubimed',
        'Klinikare',
        'Clini Cloud',
        'Otro',
      ],
      otro: { placeholder: 'Cuál' },
      requerido: true,
    },
    {
      id: 'team_size',
      tipo: 'single-select',
      pregunta: '¿Cuántas personas atienden hoy a los pacientes?',
      opciones: ['Solo yo', 'Entre 2 y 5', 'Más de 5'],
      requerido: true,
    },
    {
      id: 'timeline',
      tipo: 'single-select',
      pregunta: '¿Para cuándo te gustaría tenerlo en marcha?',
      opciones: ['Cuanto antes', 'En el próximo mes', 'Todavía estoy explorando opciones'],
      requerido: true,
    },
  ],
  confirmation: {
    title: 'Listo. Ya tenemos lo que necesitábamos.',
    subtitle:
      'El siguiente paso es una llamada de 30 minutos para ver si esto encaja con tu clínica. Elige el hueco que mejor te venga.',
    calendlyLabel: 'Agendar llamada',
  },
};
