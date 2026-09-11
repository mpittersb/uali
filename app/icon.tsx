import { ImageResponse } from 'next/og';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

// Marca abstracta ligada al elemento firma del proyecto (el hilo de conversación):
// una burbuja de chat (mismo trazo que el set de iconos Lucide de la web) sobre
// el verde de marca, con un punto de estado "en línea" superpuesto. Sin texto:
// no depende del nombre todavía por decidir (ver CLAUDE.md §2).
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#14806A',
          borderRadius: 14,
        }}
      >
        <div style={{ display: 'flex', position: 'relative', width: 38, height: 38 }}>
          <svg
            width="38"
            height="38"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#F2F4F1"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
          </svg>
          <div
            style={{
              display: 'flex',
              position: 'absolute',
              right: -3,
              bottom: -1,
              width: 15,
              height: 15,
              borderRadius: 999,
              backgroundColor: '#14806A',
            }}
          >
            <div
              style={{
                display: 'flex',
                margin: 'auto',
                width: 10,
                height: 10,
                borderRadius: 999,
                backgroundColor: '#4ADE80',
              }}
            />
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
