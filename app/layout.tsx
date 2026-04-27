import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { OfflineBanner } from '@/components/offline-banner'
import { ThemeProvider } from '@/components/theme-provider'
import { CompareProvider } from '@/context/CompareContext'
import { Toaster } from 'sonner'
import './globals.css'

export const metadata: Metadata = {
  title: 'Repo Radar - GitHub Repository Discovery',
  description: 'Search GitHub repositories and compare them side by side with AI-powered insights.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased bg-background">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <CompareProvider>
            <OfflineBanner />
            {children}
            <Toaster position="bottom-right" duration={3000} />
          </CompareProvider>
        </ThemeProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
