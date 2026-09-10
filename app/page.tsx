import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Section } from '@/components/ui/Section';
import { Container } from '@/components/ui/Container';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Accordion, type AccordionItemData } from '@/components/ui/Accordion';
import { Calculator } from '@/components/Calculator';
import { HeroDemo } from '@/components/HeroDemo';
import {
  IconBell,
  IconCalendarCheck,
  IconCalendarSync,
  IconClock,
  IconHandoff,
  IconMessageCircle,
  IconMessageQuestion,
  IconUserCheck,
} from '@/components/icons';
import { landingDentalContent } from '@/content/landing-dental';

export const metadata: Metadata = {
  title: landingDentalContent.meta.title,
  description: landingDentalContent.meta.description,
};

const {
  cta,
  hero,
  problem,
  solution,
  features,
  integrations,
  calculator,
  heroDemo,
  process,
  faq,
  closing,
} = landingDentalContent;

const solutionIcons = [IconCalendarCheck, IconMessageQuestion, IconHandoff];
const featureIcons = [IconClock, IconMessageCircle, IconCalendarSync, IconHandoff, IconUserCheck, IconBell];

// TODO (§11 FAQ, §9.4 CLAUDE.md): las respuestas de precio, permanencia y
// datos de paciente las valida Matt antes de publicar. El resto tampoco
// tiene texto fuente en LANDING-DENTAL.md. Mientras no estén, se muestra un
// aviso visible en vez de dejar el acordeón en blanco o inventar la respuesta.
const faqItems: AccordionItemData[] = faq.items.map((item) => ({
  id: item.id,
  pregunta: item.pregunta,
  respuesta: item.respuesta || (
    <span className="italic text-slate/80">Respuesta pendiente de confirmar antes de publicar.</span>
  ),
}));

export default function HomePage() {
  return (
    <>
      <Header ctaLabel={cta.primaryLabel} ctaHref="/empezar" />

      <main>
        {/* S1 — Hero, con demo interactiva guionizada (§8.1) */}
        <Section tone="light" className="!pt-[40px] sm:!pt-[72px]">
          <Container>
            <div className="grid items-center gap-12 lg:grid-cols-[55fr_45fr] lg:gap-16">
              <div>
                <Eyebrow tone="light">{hero.eyebrow}</Eyebrow>
                <h1 className="mt-4 text-display-2xl text-ink">{hero.headline}</h1>
                <p className="mt-6 max-w-lg text-body-lg text-slate">{hero.subhead}</p>
                <div className="mt-8 flex flex-col items-start gap-3">
                  <Button href="/empezar" variant="primary" tone="light">
                    {cta.primaryLabel}
                  </Button>
                </div>
              </div>
              <div className="flex justify-center lg:justify-end">
                <HeroDemo content={heroDemo} ctaLabel={cta.primaryLabel} ctaHref="/empezar" />
              </div>
            </div>
          </Container>
        </Section>

        {/* S3 — El problema */}
        <Section tone="dark">
          <Container>
            <Eyebrow tone="dark">{problem.eyebrow}</Eyebrow>
            <h2 className="mt-4 max-w-2xl text-display-lg text-paper">{problem.title}</h2>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {problem.scenarios.map((scenario) => (
                <Card key={scenario.title} tone="dark">
                  <p className="text-display-xs text-paper">{scenario.title}</p>
                  <p className="mt-3 text-body-sm text-paper/70">{scenario.description}</p>
                </Card>
              ))}
            </div>
          </Container>
        </Section>

        {/* S8 — Calculadora de mensajes sin contestar */}
        <Section tone="sky">
          <Container>
            <Eyebrow tone="light">{calculator.eyebrow}</Eyebrow>
            <h2 className="mt-4 max-w-2xl text-display-lg text-ink">{calculator.title}</h2>
            <p className="mt-4 max-w-xl text-body-md text-slate">{calculator.paragraph}</p>
            <div className="mt-12">
              <Calculator content={calculator} />
            </div>
          </Container>
        </Section>

        {/* S4 — La solución */}
        <Section tone="light">
          <Container>
            <Eyebrow tone="light">{solution.eyebrow}</Eyebrow>
            <h2 className="mt-4 max-w-2xl text-display-lg text-ink">{solution.title}</h2>
            <div className="mt-12 grid gap-6 sm:grid-cols-3">
              {solution.cards.map((card, index) => {
                const Icon = solutionIcons[index];
                return (
                  <Card key={card.title} tone="light">
                    <Icon className="text-jade" />
                    <p className="mt-4 text-display-xs text-ink">{card.title}</p>
                    <p className="mt-3 text-body-sm text-slate">{card.description}</p>
                  </Card>
                );
              })}
            </div>
          </Container>
        </Section>

        {/* S5 — Qué hace */}
        <Section tone="clinical">
          <Container>
            <Eyebrow tone="light">{features.eyebrow}</Eyebrow>
            <h2 className="mt-4 max-w-2xl text-display-lg text-ink">{features.title}</h2>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.items.map((item, index) => {
                const Icon = featureIcons[index];
                return (
                  <div key={item.title} className="flex flex-col gap-3">
                    <Icon className="text-jade" />
                    <p className="text-display-xs text-ink">{item.title}</p>
                    <p className="text-body-sm text-slate">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </Container>
        </Section>

        {/* S10 — Cómo empezamos */}
        <Section tone="dark">
          <Container>
            <Eyebrow tone="dark">{process.eyebrow}</Eyebrow>
            <h2 className="mt-4 max-w-2xl text-display-lg text-paper">{process.title}</h2>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {process.steps.map((step, index) => (
                <Card key={step.title} tone="dark">
                  <p className="font-mono text-mono-md text-jade">{String(index + 1).padStart(2, '0')}</p>
                  <p className="mt-3 text-display-xs text-paper">{step.title}</p>
                  <p className="mt-3 text-body-sm text-paper/70">{step.description}</p>
                </Card>
              ))}
            </div>
          </Container>
        </Section>

        {/* S7 — Encaja con lo que ya usas */}
        <Section tone="clinical">
          <Container>
            <Eyebrow tone="light">{integrations.eyebrow}</Eyebrow>
            <h2 className="mt-4 max-w-2xl text-display-lg text-ink">{integrations.title}</h2>
            <p className="mt-4 max-w-xl text-body-md text-slate">{integrations.subhead}</p>
            {/* TODO (§6 S7, importante): no poner nombres de software de
                gestión dental hasta que Matt confirme con cuál hay
                integración real. Ver landing-dental.ts para el detalle. */}
            <ul className="mt-8 flex flex-wrap gap-3">
              {integrations.chips.map((chip) => (
                <li
                  key={chip}
                  className="rounded-full border border-ink/15 px-4 py-2 text-body-sm text-ink"
                >
                  {chip}
                </li>
              ))}
            </ul>
          </Container>
        </Section>

        {/* S11 — FAQ */}
        <Section tone="light">
          <Container size="narrow">
            <Eyebrow tone="light">{faq.eyebrow}</Eyebrow>
            <h2 className="mt-4 text-display-lg text-ink">{faq.title}</h2>
            <div className="mt-10">
              <Accordion items={faqItems} tone="light" />
            </div>
          </Container>
        </Section>

        {/* S12 — Cierre */}
        <Section tone="dark">
          <Container>
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-display-lg text-paper">{closing.title}</h2>
              <div className="mt-8 flex justify-center">
                <Button href="/empezar" variant="primary" tone="dark">
                  {cta.primaryLabel}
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
