import { NextResponse } from 'next/server'
import { MARKETPLACE_SERVICES, transactionLog, getStats } from '@/lib/marketplace'

export async function GET() {
  return NextResponse.json({
    services: MARKETPLACE_SERVICES,
    stats: getStats(),
    recentTransactions: transactionLog.slice(0, 10),
    protocol: 'x402',
    network: 'stellar-testnet',
    updatedAt: new Date().toISOString(),
  })
}
