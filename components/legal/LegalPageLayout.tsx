import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Section } from '@/components/ui/Section';
import { Container } from '@/components/ui/Container';
import { landingDentalContent } from '@/content/landing-dental';
import type { LegalContent } from '@/content/legal/types';

type LegalPageLayoutProps = {
  content: LegalContent;
};

export function LegalPageLayout({ content }: LegalPageLayoutProps) {
  return (
    <>
      <Header ctaLabel={landingDentalContent.cta.primaryLabel} ctaHref="/empezar" />

      <main>
        <Section tone="light">
          <Container size="narrow">
            <h1 className="text-display-lg text-ink">{content.title}</h1>
            <p className="mt-3 font-mono text-mono-sm uppercase text-slate">
              Última actualización: {content.lastUpdated}
            </p>

            <div className="mt-12 flex flex-col gap-10">
              {content.sections.map((section) => (
                <div key={section.heading}>
                  <h2 className="text-display-xs text-ink">{section.heading}</h2>
                  <div className="mt-3 flex flex-col gap-3">
                    {section.blocks.map((block, index) =>
                      block.type === 'p' ? (
                        <p key={index} className="text-body-md text-slate">
                          {block.text}
                        </p>
                      ) : (
                        <ul key={index} className="list-disc pl-5 text-body-md text-slate">
                          {block.items.map((item) => (
                            <li key={item} className="mt-1">
                              {item}
                            </li>
                          ))}
                        </ul>
                      ),
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </Section>
      </main>

      <Footer />
    </>
  );
}
