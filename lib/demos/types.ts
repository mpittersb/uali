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
};
