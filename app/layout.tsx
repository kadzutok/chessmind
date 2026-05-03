import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Navbar } from '@/components/ui/Navbar'
import { ToastProvider } from '@/components/ui/Toast'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_URL || 'https://chessmind.app'),
  title: 'ChessMind — Chess that makes you better at work',
  description: 'AI coach analyzes your chess decisions through the lens of system design thinking. Train strategic thinking for FAANG interviews and engineering leadership.',
  keywords: ['chess', 'AI coach', 'strategic thinking', 'FAANG', 'software engineering', 'cognitive training'],
  authors: [{ name: 'ChessMind' }],
  openGraph: {
    title: 'ChessMind — Chess that makes you better at work',
    description: 'AI coach analyzes your chess decisions through the lens of system design thinking.',
    url: 'https://chessmind.app',
    siteName: 'ChessMind',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
    locale: 'ru_KZ',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ChessMind — Chess that makes you better at work',
    description: 'AI coach analyzes your chess decisions through the lens of system design thinking.',
    images: ['/og-image.png'],
  },
  manifest: '/manifest.json',
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: '#0a0a0f',
  width: 'device-width',
  initialScale: 1,
}

import { ThemeProvider } from '@/lib/theme-context'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ru" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#080808] min-h-screen" style={{ backgroundColor: '#080808' }}>
        <ThemeProvider>
          <ToastProvider>
            <Navbar />
            <main className="page-enter">
              {children}
            </main>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
