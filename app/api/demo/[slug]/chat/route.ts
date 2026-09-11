import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDemoStore } from '@/lib/demos/store';
import { getAgentReply } from '@/lib/demos/agent';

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

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const demo = await getDemoStore().get(slug);

  if (!demo) {
    return NextResponse.json({ error: 'Demo no encontrada' }, { status: 404 });
  }

  const body = await request.json();
  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Payload inválido' }, { status: 400 });
  }

  try {
    const { message, objetivoCumplido, fueraDeGuion, resolucionNegativa, escaladaHumano } =
      await getAgentReply(demo, parsed.data.messages);
    return NextResponse.json({ message, objetivoCumplido, fueraDeGuion, resolucionNegativa, escaladaHumano });
  } catch (error) {
    console.error('[api/demo/chat] fallo al generar la respuesta del agente', error);
    return NextResponse.json({ error: 'No se pudo generar respuesta' }, { status: 500 });
  }
}
