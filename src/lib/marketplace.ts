/**
 * AgentMarket — Service Registry
 * In production, replace with a database (PlanetScale, Supabase, etc.)
 */

export interface AgentService {
  id: string
  name: string
  description: string
  price: string // USDC per call
  category: 'AI' | 'DATA' | 'ANALYSIS' | 'CODE' | 'RESEARCH'
  endpoint: string
  calls: number
  rating: number
  tags: string[]
  model: string
  seller: string
}

export interface Transaction {
  id: string
  serviceId: string
  serviceName: string
  amount: string
  txHash: string
  timestamp: string
  status: 'success' | 'pending' | 'failed'
  explorerUrl: string
}

// Built-in marketplace services
export const MARKETPLACE_SERVICES: AgentService[] = [
  {
    id: 'ai-answer',
    name: 'AI Answer Agent',
    description: 'Ask any question — Claude answers instantly. Pay only per query. No subscriptions, no accounts.',
    price: '0.01',
    category: 'AI',
    endpoint: '/api/agent/answer',
    calls: 2841,
    rating: 4.9,
    tags: ['claude', 'qa', 'instant'],
    model: 'claude-haiku-4-5',
    seller: 'AgentMarket Core',
  },
  {
    id: 'code-review',
    name: 'Code Review Agent',
    description: 'Paste your code and get a senior engineer\'s review. Bugs, performance, security — all covered.',
    price: '0.05',
    category: 'CODE',
    endpoint: '/api/agent/code-review',
    calls: 1203,
    rating: 4.8,
    tags: ['code', 'review', 'bugs'],
    model: 'claude-sonnet-4-20250514',
    seller: 'AgentMarket Core',
  },
  {
    id: 'market-research',
    name: 'Market Research Agent',
    description: 'Give a topic. Get a structured market analysis with trends, players, and opportunities.',
    price: '0.10',
    category: 'RESEARCH',
    endpoint: '/api/agent/research',
    calls: 567,
    rating: 4.7,
    tags: ['research', 'market', 'analysis'],
    model: 'claude-sonnet-4-20250514',
    seller: 'AgentMarket Core',
  },
  {
    id: 'data-summarizer',
    name: 'Data Summarizer Agent',
    description: 'Paste raw data or JSON. Get a clean human-readable summary with key insights extracted.',
    price: '0.02',
    category: 'DATA',
    endpoint: '/api/agent/summarize',
    calls: 3412,
    rating: 4.6,
    tags: ['data', 'summary', 'insights'],
    model: 'claude-haiku-4-5',
    seller: 'AgentMarket Core',
  },
]

// In-memory transaction log (persists during session)
export const transactionLog: Transaction[] = []

export function logTransaction(tx: Transaction) {
  transactionLog.unshift(tx)
  if (transactionLog.length > 50) transactionLog.pop()
}

export function getStats() {
  const totalVolume = transactionLog
    .filter(t => t.status === 'success')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0)

  return {
    totalCalls: transactionLog.length,
    totalVolume: totalVolume.toFixed(4),
    activeAgents: MARKETPLACE_SERVICES.length,
    successRate: transactionLog.length > 0
      ? Math.round((transactionLog.filter(t => t.status === 'success').length / transactionLog.length) * 100)
      : 100,
  }
}
