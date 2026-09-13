import sharp from 'sharp';
import { DEMO_LOGOS_BUCKET, getSupabaseClient } from '@/lib/supabase';

const LOGO_FETCH_TIMEOUT_MS = 10000;

/**
 * Descarga avatarUrl (remoto) y lo normaliza a PNG cuadrado con sharp, pensado
 * para el avatar circular de la conversación. Nunca lanza: cualquier fallo
 * (URL rota, timeout, formato corrupto o no soportado) devuelve null para
 * que la creación de la demo no se bloquee.
 */
export async function downloadAndNormalizeAvatar(avatarUrl: string): Promise<Buffer | null> {
  return downloadAndNormalize(avatarUrl, (input) =>
    sharp(input, { failOn: 'none' }).resize(256, 256, { fit: 'inside', withoutEnlargement: true }).png().toBuffer()
  );
}

/**
 * Descarga logoUrl (remoto) y lo normaliza a PNG con sharp SIN forzar
 * proporción cuadrada: es el logotipo completo de la clínica, pensado para
 * la imagen Open Graph, no para el avatar. Nunca lanza: cualquier fallo
 * devuelve null.
 */
export async function downloadAndNormalizeLogo(logoUrl: string): Promise<Buffer | null> {
  return downloadAndNormalize(logoUrl, (input) =>
    sharp(input, { failOn: 'none' })
      .resize(640, 240, { fit: 'inside', withoutEnlargement: true })
      .png()
      .toBuffer()
  );
}

async function downloadAndNormalize(
  url: string,
  normalize: (input: Buffer) => Promise<Buffer>
): Promise<Buffer | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), LOGO_FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; DemoBot/1.0)' },
    });
    if (!response.ok) return null;

    const input = Buffer.from(await response.arrayBuffer());
    return await normalize(input);
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/** Sube el PNG al bucket público de Supabase Storage y devuelve su URL pública. */
async function saveLogoFile(fileName: string, pngBuffer: Buffer): Promise<string> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.storage
    .from(DEMO_LOGOS_BUCKET)
    .upload(fileName, pngBuffer, { contentType: 'image/png', upsert: true });
  if (error) throw error;

  return supabase.storage.from(DEMO_LOGOS_BUCKET).getPublicUrl(fileName).data.publicUrl;
}

/** Avatar cuadrado de la clínica (conversación de demo): bucket logos/[slug].png */
export async function saveClinicAvatar(slug: string, pngBuffer: Buffer): Promise<string> {
  return saveLogoFile(`${slug}.png`, pngBuffer);
}

/** Logotipo completo de la clínica (Open Graph): bucket logos/[slug]-logo.png */
export async function saveClinicLogo(slug: string, pngBuffer: Buffer): Promise<string> {
  return saveLogoFile(`${slug}-logo.png`, pngBuffer);
}

/** Borra avatar y logo de una demo del bucket. Best-effort: nunca lanza. */
export async function deleteClinicImages(slug: string): Promise<void> {
  try {
    await getSupabaseClient().storage.from(DEMO_LOGOS_BUCKET).remove([`${slug}.png`, `${slug}-logo.png`]);
  } catch (error) {
    console.error('No se pudieron borrar las imágenes de la demo', error);
  }
}
