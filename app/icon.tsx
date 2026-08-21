import { ImageResponse } from 'next/og';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

// Marca abstracta ligada al elemento firma del proyecto (el hilo de conversación):
// una burbuja de chat sobre el verde de marca. Sin texto: no depende del nombre
// todavía por decidir (ver CLAUDE.md §2).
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
        <div
          style={{
            display: 'flex',
            width: 34,
            height: 24,
            backgroundColor: '#F2F4F1',
            borderRadius: 7,
          }}
        />
      </div>
    ),
    { ...size },
  );
}
