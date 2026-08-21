export const brand = {
  name: 'NOMBRE',
  domain: 'dominio.com',
  email: 'hola@dominio.com',
  whatsapp: '+34600000000',
  calendlyUrl: process.env.NEXT_PUBLIC_CALENDLY_URL ?? 'https://calendly.com/placeholder/30min',
} as const;
