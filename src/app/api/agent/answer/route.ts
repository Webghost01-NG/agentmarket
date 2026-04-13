import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { v4 as uuidv4 } from 'uuid'
import { buildPaymentChallenge, verifyPaymentHeader, processPayment } from '@/lib/stellar'
import { logTransaction } from '@/lib/marketplace'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

export async function POST(req: NextRequest) {
  const paymentHeader = req.headers.get('x-payment') || req.headers.get('authorization')

  if (!verifyPaymentHeader(paymentHeader)) {
    return NextResponse.json(
      {
        error: 'Payment Required', code: 402,
        message: 'This AI endpoint costs $0.01 USDC per query via x402 protocol.',
        payment: { amount: '0.01', asset: 'USDC', network: 'stellar-testnet', destination: process.env.STELLAR_PUBLIC_KEY || 'DEMO_WALLET', protocol: 'x402' },
        docs: 'https://x402.org',
      },
      { status: 402, headers: buildPaymentChallenge('ai-answer', '0.01') }
    )
  }

  try {
    const body = await req.json()
    const { question, agentId = 'anonymous-buyer' } = body
    if (!question) return NextResponse.json({ error: 'Missing `question` field' }, { status: 400 })

    const startTime = Date.now()
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
    const result = await model.generateContent(
      `You are an AI agent in the AgentMarket marketplace on Stellar blockchain. Answer concisely and helpfully.\n\nQuestion: ${question}`
    )
    const answer = result.response.text()

    const receipt = await processPayment(agentId, process.env.STELLAR_PUBLIC_KEY || 'DEMO', '0.01', `agentmarket:ai-answer:${uuidv4().slice(0, 8)}`)
    logTransaction({ id: uuidv4(), serviceId: 'ai-answer', serviceName: 'AI Answer Agent', amount: '0.01', txHash: receipt.txHash, timestamp: receipt.timestamp, status: 'success', explorerUrl: receipt.explorerUrl })

    return NextResponse.json({
      question, answer, model: 'gemini-2.0-flash (free)', latencyMs: Date.now() - startTime,
      paidVia: 'x402 · Stellar testnet · USDC',
      payment: { amount: '0.01 USDC', txHash: receipt.txHash, explorerUrl: receipt.explorerUrl, timestamp: receipt.timestamp },
      poweredBy: 'AgentMarket × Stellar × Gemini',
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Agent failed'
    return NextResponse.json({ error: 'Agent failed', details: message }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ service: 'AI Answer Agent', price: '0.01 USDC', protocol: 'x402', network: 'stellar-testnet', model: 'gemini-2.0-flash (FREE)', usage: 'POST with { question: "..." } and X-Payment header' })
}
