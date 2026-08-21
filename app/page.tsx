import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Section } from '@/components/ui/Section';
import { Container } from '@/components/ui/Container';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Accordion, type AccordionItemData } from '@/components/ui/Accordion';
import { ChatThread } from '@/components/ChatThread';
import { homeContent } from '@/content/home';

export const metadata: Metadata = {
  title: homeContent.meta.title,
  description: homeContent.meta.description,
};

const faqItems: AccordionItemData[] = homeContent.faq.items.map((item) => ({
  id: item.id,
  pregunta: item.pregunta,
  respuesta: item.respuesta,
}));

export default function HomePage() {
  return (
    <>
      <Header ctaLabel={homeContent.ctaLabel} ctaHref={homeContent.ctaHref} />

      <main>
        {/* Hero */}
        <Section tone="light">
          <Container>
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <Eyebrow tone="light">{homeContent.hero.eyebrow}</Eyebrow>
                <h1 className="mt-4 text-display-2xl text-ink">{homeContent.hero.headline}</h1>
                <p className="mt-6 max-w-lg text-body-lg text-slate">{homeContent.hero.subhead}</p>
                <div className="mt-8">
                  <Button href={homeContent.ctaHref} variant="primary" tone="light">
                    {homeContent.ctaLabel}
                  </Button>
                </div>
              </div>
              <div className="flex justify-center lg:justify-end">
                <ChatThread messages={homeContent.hero.chat} tone="light" />
              </div>
            </div>
          </Container>
        </Section>

        {/* El problema */}
        <Section tone="dark">
          <Container>
            <Eyebrow tone="dark">{homeContent.problem.eyebrow}</Eyebrow>
            <h2 className="mt-4 max-w-2xl text-display-lg text-paper">{homeContent.problem.title}</h2>
            <div className="mt-12 grid gap-6 sm:grid-cols-2">
              {homeContent.problem.scenarios.map((scenario) => (
                <Card key={scenario.title} tone="dark">
                  <p className="text-display-xs text-paper">{scenario.title}</p>
                  <p className="mt-3 text-body-sm text-paper/70">{scenario.description}</p>
                </Card>
              ))}
            </div>
          </Container>
        </Section>

        {/* La solución */}
        <Section tone="light">
          <Container>
            <Eyebrow tone="light">{homeContent.solution.eyebrow}</Eyebrow>
            <h2 className="mt-4 max-w-2xl text-display-lg text-ink">{homeContent.solution.title}</h2>
            <div className="mt-12 grid gap-6 sm:grid-cols-3">
              {homeContent.solution.services.map((service) => (
                <Card key={service.title} tone="light">
                  <p className="text-display-xs text-ink">{service.title}</p>
                  <p className="mt-3 text-body-sm text-slate">{service.description}</p>
                </Card>
              ))}
            </div>
          </Container>
        </Section>

        {/* Cómo funciona */}
        <Section tone="dark">
          <Container>
            <Eyebrow tone="dark">{homeContent.howItWorks.eyebrow}</Eyebrow>
            <h2 className="mt-4 max-w-2xl text-display-lg text-paper">{homeContent.howItWorks.title}</h2>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {homeContent.howItWorks.steps.map((step, index) => (
                <Card key={step.title} tone="dark">
                  <p className="font-mono text-mono-md text-jade">
                    {String(index + 1).padStart(2, '0')}
                  </p>
                  <p className="mt-3 text-display-xs text-paper">{step.title}</p>
                  <p className="mt-3 text-body-sm text-paper/70">{step.description}</p>
                </Card>
              ))}
            </div>
          </Container>
        </Section>

        {/* Se integra con lo que ya usas */}
        <Section tone="light">
          <Container>
            <Eyebrow tone="light">{homeContent.integrations.eyebrow}</Eyebrow>
            <h2 className="mt-4 max-w-2xl text-display-lg text-ink">{homeContent.integrations.title}</h2>
            <p className="mt-4 max-w-xl text-body-md text-slate">{homeContent.integrations.description}</p>
            <ul className="mt-8 flex flex-wrap gap-3">
              {homeContent.integrations.categories.map((category) => (
                <li
                  key={category}
                  className="rounded-full border border-ink/15 px-4 py-2 text-body-sm text-ink"
                >
                  {category}
                </li>
              ))}
            </ul>
          </Container>
        </Section>

        {/* Objeciones frecuentes */}
        <Section tone="light">
          <Container size="narrow">
            <Eyebrow tone="light">{homeContent.faq.eyebrow}</Eyebrow>
            <h2 className="mt-4 text-display-lg text-ink">{homeContent.faq.title}</h2>
            <div className="mt-10">
              <Accordion items={faqItems} tone="light" />
            </div>
          </Container>
        </Section>

        {/* Cierre */}
        <Section tone="dark">
          <Container>
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-display-lg text-paper">{homeContent.closing.title}</h2>
              <div className="mt-8 flex justify-center">
                <Button href={homeContent.ctaHref} variant="primary" tone="dark">
                  {homeContent.ctaLabel}
                </Button>
              </div>
            </div>
          </Container>
        </Section>
      </main>

      <Footer />
    </>
  );
}
