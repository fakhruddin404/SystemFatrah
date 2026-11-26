import type { Metadata, Viewport } from 'next';
import { Fraunces, Work_Sans } from 'next/font/google';
import { LanguageProvider } from '@/context/LanguageContext';
import { CartProvider } from '@/context/CartContext';
import CartDrawer from '@/components/CartDrawer';
import { SITE_NAME } from '@/lib/site';
import { PALETTE } from '@/lib/palette';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-serif',
  display: 'swap',
});

const workSans = Work_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: `${SITE_NAME} — Terengganu Batik Bags`,
    template: `%s — ${SITE_NAME}`,
  },
  description:
    'Bags and creative crafts made from batik and kain pelikat. 100% handmade since 2014, based in Terengganu & Damansara, PJ.',
  openGraph: {
    siteName: SITE_NAME,
    type: 'website',
  },
};

// Colours the mobile browser chrome to match the page background.
export const viewport: Viewport = {
  themeColor: PALETTE.mist,
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${workSans.variable}`}>
        <LanguageProvider>
          <CartProvider>
            {children}
            <CartDrawer />
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
