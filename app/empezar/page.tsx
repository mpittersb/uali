import type { Metadata } from 'next';
import Link from 'next/link';
import { brand } from '@/config/brand';
import { Section } from '@/components/ui/Section';
import { Container } from '@/components/ui/Container';
import { genericFormSchema } from '@/content/forms/generic';
import { EmpezarForm } from './EmpezarForm';

export const metadata: Metadata = {
  title: genericFormSchema.meta.title,
  description: genericFormSchema.meta.description,
};

export default function EmpezarPage() {
  return (
    <Section tone="light" className="min-h-screen py-12 sm:py-16">
      <Container size="narrow">
        <Link href="/" className="text-display-xs text-ink">
          {brand.name}
        </Link>

        <EmpezarForm />
      </Container>
    </Section>
  );
}
