export const brand = {
  name: 'UALI',
  domain: 'dominio.com',
  demoDomain: 'demo.dominio.com',
  email: 'hola@uali.digital',
  whatsapp: '+34600000000',
  calendlyUrl:
    process.env.NEXT_PUBLIC_CALENDLY_URL ?? 'https://calendly.com/digitaluali/agente-whatsapp',
} as const;
