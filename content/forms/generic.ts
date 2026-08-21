import type { FormSchema } from '@/lib/form-types';

export const genericFormSchema: FormSchema = {
  id: 'generic',
  meta: {
    title: 'Cuéntanos sobre tu negocio',
    description:
      'Unas preguntas rápidas sobre cómo gestionas WhatsApp hoy, para llegar a la llamada con lo importante ya claro.',
  },
  intro: {
    eyebrow: 'Antes de la llamada',
    heading: 'Cuéntanos sobre tu negocio',
    subheading: 'Menos de dos minutos, para que la llamada vaya directa a lo que importa.',
  },
  steps: [
    {
      id: 'business_type',
      tipo: 'single-select',
      pregunta: '¿A qué se dedica tu negocio?',
      opciones: [
        'Clínica o centro de salud',
        'Inmobiliaria o gestoría',
        'Alojamiento o restauración',
        'Otro tipo de negocio',
      ],
      requerido: true,
    },
    {
      id: 'current_handling',
      tipo: 'single-select',
      pregunta: '¿Cómo contestáis hoy los mensajes de WhatsApp?',
      opciones: [
        'Los contesto yo',
        'Los contesta alguien de mi equipo',
        'Se nos acumulan y contestamos tarde',
        'Todavía no usamos WhatsApp para esto',
      ],
      requerido: true,
    },
    {
      id: 'weekly_volume',
      tipo: 'single-select',
      pregunta: '¿Cuántos mensajes de clientes recibís a la semana, más o menos?',
      opciones: ['Menos de 20', 'Entre 20 y 100', 'Más de 100', 'No lo sé con exactitud'],
      requerido: true,
    },
    {
      id: 'main_goal',
      tipo: 'single-select',
      pregunta: '¿Qué te gustaría mejorar primero?',
      opciones: [
        'Responder más rápido',
        'Captar más leads',
        'Reducir el trabajo manual',
        'Hacer mejor seguimiento de cada cliente',
      ],
      requerido: true,
    },
    {
      id: 'current_tools',
      tipo: 'multi-select',
      pregunta: '¿Qué usáis ahora para gestionar clientes y citas?',
      opciones: [
        'Calendario (Google, Outlook…)',
        'Hoja de cálculo',
        'CRM',
        'Sistema de reservas',
        'Nada de esto todavía',
      ],
      requerido: true,
    },
    {
      id: 'team_size',
      tipo: 'single-select',
      pregunta: '¿Cuántas personas atienden hoy a los clientes?',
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
    {
      id: 'contact',
      tipo: 'contact',
      pregunta: 'Ya casi está. ¿Cómo te contactamos?',
      requerido: true,
      nombreLabel: 'Nombre',
      nombrePlaceholder: 'Tu nombre',
      emailLabel: 'Email',
      emailPlaceholder: 'tu@email.com',
      telefonoLabel: 'Teléfono',
      telefonoPlaceholder: '600 000 000',
      consent: {
        prefix: 'He leído y acepto la ',
        linkLabel: 'política de privacidad',
        suffix: '.',
        href: '/legal/privacidad',
      },
    },
  ],
  confirmation: {
    title: 'Listo. Ya tenemos lo que necesitábamos.',
    subtitle:
      'El siguiente paso es una llamada de 30 minutos para ver si esto encaja con tu negocio. Elige el hueco que mejor te venga.',
    calendlyLabel: 'Agendar llamada',
  },
};
