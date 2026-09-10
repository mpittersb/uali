/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Next 16 reescribe CLAUDE.md en cada `next dev` con notas para agentes de IA.
  // Este proyecto ya tiene su propio CLAUDE.md como contexto permanente: desactivado.
  agentRules: false,
  // data/demos/*.json se lee con una ruta dinámica (lib/demos/store.json.ts),
  // así que el trazador de Vercel no la detecta sola: se fuerza su inclusión.
  outputFileTracingIncludes: {
    '/api/demo/[slug]/chat': ['./data/demos/*.json'],
    '/api/admin/demos': ['./data/demos/*.json'],
    '/demo-site/[slug]': ['./data/demos/*.json'],
    '/api/og/[slug]': [
      './data/demos/*.json',
      './assets/og/*.png',
      './assets/fonts/*.woff',
      './public/logos/*.png',
    ],
  },
};

export default nextConfig;
