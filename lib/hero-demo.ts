import type { DemoChip, DemoMessage } from '@/content/landing-dental';

const MIN_DELAY_MS = 700;
const MAX_DELAY_MS = 1200;

/**
 * Crea un getAgentReply(messages) atado a una rama concreta: dado lo que ya
 * se ha mostrado, resuelve el siguiente mensaje del guion tras un retardo
 * realista, o null si la rama ha terminado.
 *
 * Única implementación de la interfaz por ahora (§8.1): lee del guion de
 * content/landing-dental.ts. Cuando exista backend real, se sustituye esta
 * función y HeroDemo no cambia, porque solo conoce esta forma de llamada.
 */
export function createScriptedAgentReply(chip: DemoChip) {
  return function getAgentReply(messages: DemoMessage[]): Promise<DemoMessage | null> {
    const next = chip.mensajes[messages.length] ?? null;
    if (!next) return Promise.resolve(null);

    const delayMs = MIN_DELAY_MS + Math.round(Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS));
    return new Promise((resolve) => setTimeout(() => resolve(next), delayMs));
  };
}
