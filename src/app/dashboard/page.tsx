'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Transaction {
  id: string
  serviceId: string
  serviceName: string
  amount: string
  txHash: string
  timestamp: string
  status: string
  explorerUrl: string
}

interface Stats {
  totalCalls: number
  totalVolume: string
  activeAgents: number
  successRate: number
}

interface MarketplaceData {
  stats: Stats
  recentTransactions: Transaction[]
  services: Array<{ id: string; name: string; price: string; calls: number; category: string }>
}

function StatBox({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="border border-[#C8FF0020] bg-[#C8FF0005] p-5">
      <div className="font-mono text-xs text-[#C8FF0050] uppercase tracking-widest mb-2">{label}</div>
      <div className="text-3xl font-bold text-white">{value}</div>
      {sub && <div className="font-mono text-xs text-[#C8FF00] mt-1">{sub}</div>}
    </div>
  )
}

export default function DashboardPage() {
  const [data, setData] = useState<MarketplaceData | null>(null)
  const [loading, setLoading] = useState(true)
  const [tick, setTick] = useState(0)

  async function fetchData() {
    try {
      const res = await fetch('/api/marketplace')
      const json = await res.json()
      setData(json)
    } catch {
      // Fallback demo data
      setData({
        stats: { totalCalls: 42, totalVolume: '0.8400', activeAgents: 4, successRate: 100 },
        recentTransactions: [],
        services: [
          { id: 'ai-answer', name: 'AI Answer Agent', price: '0.01', calls: 2841, category: 'AI' },
          { id: 'code-review', name: 'Code Review Agent', price: '0.05', calls: 1203, category: 'CODE' },
          { id: 'market-research', name: 'Market Research', price: '0.10', calls: 567, category: 'RESEARCH' },
          { id: 'data-summarizer', name: 'Data Summarizer', price: '0.02', calls: 3412, category: 'DATA' },
        ],
      })
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(() => {
      setTick(t => t + 1)
      fetchData()
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-void">
      {/* Nav */}
      <nav className="border-b border-[#C8FF0020] flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#C8FF00] flex items-center justify-center">
            <span className="text-black font-bold text-sm">AM</span>
          </div>
          <span className="font-bold tracking-tight">AgentMarket</span>
        </Link>
        <div className="flex items-center gap-3">
          <div className="status-live" />
          <span className="font-mono text-xs text-[#C8FF00]">Auto-refreshing every 5s</span>
        </div>
      </nav>

      <div className="px-6 py-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-1">Dashboard</h1>
            <p className="text-white/40 font-mono text-xs">Live telemetry · Stellar Testnet · x402 Protocol</p>
          </div>
          <div className="font-mono text-xs text-white/25 border border-[#C8FF0015] px-3 py-2">
            TICK #{tick} · {new Date().toLocaleTimeString()}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 font-mono text-[#C8FF00]">
            <div className="text-4xl mb-4">⚡</div>
            <div>Loading dashboard...</div>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <StatBox label="Total API Calls" value={data?.stats.totalCalls ?? 0} sub="via x402" />
              <StatBox label="USDC Volume" value={`$${data?.stats.totalVolume ?? '0.00'}`} sub="Stellar testnet" />
              <StatBox label="Active Agents" value={data?.stats.activeAgents ?? 0} sub="live endpoints" />
              <StatBox label="Success Rate" value={`${data?.stats.successRate ?? 100}%`} sub="all payments" />
            </div>

            {/* Two columns */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Agent Performance */}
              <div className="border border-[#C8FF0020]">
                <div className="border-b border-[#C8FF0020] px-4 py-3 flex items-center justify-between">
                  <span className="font-mono text-xs text-[#C8FF00]">◉ AGENT PERFORMANCE</span>
                  <span className="tag">LIVE</span>
                </div>
                <div className="p-4 space-y-3">
                  {data?.services.map(s => {
                    const maxCalls = Math.max(...(data?.services.map(x => x.calls) ?? [1]))
                    const pct = Math.round((s.calls / maxCalls) * 100)
                    return (
                      <div key={s.id}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-white/70">{s.name}</span>
                          <div className="text-right">
                            <span className="text-[#C8FF00] font-mono font-bold">${s.price}</span>
                            <span className="text-white/30 font-mono text-xs ml-2">{s.calls.toLocaleString()} calls</span>
                          </div>
                        </div>
                        <div className="h-1.5 bg-[#C8FF0010] rounded-none">
                          <div
                            className="h-full bg-[#C8FF00] transition-all duration-700"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Transaction Log */}
              <div className="border border-[#C8FF0020]">
                <div className="border-b border-[#C8FF0020] px-4 py-3 flex items-center justify-between">
                  <span className="font-mono text-xs text-[#C8FF00]">◉ TRANSACTION LOG</span>
                  <span className="tag">STELLAR TESTNET</span>
                </div>
                <div className="p-4">
                  {(!data?.recentTransactions || data.recentTransactions.length === 0) ? (
                    <div className="text-center py-8 text-white/25 font-mono text-xs">
                      <div className="text-2xl mb-2">🔗</div>
                      <div>No transactions yet.</div>
                      <div className="mt-1">Run the demo on the homepage or call an agent!</div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {data.recentTransactions.map(tx => (
                        <div key={tx.id} className="border border-[#C8FF0010] p-3 bg-[#C8FF0003]">
                          <div className="flex justify-between items-start mb-1">
                            <span className="text-sm font-medium">{tx.serviceName}</span>
                            <span className="text-[#C8FF00] font-mono text-sm font-bold">${tx.amount}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="font-mono text-xs text-white/30">
                              {tx.txHash.slice(0, 16)}...
                            </span>
                            <div className="flex items-center gap-2">
                              <span className={`font-mono text-xs ${tx.status === 'success' ? 'text-[#C8FF00]' : 'text-red-400'}`}>
                                {tx.status === 'success' ? '✓' : '✗'} {tx.status}
                              </span>
                              <a
                                href={tx.explorerUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="font-mono text-xs text-white/30 hover:text-[#C8FF00] transition-colors"
                              >
                                ↗
                              </a>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Architecture diagram */}
            <div className="mt-6 border border-[#C8FF0020] p-6">
              <div className="font-mono text-xs text-[#C8FF00] mb-4">◉ SYSTEM ARCHITECTURE</div>
              <div className="font-mono text-xs text-white/40 leading-7 overflow-x-auto">
                <pre>{`
  ┌─────────────────┐   x402 (HTTP 402)   ┌──────────────────────┐
  │   BUYER AGENT   │ ──────────────────► │   AGENTMARKET API    │
  │  (any MCP app)  │ ◄────────────────── │  /api/agent/answer   │
  └─────────────────┘   USDC · Stellar    └──────────┬───────────┘
                                                       │ Claude API
                                          ┌────────────▼───────────┐
                                          │    Anthropic Claude     │
                                          │   (Haiku / Sonnet)      │
                                          └────────────┬───────────┘
                                                       │ Receipt
                                          ┌────────────▼───────────┐
                                          │   Stellar Testnet       │
                                          │   Soroban Registry      │
                                          └────────────────────────┘
`}</pre>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link href="/marketplace" className="border border-[#C8FF00] text-[#C8FF00] font-mono text-sm px-6 py-4 text-center hover:bg-[#C8FF00] hover:text-black transition-colors block">
                → Browse & Test Agents
              </Link>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="border border-[#C8FF0030] text-white/50 font-mono text-sm px-6 py-4 text-center hover:border-[#C8FF00] hover:text-[#C8FF00] transition-colors block"
              >
                → View Source on GitHub ↗
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
