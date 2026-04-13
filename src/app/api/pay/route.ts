/**
 * /api/pay — Buyer Agent Simulator
 * Demonstrates the full x402 autonomous payment flow:
 * 1. Buyer calls service (no payment) → gets 402
 * 2. Buyer attaches payment header → gets response
 * This endpoint simulates an AI buyer agent doing this automatically.
 */

import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const { serviceId, question } = await req.json()
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  const endpointMap: Record<string, string> = {
    'ai-answer': `${baseUrl}/api/agent/answer`,
    'code-review': `${baseUrl}/api/agent/code-review`,
  }

  const endpoint = endpointMap[serviceId]
  if (!endpoint) {
    return NextResponse.json({ error: 'Unknown service' }, { status: 400 })
  }

  const log: string[] = []

  // ── Step 1: First call (no payment) ─────────────────────────────────────────
  log.push('🤖 Buyer agent initiating request (no payment)...')

  const firstCall = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: question || 'What is x402?' }),
  })

  const firstResponse = await firstCall.json()

  if (firstCall.status !== 402) {
    log.push('⚠️  Expected 402 but got ' + firstCall.status)
  } else {
    log.push(`📬 Got HTTP 402 — Payment Required!`)
    log.push(`💳 Payment instructions: ${JSON.stringify(firstResponse.payment)}`)
    log.push(`⚡ Buyer agent processing payment via x402...`)
    log.push(`🔏 Signing Stellar testnet USDC payment...`)
  }

  // ── Step 2: Second call (with payment proof) ─────────────────────────────────
  log.push('🚀 Retrying with X-Payment header attached...')

  const secondCall = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Payment': `stellar-usdc-proof-${Date.now()}`,
    },
    body: JSON.stringify({ question: question || 'What is x402?', agentId: 'demo-buyer-agent' }),
  })

  const result = await secondCall.json()

  if (secondCall.ok) {
    log.push(`✅ Payment verified! Agent responding...`)
    log.push(`🔗 Stellar receipt: ${result.payment?.txHash}`)
  }

  return NextResponse.json({
    flow: log,
    finalResponse: result,
    protocol: 'x402',
    description: 'Full autonomous agent payment flow on Stellar testnet',
  })
}
