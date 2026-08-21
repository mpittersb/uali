'use client';

import Link from 'next/link';
import { brand } from '@/config/brand';
import { track } from '@/lib/analytics';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { landingDentalContent } from '@/content/landing-dental';

const legalLinks = [
  { href: '/legal/aviso-legal', label: 'Aviso legal' },
  { href: '/legal/privacidad', label: 'Política de privacidad' },
  { href: '/legal/cookies', label: 'Política de cookies' },
  { href: '/legal/terminos', label: 'Términos' },
];

const whatsappHref = `https://wa.me/${brand.whatsapp.replace(/[^0-9]/g, '')}`;

export function Footer() {
  return (
    <footer className="bg-paper py-12">
      <Container>
        <div className="flex flex-col gap-6 border-t border-ink/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-display-xs text-ink">{brand.name}</p>
            <a
              href={`mailto:${brand.email}`}
              className="mt-1 block text-body-sm text-slate hover:text-ink"
            >
              {brand.email}
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener"
              onClick={() => track('whatsapp_click', { source: 'footer' })}
              className="mt-1 block text-body-sm text-slate hover:text-ink"
            >
              Escríbenos por WhatsApp
            </a>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Enlaces legales">
            {legalLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-body-sm text-slate hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <Button
            href={brand.calendlyUrl}
            target="_blank"
            rel="noopener"
            onClick={() => track('calendly_click', { source: 'footer' })}
            variant="secondary"
            tone="light"
          >
            {landingDentalContent.cta.secondaryLabel}
          </Button>
        </div>
      </Container>
    </footer>
  );
}
