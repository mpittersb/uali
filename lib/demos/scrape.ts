import * as cheerio from 'cheerio';
import type { CheerioAPI } from 'cheerio';

const FETCH_TIMEOUT_MS = 10000;

const LOGO_HINT_RE = /logo/i;
const WHATSAPP_HREF_RE = /(?:wa\.me|api\.whatsapp\.com\/send|whatsapp\.com\/send)/i;
const EMAIL_RE = /[a-z0-9][a-z0-9._%+-]*@[a-z0-9.-]+\.[a-z]{2,}/i;
/** Candidato a móvil español: empieza por 6 o 7, 9 dígitos, con separadores y prefijo +34 opcionales. */
const MOBILE_CANDIDATE_RE = /(?:\+?34[\s.-]?)?[67](?:[\s.-]?\d){8}/g;

export class ScrapeError extends Error {}

async function fetchHtml(url: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
        Accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'es-ES,es;q=0.9',
      },
    });

    if (!response.ok) {
      throw new ScrapeError(`La web respondió con estado ${response.status}`);
    }

    return await response.text();
  } catch (error) {
    if (error instanceof ScrapeError) throw error;
    throw new ScrapeError(`No se pudo descargar la web: ${(error as Error).message}`);
  } finally {
    clearTimeout(timeout);
  }
}

function resolveUrl(candidate: string | undefined, baseUrl: string): string | undefined {
  if (!candidate) return undefined;
  try {
    return new URL(candidate, baseUrl).toString();
  } catch {
    return undefined;
  }
}

/** Tamaño máximo declarado en un atributo `sizes` ("180x180", "any", "16x16 32x32"). */
function maxDeclaredSize(sizes: string | undefined): number {
  if (!sizes) return 0;
  if (/\bany\b/i.test(sizes)) return Infinity;
  let max = 0;
  for (const token of sizes.trim().split(/\s+/)) {
    const [w] = token.toLowerCase().split('x');
    const value = Number(w);
    if (Number.isFinite(value) && value > max) max = value;
  }
  return max;
}

type IconCandidate = { url: string; size: number };

/** De un conjunto de <link>, resuelve el de mayor tamaño declarado. */
function bestLinkIcon($: CheerioAPI, selector: string, baseUrl: string): IconCandidate | undefined {
  let best: IconCandidate | undefined;
  $(selector).each((_, el) => {
    const href = $(el).attr('href');
    const resolved = resolveUrl(href, baseUrl);
    if (!resolved) return;
    const size = maxDeclaredSize($(el).attr('sizes'));
    if (!best || size > best.size) best = { url: resolved, size };
  });
  return best;
}

type ManifestIcon = { src?: string; sizes?: string; type?: string; purpose?: string };

/** Descarga el web app manifest (si existe) y devuelve su mejor icono cuadrado. */
async function bestManifestIcon($: CheerioAPI, baseUrl: string): Promise<string | undefined> {
  const manifestHref = $('link[rel="manifest"]').first().attr('href');
  const manifestUrl = resolveUrl(manifestHref, baseUrl);
  if (!manifestUrl) return undefined;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(manifestUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
      },
    });
    if (!response.ok) return undefined;

    const manifest = (await response.json()) as { icons?: ManifestIcon[] };
    if (!Array.isArray(manifest.icons) || manifest.icons.length === 0) return undefined;

    let best: IconCandidate | undefined;
    for (const icon of manifest.icons) {
      if (icon.purpose?.includes('monochrome')) continue;
      const resolved = resolveUrl(icon.src, manifestUrl);
      if (!resolved) continue;
      const size = maxDeclaredSize(icon.sizes);
      if (!best || size > best.size) best = { url: resolved, size };
    }
    return best?.url;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Busca una imagen de icono cuadrada, pensada para encajar bien en el
 * avatar circular de la conversación. Prueba, de más a menos fiable
 * en ese uso concreto, el material estándar del sitio antes de recurrir
 * a un <img> de "logo" (a menudo rectangular) o a og:image:
 *
 * 1. Iconos del web app manifest (suelen venir en varios tamaños cuadrados)
 * 2. apple-touch-icon / apple-touch-icon-precomposed (siempre cuadrado, pensado para un icono redondeado en iOS)
 * 3. <link rel="icon"> con el mayor tamaño declarado (incluye favicons SVG)
 * 4. mask-icon / msapplication-TileImage
 * 5. /favicon.ico por convención, aunque no haya <link> explícito
 * 6. <img> cuyo src/alt/class sugiera "logo"
 * 7. og:image / twitter:image
 */
async function findAvatarUrl($: CheerioAPI, baseUrl: string): Promise<string | undefined> {
  const manifestIcon = await bestManifestIcon($, baseUrl);
  if (manifestIcon) return manifestIcon;

  const appleTouchIcon = bestLinkIcon(
    $,
    'link[rel="apple-touch-icon"], link[rel="apple-touch-icon-precomposed"]',
    baseUrl
  );
  if (appleTouchIcon) return appleTouchIcon.url;

  const favicon = bestLinkIcon($, 'link[rel="icon"], link[rel="shortcut icon"]', baseUrl);
  if (favicon) return favicon.url;

  const maskIcon = resolveUrl($('link[rel="mask-icon"]').first().attr('href'), baseUrl);
  if (maskIcon) return maskIcon;

  const tileImage = resolveUrl($('meta[name="msapplication-TileImage"]').attr('content'), baseUrl);
  if (tileImage) return tileImage;

  const defaultFavicon = resolveUrl('/favicon.ico', baseUrl);
  if (defaultFavicon) return defaultFavicon;

  const imgCandidates = $('img').toArray();
  for (const el of imgCandidates) {
    const img = $(el);
    const haystack = `${img.attr('src') ?? ''} ${img.attr('alt') ?? ''} ${img.attr('class') ?? ''} ${img.attr('id') ?? ''}`;
    if (LOGO_HINT_RE.test(haystack)) {
      const resolved = resolveUrl(img.attr('src'), baseUrl);
      if (resolved) return resolved;
    }
  }

  const ogImage = $('meta[property="og:image"]').attr('content');
  const resolvedOgImage = resolveUrl(ogImage, baseUrl);
  if (resolvedOgImage) return resolvedOgImage;

  const twitterImage = $('meta[name="twitter:image"]').attr('content');
  return resolveUrl(twitterImage, baseUrl);
}

/**
 * Busca el logotipo completo de la clínica: no se recorta ni fuerza a
 * ninguna proporción, a diferencia de findAvatarUrl. Es para la imagen
 * Open Graph, donde un favicon/icono cuadrado queda pobre. Prioriza el
 * material que de verdad suele ser el logo de marca:
 *
 * 1. <img> cuyo src/alt/class/id sugiera "logo" (normalmente en el header)
 * 2. og:image / twitter:image
 *
 * Si no encuentra nada, el caller puede recurrir al icono cuadrado (avatar)
 * como último fallback para que la OG image nunca se quede sin logo.
 */
function findLogoUrl($: CheerioAPI, baseUrl: string): string | undefined {
  const imgCandidates = $('img').toArray();
  for (const el of imgCandidates) {
    const img = $(el);
    const haystack = `${img.attr('src') ?? ''} ${img.attr('alt') ?? ''} ${img.attr('class') ?? ''} ${img.attr('id') ?? ''}`;
    if (LOGO_HINT_RE.test(haystack)) {
      const resolved = resolveUrl(img.attr('src'), baseUrl);
      if (resolved) return resolved;
    }
  }

  const ogImage = $('meta[property="og:image"]').attr('content');
  const resolvedOgImage = resolveUrl(ogImage, baseUrl);
  if (resolvedOgImage) return resolvedOgImage;

  const twitterImage = $('meta[name="twitter:image"]').attr('content');
  return resolveUrl(twitterImage, baseUrl);
}

/** Reduce un candidato a los 9 dígitos nacionales si es un móvil español (empieza por 6 o 7). */
function normalizeSpanishMobile(raw: string): string | undefined {
  let digits = raw.replace(/[^\d]/g, '');
  if (digits.startsWith('0034')) digits = digits.slice(4);
  else if (digits.startsWith('34') && digits.length > 9) digits = digits.slice(2);

  if (digits.length !== 9 || !/^[67]/.test(digits)) return undefined;
  return `+34${digits}`;
}

/** Recoge todo lo que pueda ser un número de teléfono: enlaces tel:, wa.me y texto visible. */
function collectPhoneCandidates($: CheerioAPI): string[] {
  const candidates: string[] = [];

  $('a[href]').each((_, el) => {
    const href = $(el).attr('href') ?? '';

    if (href.toLowerCase().startsWith('tel:')) {
      candidates.push(href.replace(/^tel:/i, ''));
    }

    if (WHATSAPP_HREF_RE.test(href)) {
      try {
        const url = new URL(href, 'https://wa.me');
        const phoneParam = url.searchParams.get('phone');
        if (phoneParam) candidates.push(phoneParam);
        else {
          const pathMatch = url.pathname.match(/(\d{6,15})/);
          if (pathMatch) candidates.push(pathMatch[1]);
        }
      } catch {
        const match = href.match(/(\d{6,15})/);
        if (match) candidates.push(match[1]);
      }
    }
  });

  const bodyClone = $('body').clone();
  bodyClone.find('script, style, noscript').remove();
  const textMatches = bodyClone.text().match(MOBILE_CANDIDATE_RE) ?? [];
  candidates.push(...textMatches);

  return candidates;
}

/**
 * WhatsApp: no requiere que la web lo señale como tal, se asume que cualquier
 * número de móvil (prefijo 6 o 7) encontrado en la página es un WhatsApp.
 * Si aparece más de uno, se devuelven todos separados por coma.
 */
function findWhatsapp($: CheerioAPI): string | undefined {
  const numbers = new Set<string>();
  for (const candidate of collectPhoneCandidates($)) {
    const normalized = normalizeSpanishMobile(candidate);
    if (normalized) numbers.add(normalized);
  }
  return numbers.size > 0 ? Array.from(numbers).join(', ') : undefined;
}

/** Email: prioriza un enlace mailto:, si no busca un email en el texto visible de la página. */
function findEmail($: CheerioAPI): string | undefined {
  const mailto = $('a[href^="mailto:" i]').first().attr('href');
  if (mailto) {
    const email = mailto.replace(/^mailto:/i, '').split('?')[0].trim();
    if (email && EMAIL_RE.test(email)) return email;
  }

  const bodyClone = $('body').clone();
  bodyClone.find('script, style, noscript').remove();
  const match = bodyClone.text().match(EMAIL_RE);
  return match ? match[0] : undefined;
}

/** Nombre de la clínica: og:site_name, si no el <title> limpiado, si no el primer <h1>. */
function findNombre($: CheerioAPI): string {
  const ogSiteName = $('meta[property="og:site_name"]').attr('content')?.trim();
  if (ogSiteName) return ogSiteName;

  const title = $('title').first().text().trim();
  if (title) {
    return title.split(/[|·–-]/)[0].trim() || title;
  }

  const h1 = $('h1').first().text().trim();
  if (h1) return h1;

  return 'Clínica dental';
}

export type ClinicScrapeResult = {
  nombre: string;
  /** Icono cuadrado (favicon/apple-touch-icon/manifest): avatar de la conversación. */
  avatarUrl?: string;
  /** Logotipo completo de la clínica, sin forzar proporción: para la imagen Open Graph. */
  logoUrl?: string;
  /** Uno o más números de móvil encontrados en la web, separados por coma: se asumen WhatsApp. */
  whatsapp?: string;
  email?: string;
};

/**
 * Descarga la web raíz de la clínica y extrae solo lo que necesita la demo:
 * su nombre, el icono cuadrado (avatar), el logotipo completo (Open Graph),
 * y si están disponibles, su WhatsApp y email. No interpreta ni guarda
 * ningún otro contenido.
 */
export async function fetchClinicInfo(url: string): Promise<ClinicScrapeResult> {
  const html = await fetchHtml(url);
  const $ = cheerio.load(html);

  const avatarUrl = await findAvatarUrl($, url);
  const logoUrl = findLogoUrl($, url);

  return {
    nombre: findNombre($),
    avatarUrl,
    logoUrl: logoUrl ?? avatarUrl,
    whatsapp: findWhatsapp($),
    email: findEmail($),
  };
}
