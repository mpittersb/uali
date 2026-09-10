import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { Octokit } from '@octokit/rest';
import sharp from 'sharp';

const LOGO_FETCH_TIMEOUT_MS = 10000;
const LOGOS_DIR = path.join(process.cwd(), 'public', 'logos');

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

async function saveLogoLocally(fileName: string, pngBuffer: Buffer): Promise<void> {
  await mkdir(LOGOS_DIR, { recursive: true });
  await writeFile(path.join(LOGOS_DIR, fileName), pngBuffer);
}

/**
 * Persiste un PNG normalizado en public/logos/[fileName], replicando el
 * patrón local-write / commit-a-GitHub de saveDemo (store.json.ts): el
 * filesystem de producción no es persistente, así que sin credenciales de
 * GitHub el logo desaparecería en cuanto termine la invocación serverless.
 */
async function saveLogoFile(fileName: string, pngBuffer: Buffer): Promise<void> {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  if (!token || !repo) {
    return saveLogoLocally(fileName, pngBuffer);
  }

  const [owner, repoName] = repo.split('/');
  const branch = process.env.GITHUB_BRANCH ?? 'main';
  const filePath = `public/logos/${fileName}`;
  const octokit = new Octokit({ auth: token });

  let existingSha: string | undefined;
  try {
    const existing = await octokit.repos.getContent({ owner, repo: repoName, path: filePath, ref: branch });
    if (!Array.isArray(existing.data) && existing.data.type === 'file') {
      existingSha = existing.data.sha;
    }
  } catch {
    // El archivo no existe todavía: se crea sin sha.
  }

  await octokit.repos.createOrUpdateFileContents({
    owner,
    repo: repoName,
    path: filePath,
    branch,
    message: `Añade logo: ${fileName}`,
    content: pngBuffer.toString('base64'),
    sha: existingSha,
  });
}

/** Avatar cuadrado de la clínica (conversación de demo): public/logos/[slug].png */
export async function saveClinicAvatar(slug: string, pngBuffer: Buffer): Promise<void> {
  return saveLogoFile(`${slug}.png`, pngBuffer);
}

/** Logotipo completo de la clínica (Open Graph): public/logos/[slug]-logo.png */
export async function saveClinicLogo(slug: string, pngBuffer: Buffer): Promise<void> {
  return saveLogoFile(`${slug}-logo.png`, pngBuffer);
}
