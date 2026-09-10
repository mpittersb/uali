import slugify from 'slugify';
import { getDemoStore } from './store';

export async function generateUniqueSlug(nombre: string): Promise<string> {
  const base = slugify(nombre, { lower: true, strict: true }) || 'clinica';
  const store = getDemoStore();

  let candidate = base;
  let suffix = 2;
  while (await store.get(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}
