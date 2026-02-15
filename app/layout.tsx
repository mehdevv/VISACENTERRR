import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'VISA Centre — Giveaway',
  description: 'Participate in the VISA Centre giveaway for your chance to win!',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ar" dir="ltr">
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
