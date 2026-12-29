import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Manrope } from 'next/font/google'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

const display = Cormorant_Garamond({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
})

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://medyora.in'),
  title: {
    default: 'MEDYORA — World-Class Healthcare. Personalized Journeys.',
    template: '%s | MEDYORA',
  },
  description:
    'MEDYORA guides international patients to trusted healthcare in Mangalore, India, with personalised medical coordination, specialist consultations and complete patient assistance.',
  keywords: [
    'medical tourism India',
    'international patient assistance',
    'healthcare concierge Mangalore',
    'MEDYORA',
    'specialist consultation India',
    'video consultation India',
  ],
  openGraph: {
    title: 'MEDYORA — World-Class Healthcare. Personalized Journeys.',
    description:
      'Personalised medical coordination, specialist consultations and comprehensive international patient assistance in Mangalore, India.',
    type: 'website',
    siteName: 'MEDYORA',
  },
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#06343d',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${display.variable} ${body.variable} bg-background`}
    >
      <body className="min-h-screen bg-background text-foreground">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  )
}
