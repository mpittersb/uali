import { brand } from '@/config/brand';
import type { LegalContent } from './types';

export const privacidadContent: LegalContent = {
  title: 'Política de privacidad',
  lastUpdated: '17 de agosto de 2026',
  sections: [
    {
      heading: 'Responsable del tratamiento',
      blocks: [
        {
          type: 'p',
          text: `El responsable del tratamiento de tus datos es la iniciativa identificada como «${brand.name}». Puedes contactar en relación con tus datos escribiendo a ${brand.email}.`,
        },
      ],
    },
    {
      heading: 'Qué datos recogemos',
      blocks: [
        {
          type: 'p',
          text: `Cuando rellenas el formulario de ${brand.domain}, recogemos:`,
        },
        {
          type: 'list',
          items: [
            'Tu nombre, email y teléfono.',
            'Las respuestas que das a lo largo del formulario sobre tu negocio y cómo gestionas hoy WhatsApp.',
            'Parámetros UTM y página de referencia (referrer), para saber qué campaña te trajo hasta aquí.',
            'La fecha y hora del envío.',
          ],
        },
        {
          type: 'p',
          text: 'Si aceptas las cookies de medición, también recogemos datos de navegación a través de Meta Pixel y Google Analytics 4: ver la política de cookies para el detalle.',
        },
      ],
    },
    {
      heading: 'Con qué finalidad',
      blocks: [
        {
          type: 'list',
          items: [
            'Contactar contigo para valorar si el servicio encaja con tu negocio y, en su caso, agendar una llamada.',
            'Entender qué campañas generan interés real, para decidir en cuáles seguir invirtiendo.',
          ],
        },
      ],
    },
    {
      heading: 'Legitimación',
      blocks: [
        {
          type: 'p',
          text: 'La base legal para tratar tus datos de contacto es tu consentimiento expreso, que prestas al marcar la casilla del formulario antes de enviarlo. La base legal para las cookies de medición es también tu consentimiento, que puedes dar o retirar en cualquier momento desde el banner de cookies.',
        },
      ],
    },
    {
      heading: 'A quién se comunican tus datos',
      blocks: [
        {
          type: 'p',
          text: 'Tus datos no se venden ni se ceden a terceros con fines comerciales ajenos a este proyecto. Sí se comparten, en la medida necesaria para prestar el servicio, con:',
        },
        {
          type: 'list',
          items: [
            'La plataforma de automatización que recibe el contenido del formulario mediante un webhook, para poder gestionar la conversación de WhatsApp.',
            'Calendly, si llegas a agendar una llamada desde la pantalla de confirmación.',
            'Meta y Google, únicamente si aceptas las cookies de medición, para analizar el rendimiento de los anuncios.',
          ],
        },
      ],
    },
    {
      heading: 'Transferencias internacionales',
      blocks: [
        {
          type: 'p',
          text: 'Algunos de los proveedores anteriores (como Meta o Google) pueden tratar datos fuera del Espacio Económico Europeo. En esos casos, se apoyan en garantías reconocidas por el RGPD, como las cláusulas contractuales tipo aprobadas por la Comisión Europea.',
        },
      ],
    },
    {
      heading: 'Cuánto tiempo conservamos tus datos',
      blocks: [
        {
          type: 'p',
          text: 'Conservamos los datos del formulario mientras exista una relación o conversación activa contigo y, como máximo, durante los plazos legales aplicables. Si no llegamos a tener contacto tras el envío, los datos se conservan el tiempo razonable para poder retomar la conversación y se eliminan después.',
        },
      ],
    },
    {
      heading: 'Tus derechos',
      blocks: [
        {
          type: 'p',
          text: 'Puedes ejercer en cualquier momento tus derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad, escribiendo a ' +
            `${brand.email} e indicando el derecho que quieres ejercer y los datos que te identifican.`,
        },
        {
          type: 'p',
          text: 'También tienes derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (aepd.es) si consideras que el tratamiento de tus datos no se ajusta a la normativa.',
        },
      ],
    },
  ],
};
