import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'VerifiedMeasure — Intelligence Platform',
  description: 'Data-as-a-Service Intelligence Platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
