import { getSupabaseClient } from '@/lib/supabase';
import type { DemoStore } from './store';
import type { ClinicDemo } from './types';

const TABLE = 'demos';

type DemoRow = {
  slug: string;
  source_url: string;
  nombre: string;
  municipio: string | null;
  avatar_url: string | null;
  logo_url: string | null;
  telefono: string | null;
  whatsapp: string | null;
  email: string | null;
  created_at: string;
  contacted_at: string | null;
};

function rowToDemo(row: DemoRow): ClinicDemo {
  return {
    slug: row.slug,
    sourceUrl: row.source_url,
    nombre: row.nombre,
    municipio: row.municipio ?? undefined,
    avatarUrl: row.avatar_url ?? undefined,
    logoUrl: row.logo_url ?? undefined,
    telefono: row.telefono ?? undefined,
    whatsapp: row.whatsapp ?? undefined,
    email: row.email ?? undefined,
    createdAt: row.created_at,
    contactedAt: row.contacted_at ?? undefined,
  };
}

function demoToRow(demo: ClinicDemo): DemoRow {
  return {
    slug: demo.slug,
    source_url: demo.sourceUrl,
    nombre: demo.nombre,
    municipio: demo.municipio ?? null,
    avatar_url: demo.avatarUrl ?? null,
    logo_url: demo.logoUrl ?? null,
    telefono: demo.telefono ?? null,
    whatsapp: demo.whatsapp ?? null,
    email: demo.email ?? null,
    created_at: demo.createdAt,
    contacted_at: demo.contactedAt ?? null,
  };
}

async function get(slug: string): Promise<ClinicDemo | null> {
  const { data, error } = await getSupabaseClient().from(TABLE).select('*').eq('slug', slug).maybeSingle();
  if (error) throw error;
  return data ? rowToDemo(data as DemoRow) : null;
}

async function list(): Promise<ClinicDemo[]> {
  const { data, error } = await getSupabaseClient().from(TABLE).select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data as DemoRow[]).map(rowToDemo);
}

async function save(demo: ClinicDemo): Promise<void> {
  const { error } = await getSupabaseClient().from(TABLE).upsert(demoToRow(demo));
  if (error) throw error;
}

async function remove(slug: string): Promise<void> {
  const { error } = await getSupabaseClient().from(TABLE).delete().eq('slug', slug);
  if (error) throw error;
}

export const supabaseDemoStore: DemoStore = { get, list, save, remove };
