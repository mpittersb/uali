import { brand } from '@/config/brand';
import type { LegalContent } from './types';

export const cookiesContent: LegalContent = {
  title: 'Política de cookies',
  lastUpdated: '17 de agosto de 2026',
  sections: [
    {
      heading: 'Qué es una cookie',
      blocks: [
        {
          type: 'p',
          text: 'Una cookie es un pequeño archivo que se guarda en tu navegador cuando visitas una web. Sirve para recordar información entre páginas o entre visitas, como tu elección sobre las propias cookies.',
        },
      ],
    },
    {
      heading: 'Cookies que usamos',
      blocks: [
        {
          type: 'p',
          text: `${brand.domain} utiliza una cookie propia y, solo si la aceptas, cookies de terceros para medir el rendimiento de los anuncios.`,
        },
        {
          type: 'list',
          items: [
            'consent (propia, necesaria): guarda si has aceptado o rechazado las cookies de medición. Dura 6 meses. Sin esta cookie no podríamos recordar tu elección y el banner volvería a aparecer en cada visita.',
            'Meta Pixel (de terceros, solo tras aceptar): permite medir qué anuncios de Meta (Facebook e Instagram) generan visitas y envíos del formulario en este sitio.',
            'Google Analytics 4 (de terceros, solo tras aceptar): permite medir qué páginas se visitan y desde qué campañas llega el tráfico.',
          ],
        },
        {
          type: 'p',
          text: 'No usamos cookies de terceros con fines distintos a la medición descrita arriba, ni las cargamos hasta que las aceptas expresamente en el banner.',
        },
      ],
    },
    {
      heading: 'Cómo gestionar tu elección',
      blocks: [
        {
          type: 'p',
          text: 'Al entrar en el sitio por primera vez, un banner te permite aceptar o rechazar las cookies de medición, ambas opciones con el mismo peso visual. Si rechazas, esas cookies no se cargan y solo se guarda la cookie propia con tu elección.',
        },
        {
          type: 'p',
          text: `Para cambiar tu elección más adelante, borra la cookie «consent» desde la configuración de tu navegador: el banner volverá a aparecer en tu siguiente visita a ${brand.domain}.`,
        },
      ],
    },
    {
      heading: 'Cómo eliminar las cookies desde tu navegador',
      blocks: [
        {
          type: 'p',
          text: 'También puedes eliminar o bloquear cookies en cualquier momento desde la configuración de privacidad de tu navegador (Chrome, Firefox, Safari, Edge…). Ten en cuenta que bloquear todas las cookies puede afectar al funcionamiento normal de esta y otras webs.',
        },
      ],
    },
  ],
};
