import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  downloadAndNormalizeAvatar,
  downloadAndNormalizeLogo,
  saveClinicAvatar,
  saveClinicLogo,
} from '@/lib/demos/logo';
import { fetchClinicInfo, ScrapeError } from '@/lib/demos/scrape';
import { generateUniqueSlug } from '@/lib/demos/slug';
import { getDemoStore } from '@/lib/demos/store';
import type { ClinicDemo } from '@/lib/demos/types';

const createDemoSchema = z.object({ url: z.string().trim().url() });

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = createDemoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'URL inválida' }, { status: 400 });
  }

  const { url } = parsed.data;

  let scraped: { nombre: string; avatarUrl?: string; logoUrl?: string };
  try {
    scraped = await fetchClinicInfo(url);
  } catch (error) {
    const message = error instanceof ScrapeError ? error.message : 'Fallo al descargar la web';
    return NextResponse.json({ error: message }, { status: 422 });
  }

  const existing = (await getDemoStore().list()).find((item) => item.sourceUrl === url);
  const slug = existing ? existing.slug : await generateUniqueSlug(scraped.nombre);

  let localAvatarUrl: string | undefined;
  if (scraped.avatarUrl) {
    try {
      const png = await downloadAndNormalizeAvatar(scraped.avatarUrl);
      if (png) {
        await saveClinicAvatar(slug, png);
        localAvatarUrl = `/logos/${slug}.png`;
      }
    } catch (error) {
      console.error('No se pudo guardar el avatar local', error);
    }
  }

  let localLogoUrl: string | undefined;
  if (scraped.logoUrl) {
    try {
      const png = await downloadAndNormalizeLogo(scraped.logoUrl);
      if (png) {
        await saveClinicLogo(slug, png);
        localLogoUrl = `/logos/${slug}-logo.png`;
      }
    } catch (error) {
      console.error('No se pudo guardar el logo (Open Graph)', error);
    }
  }

  const demo: ClinicDemo = {
    slug,
    sourceUrl: url,
    nombre: scraped.nombre,
    avatarUrl: localAvatarUrl,
    logoUrl: localLogoUrl,
    createdAt: existing ? existing.createdAt : new Date().toISOString(),
  };

  await getDemoStore().save(demo);

  const origin = new URL(request.url).origin;

  return NextResponse.json({
    demo,
    demoUrl: `${origin}/demo/${demo.slug}`,
  });
}

export async function GET() {
  const demos = await getDemoStore().list();
  return NextResponse.json({ demos });
}
