/**
 * Script puntual: pasa el campo "nombre" de todas las demos ya guardadas en
 * Supabase al formato capitalizado (ver lib/demos/format-name.ts), para las
 * clínicas creadas antes de que ese formato se aplicara automáticamente.
 * Requiere SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en el entorno.
 *
 * Uso: npx tsx scripts/titlecase-clinic-names.ts
 */
import { createClient } from '@supabase/supabase-js';
import { toClinicNameCase } from '../lib/demos/format-name';

async function main() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error('Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en el entorno');
  }
  const supabase = createClient(url, serviceRoleKey, { auth: { persistSession: false } });

  const { data, error } = await supabase.from('demos').select('slug, nombre');
  if (error) throw error;

  const rows = (data ?? []) as { slug: string; nombre: string }[];
  console.log(`${rows.length} demos encontradas.`);

  let updated = 0;
  for (const row of rows) {
    const nombre = toClinicNameCase(row.nombre);
    if (nombre === row.nombre) continue;

    const { error: updateError } = await supabase.from('demos').update({ nombre }).eq('slug', row.slug);
    if (updateError) throw updateError;

    console.log(`✔ ${row.slug}: "${row.nombre}" → "${nombre}"`);
    updated += 1;
  }

  console.log(`Listo. ${updated} demos actualizadas de ${rows.length}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
