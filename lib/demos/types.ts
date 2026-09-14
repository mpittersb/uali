export type ClinicDemo = {
  slug: string;
  sourceUrl: string;
  nombre: string;
  /** Municipio de la clínica, heredado del listado de búsqueda por municipio (si la demo vino de ahí). */
  municipio?: string;
  /** Icono cuadrado: avatar de la conversación de demo. */
  avatarUrl?: string;
  /** Logotipo completo de la clínica, sin recortar a cuadrado: usado en la imagen Open Graph. */
  logoUrl?: string;
  /** Teléfono de la clínica, tal como viene del listado de Google Places. */
  telefono?: string;
  /** Uno o más números de móvil encontrados en la web, separados por coma: se asumen WhatsApp. */
  whatsapp?: string;
  email?: string;
  createdAt: string;
  /** Fecha en la que se marcó la clínica como contactada, o undefined si no se ha contactado. */
  contactedAt?: string;
};

/**
 * Una demo está completa cuando tiene todo lo que se intenta extraer de la
 * web de la clínica. Si algo falta —la web no respondió, no tenía WhatsApp
 * visible, no se encontró logo…— se considera incompleta, aunque la fila ya
 * exista en la tabla `demos`. No es un error: la demo se generó igual.
 */
export function isDemoComplete(demo: Pick<ClinicDemo, 'avatarUrl' | 'logoUrl' | 'whatsapp' | 'email'>): boolean {
  return Boolean(demo.avatarUrl && demo.logoUrl && demo.whatsapp && demo.email);
}
