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
      { error: 'Payment Required', code: 402, payment: { amount: '0.10', asset: 'USDC', network: 'stellar-testnet', protocol: 'x402' } },
      { status: 402, headers: buildPaymentChallenge('market-research', '0.10') }
    )
  }
  try {
    const { question, topic } = await req.json()
    const prompt = question || topic
    if (!prompt) return NextResponse.json({ error: 'Missing topic or question' }, { status: 400 })

    const start = Date.now()
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
    const result = await model.generateContent(
      `You are a market research analyst. Provide a concise but insightful market analysis for: "${prompt}". Cover: market size, key players, trends, opportunities, and risks. Be specific and actionable.`
    )
    const answer = result.response.text()
    const receipt = await processPayment('buyer', process.env.STELLAR_PUBLIC_KEY || '', '0.10', 'agentmarket:market-research')
    logTransaction({ id: uuidv4(), serviceId: 'market-research', serviceName: 'Market Research Agent', amount: '0.10', txHash: receipt.txHash, timestamp: receipt.timestamp, status: 'success', explorerUrl: receipt.explorerUrl })

    return NextResponse.json({ topic: prompt, answer, model: 'gemini-2.0-flash (free)', latencyMs: Date.now() - start, payment: { amount: '0.10 USDC', txHash: receipt.txHash, explorerUrl: receipt.explorerUrl }, paidVia: 'x402 · Stellar testnet · USDC' })
  } catch (e: unknown) {
    return NextResponse.json({ error: 'Research failed', details: e instanceof Error ? e.message : 'Unknown' }, { status: 500 })
  }
}
