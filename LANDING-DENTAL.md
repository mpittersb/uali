# LANDING-DENTAL.md — Brief de copy y diseño

> Documento de trabajo para Claude Code. Define **qué dice**, **en qué orden** y **con qué aspecto** la landing.
> No define stack ni infraestructura: eso vive en `CLAUDE.md`.
> Todo el contenido en **español de España**, tuteo, sin cambio de idioma.

---

## 0. Cómo usar este archivo

1. Lee las secciones 1–5 antes de escribir una sola línea de copy. Son las reglas.
2. La sección 6 es la arquitectura: constrúyela en ese orden, sección a sección.
3. Los titulares marcados como `OPCIÓN A / B` son propuestas: elige una, no las mezcles, y mantén coherencia de voz en toda la página.
4. Todo lo marcado `⚠️ PENDIENTE` requiere una decisión humana. No lo inventes: déjalo con un `TODO` visible en el código y avisa en el resumen.
5. Cualquier dato numérico que no esté explícitamente aprobado en este documento **no se publica**. Ver sección 9.

---

## 1. El cambio: de negocios locales a clínicas dentales

La landing actual habla a "negocios locales" en general. Se reescribe para hablar **solo a clínicas dentales**. No a "clínicas". No a "salud". A clínicas dentales.

**Canal único: WhatsApp.** El agente no atiende llamadas de voz. No escribas "y llamadas", "por voz", "centralita" ni "recepcionista telefónica" en ningún punto de la página. El dolor se cuenta en clave de mensajes sin contestar, no de llamadas perdidas.

Consecuencia práctica: **cualquier frase que siga funcionando si la lees en una peluquería, un taller o una inmobiliaria está mal escrita.** Si el ejemplo es "un cliente pregunta por precio y horario", es genérico. Si es "una urgencia por un provisional que se ha caído un domingo por la tarde", es dental.

Reemplazos de vocabulario, obligatorios en toda la página:

| No usar | Usar |
|---|---|
| cliente | paciente |
| negocio | clínica |
| reserva / cita genérica | primera visita, revisión, urgencia, higiene, cita de tratamiento |
| tu equipo | recepción, tu equipo de recepción, el gabinete |
| lead | paciente potencial / primera visita |
| venta, cerrar la venta | presupuesto aceptado, primera visita agendada |
| horario de apertura | horario de la clínica, hueco en agenda |

---

## 2. A quién le hablamos

**Quien lee:** propietario/a o gerente de una clínica dental privada en España, de 1 a 5 gabinetes. Suele ser el odontólogo que además dirige. En clínicas algo mayores, la responsable de recepción o el/la gerente.

**Su realidad operativa (usar esto como cantera de ejemplos concretos):**
- Recepción es una o dos personas que a la vez cobran, agendan y atienden al paciente que está de pie delante. El WhatsApp de la clínica lo mira quien puede, cuando puede.
- Los mensajes entran a cualquier hora y se contestan a ratos. Gana siempre el paciente que está en el mostrador; el que ha escrito, espera.
- Hora de comida, tardes de viernes, sábados y agosto: la agenda sigue viva, el WhatsApp no.
- El paciente que busca dentista escribe a dos o tres clínicas y va con la primera que le da hora. La primera visita es un ticket alto (ortodoncia, implantes, estética): perderla no es perder una consulta, es perder un tratamiento.
- Las mismas cinco preguntas todo el día: precio de la primera visita, si trabajan con su seguro, dónde aparcar, financiación, si atienden urgencias hoy.
- Ausencias y huecos: pacientes que no aparecen y sillón vacío que ya no se recupera.

**Sus objeciones, por orden de fuerza (la página tiene que responderlas todas):**
1. "Mis pacientes no quieren hablar con un robot. Esto es salud, no una pizzería."
2. "¿Y si dice una barbaridad clínica? ¿Y si da un precio mal?"
3. "¿Qué pasa con los datos de mis pacientes?" (RGPD, dato de salud)
4. "No pienso cambiar de programa de gestión ni de agenda."
5. "¿Cuánto cuesta y a qué me ato?"
6. "No tengo tiempo para montar esto."

**Tono:** de igual a igual, sobrio, específico. Nada de hype de IA. Esta persona es sanitaria: el exceso de promesa le resta credibilidad en lugar de sumarle.

---

## 3. Objetivo de la página

**Una sola acción:** que la clínica pruebe su propio agente.

- **CTA único en toda la página (texto real, implementado):** `Habla con nosotros`.
- No hay menú de navegación. El CTA aparece en: cabecera, hero y cierre. Siempre con el mismo texto (`cta.primaryLabel` en `content/landing-dental.ts`).

**Estado real del CTA (cambio respecto a la versión original de este documento):** mientras no exista un destino de leads definido para `/empezar`, el CTA **no abre ningún modal ni formulario**: es un `CalendlyButton` que lleva directo a `brand.calendlyUrl` en pestaña nueva. Es un puente deliberado, documentado como `TODO` junto a `cta` en `content/landing-dental.ts` — no un olvido.

`/empezar` existe como página completa (no modal) con el motor de formulario por pasos de CLAUDE.md §7, pero hoy **no está enlazada desde ningún CTA de la landing** — solo aparece en `sitemap.ts`. Queda construida y a la espera de que se resuelva el destino del lead (webhook/CRM) y de que se decida si vuelve a engancharse al CTA. Antes de reengancharla, revisar que el primer paso siga siendo la URL de la clínica y los datos de contacto al final, tal y como pedía la versión original de esta sección.

---

## 4. Los tres pilares del mensaje

Destilados de las referencias. No copiar sus textos: copiar la **función** que cumple cada pieza.

### Pilar 1 — La urgencia de no quedarse fuera (de Referencia A)
El dolor no es "trabajas mucho". El dolor es **que la clínica de al lado ya contesta y tú no**. La competencia por un paciente nuevo se decide en minutos, no en calidad clínica. Este marco aparece dos veces: al principio en negativo (el problema) y al final en positivo (el tipo de clínica en la que te conviertes).

Reglas al usarlo:
- Nunca acusar al lector ni a su equipo. La culpa es de la situación, no de la recepcionista.
- Nunca "la IA va a arrasar". Sí: "el paciente ya no espera".
- Cerrar siempre en positivo. La última sección no da miedo, da pertenencia.

### Pilar 2 — Probar antes de hablar (de Referencia B)
La conversión no es un formulario, es una **demostración**. Dos piezas hacen ese trabajo:
- **Demo en el hero:** se interactúa, no se mira. Ver sección 8.1.
- **Calculadora de pérdidas:** ver sección 8.2. Es el gancho intermedio que justifica la demo personalizada.

### Pilar 3 — Credibilidad de sector (de Referencia C)
Lo que convierte una landing genérica en una landing dental:
- Se nombra el software de gestión que ya usan.
- Se enseña producto real, no ilustraciones abstractas.
- El color y el aire dicen "sanitario", no "startup de growth".
- Los ejemplos son de odontología, siempre.

---

## 5. Reglas de copy

**Longitudes (respétalas, son parte del diseño):**
- Eyebrow: 1–3 palabras, mayúsculas, mono.
- Titular de sección: máx. 10 palabras, una idea, punto final.
- Subtítulo: máx. 2 líneas.
- Título de tarjeta: máx. 5 palabras.
- Texto de tarjeta: 2–3 líneas. Nunca 4.
- Respuesta de FAQ: máx. 4 líneas.

**Cómo escribir:**
- Verbo activo y presente. "Contesta", no "permite contestar".
- Concreto siempre por delante de ingenioso: una hora, un tratamiento, una frase real de paciente valen más que una metáfora.
- Una frase, una idea. Si hay dos "y", parte la frase.
- Habla de lo que el lector controla, no de cómo está construido por dentro.

**Prohibido en toda la página:**
- Jerga de producto: LLM, STT/TTS, orquestador, multi-proveedor, pipeline, NLP, "impulsado por IA".
- Superlativos vacíos: revolucionario, potente, innovador, líder, solución integral.
- Promesas clínicas: nada que suene a diagnóstico, tratamiento o consejo sanitario. El agente **agenda e informa**, no valora.
- Emojis fuera de las burbujas de conversación. Dentro de una burbuja, con muchísima moderación.
- Cifras de resultados que no tengamos. Ver sección 9.

---

## 6. Arquitectura de secciones

Orden definitivo. Cada sección lleva: eyebrow, titular, cuerpo, y su layout.

**Estado real en `app/page.tsx` (actualizado tras Fase 4 y los ajustes de lanzamiento):** el orden construido es S1 → S3 → S8 → S4 → S5 → S10 → S7 → S11 → S12. **S2, S6 y S9 no se han construido**: sus tipos y algo de contenido siguen definidos en `content/landing-dental.ts` (S2, `credibility`, queda como export sin usar), pero no se redactó ni se montó S6 ni S9, y ninguna de las tres aparece en la página. Si se retoman, van en el hueco de este orden original; si se decide no hacerlas, hay que borrar el export muerto de `credibility`.

### S1 — Hero (con demo interactiva)
- **Eyebrow:** `AGENTE PARA CLÍNICAS DENTALES`
- **Titular OPCIÓN A:** `Tu recepción está ocupada. Tu próximo paciente, no espera.`
- **Titular OPCIÓN B (elegida):** `Un paciente que escribe y no recibe respuesta, escribe a la clínica siguiente.`
- **Subtítulo:** `Un agente que contesta el WhatsApp de tu clínica, da hora y avisa a tu equipo cuando hace falta una persona. Sin cambiar tu agenda ni tu programa.`
- **CTA:** primario + microcopy.
- **Layout:** dos columnas 55/45 en desktop. Izquierda titular; derecha, el widget de demo (8.1), con la carcasa de móvil visible en todos los anchos. En móvil, el widget va **debajo** del CTA, con altura fija para no romper el scroll.
- **Nota:** el hero actual (`Mientras tú duermes…`) funciona bien de estructura pero es genérico. Se conserva la composición, se reescribe el texto en clave dental y el mockup estático se sustituye por la demo real.

### S2 — Barra de credibilidad ⚠️ NO CONSTRUIDA
No aparece en la página publicada. El contenido (`credibility` en `content/landing-dental.ts`) sigue definido pero sin usar. Justo debajo del hero, franja de altura contenida. **Aquí es donde Referencia A pone métricas de resultados. Nosotros todavía no tenemos clientes, así que no ponemos métricas de resultados.**
En su lugar, tres o cuatro hechos verificables del propio servicio:
- `Responde en segundos, 24/7`
- `Solo clínicas dentales`
- `Funciona con tu agenda actual`
- `Sin permanencia`

⚠️ **PENDIENTE:** en cuanto haya clínicas reales funcionando, esta franja pasa a números reales (mensajes contestados fuera de horario, primeras visitas agendadas). Deja los textos en un array `credibilityItems` en el archivo de contenido para poder sustituirlos sin tocar el componente.

### S3 — El problema
- **Eyebrow:** `EL PROBLEMA`
- **Titular:** `No es que falten pacientes. Es que no llegas a tiempo.`
- **Layout:** grid 2×2 de tarjetas (se reutiliza el de la landing actual, funciona).
- **Las cuatro tarjetas, reescritas en dental. El título de cada una es un momento con hora:**
  1. `Las 13:40, hora de comer` — Entra un mensaje mientras recepción cierra una caja y hay dos pacientes esperando. Se lee a las cinco. Para entonces ese paciente ya tiene hora en otro sitio.
  2. `El domingo con un provisional caído` — Una urgencia escribe por WhatsApp fuera de horario. El lunes por la mañana ya la ha resuelto otra clínica.
  3. `La quinta vez esta mañana` — Precio de la primera visita, seguros, aparcamiento, financiación. Las mismas preguntas, todo el día, robando tiempo al paciente que está delante.
  4. `El sillón que se queda vacío` — Una ausencia sin avisar deja una hora muerta que ya no se recupera y que nadie ha tenido tiempo de rellenar.

### S4 — La solución
- **Eyebrow:** `LA SOLUCIÓN`
- **Titular:** `Un agente que conoce tu clínica y coge lo que tu equipo no llega a coger.`
- **Layout:** 3 columnas, tarjetas claras sobre fondo crema (como el actual), pero **con icono** arriba de cada título. Iconos de línea, 24 px, trazo 1.5, un solo estilo en toda la página.
- **Tarjetas:**
  1. `Contesta y agenda` — Da hora para primera visita, revisión o urgencia según tus huecos reales y tus tiempos por tratamiento.
  2. `Responde lo de siempre` — Precio de la primera visita, seguros con los que trabajas, dirección, aparcamiento y financiación, con tus condiciones.
  3. `Te pasa lo importante` — Cuando la conversación necesita a una persona, la deriva a recepción con todo el contexto ya recogido.

### S5 — Qué sabe hacer (features)
- **Eyebrow:** `QUÉ HACE`
- **Titular:** `Lo que hace tu recepción cuando puede. Aquí, siempre.`
- **Layout:** grid de 6 (3×2 desktop, 1 columna móvil). Icono + título corto + dos líneas. Este es el bloque de **características**, es funcional y literal. No hay retórica aquí.
- **Las seis:**
  1. `Contesta 24/7` — Noches, fines de semana, festivos y agosto incluidos.
  2. `Tu número de siempre` — Funciona en el WhatsApp que tus pacientes ya tienen guardado. No hay número nuevo ni app que instalar.
  3. `Agenda y reprograma` — Da hora, cambia una cita y libera el hueco si el paciente cancela.
  4. `Deriva cuando toca` — Si es clínico, delicado o no lo tiene claro, pasa a una persona con el contexto.
  5. `Reconoce al paciente` — Sabe si ya ha estado en la clínica y qué tenía pendiente.
  6. `Recuerda la cita` — Aviso el día antes y confirmación, para reducir ausencias.

### S6 — Lo humano ⚠️ NO CONSTRUIDA
No se llegó a redactar ni a montar: no hay contenido en `content/landing-dental.ts` ni sección en `app/page.tsx`. La objeción nº1 ("mis pacientes no quieren hablar con un robot") queda hoy sin una sección dedicada que la responda de frente.
- **Eyebrow:** `HABLAR CON ÉL`
- **Titular OPCIÓN A:** `Tus pacientes no notan que hablan con un sistema. Y si lo notan, no les molesta.`
- **Titular OPCIÓN B (elegida):** `Escribe como tu clínica, no como un formulario automático.`
- **Cuerpo:** dos o tres párrafos cortos, sin tarjetas. Aborda de frente la objeción nº1: se le enseña tu tono, tu forma de nombrar los tratamientos y qué **no** debe decir; ante cualquier duda clínica o tema delicado, no improvisa: deriva. Un paciente con dolor un domingo prefiere una respuesta clara en treinta segundos a un mensaje que se queda en visto hasta el lunes.
- **Layout:** una columna estrecha centrada (máx. 640 px) sobre fondo de tinta plana distinta al resto. Es la sección más "de lectura" de la página: aquí el aire hace el trabajo.
- **Acompaña:** un fragmento real de conversación, corto (4 mensajes), donde el agente **deriva** a una persona. Enseñar el límite genera más confianza que enseñar la capacidad.

### S7 — Encaja con lo que ya usas
- **Eyebrow:** `TU SISTEMA ACTUAL`
- **Titular:** `No cambias de programa. Se conecta al que ya tienes.`
- **Subtítulo:** `La cita entra en tu agenda de siempre y el paciente queda registrado donde ya lo buscas.`
- **Layout:** conservar los "chips" horizontales del diseño actual, pero con nombres reales del sector en lugar de categorías genéricas.
- ⚠️ **PENDIENTE, IMPORTANTE:** los software de gestión dental más habituales en España son Gesden, Dentalink, Klinikare, Clinicbox y Odontonet, además de agendas tipo Google Calendar y plataformas de captación tipo Doctoralia. **No pongas ningún nombre concreto hasta que Matt confirme con cuál se integra de verdad.** Hasta entonces, usa formulación honesta y sin marcas: `Tu programa de gestión`, `Tu agenda`, `Tu hoja de pacientes`, y una línea: `¿Usas otro? Lo miramos en la llamada.` Anunciar una integración que no existe es la forma más rápida de perder a este comprador.

### S8 — Calculadora de mensajes sin contestar
- **Eyebrow:** `HAZ EL CÁLCULO`
- **Titular:** `¿Cuánto te cuesta al mes lo que no llegas a contestar?`
- Ver especificación completa en 8.2.
- **CTA justo debajo del resultado**, con puente: `Ese cálculo es una estimación. El agente sí puedes probarlo.`

### S9 — Qué te entregamos ⚠️ NO CONSTRUIDA
No se llegó a redactar ni a montar: no hay contenido en `content/landing-dental.ts` ni sección en `app/page.tsx`.
- **Eyebrow:** `QUÉ RECIBES`
- **Titular:** `Qué hay exactamente cuando esto está en marcha.`
- **Por qué existe:** es la pregunta que hace el comprador cuando ya le cuadra. Sin esto, la landing convence pero no aterriza.
- **Layout:** lista de entregables a dos columnas, con línea divisoria fina, sin tarjetas. Densa y concreta, tipo albarán. Contraste deliberado con el resto de la página.
- **Contenido:** el agente configurado con los tratamientos, precios y horarios de tu clínica · conexión con tu agenda · número de WhatsApp funcionando · guion de derivación a recepción acordado contigo · pruebas con tu equipo antes de que lo vea un paciente · revisión de conversaciones y ajustes las primeras semanas · un contacto directo, no un ticket.
- ⚠️ **PENDIENTE:** plazos y alcance exacto los confirma Matt. No inventes "en 7 días".

### S10 — Cómo funciona (proceso)
- **Eyebrow:** `CÓMO EMPEZAMOS`
- **Titular:** `De la primera conversación a la primera cita agendada sola.`
- **Layout:** los 4 pasos numerados del diseño actual, que aquí sí están justificados porque **son una secuencia real**. Reescribir en clave dental (hablamos de tu clínica → lo montamos con tus tratamientos y tus tiempos → lo conectamos a tu WhatsApp y lo probáis vosotros → lo afinamos con las conversaciones reales).

### S11 — FAQ
- **Eyebrow:** `PREGUNTAS FRECUENTES`
- **Titular:** `Antes de que preguntes`
- Acordeón, se conserva el patrón actual. Preguntas en clave dental, en este orden:
  1. `¿Mis pacientes van a saber que no es una persona?`
  2. `¿Qué pasa con los datos de mis pacientes?`
  3. `¿Y si una urgencia necesita hablar con el dentista?`
  4. `¿Puede dar precios de tratamientos?`
  5. `¿Se conecta con mi programa de gestión?`
  6. `¿Cuánto cuesta y hay permanencia?`
  7. `¿Cuánto trabajo tiene esto para mi equipo?`
- ⚠️ Las respuestas a precio, permanencia y datos las valida Matt antes de publicar.

### S12 — Cierre
- **Layout:** franja oscura a ancho completo, texto centrado grande, CTA. Se conserva el patrón actual.
- **Titular OPCIÓN A:** `Dentro de un año, contestar a la primera será lo normal en las clínicas de tu zona. Puedes ser de las primeras.`
- **Titular OPCIÓN B:** `La clínica que contesta primero se queda al paciente. Que sea la tuya.`
- Cierra en positivo y en pertenencia, no en miedo.

---

## 7. Sistema visual

La base actual (verde muy oscuro + crema + verde acid de acento, display geométrico bold, eyebrow en mono) es sólida y ya tiene personalidad. **No se rehace: se afina y se le añade la capa sanitaria.**

⚠️ Nota de consistencia: la versión vigente de `CLAUDE.md` §4 fija la paleta con `--acid` (`#0CC34F`, verde) como color de CTA, no `--amber`. Este documento se alinea a esa nomenclatura; si en algún sitio del código o del contenido queda "amber" o "mostaza", es un resto de una paleta anterior y hay que revisarlo contra `app/globals.css`.

### 7.1 Color

**Los tokens viven en `CLAUDE.md` y en `app/globals.css`. Este archivo no los redefine.** Se usan `--ink`, `--ink-soft`, `--paper`, `--paper-warm`, `--jade`, `--acid` y `--slate` tal y como están ya definidos. Se mantiene la regla dura: **el acid es exclusivamente el color de "haz clic aquí"**.

Lo único que se añade son **dos tintas planas** para el ritmo de alternancia sanitario. Añádelas a `globals.css` y al config de Tailwind junto a las existentes:

```
--clinical   #E8EFEC   verde-gris muy claro. Bloque de respiro (S6).
--sky        #DCE7EE   azul clínico pálido. Segunda tinta de alternancia (S8).
```

Son fondos de sección, no colores de elemento: no se usan en texto, bordes ni iconos.

**Ritmo de fondos por sección (diseño original):** `paper → ink → paper → clinical → ink → paper → sky → paper → ink`. Alternancia con tintas planas, sin degradado entre secciones.

**Ritmo real construido**, con S2/S6/S9 fuera (ver §6): `light (S1) → dark (S3) → sky (S8) → light (S4) → clinical (S5) → dark (S10) → clinical (S7) → light (S11) → dark (S12)`. Dos secciones `clinical` seguidas de una `light` en medio siguen dando alternancia, pero si se recuperan S2/S6/S9 hay que revisar el ritmo de nuevo para no repetir tono en bloques consecutivos.

**Gradientes:** solo dos, y muy sutiles. (a) un halo radial de `--jade` al 6 % detrás del hilo de conversación del hero; (b) una caída vertical casi imperceptible en las franjas `--ink`. Nada más. Un gradiente visible es lo que hace que esta página parezca hecha con una plantilla.

**Patrón de fondo:** una retícula de puntos de 24 px al 4 % de opacidad, únicamente en las secciones `--ink`, con máscara radial que la desvanece hacia los bordes.

### 7.2 Tipografía

**Las familias están fijadas en `CLAUDE.md`: Bricolage Grotesque (display), Figtree (cuerpo), JetBrains Mono (utilidad).** Este archivo solo define cómo se usan aquí:

- **Display / Bricolage Grotesque:** titulares en peso alto, `letter-spacing: -0.02em`, `line-height: 1.05`. Escala 64/48/32/24 px (desktop), 40/32/24/20 px (móvil). Con restricción: solo titulares de sección y el hero, nunca en tarjetas pequeñas ni en cuerpo.
- **Cuerpo / Figtree:** 17 px, `line-height: 1.6`, máx. 68 caracteres por línea.
- **Mono / JetBrains Mono:** el eyebrow de sección va en mono, 12 px, `letter-spacing: 0.12em`, mayúsculas, precedido de un punto `--jade` de 6 px. Encaja con el uso ya reservado en `CLAUDE.md` (horas, etiquetas de datos, sellos de tiempo). Fuera de eyebrows, horas y datos, no se usa mono.
- Sentence case en todo menos en los eyebrows. Nada de Title Case.

### 7.3 La hora, como extensión del elemento firma

**El elemento firma sigue siendo el que fija `CLAUDE.md`: el hilo de conversación en CSS puro.** Se lleva el presupuesto visual de la página y en esta landing es, además, la demo del hero (8.1).

La hora es el **motivo que lo extiende al resto de la página**, usando la mono que `CLAUDE.md` ya reserva para sellos de tiempo. Aparece en:
- los títulos de las cuatro tarjetas del problema (S3), cada una anclada a una hora concreta,
- los timestamps del hilo del hero y del ejemplo de derivación de S6,
- la calculadora (S8), que se lee sobre un eje de 24 horas,
- un separador a sangre entre S3 y S4: franja fina y tipográfica con el día completo y los tramos en que la clínica no puede contestar marcados en `--jade`.

No compite con el hilo de conversación: lo prolonga. Es el único elemento decorativo permitido en toda la página, y se permite porque dice algo verdadero: el problema es de horario.

### 7.4 Layout y espacio
- Ancho de contenido 1200 px, con **dos o tres secciones a sangre completa** (calculadora, cierre, separador horario) para el ritmo de anchura que aporta la referencia SaaS.
- Padding vertical de sección: 120 px desktop / 72 px móvil. Consistente. Es el aire lo que hace que se lea caro.
- Radio de esquina: 16 px en tarjetas, 999 px en botones y chips. Un solo radio por familia.
- Sin sombras difusas. Separación por color de fondo y por líneas de 1 px al 8 % de opacidad.

### 7.5 Capturas de producto
Enseñar el agente real (conversación de WhatsApp, entrada de cita en la agenda) en lugar de ilustraciones abstractas. Tratamiento: recorte generoso, un solo detalle enfocado por captura, marco de 1 px, sin mockups de portátil ni de móvil flotando en perspectiva. Si aún no hay capturas reales, usa conversaciones reconstruidas fieles y **no las presentes como cliente real**.

### 7.6 Movimiento
Un solo momento orquestado: el indicador de "escribiendo…" del chat de la demo del hero antes de cada respuesta del agente. El resto, aparición por scroll de 12 px con opacidad, 300 ms, una sola vez. Respeta `prefers-reduced-motion`. Nada de parallax ni de contadores animados.

---

## 8. Componentes

### 8.1 Demo del hero — agente real, clínica ficticia

**Estado actual: hay backend.** El hero usa el mismo componente de chat y el mismo agente en vivo que `/demo/[slug]` (`components/DemoChatInterface.tsx`, `lib/demos/agent.ts`), apuntando a `app/api/hero-demo/chat/route.ts` en lugar de al store de demos reales: no hay una clínica real detrás, así que esta ruta construye una clínica ficticia en memoria y no aparece en el listado de demos que gestiona el admin.

**Qué es:**
- El mismo componente visual y funcional que la demo real: burbujas, timestamps, indicador de escribiendo, campo de entrada habilitado, 3 chips de sugerencia solo en el primer mensaje (`Primera visita` · `Cambiar una cita` · `¿Trabajáis con mi seguro?`).
- El paciente puede escribir libremente y el agente responde de verdad, con las mismas reglas de seguridad clínica y de alcance que en `/demo/[slug]` (deriva siempre ante dolor agudo, sangrado o traumatismo; nunca da un diagnóstico).
- Clínica **ficticia**, nombre neutro, datos claramente de ejemplo (`Clínica Dental Demo`). El primer mensaje se presenta como `Hola, soy el agente de la clínica.` en vez de nombrar la clínica ficticia, para no sonar a que existe de verdad.
- Cada pocos mensajes del paciente, el agente ofrece el CTA de puente hacia Calendly, igual que en la demo real.

**Única diferencia con `/demo/[slug]`:** la carcasa de móvil se mantiene en todos los anchos (en la demo real, por debajo de 480 px pasa a ocupar la pantalla completa, que es la experiencia real que esa página simula; el hero es un widget dentro de la landing, no una pantalla completa).

### 8.2 Calculadora de mensajes sin contestar
Tres controles, no más. Valores por defecto conservadores y **editables por el usuario**:
- `Mensajes que no llegáis a contestar a tiempo cada semana` (slider 5–60, defecto 15)
- `De cada 10 que no contestas a tiempo, cuántos no vuelven a escribir` (slider 1–10, defecto 6)
- `Valor medio de un paciente nuevo en tu clínica` (input en €, defecto 0 → obliga a que lo ponga él; si lo dejamos puesto nosotros, el número es nuestro y no se lo cree)

Resultado: pacientes potenciales perdidos al mes y estimación en euros, con un tercer número más honesto: **cuántas primeras visitas serían realmente** (aplicando una tasa de conversión de conversación a cita que el usuario también puede tocar).

Reglas de honestidad, no negociables:
- Etiqueta visible bajo el resultado: `Es una estimación con los datos que has puesto, no una promesa de resultados.`
- Nada de cuenta atrás, colores de alarma ni "estás perdiendo X€ mientras lees esto".
- El número debe poder salir bajo. Si la calculadora solo puede dar cifras escandalosas, es una máquina de humo y este comprador la detecta.

### 8.3 Modal del CTA ⚠️ NO IMPLEMENTADO ASÍ — ver §3
No hay modal: el CTA es un enlace directo a Calendly (`CalendlyButton`). El motor de formulario por pasos (paso 1 = URL de la clínica, datos de contacto al final, checkbox RGPD, barra de progreso) sí está construido, pero como página independiente en `/empezar`, no como modal, y hoy no está enlazada desde el CTA. Ver §3 para el estado y las condiciones para reengancharla.

---

## 9. Honestidad, datos y salud

Esta es una landing de un servicio para el sector sanitario. Las reglas siguientes están por encima de cualquier objetivo de conversión:

1. **Cero métricas inventadas.** Ni "+40 % de citas", ni "más de 100 clínicas", ni logos, ni testimonios, ni valoraciones. No hay clientes todavía. Si aparece un número en la página, tiene que ser (a) una característica del propio servicio, o (b) un cálculo hecho con datos que ha metido el visitante.
2. **Cero integraciones sin confirmar.** Ver S7.
3. **Cero promesas clínicas.** El agente informa y agenda. No orienta, no valora, no recomienda tratamiento. Que esto se lea explícitamente en S6 y en la FAQ es un argumento de venta, no una limitación que esconder.
4. **Datos de paciente:** una conversación sobre dolor dental es dato de salud a efectos de RGPD. La FAQ tiene que decir con claridad qué se guarda, dónde y durante cuánto. ⚠️ **PENDIENTE:** Matt define esto antes de que la página se publique; no redactes una respuesta tranquilizadora genérica en su lugar.
5. **Urgencias:** en cualquier conversación de la demo o de los ejemplos donde aparezca dolor agudo, sangrado o traumatismo, el agente deriva. Nunca resuelve.

---

## 10. Qué se conserva de la landing actual

**Se conserva:** el eyebrow mono con punto · la paleta verde oscuro / crema / acid · el display geométrico bold · el grid 2×2 del problema · los 4 pasos numerados · el acordeón de FAQ · la franja oscura de cierre · el uso de horas concretas.

**Se elimina:** cualquier bloque tipo `Excelencia conversacional` con `Voice In / Orquestador / Voice Out` (habla de arquitectura interna, no le dice nada a un dentista y le añade dudas) · todo el vocabulario de "cliente/negocio/lead" · los chips de integración genéricos · el mockup de chat estático del hero, sustituido por la demo real.

**Se añade (construido):** demo interactiva del hero con agente real · bloque de las 6 características · calculadora · separador horario.

**Se añade (propuesto, no construido — ver §6):** barra de credibilidad (S2) · sección de lo humano (S6) · sección de entregable (S9).

---

## 11. Fases de trabajo

1. **Contenido.** Extrae todos los textos a `content/landing-dental.ts` como objetos tipados por sección. Ningún literal dentro de los componentes. Esto es lo que permite iterar copy sin tocar UI.
2. **Tokens.** Aplica la paleta y la escala tipográfica de la sección 7 en la config de Tailwind.
3. **Secciones estáticas.** S2–S7, S9–S12. Mobile primero.
4. **Componentes interactivos.** Calculadora (8.2) primero, demo del hero (8.1) después.
5. **Repaso.** Checklist de la sección 12.

**Alcance de esta iteración:** copy, estilos y layout. Nada de backend, nada de integraciones, nada de envío real de formularios. El modal del CTA (8.3) se construye visualmente y su `onSubmit` deja un `console.log` con un `TODO`.

Al terminar cada fase, para y resume qué has hecho y qué `TODO` has dejado abiertos.

**Trabajo posterior a las 5 fases, fuera del alcance original de este documento** (este archivo solo cubre la landing en `/`, no vuelve a documentarlo en detalle, solo se deja constancia aquí):
- El CTA se redirigió directo a Calendly (ver §3) en vez de abrir el modal previsto.
- Se construyó `/empezar` como página de formulario independiente, sin enganchar al CTA (ver §3, §8.3).
- Se construyó un sistema interno de prospección en frío, ajeno al copy de la landing: `/demo/[slug]` genera una demo en vivo del agente para una clínica concreta (a partir de datos scrapeados de su web, `lib/demos/scrape.ts`), pensada para enviarse como enlace personalizado a esa clínica; `/admin` gestiona esas demos y `/admin/clinicas` busca clínicas por municipio vía Google Places para encontrar a quién enviárselas. Es una herramienta de captación para el equipo, no parte de la página pública `/`.

---

## 12. Checklist antes de dar por buena la página

- [ ] Ninguna frase funciona si la lees pensando en un negocio que no es una clínica dental.
- [ ] Aparece "paciente", no "cliente", en toda la página.
- [ ] No aparece ninguna referencia a voz, llamadas atendidas por el agente ni centralita.
- [ ] Las seis objeciones de la sección 2 están respondidas en algún punto.
- [ ] El CTA dice exactamente lo mismo en los cuatro sitios.
- [ ] No hay un solo número que no sea verificable o calculado por el visitante.
- [ ] No hay nombres de software de gestión sin confirmar.
- [ ] El acid solo está en los CTA.
- [ ] La demo del hero deriva siempre ante dolor agudo, sangrado o traumatismo, igual que la demo real.
- [ ] La carcasa de móvil del hero se mantiene en todos los anchos, incluido 360 px.
- [ ] Legible y usable a 360 px de ancho.
- [ ] Foco de teclado visible en botones, chips, acordeón y sliders.
- [ ] `prefers-reduced-motion` respetado.
- [ ] Todos los `⚠️ PENDIENTE` siguen marcados como `TODO` y no se han rellenado a ojo.

---

## 13. Decisiones abiertas para Matt

1. Flujo real de "prueba cómo sería tu agente" y destino de los leads de `/empezar`: hasta que se resuelva, el CTA sigue yendo directo a Calendly (ver §3).
2. ~~Nombre de marca y dominio.~~ Nombre decidido: `UALI` (`config/brand.ts`). El dominio sigue en placeholder (`dominio.com`) mientras no se confirme uno definitivo.
3. Con qué software de gestión dental hay integración real.
4. Precio y permanencia: qué se dice en la FAQ.
5. Política de datos de paciente para la FAQ y los textos legales.
6. Alcance y plazo exactos del entregable (S9) — sección todavía sin construir, ver §6.
7. Si se retoman o se descartan definitivamente S2, S6 y S9 (ver §6).
