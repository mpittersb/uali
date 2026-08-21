import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost';
type Tone = 'light' | 'dark';

// Los modificadores de opacidad de Tailwind (border-current/20, bg-current/5...)
// no generan CSS para el color-keyword "current": por eso secondary/ghost
// necesitan saber sobre qué tone (Section) se pintan.
const variantClasses: Record<Variant, Record<Tone, string>> = {
  primary: {
    light: 'bg-amber text-ink hover:bg-amber/90 active:bg-amber/80',
    dark: 'bg-amber text-ink hover:bg-amber/90 active:bg-amber/80',
  },
  secondary: {
    light: 'border border-ink/20 text-ink hover:border-ink/40 hover:bg-ink/5',
    dark: 'border border-paper/25 text-paper hover:border-paper/50 hover:bg-paper/5',
  },
  ghost: {
    light: 'text-ink hover:bg-ink/5',
    dark: 'text-paper hover:bg-paper/5',
  },
};

const baseClasses =
  'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-body-sm font-semibold ' +
  'transition-colors disabled:opacity-50 disabled:pointer-events-none';

type ButtonAsButton = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  tone?: Tone;
  href?: undefined;
};

type ButtonAsLink = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: Variant;
  tone?: Tone;
  href: string;
};

type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button({
  variant = 'primary',
  tone = 'light',
  className,
  ...props
}: ButtonProps) {
  const classes = cn(baseClasses, variantClasses[variant][tone], className);

  if (props.href) {
    return <a className={classes} {...(props as ButtonAsLink)} />;
  }

  return <button className={classes} {...(props as ButtonAsButton)} />;
}
