import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/react';
import { Fraunces } from 'next/font/google';
import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: 'PathwayEngine — Discover Your Academic Pathway',
  description:
    'An intelligent web application that analyzes your professional profile and academic background to recommend the optimal academic pathway.',
  openGraph: {
    title: 'PathwayEngine — Discover Your Academic Pathway',
    description:
      'Get personalized academic pathway recommendations based on your professional profile.',
    images: [{ url: '/og-image.svg', width: 1200, height: 630, alt: 'PathwayEngine' }],
  },
  icons: {
    icon: '/pathway-icon.svg',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F7F5F0',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} ${fraunces.variable} ${GeistSans.className} min-h-screen antialiased`}
      >
        <Navbar />
        <main className="min-h-[calc(100vh-10rem)]">{children}</main>
        <Footer />
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
