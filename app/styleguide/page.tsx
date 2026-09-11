import type { Metadata } from 'next';
import { Section } from '@/components/ui/Section';
import { Container } from '@/components/ui/Container';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Accordion, type AccordionItemData } from '@/components/ui/Accordion';
import { ChatThread, type ChatMessage } from '@/components/ChatThread';

export const metadata: Metadata = {
  title: 'Styleguide — UALI',
  robots: { index: false, follow: false },
};

const colorTokens = [
  { name: 'ink', hex: '#0C1A16', className: 'bg-ink', textClass: 'text-paper' },
  { name: 'ink-soft', hex: '#16302A', className: 'bg-ink-soft', textClass: 'text-paper' },
  { name: 'paper', hex: '#F2F4F1', className: 'bg-paper', textClass: 'text-ink' },
  { name: 'paper-warm', hex: '#FFFFFF', className: 'bg-paper-warm', textClass: 'text-ink' },
  { name: 'jade', hex: '#14806A', className: 'bg-jade', textClass: 'text-paper-warm' },
  { name: 'amber', hex: '#F5B72F', className: 'bg-amber', textClass: 'text-ink' },
  { name: 'slate', hex: '#5C6B66', className: 'bg-slate', textClass: 'text-paper-warm' },
] as const;

const displaySizes = [
  ['display-2xl', 'text-display-2xl'],
  ['display-xl', 'text-display-xl'],
  ['display-lg', 'text-display-lg'],
  ['display-md', 'text-display-md'],
  ['display-sm', 'text-display-sm'],
  ['display-xs', 'text-display-xs'],
] as const;

const bodySizes = [
  ['body-lg', 'text-body-lg'],
  ['body-md', 'text-body-md'],
  ['body-sm', 'text-body-sm'],
  ['body-xs', 'text-body-xs'],
] as const;

const monoSizes = [
  ['mono-md', 'text-mono-md'],
  ['mono-sm', 'text-mono-sm'],
] as const;

const faqItems: AccordionItemData[] = [
  {
    id: 'que-es',
    pregunta: '¿Qué es el hilo de conversación?',
    respuesta:
      'El componente firma del proyecto: renderiza una conversación de WhatsApp en CSS puro, sin capturas ni imágenes de stock.',
  },
  {
    id: 'como-funciona',
    pregunta: '¿Cómo se anima al entrar en viewport?',
    respuesta:
      'Los mensajes aparecen con un pequeño desplazamiento y fundido escalonado. Con prefers-reduced-motion activado, se muestran todos visibles de inmediato.',
  },
  {
    id: 'accesible',
    pregunta: '¿Es accesible?',
    respuesta:
      'Usa <details>/<summary> nativos para el acordeón, foco visible en toda la web y contraste AA verificado en cada combinación de tokens.',
  },
];

const demoMessages: ChatMessage[] = [
  {
    autor: 'paciente',
    texto: 'Hola, ¿tenéis hueco esta semana para una revisión?',
    hora: '22:40',
  },
  {
    autor: 'clinica',
    texto: 'Claro. Tenemos hueco el jueves a las 10:00 o el viernes a las 17:30, ¿cuál prefieres?',
    hora: '22:41',
    estado: 'leido',
  },
  {
    autor: 'paciente',
    texto: 'El jueves a las 10:00 me viene perfecto',
    hora: '07:52',
  },
  {
    autor: 'clinica',
    texto: 'Cita confirmada para el jueves a las 10:00. Te escribimos un recordatorio el día antes.',
    hora: '07:53',
    estado: 'entregado',
  },
];

function TokenSwatch({
  name,
  hex,
  className,
  textClass,
}: (typeof colorTokens)[number]) {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink/10">
      <div className={`flex h-24 items-end p-4 ${className} ${textClass}`}>
        <span className="font-mono text-mono-sm">{hex}</span>
      </div>
      <div className="bg-paper-warm px-4 py-3">
        <p className="font-mono text-mono-md text-ink">--{name}</p>
      </div>
    </div>
  );
}

export default function StyleguidePage() {
  return (
    <main>
      <Section tone="light">
        <Container>
          <Eyebrow tone="light">Styleguide</Eyebrow>
          <h1 className="mt-4 max-w-2xl text-display-xl text-ink">Sistema de diseño</h1>
          <p className="mt-4 max-w-xl text-body-lg text-slate">
            Tokens, tipografía y componentes base en un solo sitio para revisarlos de un vistazo.
            Esta ruta no se indexa.
          </p>
        </Container>
      </Section>

      <Section tone="light">
        <Container>
          <h2 className="text-display-md text-ink">Color</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {colorTokens.map((token) => (
              <TokenSwatch key={token.name} {...token} />
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="dark">
        <Container>
          <h2 className="text-display-md text-paper">Tipografía</h2>

          <div className="mt-10 space-y-6">
            <p className="font-mono text-mono-sm uppercase text-paper/70">Display · Bricolage Grotesque</p>
            {displaySizes.map(([label, className]) => (
              <div key={label} className="flex flex-col gap-1 border-b border-paper/10 pb-6">
                <span className="font-mono text-mono-sm text-paper/70">{label}</span>
                <p className={`font-display text-paper ${className}`}>Atiende cada mensaje a tiempo</p>
              </div>
            ))}
          </div>

          <div className="mt-16 space-y-6">
            <p className="font-mono text-mono-sm uppercase text-paper/70">Cuerpo · Figtree</p>
            {bodySizes.map(([label, className]) => (
              <div key={label} className="flex flex-col gap-1 border-b border-paper/10 pb-6">
                <span className="font-mono text-mono-sm text-paper/70">{label}</span>
                <p className={`max-w-xl font-sans text-paper ${className}`}>
                  Un mensaje que entra a las 22:40 y se contesta a las 9:30 del día siguiente.
                </p>
              </div>
            ))}
          </div>

          <div className="mt-16 space-y-6">
            <p className="font-mono text-mono-sm uppercase text-paper/70">Mono · JetBrains Mono</p>
            {monoSizes.map(([label, className]) => (
              <div key={label} className="flex flex-col gap-1 border-b border-paper/10 pb-6">
                <span className="font-mono text-mono-sm text-paper/70">{label}</span>
                <p className={`font-mono text-paper ${className}`}>22:41 · entregado</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="light">
        <Container>
          <h2 className="text-display-md text-ink">Botones</h2>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button variant="primary" tone="light">
              Ver si encaja
            </Button>
            <Button variant="secondary" tone="light">
              Cómo funciona
            </Button>
            <Button variant="ghost" tone="light">
              Volver
            </Button>
          </div>
        </Container>
      </Section>

      <Section tone="dark">
        <Container>
          <h2 className="text-display-md text-paper">Botones sobre fondo oscuro</h2>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button variant="primary" tone="dark">
              Ver si encaja
            </Button>
            <Button variant="secondary" tone="dark">
              Cómo funciona
            </Button>
            <Button variant="ghost" tone="dark">
              Volver
            </Button>
          </div>
        </Container>
      </Section>

      <Section tone="light">
        <Container>
          <h2 className="text-display-md text-ink">Card</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <Card tone="light">
              <Eyebrow tone="light">Piloto</Eyebrow>
              <p className="mt-3 text-display-xs text-ink">Primeros proyectos</p>
              <p className="mt-2 text-body-sm text-slate">
                Contenido de ejemplo dentro de una tarjeta clara.
              </p>
            </Card>
            <Card tone="dark">
              <Eyebrow tone="dark">Piloto</Eyebrow>
              <p className="mt-3 text-display-xs text-paper">Primeros proyectos</p>
              <p className="mt-2 text-body-sm text-paper/70">
                Contenido de ejemplo dentro de una tarjeta oscura.
              </p>
            </Card>
          </div>
        </Container>
      </Section>

      <Section tone="light">
        <Container size="narrow">
          <h2 className="text-display-md text-ink">Accordion</h2>
          <div className="mt-8">
            <Accordion items={faqItems} tone="light" />
          </div>
        </Container>
      </Section>

      <Section tone="dark">
        <Container>
          <Eyebrow tone="dark">Hilo de conversación</Eyebrow>
          <h2 className="mt-4 text-display-md text-paper">ChatThread</h2>
          <div className="mt-10">
            <ChatThread messages={demoMessages} tone="dark" />
          </div>
        </Container>
      </Section>

      <Section tone="light">
        <Container>
          <div className="mt-2">
            <ChatThread messages={demoMessages} tone="light" />
          </div>
        </Container>
      </Section>
    </main>
  );
}
