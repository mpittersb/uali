import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { Logo } from '@/components/Logo';
import { CalendlyButton } from '@/components/CalendlyButton';

type HeaderProps = {
  ctaLabel: string;
};

export function Header({ ctaLabel }: HeaderProps) {
  return (
    <header className="border-b border-ink/10 bg-paper">
      <Container>
        <div className="flex h-20 items-center justify-between">
          <Link href="/" className="flex items-center">
            <Logo />
          </Link>
          <CalendlyButton label={ctaLabel} source="header" />
        </div>
      </Container>
    </header>
  );
}
