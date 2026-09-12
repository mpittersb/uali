import './globals.css';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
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

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const requestHeaders = await headers();
  // demo/admin son herramientas internas de venta, no la landing pública:
  // sin banner de cookies ni captura de UTM (ver middleware.ts).
  const isMarketingSite = requestHeaders.get('x-app-section') !== 'demo' && requestHeaders.get('x-app-section') !== 'admin';

  return (
    <html
      lang="es"
      className={`${bricolageGrotesque.variable} ${figtree.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Privacy-friendly analytics by Plausible */}
        <script async src="https://plausible.io/js/pa-2vnEKUm6ajdf7kkwc8DC_.js" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};
  plausible.init()`,
          }}
        />
      </head>
      <body suppressHydrationWarning>
        {isMarketingSite && (
          <>
            <UtmCapture />
            {/* Antes que {children} en el DOM: así sus botones son de los primeros
                focosables por teclado, coherente con que el banner ya es visible
                en pantalla desde la primera carga. */}
            <CookieConsent />
          </>
        )}
        {children}
      </body>
    </html>
  );
}
