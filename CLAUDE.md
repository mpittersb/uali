# CLAUDE.md

Contexto permanente del proyecto. Léelo entero antes de tocar código y respétalo en todas las sesiones.

---

## 1. Qué es esto

Web de marketing para un servicio de **automatización de WhatsApp, captación de leads y atención al cliente** para pymes españolas.

Una sola **página root** (`/`), genérica y sin sector, centrada en agitar el problema y presentar la solución. Su CTA es un formulario por pasos (`/empezar`) que termina en agendar una llamada por Calendly. Todo lo que dificulte medir la conversión de esa página es un error de diseño.

## 2. Marca

**Todavía no hay nombre.** No inventes uno ni lo escribas suelto en ningún componente.

Todo lo relativo a marca vive en `config/brand.ts`:

```ts
export const brand = {
  name: "NOMBRE",              // placeholder hasta decidir
  domain: "dominio.com",
  email: "hola@dominio.com",
  whatsapp: "+34600000000",
  calendlyUrl: process.env.NEXT_PUBLIC_CALENDLY_URL ?? "https://calendly.com/placeholder/30min",
} as const;
```

Cualquier aparición de la marca en la web importa `brand`. Cambiar el nombre debe ser editar una línea.

## 3. Stack

- Next.js (App Router) + TypeScript estricto + Tailwind
- Despliegue en Vercel
- Sin CMS, sin base de datos, sin autenticación
- Formularios: `react-hook-form` + `zod`
- Sin librerías de componentes (nada de MUI, Chakra, shadcn completo). Componentes propios.
- Sin librerías de animación pesadas. CSS y transiciones nativas; si hace falta algo más, `framer-motion` solo con justificación
- Idioma: **español de España, tuteo**. Sin i18n, sin selector de idioma.

## 4. Dirección de diseño

La referencia es **kokuai.com** en estructura y limpieza (secciones muy claras, mucho aire, tarjetas, tono tranquilo y profesional, cero agresividad visual), combinada con un registro más oscuro y técnico en las secciones de argumentación. El resultado buscado: **alternancia de bloques claros y oscuros**, no una web toda clara ni toda oscura.

### Tokens de color

Se definen una sola vez en `app/globals.css` como variables CSS y se exponen en `tailwind.config.ts`. **Prohibido hardcodear colores en componentes.**

```
--ink        #0C1A16   fondo oscuro (verde-negro, no azul-negro)
--ink-soft   #16302A   superficies sobre ink
--paper      #F2F4F1   fondo claro (blanco ligeramente verdoso)
--paper-warm #FFFFFF   tarjetas sobre paper
--jade       #14806A   acento de marca (verde profundo)
--amber      #F5B72F   CTA primario, se usa poco y siempre para lo mismo
--slate      #5C6B66   texto secundario
```

Regla dura: **el ámbar es el color de "haz clic aquí"**. Si aparece en algo que no es un CTA, está mal.

El verde es un guiño a WhatsApp, no una copia. **Nunca uses el verde de WhatsApp (#25D366)** ni el logotipo de WhatsApp/Meta como elemento de marca.

### Tipografía

- Display: **Bricolage Grotesque** (variable, vía `next/font/google`) — titulares, con restricción
- Cuerpo: **Figtree**
- Utilidad/mono: **JetBrains Mono** — solo para horas, etiquetas de datos y los sellos de tiempo de las conversaciones

Escala tipográfica definida en el config de Tailwind. Titulares en peso alto y `tracking` ajustado; nada de titulares de 300.

### Elemento firma

**El hilo de conversación.** Un componente que renderiza una conversación de WhatsApp en CSS puro (nunca una captura, nunca una imagen de stock): burbujas, hora, doble check, indicador de "escribiendo…". Aparece en el hero de la root.

Es la mejor prueba disponible: enseña el producto en lugar de prometerlo. Se lleva casi todo el presupuesto visual de la página. Todo lo demás se mantiene sobrio y disciplinado.

### Suelo de calidad

Responsive real desde 360px. Foco de teclado visible. `prefers-reduced-motion` respetado. Contraste AA. Sin CLS en el hero. Nada de scroll horizontal en móvil.

## 5. Reglas de copy (importantes)

El proyecto **no tiene todavía clientes, casos ni resultados**. Por tanto:

- **Prohibido inventar testimonios, nombres de clientes, logotipos o cifras de resultados.** Ni siquiera como placeholder "para hacerse una idea": si aparece en el código, acaba publicado.
- **Prohibido inventar estadísticas de sector** ("el 78% de los pacientes…"). Si un dato no viene con fuente real y verificable aportada por el usuario, se reescribe la frase en términos de escenario reconocible: "Un mensaje que entra a las 22:40 y se contesta a las 9:30 del día siguiente" convence más que un porcentaje falso, y no te expone.
- La prueba social honesta disponible es: la demo de la conversación, un "cómo funciona" muy concreto, y el ángulo de **primeros proyectos piloto** (es cierto y funciona bien en frío).
- Escribe desde el lado del cliente, no del sistema. No "flujos automatizados con IA multicanal", sino "cada mensaje contestado en menos de un minuto, también a las once de la noche".
- Verbos activos, frases cortas, mayúscula solo al principio. Sin exclamaciones. Sin emojis salvo dentro de las burbujas de conversación.
- Palabras prohibidas: *revolucionario, solución integral, sinergia, transformación digital, potencia tu negocio, next level, disruptivo, IA de última generación*.
- Los botones dicen lo que hacen y mantienen el mismo nombre en todo el flujo. Si el botón dice "Ver si encaja", el paso final no puede decir "Solicitar demo".

Todo el copy vive en `content/`, nunca escrito a mano dentro del JSX. Los componentes reciben texto por props.

## 6. Arquitectura de contenido

```
config/brand.ts             marca y URLs
content/home.ts             copy de la root
content/forms/generic.ts    pasos del formulario
content/legal/              textos legales
lib/analytics.ts            capa de tracking
lib/leads.ts                envío del lead al webhook
```

## 7. El formulario (el corazón del proyecto)

Un único motor, un único uso: página en `/empezar`.

- **7-8 pasos**, uno por pantalla, con barra de progreso y botón de volver.
- Los pasos se definen como **datos, no como código**: un array de objetos `{ id, tipo, pregunta, opciones?, requerido }`. Tipos soportados: `single-select`, `multi-select`, `text`, `email`, `tel`, `textarea`.
- Las preguntas de selección avanzan solas al pulsar una opción. Las de texto necesitan botón.
- **Último paso siempre**: nombre, email, teléfono (los tres obligatorios) + checkbox de consentimiento RGPD sin marcar por defecto, con enlace a la política de privacidad. Sin ese checkbox, el envío no se habilita.
- Al enviar: `POST /api/lead` → reenvío al webhook de `LEAD_WEBHOOK_URL` → pantalla de confirmación con botón a **Calendly, que abre en pestaña nueva** (`target="_blank" rel="noopener"`).
- El lead incluye: respuestas, UTMs, `referrer`, timestamp.
- Estado del formulario en memoria (React). No uses `localStorage`.
- Si el webhook falla, el usuario **no** ve un error: ve igualmente la confirmación y el enlace a Calendly, y el fallo se registra en el servidor. Perder el agendamiento por un webhook caído es peor que perder el registro del lead.

## 8. Tracking

Una sola función en `lib/analytics.ts`:

```ts
track(event: string, props?: Record<string, unknown>): void
```

Dispara a los proveedores que estén configurados por variable de entorno (`NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_GA4_ID`). Si no hay ID, no carga el script y solo hace `console.debug` en desarrollo. Ningún componente habla directamente con Meta o GA.

Eventos cableados desde el principio: `form_open`, `form_step_view` (con número de paso), `form_step_complete`, `form_submit`, `form_abandon`, `calendly_click`, `whatsapp_click`.

Los scripts de tracking **solo se cargan tras aceptar cookies**. Esto no es opcional.

## 9. Legal

Se generan cuatro páginas: aviso legal, política de privacidad, política de cookies y términos. Textos completos y adaptados a lo que hace realmente la web (formulario, webhook, Calendly, píxel).

Instrucciones explícitas del usuario, respétalas:

- El responsable se identifica **solo con el nombre de la iniciativa** (`brand.name`) y el email de contacto.
- **No incluyas NIF, razón social ni dirección postal.** No los pidas ni dejes campos para ellos.
- No añadas avisos del tipo "consulta con un asesor" en el propio texto legal.

Banner de cookies: bloquea scripts no esenciales hasta el consentimiento, con opción de rechazar tan visible como la de aceptar, y la elección persistida en cookie propia.

## 10. Cómo trabajar

- Antes de escribir código en una fase nueva, expón un plan corto y espera confirmación.
- Una fase = un commit coherente. Mensajes de commit en español.
- No instales dependencias que no estén justificadas en el plan.
- No refactorices fases anteriores sin avisar.
- Si detectas que una instrucción de este archivo choca con lo que te pide un prompt de fase, **para y pregunta** en lugar de elegir por tu cuenta.
- Nada de `lorem ipsum`, nada de imágenes de stock, nada de placeholders de imagen de servicios externos.
