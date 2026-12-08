/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Next 16 reescribe CLAUDE.md en cada `next dev` con notas para agentes de IA.
  // Este proyecto ya tiene su propio CLAUDE.md como contexto permanente: desactivado.
  agentRules: false,
  // La imagen Open Graph lee del disco la carcasa de móvil y la fuente con
  // readFileSync y una ruta dinámica, así que el trazador de Vercel no las
  // detecta solas: se fuerza su inclusión. Los logos de clínicas vienen del
  // bucket de Supabase por URL.
  outputFileTracingIncludes: {
    '/api/og/[slug]': ['./assets/og/*.png', './assets/fonts/*.woff'],
  },
};

export default nextConfig;
