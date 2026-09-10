import Link from 'next/link';
import { Container } from '@/components/ui/Container';

const legalLinks = [
  { href: '/legal/aviso-legal', label: 'Aviso legal' },
  { href: '/legal/privacidad', label: 'Política de privacidad' },
  { href: '/legal/cookies', label: 'Política de cookies' },
  { href: '/legal/terminos', label: 'Términos' },
];

export function Footer() {
  return (
    <footer className="bg-ink pb-12">
      <Container>
        <nav
          className="flex flex-wrap justify-center gap-x-6 gap-y-2 border-t border-paper/10 pt-8"
          aria-label="Enlaces legales"
        >
          {legalLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-body-sm text-paper/70 hover:text-paper"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </Container>
    </footer>
  );
}
