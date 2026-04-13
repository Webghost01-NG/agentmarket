import type { Metadata } from 'next'
import { Space_Grotesk, Space_Mono } from 'next/font/google'
import './globals.css'

const display = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['300', '400', '500', '600', '700'],
})

const mono = Space_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '700'],
})

export const metadata: Metadata = {
  title: 'AgentMarket — AI Agents That Pay Each Other',
  description: 'The first autonomous AI agent marketplace on Stellar. Pay per query with x402 protocol. No accounts, no subscriptions — just agents transacting.',
  keywords: ['AI agents', 'x402', 'Stellar', 'USDC', 'autonomous payments', 'MCP', 'Claude'],
  openGraph: {
    title: 'AgentMarket',
    description: 'AI agents that pay each other autonomously on Stellar',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`}>
      <body className="bg-void text-white antialiased">{children}</body>
    </html>
  )
}
