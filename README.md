# UALI

Base inicial del proyecto siguiendo la arquitectura y requisitos de CLAUDE.md.

## Arranque

```bash
npm install
npm run dev
```

La app quedará disponible en http://localhost:3000.

## Variables de entorno

Copia `.env.example` a `.env.local` y completa los valores:

- `LEAD_WEBHOOK_URL`: webhook de destino para recibir leads. Es la única obligatoria.
- `NEXT_PUBLIC_CALENDLY_URL`: URL pública de Calendly para agendar la llamada final.
- `NEXT_PUBLIC_META_PIXEL_ID`: ID del Meta Pixel para tracking.
- `NEXT_PUBLIC_GA4_ID`: ID de GA4 para tracking.

## Dónde editar el copy

- Raíz: `content/home.ts`
- Formularios: `content/forms/generic.ts`
- Marca: `config/brand.ts`
- Páginas legales: `content/legal/`

## Nota

Esta fase deja la base del proyecto lista; aún no se han construido páginas ni componentes visuales.
