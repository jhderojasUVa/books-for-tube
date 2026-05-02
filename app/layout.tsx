import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Books for Tube - Read on Your Journey',
  description: 'Find short reading materials matching your public transport journey duration',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
