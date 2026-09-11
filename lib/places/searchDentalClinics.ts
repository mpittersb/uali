import type { LatLng } from '@/lib/geo';

export type ClinicResult = {
  nombre: string;
  municipio: string;
  telefono: string | null;
  web: string | null;
  googleMapsUrl: string | null;
  valoracion: number | null;
  numeroResenas: number | null;
};

export type Viewport = { south: LatLng; north: LatLng };

export class PlacesApiError extends Error {
  constructor(
    message: string,
    public readonly kind: 'invalid-key' | 'network',
  ) {
    super(message);
  }
}

type SearchTextResponse = {
  places?: Array<{
    displayName?: { text?: string };
    addressComponents?: Array<{ longText?: string; types?: string[] }>;
    nationalPhoneNumber?: string;
    websiteUri?: string;
    googleMapsUri?: string;
    businessStatus?: string;
    rating?: number;
    userRatingCount?: number;
  }>;
  nextPageToken?: string;
};

const FIELD_MASK =
  'places.displayName,places.addressComponents,places.nationalPhoneNumber,places.websiteUri,places.googleMapsUri,places.businessStatus,places.rating,places.userRatingCount,nextPageToken';

// Text Search (New) devuelve un máximo de 60 resultados en total, en páginas
// de hasta 20. Se piden las 3 páginas para agotar ese máximo.
const MAX_PAGES = 3;

// Igual que la Places API clásica, el nextPageToken tarda un momento en
// activarse tras la petición anterior; sin esta espera, la página siguiente
// puede devolver INVALID_ARGUMENT.
const PAGE_TOKEN_DELAY_MS = 2000;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchPage(apiKey: string, viewport: Viewport, pageToken?: string): Promise<SearchTextResponse> {
  let response: Response;
  try {
    response = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': FIELD_MASK,
      },
      body: JSON.stringify({
        // Sin includedType: muchas clínicas dentales reales tienen en Google
        // un primaryType distinto de "dentist" (health, doctor...), así que
        // filtrar por tipo las excluye. El viewport del municipio (fijado al
        // seleccionarlo) ya acota el área, así que la consulta de texto no
        // necesita repetir el nombre del municipio.
        textQuery: 'clínica dental',
        languageCode: 'es',
        regionCode: 'ES',
        pageSize: 20,
        pageToken,
        // locationRestriction (a diferencia de locationBias) excluye de
        // verdad los resultados fuera del área: es lo que evita que
        // aparezcan clínicas de otros municipios. Solo admite rectángulo,
        // así que se usa el viewport real del municipio (más preciso que
        // un círculo aproximado).
        locationRestriction: {
          rectangle: {
            low: { latitude: viewport.south.lat, longitude: viewport.south.lng },
            high: { latitude: viewport.north.lat, longitude: viewport.north.lng },
          },
        },
      }),
    });
  } catch {
    throw new PlacesApiError('No se pudo conectar con la API de Google Places', 'network');
  }

  if (response.status === 401 || response.status === 403) {
    throw new PlacesApiError('La API de Google Places rechazó la key', 'invalid-key');
  }

  if (!response.ok) {
    throw new PlacesApiError(`La API de Google Places respondió con error ${response.status}`, 'network');
  }

  return (await response.json()) as SearchTextResponse;
}

// Se usa Text Search (New) en vez de Nearby Search: Nearby Search filtra
// solo por primaryType exacto ("dentist"), y muchas clínicas reales de
// Google Maps tienen otro primaryType (health, doctor...) con "dentist"
// como mucho de tipo secundario, así que Nearby (y también Text Search con
// includedType) las deja fuera. locationRestriction con el viewport del
// municipio seleccionado acota el área de verdad (a diferencia de
// locationBias, que solo influye en el ranking).
export async function searchDentalClinics(viewport: Viewport): Promise<ClinicResult[]> {
  const apiKey = process.env.GOOGLE_PLACES_SERVER_KEY;
  if (!apiKey) {
    throw new PlacesApiError('GOOGLE_PLACES_SERVER_KEY no está configurada', 'invalid-key');
  }

  const places: SearchTextResponse['places'] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < MAX_PAGES; page += 1) {
    if (page > 0) await delay(PAGE_TOKEN_DELAY_MS);

    const data = await fetchPage(apiKey, viewport, pageToken);
    places.push(...(data.places ?? []));

    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }

  return places
    .filter((place) => place.businessStatus === 'OPERATIONAL')
    .filter((place) => Boolean(place.nationalPhoneNumber) || Boolean(place.websiteUri))
    .map((place) => ({
      nombre: place.displayName?.text ?? 'Sin nombre',
      municipio: place.addressComponents?.find((component) => component.types?.includes('locality'))?.longText ?? '',
      telefono: place.nationalPhoneNumber ?? null,
      web: place.websiteUri ?? null,
      googleMapsUrl: place.googleMapsUri ?? null,
      valoracion: place.rating ?? null,
      numeroResenas: place.userRatingCount ?? null,
    }));
}
