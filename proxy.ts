import { NextResponse, type NextRequest } from 'next/server';

function checkBasicAuth(request: NextRequest): boolean {
  const user = process.env.ADMIN_BASIC_USER;
  const pass = process.env.ADMIN_BASIC_PASS;
  if (!user || !pass) return false;

  const header = request.headers.get('authorization');
  if (!header?.startsWith('Basic ')) return false;

  const decoded = Buffer.from(header.slice('Basic '.length), 'base64').toString('utf-8');
  const [reqUser, reqPass] = decoded.split(':');
  return reqUser === user && reqPass === pass;
}

function unauthorized(): NextResponse {
  return new NextResponse('Autenticación requerida', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="admin"' },
  });
}

// El layout raíz lee esta cabecera (ver app/layout.tsx) para no mostrar el
// banner de cookies ni el resto del chrome de marketing en demos y admin.
function withSectionHeader(request: NextRequest, section: 'demo' | 'admin' | 'site'): Headers {
  const headers = new Headers(request.headers);
  headers.set('x-app-section', section);
  return headers;
}

// Las demos son de clínicas reales y se envían en privado: fuera de buscadores.
// Complementa el meta robots de app/demo/[slug]/page.tsx y cubre también
// respuestas que no son HTML (la imagen Open Graph).
function noIndex(response: NextResponse): NextResponse {
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Demos en /demo/<slug>: misma sección "demo" limpia (sin chrome de
  // marketing ni banner de cookies, ver app/layout.tsx).
  if (pathname.startsWith('/demo')) {
    return noIndex(NextResponse.next({ request: { headers: withSectionHeader(request, 'demo') } }));
  }

  // Imagen Open Graph de cada demo: lleva el logo de una clínica real, tampoco
  // debe indexarse.
  if (pathname.startsWith('/api/og/')) {
    return noIndex(NextResponse.next({ request: { headers: withSectionHeader(request, 'site') } }));
  }

  // Panel interno de creación de demos: protegido con HTTP Basic Auth propio,
  // sin sesiones (herramienta de uso interno, ver CLAUDE.md §10 / plan de demos).
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    if (!checkBasicAuth(request)) return unauthorized();
    return NextResponse.next({ request: { headers: withSectionHeader(request, 'admin') } });
  }

  return NextResponse.next({ request: { headers: withSectionHeader(request, 'site') } });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
