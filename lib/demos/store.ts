import type { ClinicDemo } from './types';

export interface DemoStore {
  get(slug: string): Promise<ClinicDemo | null>;
  save(demo: ClinicDemo): Promise<void>;
  list(): Promise<ClinicDemo[]>;
  remove(slug: string): Promise<void>;
}

import { supabaseDemoStore } from './store.supabase';

export function getDemoStore(): DemoStore {
  return supabaseDemoStore;
}
