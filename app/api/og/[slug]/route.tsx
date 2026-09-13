import { readFileSync } from 'fs';
import path from 'path';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { getDemoStore } from '@/lib/demos/store';
import type { ClinicDemo } from '@/lib/demos/types';

export const runtime = 'nodejs';

const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 630;
const PAPER = '#F2F4F1';
const INK = '#0C1A16';

const LOGO_SIZE = 64;
const LOGO_RADIUS = 12;
const WIDE_LOGO_MAX_WIDTH = 280;
const WIDE_LOGO_MAX_HEIGHT = 64;
const TEXT_BOX_LEFT = 60;
const TEXT_BOX_TOP = 60;

// Figtree es la fuente que de verdad se usa en toda la web (app/globals.css
// la fija como font-family del body; Bricolage Grotesque está declarada en
// tailwind.config.ts pero ningún titular real usa la clase font-display que
// la activaría, así que en la práctica ni H1 ni nada la usa). Se guarda como
// .woff local en el repo en vez de depender de una descarga a Google Fonts
// en tiempo de ejecución.
const HEADLINE_FONT_FAMILY = 'Figtree';
const headlineFontBuffer = readFileSync(path.join(process.cwd(), 'assets', 'fonts', 'figtree-800.woff'));

/**
 * Satori (el motor detrás de ImageResponse) reescala imágenes raster con muy
 * mala calidad al componerlas (queda pixelado, sin suavizado). Por eso el
 * mockup y el logo NO se renderizan como <img> dentro de Satori: se componen
 * aparte con sharp y solo el texto pasa por Satori.
 *
 * El mockup se usa TAL CUAL está en disco, sin resize de ningún tipo: el
 * archivo (assets/og/mockup-iphone-og.png) ya debe venir en su tamaño y
 * proporción final. Se lee una sola vez y se cachea su buffer + dimensiones
 * reales (para poder alinearlo a la derecha del canvas).
 */
let mockupPromise: Promise<{ buffer: Buffer; width: number; height: number }> | null = null;

async function getMockup(): Promise<{ buffer: Buffer; width: number; height: number }> {
  if (!mockupPromise) {
    mockupPromise = (async () => {
      const buffer = readFileSync(path.join(process.cwd(), 'assets', 'og', 'mockup-iphone-og.png'));
      const metadata = await sharp(buffer).metadata();
      return { buffer, width: metadata.width ?? CANVAS_WIDTH, height: metadata.height ?? CANVAS_HEIGHT };
    })();
  }
  return mockupPromise;
}

async function fetchImageBuffer(url: string): Promise<Buffer | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    return Buffer.from(await response.arrayBuffer());
  } catch {
    return null;
  }
}

/**
 * Prioriza el logotipo completo de la clínica (demo.logoUrl): se escala
 * manteniendo su proporción real, sin recortar a cuadrado ni redondear
 * esquinas, porque es un logo de marca, no un icono. Si esa demo es anterior
 * a esta distinción y solo tiene el icono cuadrado del avatar (demo.avatarUrl),
 * cae a él con el tratamiento redondeado de siempre para no perder la imagen.
 */
async function getDemoLogoBuffer(demo: ClinicDemo | null): Promise<Buffer | null> {
  if (demo?.logoUrl) {
    const raw = await fetchImageBuffer(demo.logoUrl);
    if (raw) {
      return sharp(raw)
        .resize(WIDE_LOGO_MAX_WIDTH, WIDE_LOGO_MAX_HEIGHT, { fit: 'inside', withoutEnlargement: true })
        .png()
        .toBuffer();
    }
  }

  if (!demo?.avatarUrl) return null;
  const raw = await fetchImageBuffer(demo.avatarUrl);
  if (!raw) return null;

  const roundedMask = Buffer.from(
    `<svg width="${LOGO_SIZE}" height="${LOGO_SIZE}"><rect width="${LOGO_SIZE}" height="${LOGO_SIZE}" rx="${LOGO_RADIUS}" ry="${LOGO_RADIUS}" fill="#fff"/></svg>`,
  );

  return sharp(raw)
    .resize(LOGO_SIZE, LOGO_SIZE, { fit: 'cover' })
    .composite([{ input: roundedMask, blend: 'dest-in' }])
    .png()
    .toBuffer();
}

function headlineFontSize(nombre: string): number {
  if (nombre.length <= 25) return 64;
  return Math.max(40, 64 - (nombre.length - 25) * 0.8);
}

async function renderTextLayer(nombre: string): Promise<Buffer> {
  const textLayer = new ImageResponse(
    (
      <div style={{ display: 'flex', width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            width: 600,
            height: '100%',
            paddingLeft: TEXT_BOX_LEFT,
            paddingRight: TEXT_BOX_LEFT,
            paddingTop: TEXT_BOX_TOP,
          }}
        >
          <div
            style={{
              display: 'flex',
              fontFamily: HEADLINE_FONT_FAMILY,
              fontSize: headlineFontSize(nombre),
              fontWeight: 800,
              lineHeight: 1.1,
              color: INK,
            }}
          >
            {`Agente de WhatsApp para ${nombre}`}
          </div>
        </div>
      </div>
    ),
    {
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      fonts: [{ name: HEADLINE_FONT_FAMILY, data: headlineFontBuffer, weight: 800, style: 'normal' }],
    },
  );
  return Buffer.from(await textLayer.arrayBuffer());
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const demo = await getDemoStore().get(slug);
  const nombre = demo?.nombre ?? 'tu clínica';

  const [mockup, logoBuffer, textLayerBuffer] = await Promise.all([
    getMockup(),
    getDemoLogoBuffer(demo),
    renderTextLayer(nombre),
  ]);

  const composited = await sharp({
    create: {
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      channels: 4,
      background: PAPER,
    },
  })
    .composite([
      { input: mockup.buffer, left: CANVAS_WIDTH - mockup.width, top: 0 },
      ...(logoBuffer
        ? [{ input: logoBuffer, left: TEXT_BOX_LEFT, top: CANVAS_HEIGHT - TEXT_BOX_TOP - LOGO_SIZE }]
        : []),
      { input: textLayerBuffer, left: 0, top: 0 },
    ])
    .png()
    .toBuffer();

  return new Response(new Uint8Array(composited), {
    headers: { 'content-type': 'image/png' },
  });
}
