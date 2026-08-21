import Link from 'next/link';
import { brand } from '@/config/brand';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';

type HeaderProps = {
  ctaLabel: string;
  ctaHref: string;
};

export function Header({ ctaLabel, ctaHref }: HeaderProps) {
  return (
    <header className="border-b border-ink/10 bg-paper">
      <Container>
        <div className="flex h-20 items-center justify-between">
          <Link href="/" className="text-display-xs text-ink">
            {brand.name}
          </Link>
          <Button href={ctaHref} variant="primary" tone="light">
            {ctaLabel}
          </Button>
        </div>
      </Container>
    </header>
  );
}
