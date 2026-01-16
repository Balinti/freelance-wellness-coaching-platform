import type { Metadata } from 'next'
import { AuthProvider } from '@/components/auth/AuthProvider'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'Desk Pain Reset - 10-min/day Relief for Remote Workers',
  description: 'A 10-min/day micro-program designed for remote workers. Free 3-day triage, progress tracking, and optional async coach video feedback.',
  keywords: ['desk pain', 'remote work', 'ergonomics', 'back pain', 'wellness', 'exercise'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
