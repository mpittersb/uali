import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  deleteClinicImages,
  downloadAndNormalizeAvatar,
  downloadAndNormalizeLogo,
  saveClinicAvatar,
  saveClinicLogo,
} from '@/lib/demos/logo';
import { toClinicNameCase } from '@/lib/demos/format-name';
import { fetchClinicInfo } from '@/lib/demos/scrape';
import { generateUniqueSlug } from '@/lib/demos/slug';
import { getDemoStore } from '@/lib/demos/store';
import { isDemoComplete, type ClinicDemo } from '@/lib/demos/types';

const createDemoSchema = z.object({
  items: z
    .array(
      z.object({
        url: z.string().trim().url(),
        telefono: z.string().trim().min(1).optional(),
        municipio: z.string().trim().min(1).optional(),
        // Nombre tal como lo devolvió la búsqueda de Google Places, usado como
        // respaldo cuando no se puede escanear la web (ver más abajo).
        nombre: z.string().trim().min(1).optional(),
      }),
    )
    .min(1),
});

type DemoResult =
  | { url: string; demo: ClinicDemo; demoUrl: string; incomplete: boolean }
  | { url: string; error: string };

async function createDemoForUrl(
  url: string,
  telefono: string | undefined,
  municipio: string | undefined,
  nombreFallback: string | undefined,
  origin: string,
): Promise<DemoResult> {
  const existing = (await getDemoStore().list()).find((item) => item.sourceUrl === url);

  let scraped: { nombre: string; avatarUrl?: string; logoUrl?: string; whatsapp?: string; email?: string };
  try {
    scraped = await fetchClinicInfo(url);
  } catch {
    // La web no se pudo escanear (404, timeout, etc.), pero eso no impide
    // generar la demo: ya tenemos nombre por Google Places (o por una
    // generación anterior). La demo se guarda igual, incompleta, en vez de
    // perderse del todo.
    scraped = { nombre: existing?.nombre ?? nombreFallback ?? 'Clínica dental' };
  }
  scraped.nombre = toClinicNameCase(scraped.nombre);

  try {
    const slug = existing ? existing.slug : await generateUniqueSlug(scraped.nombre);

    let localAvatarUrl: string | undefined;
    if (scraped.avatarUrl) {
      try {
        const png = await downloadAndNormalizeAvatar(scraped.avatarUrl);
        if (png) {
          localAvatarUrl = await saveClinicAvatar(slug, png);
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
          localLogoUrl = await saveClinicLogo(slug, png);
        }
      } catch (error) {
        console.error('No se pudo guardar el logo (Open Graph)', error);
      }
    }

    const demo: ClinicDemo = {
      slug,
      sourceUrl: url,
      nombre: scraped.nombre,
      municipio: municipio ?? existing?.municipio,
      avatarUrl: localAvatarUrl,
      logoUrl: localLogoUrl,
      telefono: telefono ?? existing?.telefono,
      whatsapp: scraped.whatsapp ?? existing?.whatsapp,
      email: scraped.email ?? existing?.email,
      createdAt: existing ? existing.createdAt : new Date().toISOString(),
    };

    await getDemoStore().save(demo);

    return { url, demo, demoUrl: `${origin}/demo/${demo.slug}`, incomplete: !isDemoComplete(demo) };
  } catch (error) {
    console.error('No se pudo guardar la demo', error);
    const message = error instanceof Error ? error.message : 'Fallo al guardar la demo';
    return { url, error: message };
  }
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = createDemoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'URL inválida' }, { status: 400 });
  }

  const origin = new URL(request.url).origin;
  const uniqueItems = new Map<string, { telefono?: string; municipio?: string; nombre?: string }>();
  for (const item of parsed.data.items) {
    if (!uniqueItems.has(item.url)) {
      uniqueItems.set(item.url, { telefono: item.telefono, municipio: item.municipio, nombre: item.nombre });
    }
  }

  const results: DemoResult[] = [];
  for (const [url, { telefono, municipio, nombre }] of Array.from(uniqueItems)) {
    let result = await createDemoForUrl(url, telefono, municipio, nombre, origin);

    // El guardado en Supabase puede fallar por un corte de red al leer la
    // respuesta aunque la escritura ya se haya confirmado en la base de
    // datos. Antes de reportar un error de verdad, comprobamos si la demo
    // quedó guardada pese a todo.
    if ('error' in result) {
      const saved = (await getDemoStore().list()).find((item) => item.sourceUrl === url);
      if (saved) {
        result = { url, demo: saved, demoUrl: `${origin}/demo/${saved.slug}`, incomplete: !isDemoComplete(saved) };
      }
    }

    results.push(result);
  }

  return NextResponse.json({ results });
}

export async function GET() {
  const demos = await getDemoStore().list();
  return NextResponse.json({ demos });
}

const patchDemoSchema = z.object({
  slug: z.string().trim().min(1),
  action: z.enum([
    'delete-avatar',
    'delete-logo',
    'copy-logo-to-avatar',
    'copy-avatar-to-logo',
    'rename',
    'set-municipio',
    'mark-contacted',
    'unmark-contacted',
  ]),
  nombre: z.string().trim().min(1).optional(),
  municipio: z.string().trim().optional(),
});

export async function PATCH(request: Request) {
  const body = await request.json();
  const parsed = patchDemoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Petición inválida' }, { status: 400 });
  }

  const { slug, action, nombre, municipio } = parsed.data;
  const demo = await getDemoStore().get(slug);
  if (!demo) {
    return NextResponse.json({ error: 'Demo no encontrada' }, { status: 404 });
  }

  if (action === 'delete-avatar') {
    demo.avatarUrl = undefined;
  } else if (action === 'delete-logo') {
    demo.logoUrl = undefined;
  } else if (action === 'copy-logo-to-avatar') {
    if (!demo.logoUrl) return NextResponse.json({ error: 'No hay logo que copiar' }, { status: 400 });
    const png = await downloadAndNormalizeAvatar(demo.logoUrl);
    if (!png) return NextResponse.json({ error: 'No se pudo procesar el logo' }, { status: 500 });
    demo.avatarUrl = await saveClinicAvatar(slug, png);
  } else if (action === 'copy-avatar-to-logo') {
    if (!demo.avatarUrl) return NextResponse.json({ error: 'No hay avatar que copiar' }, { status: 400 });
    const png = await downloadAndNormalizeLogo(demo.avatarUrl);
    if (!png) return NextResponse.json({ error: 'No se pudo procesar el avatar' }, { status: 500 });
    demo.logoUrl = await saveClinicLogo(slug, png);
  } else if (action === 'rename') {
    if (!nombre) return NextResponse.json({ error: 'Falta el nombre' }, { status: 400 });
    demo.nombre = toClinicNameCase(nombre);
  } else if (action === 'set-municipio') {
    demo.municipio = municipio || undefined;
  } else if (action === 'mark-contacted') {
    demo.contactedAt = demo.contactedAt ?? new Date().toISOString();
  } else if (action === 'unmark-contacted') {
    demo.contactedAt = undefined;
  }

  await getDemoStore().save(demo);
  return NextResponse.json({ demo });
}

const deleteDemoSchema = z.object({ slug: z.string().trim().min(1) });

export async function DELETE(request: Request) {
  const body = await request.json();
  const parsed = deleteDemoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Petición inválida' }, { status: 400 });
  }

  const { slug } = parsed.data;
  await getDemoStore().remove(slug);
  await deleteClinicImages(slug);

  return NextResponse.json({ ok: true });
}
