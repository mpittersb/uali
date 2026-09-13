/**
 * Script puntual: sube las demos existentes en data/demos/*.json y sus
 * imágenes en public/logos/ a Supabase (tabla "demos" + bucket "logos").
 * Requiere SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en el entorno.
 *
 * Uso: npx tsx scripts/migrate-demos-to-supabase.ts
 *
 * No se ejecuta en producción ni forma parte de la app: es de un solo uso,
 * para el corte inicial. Después de correrlo con éxito, borrar
 * data/demos/*.json y las imágenes migradas de public/logos/.
 */
import { readFile, readdir } from 'fs/promises';
import path from 'path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { ClinicDemo } from '../lib/demos/types';

const DATA_DIR = path.join(process.cwd(), 'data', 'demos');
const LOGOS_DIR = path.join(process.cwd(), 'public', 'logos');
const BUCKET = 'logos';

async function uploadLogoIfExists(supabase: SupabaseClient, fileName: string): Promise<string | undefined> {
  const filePath = path.join(LOGOS_DIR, fileName);
  let buffer: Buffer;
  try {
    buffer = await readFile(filePath);
  } catch {
    return undefined;
  }

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(fileName, buffer, { contentType: 'image/png', upsert: true });
  if (error) throw error;

  return supabase.storage.from(BUCKET).getPublicUrl(fileName).data.publicUrl;
}

async function main() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error('Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en el entorno');
  }
  const supabase = createClient(url, serviceRoleKey, { auth: { persistSession: false } });

  const files = (await readdir(DATA_DIR)).filter((file) => file.endsWith('.json'));
  console.log(`${files.length} demos encontradas en ${DATA_DIR}`);

  for (const file of files) {
    const raw = await readFile(path.join(DATA_DIR, file), 'utf-8');
    const demo = JSON.parse(raw) as ClinicDemo;

    const avatarUrl = (await uploadLogoIfExists(supabase, `${demo.slug}.png`)) ?? demo.avatarUrl;
    const logoUrl = (await uploadLogoIfExists(supabase, `${demo.slug}-logo.png`)) ?? demo.logoUrl;

    const { error } = await supabase.from('demos').upsert({
      slug: demo.slug,
      source_url: demo.sourceUrl,
      nombre: demo.nombre,
      municipio: demo.municipio ?? null,
      avatar_url: avatarUrl ?? null,
      logo_url: logoUrl ?? null,
      telefono: demo.telefono ?? null,
      whatsapp: demo.whatsapp ?? null,
      email: demo.email ?? null,
      created_at: demo.createdAt,
    });
    if (error) throw error;

    console.log(`✔ ${demo.slug}`);
  }

  console.log('Migración completa.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
