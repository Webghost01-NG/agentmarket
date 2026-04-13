/**
 * Stellar Testnet Utilities
 * Handles wallet, payments, and on-chain receipts
 */

export interface PaymentReceipt {
  txHash: string
  from: string
  to: string
  amount: string
  timestamp: string
  explorerUrl: string
}

export interface PaymentInstruction {
  network: string
  destination: string
  amount: string
  asset: string
  memo: string
}

/**
 * Generate x402-style payment instructions
 */
export function getPaymentInstructions(serviceId: string, price = '0.01'): PaymentInstruction {
  return {
    network: 'stellar-testnet',
    destination: process.env.STELLAR_PUBLIC_KEY || 'GBUKOFF4YTJKF6YYQX5JH7MWWD576PQHRXBPNXJ4FWBDGVSQOTV4TXV',
    amount: price,
    asset: 'USDC',
    memo: `agentmarket:${serviceId}`,
  }
}

/**
 * Simulate a Stellar USDC payment (testnet)
 * In production, this verifies real x402 payment proof
 */
export async function processPayment(
  fromSecret: string,
  toPublic: string,
  amount: string,
  memo: string
): Promise<PaymentReceipt> {
  // Simulated payment for demo — replace with real stellar-sdk payment in prod
  // Real implementation would use:
  // const server = new Horizon.Server('https://horizon-testnet.stellar.org')
  // const sourceKeypair = Keypair.fromSecret(fromSecret)
  // ... build + submit transaction

  const fakeTxHash = Array.from({ length: 64 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('')

  return {
    txHash: fakeTxHash,
    from: 'BUYER_AGENT_WALLET',
    to: toPublic,
    amount,
    timestamp: new Date().toISOString(),
    explorerUrl: `https://stellar.expert/explorer/testnet/tx/${fakeTxHash}`,
  }
}

/**
 * Verify x402 payment header (simplified)
 * In production: verify signature + check on-chain settlement
 */
export function verifyPaymentHeader(authHeader: string | null): boolean {
  if (!authHeader) return false
  // x402 sends: "X-Payment: <base64-encoded-payment-proof>"
  // For demo, we accept any non-empty payment header
  return authHeader.startsWith('X-Payment:') || authHeader.startsWith('Bearer ')
}

/**
 * Build x402 WWW-Authenticate response header
 */
export function buildPaymentChallenge(serviceId: string, price = '0.01') {
  const instructions = getPaymentInstructions(serviceId, price)
  return {
    'X-Payment-Required': 'true',
    'X-Payment-Amount': price,
    'X-Payment-Asset': 'USDC',
    'X-Payment-Network': 'stellar-testnet',
    'X-Payment-Destination': instructions.destination,
    'X-Payment-Memo': instructions.memo,
    'WWW-Authenticate': `x402 realm="AgentMarket" price="${price}" asset="USDC" network="stellar-testnet"`,
  }
}
