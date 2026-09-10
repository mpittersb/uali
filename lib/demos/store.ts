import type { ClinicDemo } from './types';

export interface DemoStore {
  get(slug: string): Promise<ClinicDemo | null>;
  save(demo: ClinicDemo): Promise<void>;
  list(): Promise<ClinicDemo[]>;
}

// Implementación actual: JSON commiteado al repo (ver lib/demos/store.json.ts).
// Cuando se migre a Vercel KV o Supabase, esta función es el único punto a tocar.
import { jsonDemoStore } from './store.json';

export function getDemoStore(): DemoStore {
  return jsonDemoStore;
}
