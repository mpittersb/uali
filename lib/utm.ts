const UTM_STORAGE_KEY = 'utm';
const UTM_PREFIX = 'utm_';

/**
 * Lee los utm_* de la URL actual y, si hay alguno, los guarda en sessionStorage
 * (se conservan durante toda la sesión, no entre sesiones: ver CLAUDE.md §8).
 * Si la URL no trae utm_*, no toca lo que ya hubiera guardado, para no perderlos
 * al navegar de la root a /empezar.
 */
export function captureUtmsFromLocation(): void {
  if (typeof window === 'undefined') return;

  const params = new URLSearchParams(window.location.search);
  const utm: Record<string, string> = {};
  params.forEach((value, key) => {
    if (key.startsWith(UTM_PREFIX)) utm[key] = value;
  });

  if (Object.keys(utm).length === 0) return;

  try {
    window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(utm));
  } catch {
    // sessionStorage puede no estar disponible (modo privado, etc.): sin UTMs, sin bloquear nada.
  }
}

export function getStoredUtms(): Record<string, string> {
  if (typeof window === 'undefined') return {};

  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}
