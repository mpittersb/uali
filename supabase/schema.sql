-- Ejecutar una vez en el SQL Editor del proyecto de Supabase.
-- Crea la tabla "demos" (sustituye a data/demos/*.json).

create table if not exists demos (
  slug text primary key,
  source_url text not null,
  nombre text not null,
  municipio text,
  avatar_url text,
  logo_url text,
  telefono text,
  whatsapp text,
  email text,
  created_at timestamptz not null default now(),
  contacted_at timestamptz
);

-- Añade la columna si la tabla ya existía de una ejecución anterior de este
-- script (antes de que "clínica contactada" se guardara en base de datos).
alter table demos add column if not exists contacted_at timestamptz;

-- RLS activado sin políticas: solo la service role key (que la salta) puede
-- leer o escribir. Ni el navegador ni un cliente anon tienen acceso.
alter table demos enable row level security;

-- El bucket "logos" se crea desde Storage > New bucket en el dashboard,
-- marcado como público (los avatares y logos se sirven directamente por URL
-- en la conversación de demo y en la imagen Open Graph).

