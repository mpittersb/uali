/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Next 16 reescribe CLAUDE.md en cada `next dev` con notas para agentes de IA.
  // Este proyecto ya tiene su propio CLAUDE.md como contexto permanente: desactivado.
  agentRules: false,
};

export default nextConfig;
