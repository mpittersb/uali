# CLAUDE.md

Contexto permanente del proyecto. Léelo entero antes de tocar código y respétalo en todas las sesiones.

---

## 1. Qué es esto

Web de marketing de un servicio de **agente de WhatsApp para clínicas dentales en España**.

**Canal único: WhatsApp.** El agente no atiende llamadas de voz. No escribas "y llamadas", "por voz", "centralita" ni "recepcionista telefónica" en ningún punto de la web.

Solo clínicas dentales. No "clínicas", no "salud", no "pymes". Si una frase o un ejemplo sigue funcionando leído en otro tipo de negocio, está mal escrito.

Una sola página (`/`). Su CTA es **"Prueba cómo sería tu agente"**: la idea es que el visitante dé la URL de su clínica y reciba un agente de prueba. Hoy esa demo lleva el nombre y el logo de la clínica y resuelve tres cosas (primera visita, cambiar o anular una cita, seguros) sobre una agenda y unas aseguradoras simuladas. El agente no recibe el contenido de la web: no conoce los tratamientos, los precios ni el horario de la clínica, y si se le pregunta por ellos reconduce la conversación. Estado real del flujo en §7. Todo lo que dificulte medir la conversión de esa página es un error de diseño.

**Precedencia entre archivos.** El copy, la arquitectura de secciones y la dirección visual de la landing están en `LANDING-DENTAL.md`. Léelo entero antes de tocar la landing y síguelo. Cuando los dos archivos difieran:

- manda `LANDING-DENTAL.md` en copy, secciones, layout y jerarquía visual;
- manda `CLAUDE.md` en stack, tokens de color, tipografía, rutas y arquitectura de archivos.

Si el choque no encaja en ninguna de las dos categorías, para y pregunta.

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
- Sin CMS
- Formularios: `react-hook-form` + `zod`
- Sin librerías de componentes (nada de MUI, Chakra, shadcn completo). Componentes propios.
- Sin librerías de animación pesadas. CSS y transiciones nativas; si hace falta algo más, `framer-motion` solo con justificación
- Idioma: **español de España, tuteo**. Sin i18n, sin selector de idioma.

### Servicios y piezas internas

- **Supabase**: almacén de las demos por clínica. Una tabla, `demos` (slug, URL de origen, nombre, municipio, avatar, logo, teléfono, WhatsApp, email, fecha de creación y fecha de contacto), y un bucket público de Storage, `logos`, con el avatar y el logo de cada demo. RLS activado sin políticas: solo accede el servidor, con la service role key, a través de `lib/supabase.ts`. Esa key nunca lleva prefijo `NEXT_PUBLIC_`. El esquema está en `supabase/schema.sql`. Los leads del formulario no se guardan en Supabase: van al webhook (§7).
- **Panel interno `/admin`**: crear, editar, marcar como contactadas y borrar demos, y buscar clínicas por municipio. `/admin` y `/api/admin/*` están protegidos con HTTP Basic Auth en `proxy.ts` (`ADMIN_BASIC_USER`, `ADMIN_BASIC_PASS`), sin sesiones. Si falta alguna de las dos variables, se deniega el acceso. `proxy.ts` también marca cada petición como `site`, `demo` o `admin` para que el layout quite el chrome de marketing y el banner de cookies en demos y admin.
- **Modelo de lenguaje (`lib/llm/`)**: un único punto de entrada, `generateText(tarea, …)`. Cada tarea define su modelo y su API key por variable de entorno (hoy solo `agent`: `LLM_MODEL_AGENT`, `LLM_API_KEY_AGENT`), sin valores por defecto compartidos. El proveedor se deduce del prefijo del modelo (`claude-` → Anthropic, `gemini-` → Google). La respuesta se fuerza a una llamada de herramienta con esquema fijo, con un timeout de 20 s. Si la salida llega truncada, se lanza un error propio y el agente responde con un mensaje de reserva.
- **Búsqueda de clínicas (`lib/places/`)**: Google Places Text Search ("clínica dental") limitada al rectángulo del municipio elegido. Pide hasta 60 resultados y se queda con las clínicas en funcionamiento que tienen teléfono o web. Solo se usa desde `/admin`. La consulta va desde el servidor con `GOOGLE_PLACES_SERVER_KEY`; el autocompletado de municipios usa en el navegador `NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY`.
- **Demos (`lib/demos/`)**: escaneo de la web de la clínica, normalización de imágenes, slug, almacén y agente de conversación. Flujo completo en §7.

## 4. Dirección de diseño

La referencia es **Referencia C** (pilar 3 de `LANDING-DENTAL.md` §4) en estructura y limpieza (secciones muy claras, mucho aire, tarjetas, tono tranquilo y profesional, cero agresividad visual), combinada con un registro más oscuro y técnico en las secciones de argumentación. El resultado buscado: **alternancia de bloques claros y oscuros**, no una web toda clara ni toda oscura.

Sobre esa base, la landing es de sector sanitario: sobriedad por delante de espectáculo. El exceso de promesa resta credibilidad con este comprador en lugar de sumarla.

### Tokens de color

Se definen una sola vez en `app/globals.css` como variables CSS y se exponen en `tailwind.config.ts`. **Prohibido hardcodear colores en componentes.**

```
--ink        #0C1A16   fondo oscuro (verde-negro, no azul-negro)
--ink-soft   #16302A   superficies sobre ink
--paper      #F2F4F1   fondo claro (blanco ligeramente verdoso)
--paper-warm #FFFFFF   tarjetas sobre paper
--jade       #14806A   acento de marca (verde profundo)
--acid       #0CC34F   CTA primario, verde del logotipo, se usa poco y siempre para lo mismo
--slate      #5C6B66   texto secundario
--clinical   #E8EFEC   tinta plana verde-gris, solo fondo de sección
--sky        #DCE7EE   tinta plana azul clínico, solo fondo de sección
```

Regla dura: **el acid es el color de "haz clic aquí"**. Si aparece en algo que no es un CTA, está mal.

`--clinical` y `--sky` son **fondos de sección y nada más**: no se usan en texto, bordes, iconos ni gráficos. Existen para dar el ritmo de tintas planas del registro sanitario.

El verde es un guiño a WhatsApp, no una copia. **Nunca uses el verde de WhatsApp (#25D366)** ni el logotipo de WhatsApp/Meta como elemento de marca.

### Tipografía

- Display: **Bricolage Grotesque** (variable, vía `next/font/google`) — solo titulares de sección y hero
- Cuerpo: **Figtree** (variable, vía `next/font/google`) — texto
- Utilidad/mono: **JetBrains Mono** — solo para horas, etiquetas de datos, eyebrows de sección y los sellos de tiempo de las conversaciones

Escala tipográfica definida en el config de Tailwind. Titulares en peso alto y `tracking` ajustado; nada de titulares de 300.

### Elemento firma

**El hilo de conversación.** Un componente que renderiza una conversación de WhatsApp en CSS puro (nunca una captura, nunca una imagen de stock): burbujas, hora, doble check, indicador de "escribiendo…". Aparece en el hero.

Es la mejor prueba disponible: enseña el producto en lugar de prometerlo. Se lleva casi todo el presupuesto visual de la página. Todo lo demás se mantiene sobrio y disciplinado.

La **hora** es el motivo que extiende ese elemento al resto de la página (títulos anclados a una hora, eje de 24 h en la calculadora, separador horario). Lo prolonga, no compite con él. Detalle en `LANDING-DENTAL.md` §7.3.

### Suelo de calidad

Responsive real desde 360px. Foco de teclado visible. `prefers-reduced-motion` respetado. Contraste AA. Sin CLS en el hero. Nada de scroll horizontal en móvil.

## 5. Reglas de copy (importantes)

El proyecto **no tiene todavía clientes, casos ni resultados**. Por tanto:

- **Prohibido inventar testimonios, nombres de clientes, logotipos o cifras de resultados.** Ni siquiera como placeholder "para hacerse una idea": si aparece en el código, acaba publicado.
- **Prohibido inventar estadísticas de sector** ("el 78% de los pacientes…"). Si un dato no viene con fuente real y verificable aportada por el usuario, se reescribe la frase en términos de escenario reconocible: "Un mensaje que entra a las 22:40 y se contesta a las 9:30 del día siguiente" convence más que un porcentaje falso, y no te expone.
- **Prohibido nombrar integraciones sin confirmar.** No escribas Gesden, Dentalink, Klinikare ni ningún otro software de gestión dental hasta que el usuario confirme que la integración existe de verdad.
- La prueba social honesta disponible es: la demo de la conversación, un "cómo funciona" muy concreto, y el ángulo de **primeros proyectos piloto** (es cierto y funciona bien en frío).
- Escribe desde el lado del cliente, no del sistema. No "flujos automatizados con IA multicanal", sino "cada mensaje contestado en menos de un minuto, también a las once de la noche".
- Verbos activos, frases cortas, mayúscula solo al principio. Sin exclamaciones. Sin emojis salvo dentro de las burbujas de conversación, y ahí con mucha moderación.
- Palabras prohibidas: *revolucionario, solución integral, sinergia, transformación digital, potencia tu negocio, next level, disruptivo, IA de última generación*. Añadidas para este proyecto: *LLM, orquestador, multi-proveedor, pipeline, STT, TTS, omnicanal*.
- Los botones dicen lo que hacen y mantienen el mismo nombre en todo el flujo. Si el botón dice "Prueba cómo sería tu agente", el paso final no puede decir "Solicitar demo".

### Vocabulario obligatorio

| No usar | Usar |
|---|---|
| cliente | paciente |
| negocio | clínica |
| reserva, cita genérica | primera visita, revisión, urgencia, higiene |
| llamada perdida | mensaje sin contestar |
| lead | paciente potencial, primera visita |
| tu equipo | recepción, tu equipo de recepción |

**Nada de promesas clínicas.** El agente informa y agenda: no orienta, no valora, no recomienda tratamiento. Ante dolor agudo, sangrado o traumatismo, deriva siempre a una persona.

Todo el copy vive en `content/`, nunca escrito a mano dentro del JSX. Los componentes reciben texto por props.

## 6. Arquitectura de contenido

```
config/brand.ts             marca y URLs
content/landing-dental.ts   copy de la landing
content/forms/generic.ts    pasos del formulario
content/legal/              textos legales
lib/analytics.ts            capa de tracking
lib/leads.ts                envío del lead al webhook
lib/supabase.ts             cliente de Supabase, solo servidor (service role key)
lib/demos/                  demos por clínica: escaneo, imágenes, slug, almacén y agente
lib/llm/                    cliente del modelo de lenguaje y configuración por tarea
lib/places/                 búsqueda de clínicas dentales en Google Places
supabase/                   esquema SQL de la tabla demos
scripts/                    scripts puntuales contra Supabase (migración inicial, normalizar nombres)
```

## 7. El formulario (el corazón del proyecto)

Un único motor, un único uso: página en `/empezar`. Es el destino del CTA "Prueba cómo sería tu agente".

- **Paso 1: URL de la clínica.** Campo único, sin fricción, nada más en esa pantalla. Es lo único que necesitamos para empezar y pedir más aquí mata la conversión.
- Después, 4-6 preguntas sobre la clínica: número de gabinetes, qué programa de gestión usan, qué preguntan más los pacientes, en qué momentos se pierden llamadas.
- **Último paso siempre**: nombre, email, teléfono (los tres obligatorios) + checkbox de consentimiento RGPD sin marcar por defecto, con enlace a la política de privacidad. Sin ese checkbox, el envío no se habilita.
- Los pasos se definen como **datos, no como código**: un array de objetos `{ id, tipo, pregunta, opciones?, requerido }`. Tipos soportados: `single-select`, `multi-select`, `text`, `email`, `tel`, `textarea`, `url`.
- Las preguntas de selección avanzan solas al pulsar una opción. Las de texto necesitan botón.
- Barra de progreso y botón de volver en todos los pasos.
- Al enviar: `POST /api/lead` → reenvío al webhook de `LEAD_WEBHOOK_URL` → pantalla de confirmación con botón a **Calendly, que abre en pestaña nueva** (`target="_blank" rel="noopener"`).
- El lead incluye: respuestas, UTMs, `referrer`, timestamp.
- Estado del formulario en memoria (React). No uses `localStorage`.
- Si el webhook falla, el usuario **no** ve un error: ve igualmente la confirmación y el enlace a Calendly, y el fallo se registra en el servidor. Perder el agendamiento por un webhook caído es peor que perder el registro del lead.

### Demos por clínica

El escaneo y la demo existen, pero hoy se generan desde `/admin`, no desde el formulario:

1. **Entrada**: una o varias URLs de clínicas, escritas a mano o elegidas en la búsqueda por municipio (`POST /api/admin/demos`).
2. **Escaneo** (`lib/demos/scrape.ts`): descarga la página raíz y extrae solo el nombre, un icono cuadrado (avatar), el logotipo, los móviles españoles que aparezcan (se asumen WhatsApp) y el email. No guarda ni interpreta ningún otro contenido. Si la web no responde, la demo se crea igual con el nombre que venga de Google Places.
3. **Generación**: el nombre se normaliza (`format-name.ts`) y las imágenes se pasan a PNG con `sharp` y se suben al bucket `logos` (`logo.ts`). Después se genera un slug único a partir del nombre (`slug.ts`) y la demo se guarda en la tabla `demos` (`store.ts`). Si falta algún dato, la demo queda marcada como incompleta pero se guarda.
4. **Demo pública**: `/demo/[slug]` muestra la conversación dentro de un marco de móvil, y `/api/og/[slug]` sirve su imagen Open Graph con el logo de la clínica.
5. **Chat**: `POST /api/demo/[slug]/chat` → `lib/demos/agent.ts`. El agente recibe el nombre de la clínica y unos huecos de agenda, una cita existente y tres aseguradoras, todo simulado y estable por slug (`availability.ts`). Resuelve primera visita, cambio o anulación de cita y seguros, y aplica las mismas reglas clínicas y de copy de este archivo. Si el paciente pide hablar con una persona, añade un enlace a Calendly. Las conversaciones no se guardan.

El hero de la landing usa el mismo agente, con una clínica ficticia definida en `content/landing-dental.ts`, a través de `POST /api/hero-demo/chat`. Esa clínica no se guarda en `demos`.

⚠️ El CTA público todavía no lleva a la demo. Hoy los botones de la landing dicen "Habla con nosotros" y abren Calendly directamente; `/empezar` existe pero ningún botón enlaza a él, y aunque se usara, el formulario solo envía el lead al webhook y no genera ninguna demo. Falta decidir cuándo vuelve el CTA "Prueba cómo sería tu agente" a `/empezar` y si el envío debe generar la demo automáticamente. No prometas un plazo concreto.

⚠️ Antes de reactivar el despliegue: implementar rate limit en las rutas de chat (por IP + tope global diario) y límites de tamaño en el historial. Propuesta: tabla `rate_limits` en Supabase (RLS sin políticas) y una función SQL que cuenta en una sola llamada los mensajes por minuto y por día de cada IP (guardada como hash SHA-256 con sal) y el total diario de todas las IPs; el tope global se lee de `RATE_LIMIT_GLOBAL_DAILY`.
En las rutas, `zod` limita el historial a 40 mensajes y 500 caracteres por texto del paciente, una respuesta `429` muestra un aviso en el chat, y si Supabase falla la petición pasa y se registra en el log.

## 8. Tracking

Una sola función en `lib/analytics.ts`:

```ts
track(event: string, props?: Record<string, unknown>): void
```

Dispara a los proveedores que estén configurados por variable de entorno (`NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_GA4_ID`). Si no hay ID, no carga el script y solo hace `console.debug` en desarrollo. Ningún componente habla directamente con Meta o GA.

Eventos cableados desde el principio: `form_open`, `form_step_view` (con número de paso), `form_step_complete`, `form_submit`, `form_abandon`, `calendly_click`, `whatsapp_click`, `demo_chip_click`, `calculadora_uso`.

Los scripts de tracking **solo se cargan tras aceptar cookies**. Esto no es opcional.

## 9. Legal

Se generan cuatro páginas: aviso legal, política de privacidad, política de cookies y términos. Textos completos y adaptados a lo que hace realmente la web (formulario, webhook, Calendly, píxel).

Los datos identificativos del responsable salen de `config/brand.ts` y nunca se escriben a mano en los textos legales.

Banner de cookies: bloquea scripts no esenciales hasta el consentimiento, con opción de rechazar tan visible como la de aceptar, y la elección persistida en cookie propia.

Cualquier cambio en el tratamiento de datos del agente requiere revisar la política de privacidad antes de desplegarlo.

## 10. Cómo trabajar

- Antes de escribir código en una fase nueva, expón un plan corto y espera confirmación.
- Una fase = un commit coherente. Mensajes de commit en español.
- No instales dependencias que no estén justificadas en el plan.
- No refactorices fases anteriores sin avisar.
- Si detectas que una instrucción de este archivo choca con lo que te pide un prompt de fase, **para y pregunta** en lugar de elegir por tu cuenta. (Excepción: los choques con `LANDING-DENTAL.md` se resuelven con la regla de precedencia de §1, sin preguntar.)
- Nada de `lorem ipsum`, nada de imágenes de stock, nada de placeholders de imagen de servicios externos.
- Los `⚠️` de este archivo y los `PENDIENTE` de `LANDING-DENTAL.md` marcan decisiones humanas: déjalos como `TODO` visibles en el código y menciónalos al terminar cada fase. No los rellenes a ojo.
