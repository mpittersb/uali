type LogoProps = {
  className?: string;
};

// Mismo glifo que app/icon.tsx (favicon): burbuja de chat del set de iconos
// Lucide sobre el jade de marca, con el punto de estado "en línea" superpuesto.
export function Logo({ className }: LogoProps) {
  return (
    <span
      className={`relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-jade ${className ?? ''}`}
      aria-hidden="true"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="rgb(var(--paper))"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
      </svg>
      <span className="absolute -bottom-0.5 -right-0.5 block h-2.5 w-2.5 rounded-full bg-jade p-[2px]">
        <span className="block h-full w-full rounded-full bg-online" />
      </span>
    </span>
  );
}
