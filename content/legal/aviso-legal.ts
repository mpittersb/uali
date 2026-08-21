import { brand } from '@/config/brand';
import type { LegalContent } from './types';

export const avisoLegalContent: LegalContent = {
  title: 'Aviso legal',
  lastUpdated: '17 de agosto de 2026',
  sections: [
    {
      heading: 'Titularidad',
      blocks: [
        {
          type: 'p',
          text: `Este sitio web (${brand.domain}) es una iniciativa identificada como «${brand.name}». Para cualquier consulta relacionada con este aviso legal, puedes escribir a ${brand.email}.`,
        },
      ],
    },
    {
      heading: 'Objeto',
      blocks: [
        {
          type: 'p',
          text: `${brand.name} presenta un servicio de automatización de WhatsApp, captación de leads y atención al cliente dirigido a pequeñas y medianas empresas. El sitio no vende ni contrata nada directamente: su única función es explicar el servicio y recoger, a través de un formulario, los datos necesarios para concertar una llamada.`,
        },
      ],
    },
    {
      heading: 'Condiciones de uso',
      blocks: [
        {
          type: 'p',
          text: 'El acceso a este sitio es gratuito y no requiere registro. Al utilizarlo, aceptas hacerlo de forma diligente y de acuerdo con la ley, la buena fe y el orden público, sin utilizarlo para fines ilícitos o lesivos.',
        },
        {
          type: 'p',
          text: 'El formulario de contacto debe rellenarse con datos veraces. No está permitido introducir información falsa o de terceros sin su consentimiento.',
        },
      ],
    },
    {
      heading: 'Propiedad intelectual',
      blocks: [
        {
          type: 'p',
          text: `Los textos, el diseño, la estructura y demás contenidos de este sitio son propiedad de ${brand.name} o se utilizan con la debida autorización. No está permitida su reproducción, distribución o transformación sin permiso previo, salvo lo estrictamente necesario para la navegación normal.`,
        },
      ],
    },
    {
      heading: 'Enlaces y servicios de terceros',
      blocks: [
        {
          type: 'p',
          text: 'Este sitio enlaza con servicios de terceros para completar funciones que no presta directamente:',
        },
        {
          type: 'list',
          items: [
            'Calendly, para agendar la llamada tras completar el formulario.',
            'WhatsApp, para el contacto directo desde el enlace del pie de página.',
          ],
        },
        {
          type: 'p',
          text: `${brand.name} no es responsable del contenido ni de las políticas de esos servicios, que se rigen por sus propias condiciones.`,
        },
      ],
    },
    {
      heading: 'Limitación de responsabilidad',
      blocks: [
        {
          type: 'p',
          text: `${brand.name} procura que la información de este sitio sea correcta y esté actualizada, pero no garantiza la ausencia de errores ni la disponibilidad continua del servicio. El envío del formulario no genera ninguna obligación contractual: es un paso previo a una conversación.`,
        },
      ],
    },
    {
      heading: 'Legislación aplicable',
      blocks: [
        {
          type: 'p',
          text: 'Este aviso legal se rige por la legislación española. Cualquier controversia derivada del uso de este sitio se someterá a los juzgados y tribunales que correspondan conforme a la normativa vigente.',
        },
      ],
    },
  ],
};
