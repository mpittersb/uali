import type { SVGProps } from 'react';

/**
 * Set de iconos de línea del proyecto: 24px, trazo 1.5, un solo estilo (§7 LANDING-DENTAL.md).
 * Sin relleno, hereda color por currentColor. No usar iconos de librerías externas aquí:
 * mantener este set cerrado evita mezclar estilos de trazo.
 */
type IconProps = SVGProps<SVGSVGElement>;

const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export function IconCalendarCheck(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="3.5" y="4.5" width="17" height="16" rx="2.5" />
      <path d="M3.5 9.5h17" />
      <path d="M8 3v3M16 3v3" />
      <path d="M8.5 14l2.2 2.2L15.5 12" />
    </svg>
  );
}

export function IconMessageQuestion(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 5.5h16v11.5H9.5L5.5 20.5V17H4z" />
      <path d="M10 10c0-1.2 1-2 2-2s2 .7 2 1.8c0 1-.6 1.4-1.3 1.8-.5.3-.7.6-.7 1.2" />
      <path d="M12 15.2v.1" />
    </svg>
  );
}

export function IconHandoff(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="8" cy="8" r="3" />
      <path d="M3.5 19c.6-2.8 2.3-4.5 4.5-4.5s3.6 1.3 4.3 3.3" />
      <path d="M14.5 9h6M18 6.5L20.5 9 18 11.5" />
    </svg>
  );
}

export function IconClock(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

export function IconMessageCircle(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 12c0-4.4 3.6-8 8-8s8 3.6 8 8-3.6 8-8 8c-1.2 0-2.4-.3-3.4-.8L4 20l1.2-4.4C4.4 14.5 4 13.3 4 12z" />
      <path d="M8.5 11.5h7M8.5 14.5h4.5" />
    </svg>
  );
}

export function IconCalendarSync(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="3.5" y="4.5" width="17" height="16" rx="2.5" />
      <path d="M3.5 9.5h17" />
      <path d="M8 3v3M16 3v3" />
      <path d="M9 15.5a3 3 0 0 1 5.2-2M15 12.3v1.2h-1.2" />
      <path d="M15 15.5a3 3 0 0 1-5.2 2M9 18.7v-1.2h1.2" />
    </svg>
  );
}

export function IconUserCheck(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="9.5" cy="8.5" r="3.5" />
      <path d="M3.5 20c.7-3.6 3-5.8 6-5.8s5.3 2.2 6 5.8" />
      <path d="M16.5 12l1.8 1.8L21.5 10" />
    </svg>
  );
}

export function IconBell(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M6 10.5a6 6 0 0 1 12 0c0 3.5 1 5 1.8 5.8H4.2C5 15.5 6 14 6 10.5z" />
      <path d="M10 19.5a2 2 0 0 0 4 0" />
    </svg>
  );
}
