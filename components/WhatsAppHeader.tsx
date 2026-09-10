'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

type WhatsAppHeaderProps = {
  nombre: string;
  /** URL de un avatar real, si algún día se aporta. Sin ella, se muestran las iniciales. */
  avatarUrl?: string;
  subtitulo?: string;
  className?: string;
};

function iniciales(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/).filter(Boolean);
  const letras = palabras.slice(0, 2).map((palabra) => palabra[0]?.toUpperCase() ?? '');
  return letras.join('') || '?';
}

/**
 * Cabecera del hilo, calcada en layout a la de WhatsApp (avatar, nombre +
 * estado), pero con los tokens de marca del proyecto: nunca el verde de
 * WhatsApp.
 */
export function WhatsAppHeader({
  nombre,
  avatarUrl,
  subtitulo = 'en línea',
  className,
}: WhatsAppHeaderProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const mostrarAvatar = Boolean(avatarUrl) && !avatarFailed;

  return (
    <header
      className={cn(
        'flex shrink-0 items-center gap-3 bg-jade px-3 py-2.5 text-paper-warm',
        className,
      )}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-paper-warm/20 font-mono text-mono-sm">
        {mostrarAvatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl}
            alt=""
            className="h-full w-full object-cover"
            onError={() => setAvatarFailed(true)}
          />
        ) : (
          <span aria-hidden="true">{iniciales(nombre)}</span>
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-body-sm font-semibold leading-tight">{nombre}</p>
        <p className="truncate text-body-xs text-paper-warm/80 leading-tight">{subtitulo}</p>
      </div>
    </header>
  );
}
