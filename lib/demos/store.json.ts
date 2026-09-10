import { mkdir, readFile, readdir, writeFile } from 'fs/promises';
import path from 'path';
import { Octokit } from '@octokit/rest';
import type { DemoStore } from './store';
import type { ClinicDemo } from './types';

// PRIMERA IMPLEMENTACIÓN, A SUSTITUIR: los datos viven como archivos JSON
// commiteados al propio repo. Guardar implica un commit vía API de GitHub,
// que dispara un redeploy en Vercel (~30-60s) antes de que la demo exista.
// Es un compromiso deliberado para la primera prueba; migrar a Vercel KV o
// Supabase (lectura/escritura instantánea) solo requiere una nueva
// implementación de DemoStore, sin tocar los llamantes.

const DATA_DIR = path.join(process.cwd(), 'data', 'demos');

async function readLocalDemo(slug: string): Promise<ClinicDemo | null> {
  try {
    const raw = await readFile(path.join(DATA_DIR, `${slug}.json`), 'utf-8');
    return JSON.parse(raw) as ClinicDemo;
  } catch {
    return null;
  }
}

async function readAllLocalDemos(): Promise<ClinicDemo[]> {
  try {
    const files = await readdir(DATA_DIR);
    const demos = await Promise.all(
      files.filter((file) => file.endsWith('.json')).map((file) => readFile(path.join(DATA_DIR, file), 'utf-8')),
    );
    return demos.map((raw) => JSON.parse(raw) as ClinicDemo);
  } catch {
    return [];
  }
}

async function saveDemoLocally(demo: ClinicDemo): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(path.join(DATA_DIR, `${demo.slug}.json`), JSON.stringify(demo, null, 2), 'utf-8');
}

async function saveDemo(demo: ClinicDemo): Promise<void> {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  // Sin credenciales de GitHub completas, se escribe directo a disco (mismo
  // sitio que ya leen readLocalDemo/readAllLocalDemos): es el caso normal en
  // local. Con las credenciales puestas, se comitea al repo, que es como se
  // guarda en producción.
  if (!token || !repo) {
    return saveDemoLocally(demo);
  }

  const [owner, repoName] = repo.split('/');
  const branch = process.env.GITHUB_BRANCH ?? 'main';
  const filePath = `data/demos/${demo.slug}.json`;
  const octokit = new Octokit({ auth: token });

  let existingSha: string | undefined;
  try {
    const existing = await octokit.repos.getContent({ owner, repo: repoName, path: filePath, ref: branch });
    if (!Array.isArray(existing.data) && existing.data.type === 'file') {
      existingSha = existing.data.sha;
    }
  } catch {
    // El archivo no existe todavía: se crea sin sha.
  }

  await octokit.repos.createOrUpdateFileContents({
    owner,
    repo: repoName,
    path: filePath,
    branch,
    message: `Añade demo: ${demo.slug}`,
    content: Buffer.from(JSON.stringify(demo, null, 2)).toString('base64'),
    sha: existingSha,
  });
}

export const jsonDemoStore: DemoStore = {
  get: readLocalDemo,
  list: readAllLocalDemos,
  save: saveDemo,
};
