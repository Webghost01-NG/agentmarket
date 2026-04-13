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
      { error: 'Payment Required', code: 402, payment: { amount: '0.02', asset: 'USDC', network: 'stellar-testnet', protocol: 'x402' } },
      { status: 402, headers: buildPaymentChallenge('data-summarizer', '0.02') }
    )
  }
  try {
    const { question, data } = await req.json()
    const input = question || data
    if (!input) return NextResponse.json({ error: 'Missing data or question field' }, { status: 400 })

    const start = Date.now()
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
    const result = await model.generateContent(
      `Summarize the following data concisely. Extract key insights, patterns, and actionable takeaways. Format clearly.\n\nData:\n${input}`
    )
    const answer = result.response.text()
    const receipt = await processPayment('buyer', process.env.STELLAR_PUBLIC_KEY || '', '0.02', 'agentmarket:data-summarizer')
    logTransaction({ id: uuidv4(), serviceId: 'data-summarizer', serviceName: 'Data Summarizer Agent', amount: '0.02', txHash: receipt.txHash, timestamp: receipt.timestamp, status: 'success', explorerUrl: receipt.explorerUrl })

    return NextResponse.json({ summary: answer, answer, model: 'gemini-2.0-flash (free)', latencyMs: Date.now() - start, payment: { amount: '0.02 USDC', txHash: receipt.txHash, explorerUrl: receipt.explorerUrl }, paidVia: 'x402 · Stellar testnet · USDC' })
  } catch (e: unknown) {
    return NextResponse.json({ error: 'Summarization failed', details: e instanceof Error ? e.message : 'Unknown' }, { status: 500 })
  }
}
