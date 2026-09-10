export type ClinicDemo = {
  slug: string;
  sourceUrl: string;
  nombre: string;
  /** Icono cuadrado: avatar de la conversación de demo. */
  avatarUrl?: string;
  /** Logotipo completo de la clínica, sin recortar a cuadrado: usado en la imagen Open Graph. */
  logoUrl?: string;
  createdAt: string;
};
