import './globals.css';
import type { Metadata } from 'next';
import { Bricolage_Grotesque, Figtree, JetBrains_Mono } from 'next/font/google';
import { brand } from '@/config/brand';
import { landingDentalContent } from '@/content/landing-dental';
import { UtmCapture } from '@/components/UtmCapture';
import { CookieConsent } from '@/components/CookieConsent';

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-bricolage',
  display: 'swap',
});

const figtree = Figtree({
  subsets: ['latin'],
  variable: '--font-figtree',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(`https://${brand.domain}`),
  title: {
    default: landingDentalContent.meta.title,
    template: `%s · ${brand.name}`,
  },
  description: landingDentalContent.meta.description,
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    siteName: brand.name,
    title: landingDentalContent.meta.title,
    description: landingDentalContent.meta.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: landingDentalContent.meta.title,
    description: landingDentalContent.meta.description,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className={`${bricolageGrotesque.variable} ${figtree.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <UtmCapture />
        {/* Antes que {children} en el DOM: así sus botones son de los primeros
            focosables por teclado, coherente con que el banner ya es visible
            en pantalla desde la primera carga. */}
        <CookieConsent />
        {children}
      </body>
    </html>
  );
}
