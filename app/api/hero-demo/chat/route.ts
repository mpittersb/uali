import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAgentReply } from '@/lib/demos/agent';
import type { ClinicDemo } from '@/lib/demos/types';
import { heroDemo } from '@/content/landing-dental';

// Mismo agente que /api/demo/[slug]/chat (lib/demos/agent.ts), pero sin
// entrada en el store de demos: el hero no representa a ninguna clínica
// real, así que no tiene sentido que aparezca junto a los prospectos reales
// que gestiona el admin. La clínica ficticia solo vive aquí.
const HERO_DEMO_CLINIC: ClinicDemo = {
  slug: 'hero-demo',
  sourceUrl: '',
  nombre: heroDemo.clinicaFicticia,
  createdAt: '2026-01-01T00:00:00.000Z',
};

const chatRequestSchema = z.object({
  messages: z.array(
    z.object({
      autor: z.enum(['paciente', 'clinica']),
      texto: z.string(),
      hora: z.string(),
      estado: z.enum(['enviado', 'entregado', 'leido']).optional(),
    }),
  ),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Payload inválido' }, { status: 400 });
  }

  try {
    const { message } = await getAgentReply(HERO_DEMO_CLINIC, parsed.data.messages);
    return NextResponse.json({ message });
  } catch (error) {
    console.error('[api/hero-demo/chat] fallo al generar la respuesta del agente', error);
    return NextResponse.json({ error: 'No se pudo generar respuesta' }, { status: 500 });
  }
}
