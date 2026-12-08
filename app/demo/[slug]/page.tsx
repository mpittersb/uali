import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { brand } from '@/config/brand';
import { getDemoStore } from '@/lib/demos/store';
import { DemoCallout } from '@/components/DemoCallout';
import { DemoChatInterface } from '@/components/DemoChatInterface';
import { PhoneFrame } from '@/components/PhoneFrame';

// Cada demo es de una clínica real y se envía en privado: no debe aparecer
// en buscadores. proxy.ts añade además la cabecera X-Robots-Tag.
const NO_INDEX: Metadata['robots'] = { index: false, follow: false };

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const demo = await getDemoStore().get(slug);

  if (!demo) {
    return { title: 'Demo no encontrada', robots: NO_INDEX };
  }

  const title = `Agente de WhatsApp para ${demo.nombre}`;
  const description = 'Escríbele como lo haría un paciente y sorpréndete de cómo responde.';
  // Las demos se sirven en el dominio principal bajo /demo/[slug] (proxy.ts
  // solo las marca como sección "demo", sin reescribir rutas). og:image
  // necesita una URL absoluta, así que se construye con brand.domain.
  const ogImageUrl = `https://${brand.domain}/api/og/${demo.slug}`;

  return {
    title,
    robots: NO_INDEX,
    openGraph: {
      title,
      description,
      images: [{ url: ogImageUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function DemoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const demo = await getDemoStore().get(slug);

  if (!demo) {
    notFound();
  }

  return (
    <main className="min-h-dvh bg-paper min-[480px]:flex min-[480px]:h-screen min-[480px]:flex-col min-[480px]:items-center min-[480px]:gap-6 min-[480px]:overflow-y-auto min-[480px]:bg-ink-soft min-[480px]:py-10">
      <PhoneFrame>
        <DemoChatInterface slug={demo.slug} nombre={demo.nombre} avatarUrl={demo.avatarUrl} />
      </PhoneFrame>
      <DemoCallout slug={demo.slug} />
    </main>
  );
}
