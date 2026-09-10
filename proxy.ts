import { NextResponse, type NextRequest } from 'next/server';
import { brand } from '@/config/brand';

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

export function proxy(request: NextRequest) {
  const host = request.headers.get('host') ?? '';
  const { pathname } = request.nextUrl;

  // demo.dominio.com/<slug> → /demo/<slug>, sin cambiar la URL visible.
  if (host === brand.demoDomain) {
    const headers = withSectionHeader(request, 'demo');
    if (pathname === '/' || pathname === '') {
      return NextResponse.next({ request: { headers } });
    }
    const url = request.nextUrl.clone();
    url.pathname = `/demo${pathname}`;
    return NextResponse.rewrite(url, { request: { headers } });
  }

  // Acceso directo a /demo/<slug> (sin pasar por el subdominio de demos,
  // p. ej. en local o en un preview de Vercel): misma sección "demo" limpia.
  if (pathname.startsWith('/demo')) {
    return NextResponse.next({ request: { headers: withSectionHeader(request, 'demo') } });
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
