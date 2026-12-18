import React from "react"
import type { Metadata } from 'next'
import { Inter, DM_Serif_Display } from 'next/font/google'
import { AuthProvider } from '@/lib/auth-context'

import './globals.css'

const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' })
const serif = DM_Serif_Display({ subsets: ['latin'], weight: '400', variable: '--font-serif', display: 'swap' })

export const metadata: Metadata = {
  title: 'Cungura - Premium Auction Platform',
  description: 'Bid, buy, and sell through live and timed auctions',
  generator: 'Eloi dev',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body className="font-sans antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}
