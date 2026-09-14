/**
 * Normaliza el nombre de una clínica a formato "Capitalizado": cada palabra
 * con mayúscula inicial, salvo los conectores españoles (de, la, el…) que no
 * abren el nombre. Las webs de las clínicas llegan en cualquier formato —
 * TODO MAYÚSCULAS, todo minúsculas, mezclado— y esto les da un formato
 * consistente tanto al escanear una web nueva como al renombrar a mano.
 */
const LOWERCASE_CONNECTORS = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y', 'en', 'a', 'al']);

function capitalizeSegment(segment: string): string {
  if (!segment) return segment;
  return segment[0].toUpperCase() + segment.slice(1).toLowerCase();
}

function capitalizeWord(word: string): string {
  return word
    .split('-')
    .map((part) => part.split("'").map(capitalizeSegment).join("'"))
    .join('-');
}

export function toClinicNameCase(name: string): string {
  const trimmed = name.trim().replace(/\s+/g, ' ');
  if (!trimmed) return trimmed;

  return trimmed
    .split(' ')
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (index > 0 && LOWERCASE_CONNECTORS.has(lower)) return lower;
      return capitalizeWord(word);
    })
    .join(' ');
}
