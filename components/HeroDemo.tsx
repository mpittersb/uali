import { DemoChatInterface } from '@/components/DemoChatInterface';
import { PhoneFrame } from '@/components/PhoneFrame';
import type { HeroDemoContent } from '@/content/landing-dental';

type HeroDemoProps = {
  content: HeroDemoContent;
  className?: string;
};

/**
 * Demo del hero: la misma carcasa de móvil, cabecera y chat en vivo que
 * `/demo/[slug]` (`DemoChatInterface`, mismo agente real en
 * `app/api/hero-demo/chat/route.ts`), solo que sobre una clínica ficticia
 * (`content.clinicaFicticia`) en vez de una clínica real del store de demos.
 * Única diferencia de layout respecto a la demo real: la carcasa se mantiene
 * en todos los anchos (`alwaysFramed`), porque aquí es un widget dentro de
 * la página, no la experiencia a pantalla completa que simula `/demo/[slug]`.
 */
export function HeroDemo({ content, className }: HeroDemoProps) {
  return (
    <PhoneFrame alwaysFramed className={className}>
      <DemoChatInterface
        slug="hero-demo"
        nombre={content.clinicaFicticia}
        endpoint="/api/hero-demo/chat"
        saludo="el agente de la clínica"
      />
    </PhoneFrame>
  );
}
