import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import './globals.css';

// Use the Geist assets bundled with the locked Next.js dependency for offline builds.
const geistSans = localFont({
  src: '../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-geist-sans',
});

const geistMono = localFont({
  src: '../node_modules/next/dist/next-devtools/server/font/geist-mono-latin.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-geist-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://aiio.brunochikeka.com'),
  title: 'AIIO Canada | AI Infrastructure Impact Observatory',
  description:
    'A public research program tracking how AI infrastructure investment changes the cost, capacity, and delivery of Canadian public infrastructure.',
  openGraph: {
    type: 'website',
    siteName: 'AIIO Canada',
    title: 'AIIO Canada | AI Infrastructure Impact Observatory',
    description: 'A public research program tracking how AI infrastructure investment changes the cost, capacity, and delivery of Canadian public infrastructure.',
    images: [{ url: '/social-aiio-v2.png', width: 1200, height: 630, alt: 'AIIO Canada: AI Infrastructure Impact Observatory. Investment, cost, capacity and delivery.' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AIIO Canada | AI Infrastructure Impact Observatory',
    description: 'A public research program tracking how AI infrastructure investment changes the cost, capacity, and delivery of Canadian public infrastructure.',
    images: [{ url: '/social-aiio-v2.png', alt: 'AIIO Canada: AI Infrastructure Impact Observatory. Investment, cost, capacity and delivery.' }],
  },
  icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }, { url: '/favicon.ico', sizes: 'any' }] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen antialiased`}
      >
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
