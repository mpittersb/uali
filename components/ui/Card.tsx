import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type CardProps = HTMLAttributes<HTMLDivElement> & {
  tone?: 'light' | 'dark';
};

const toneClasses: Record<NonNullable<CardProps['tone']>, string> = {
  light: 'bg-paper-warm border-ink/10',
  dark: 'bg-ink-soft border-paper/10',
};

export function Card({ tone = 'light', className, children, ...props }: CardProps) {
  return (
    <div
      className={cn('rounded-2xl border p-6 sm:p-8', toneClasses[tone], className)}
      {...props}
    >
      {children}
    </div>
  );
}
