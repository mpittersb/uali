import type { Metadata } from 'next';
import Link from 'next/link';
import { Section } from '@/components/ui/Section';
import { Container } from '@/components/ui/Container';
import { Logo } from '@/components/Logo';
import { genericFormSchema } from '@/content/forms/generic';
import { EmpezarForm } from './EmpezarForm';

export const metadata: Metadata = {
  title: genericFormSchema.meta.title,
  description: genericFormSchema.meta.description,
};

export default function EmpezarPage() {
  return (
    <Section tone="light" className="min-h-screen pb-12 pt-12 sm:pb-16 sm:pt-16">
      <Container size="narrow">
        <div className="flex justify-center">
          <Link href="/" className="flex origin-center scale-125 items-center">
            <Logo />
          </Link>
        </div>

        <EmpezarForm />
      </Container>
    </Section>
  );
}
