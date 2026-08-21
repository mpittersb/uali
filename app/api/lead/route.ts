import { NextResponse } from 'next/server';
import { z } from 'zod';
import { submitLead } from '@/lib/leads';

const leadPayloadSchema = z.object({
  responses: z.record(z.unknown()),
  sector: z.string(),
  utm: z.record(z.string()),
  referrer: z.string().nullable(),
  landingPath: z.string(),
  timestamp: z.string(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = leadPayloadSchema.parse(body);

    const sent = await submitLead(payload);
    if (!sent) {
      console.error('[api/lead] no se pudo reenviar el lead al webhook', payload);
    }
  } catch (error) {
    console.error('[api/lead] payload de lead inválido', error);
  }

  // El cliente ve siempre la confirmación, aunque el webhook o el payload fallen:
  // ver CLAUDE.md §7.
  return NextResponse.json({ ok: true }, { status: 200 });
}
