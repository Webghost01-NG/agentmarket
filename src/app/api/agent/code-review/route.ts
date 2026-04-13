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
      { error: 'Payment Required', code: 402, payment: { amount: '0.05', asset: 'USDC', network: 'stellar-testnet', protocol: 'x402' } },
      { status: 402, headers: buildPaymentChallenge('code-review', '0.05') }
    )
  }
  try {
    const { code, language = 'unknown', question } = await req.json()
    const input = code || question
    if (!input) return NextResponse.json({ error: 'Missing `code` field' }, { status: 400 })

    const start = Date.now()
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
    const result = await model.generateContent(
      `You are a senior engineer doing a code review. Be concise but thorough. Cover: bugs, performance, security, and improvements.\n\nLanguage: ${language}\n\nCode:\n\`\`\`\n${input}\n\`\`\``
    )
    const review = result.response.text()
    const receipt = await processPayment('buyer', process.env.STELLAR_PUBLIC_KEY || '', '0.05', 'agentmarket:code-review')
    logTransaction({ id: uuidv4(), serviceId: 'code-review', serviceName: 'Code Review Agent', amount: '0.05', txHash: receipt.txHash, timestamp: receipt.timestamp, status: 'success', explorerUrl: receipt.explorerUrl })

    return NextResponse.json({ language, review, answer: review, model: 'gemini-2.0-flash (free)', latencyMs: Date.now() - start, payment: { amount: '0.05 USDC', txHash: receipt.txHash, explorerUrl: receipt.explorerUrl }, paidVia: 'x402 · Stellar testnet · USDC' })
  } catch (e: unknown) {
    return NextResponse.json({ error: 'Review failed', details: e instanceof Error ? e.message : 'Unknown' }, { status: 500 })
  }
}
