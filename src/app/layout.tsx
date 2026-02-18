import './globals.css'
import { Inter } from 'next/font/google'
import type { Metadata } from 'next'
import PinProtection from '@/components/PinProtection'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Mission Control v3',
  description: 'OpenClaw Mission Control Dashboard',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <PinProtection>
          {children}
        </PinProtection>
      </body>
    </html>
  )
}