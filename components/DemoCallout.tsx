'use client';

import { brand } from '@/config/brand';
import { demoPageContent } from '@/content/demo';
import { track } from '@/lib/analytics';

/** Aviso + CTA bajo el móvil de la demo: empuja a reservar una llamada para ver el agente real. */
export function DemoCallout({ slug }: { slug: string }) {
  return (
    <div className="mx-auto max-w-xl px-6 py-8 text-center min-[480px]:max-w-[390px] min-[480px]:px-0 min-[480px]:py-0">
      <p className="text-body-sm leading-relaxed text-slate min-[480px]:text-paper/70">
        {demoPageContent.disclaimer}{' '}
        <a
          href={brand.calendlyUrl}
          target="_blank"
          rel="noopener"
          className="font-medium text-jade underline min-[480px]:text-amber"
          onClick={() => track('calendly_click', { source: 'demo-page', slug })}
        >
          {demoPageContent.ctaLabel}
        </a>{' '}
        {demoPageContent.ctaSuffix}
      </p>
    </div>
  );
}
