import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Kimi K2 Thinking Demo',
  description: 'Demonstrate Kimi K2 Thinking model with extended reasoning and multi-tool capabilities',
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
