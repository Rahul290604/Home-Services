import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Urban Company Clone',
  description: 'Home Services Prototype',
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
