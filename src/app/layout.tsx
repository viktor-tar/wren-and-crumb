import type { Metadata, Viewport } from 'next';
import { SITE_URL } from '@/lib/site';
import Providers from './providers';
import '@/styles/base.css';

export const metadata: Metadata = {
  ...(SITE_URL ? { metadataBase: new URL(SITE_URL) } : {}),
  title: 'Wren & Crumb',
  openGraph: { type: 'website', ...(SITE_URL ? { images: ['/images/social-share.jpg'] } : {}) },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/favicon.png', apple: '/apple-touch-icon.png' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#2e3b2c' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The home page adds motion classes to <html> before the first paint (see FilmMode).
    <html lang="en-GB" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="/fonts/fraunces-latin-full-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin=""
        />
        <link
          rel="preload"
          href="/fonts/instrument-sans-latin-wght-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin=""
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
