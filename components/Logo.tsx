type LogoProps = {
  className?: string;
};

export function Logo({ className }: LogoProps) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo-uali.svg" alt="uali" className={`h-7 w-auto ${className ?? ''}`} />;
}
