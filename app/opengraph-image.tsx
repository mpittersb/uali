import { ImageResponse } from 'next/og';
import { brand } from '@/config/brand';
import { landingDentalContent } from '@/content/landing-dental';

export const alt = landingDentalContent.meta.title;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0C1A16',
          padding: '80px',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: 30,
            fontWeight: 700,
            color: '#14806A',
            letterSpacing: 4,
            textTransform: 'uppercase',
          }}
        >
          {brand.name}
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 58,
            fontWeight: 700,
            lineHeight: 1.2,
            color: '#F2F4F1',
            maxWidth: 980,
          }}
        >
          {landingDentalContent.hero.headline}
        </div>
        <div style={{ display: 'flex', fontSize: 26, color: 'rgba(242, 244, 241, 0.65)' }}>
          {brand.domain}
        </div>
      </div>
    ),
    { ...size },
  );
}
