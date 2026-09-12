'use client';

import { brand } from '@/config/brand';
import { track } from '@/lib/analytics';
import { Button } from '@/components/ui/Button';

type CalendlyButtonProps = {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  tone?: 'light' | 'dark';
  source: string;
};

/** CTA de la landing: mientras /empezar no tenga un destino de leads
 * definido (ver CLAUDE.md §7), los botones van directos a Calendly. */
export function CalendlyButton({ label, variant = 'primary', tone = 'light', source }: CalendlyButtonProps) {
  return (
    <Button
      href={brand.calendlyUrl}
      target="_blank"
      rel="noopener"
      variant={variant}
      tone={tone}
      onClick={() => track('calendly_click', { source })}
    >
      {label}
    </Button>
  );
}
