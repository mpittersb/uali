import { NextResponse } from 'next/server';
import { z } from 'zod';
import { PlacesApiError, searchDentalClinics } from '@/lib/places/searchDentalClinics';

const latLngSchema = z.object({ lat: z.number(), lng: z.number() });

const searchSchema = z.object({
  south: latLngSchema,
  north: latLngSchema,
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = searchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Parámetros de búsqueda inválidos' }, { status: 400 });
  }

  const { south, north } = parsed.data;

  try {
    const results = await searchDentalClinics({ south, north });
    return NextResponse.json({ results });
  } catch (error) {
    if (error instanceof PlacesApiError) {
      console.error('[api/admin/clinicas/search] error de Places', error.kind, error.message);
      const status = error.kind === 'invalid-key' ? 401 : 502;
      return NextResponse.json({ error: error.kind }, { status });
    }

    console.error('[api/admin/clinicas/search] error inesperado', error);
    return NextResponse.json({ error: 'network' }, { status: 502 });
  }
}
