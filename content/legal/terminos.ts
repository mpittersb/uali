import { brand } from '@/config/brand';
import type { LegalContent } from './types';

export const terminosContent: LegalContent = {
  title: 'Términos y condiciones',
  lastUpdated: '17 de agosto de 2026',
  sections: [
    {
      heading: 'Objeto',
      blocks: [
        {
          type: 'p',
          text: `Estos términos regulan el uso del sitio ${brand.domain} y, en concreto, del formulario a través del cual puedes solicitar una llamada para valorar el servicio de automatización de WhatsApp, captación de leads y atención al cliente de ${brand.name}.`,
        },
      ],
    },
    {
      heading: 'Qué ocurre al enviar el formulario',
      blocks: [
        {
          type: 'p',
          text: 'Al enviar el formulario, tus respuestas se remiten a nuestro sistema interno para preparar la llamada, y accedes a un enlace de Calendly para elegir el hueco que mejor te venga. El envío del formulario no supone ningún compromiso de contratación, ni para ti ni para nosotros: es simplemente el paso previo a una conversación.',
        },
        {
          type: 'p',
          text: 'Te pedimos que la información que facilites (nombre, email, teléfono y respuestas sobre tu negocio) sea veraz, para que la llamada pueda ser útil desde el primer minuto.',
        },
      ],
    },
    {
      heading: 'Sobre el precio del servicio',
      blocks: [
        {
          type: 'p',
          text: 'Este sitio no vende nada directamente ni fija un precio cerrado. El coste del servicio depende del volumen de mensajes y de qué partes del proceso se automaticen, y se concreta en la llamada, en función de tu caso.',
        },
      ],
    },
    {
      heading: 'Servicios de terceros implicados',
      blocks: [
        {
          type: 'p',
          text: `Para completar el proceso de contacto, el sitio se apoya en un webhook que reenvía el contenido del formulario a nuestra plataforma de automatización, y en Calendly para la gestión de la llamada. El uso de Calendly se rige por sus propios términos y política de privacidad, ajenos a ${brand.name}.`,
        },
      ],
    },
    {
      heading: 'Propiedad intelectual',
      blocks: [
        {
          type: 'p',
          text: `Los contenidos de este sitio (textos, diseño, estructura) son propiedad de ${brand.name} o se usan con autorización, y no pueden reproducirse ni reutilizarse sin permiso, más allá del uso normal de navegación.`,
        },
      ],
    },
    {
      heading: 'Modificación de estos términos',
      blocks: [
        {
          type: 'p',
          text: 'Podemos actualizar estos términos para reflejar cambios en el sitio o en el servicio. La fecha de la última actualización aparece al principio de esta página.',
        },
      ],
    },
    {
      heading: 'Legislación y fuero',
      blocks: [
        {
          type: 'p',
          text: 'Estos términos se rigen por la legislación española. Cualquier controversia se someterá a los juzgados y tribunales competentes conforme a la normativa vigente.',
        },
      ],
    },
  ],
};
