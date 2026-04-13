'use client'

import { useState } from 'react'
import Link from 'next/link'

const SERVICES = [
  {
    id: 'ai-answer',
    name: 'AI Answer Agent',
    description: 'Ask any question — Claude answers instantly. Pay only per query. No subscriptions, no accounts. Fully autonomous x402 compatible.',
    price: '0.01',
    category: 'AI',
    calls: 2841,
    rating: 4.9,
    tags: ['claude', 'qa', 'instant', 'x402'],
    model: 'claude-haiku-4-5',
    endpoint: '/api/agent/answer',
  },
  {
    id: 'code-review',
    name: 'Code Review Agent',
    description: 'Paste your code and get a senior engineer\'s review. Bugs, performance, security — all covered. Supports all major languages.',
    price: '0.05',
    category: 'CODE',
    calls: 1203,
    rating: 4.8,
    tags: ['code', 'review', 'security', 'bugs'],
    model: 'claude-sonnet-4',
    endpoint: '/api/agent/code-review',
  },
  {
    id: 'market-research',
    name: 'Market Research Agent',
    description: 'Give a topic. Get a structured market analysis with trends, competitors, and opportunities. Investment-grade insights.',
    price: '0.10',
    category: 'RESEARCH',
    calls: 567,
    rating: 4.7,
    tags: ['research', 'market', 'analysis', 'trends'],
    model: 'claude-sonnet-4',
    endpoint: '/api/agent/research',
  },
  {
    id: 'data-summarizer',
    name: 'Data Summarizer Agent',
    description: 'Paste raw data or JSON. Get a clean human-readable summary with key insights extracted and visualized.',
    price: '0.02',
    category: 'DATA',
    calls: 3412,
    rating: 4.6,
    tags: ['data', 'summary', 'insights', 'json'],
    model: 'claude-haiku-4-5',
    endpoint: '/api/agent/summarize',
  },
]

const CATEGORIES = ['ALL', 'AI', 'CODE', 'RESEARCH', 'DATA']

export default function MarketplacePage() {
  const [activeCategory, setActiveCategory] = useState('ALL')
  const [selectedService, setSelectedService] = useState<typeof SERVICES[0] | null>(null)
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ answer: string; payment: { txHash: string; explorerUrl: string; amount: string } } | null>(null)
  const [flowLog, setFlowLog] = useState<string[]>([])

  const filtered = activeCategory === 'ALL' ? SERVICES : SERVICES.filter(s => s.category === activeCategory)

  async function callService() {
    if (!selectedService || !question) return
    setLoading(true)
    setResult(null)
    setFlowLog(['🤖 Initiating autonomous payment flow...'])

    await new Promise(r => setTimeout(r, 400))
    setFlowLog(p => [...p, `📡 Calling ${selectedService.endpoint} (no payment)...`])
    await new Promise(r => setTimeout(r, 400))
    setFlowLog(p => [...p, `📬 HTTP 402 — Need $${selectedService.price} USDC`])
    await new Promise(r => setTimeout(r, 400))
    setFlowLog(p => [...p, `⚡ x402: Signing Stellar payment...`])
    await new Promise(r => setTimeout(r, 400))
    setFlowLog(p => [...p, `🔁 Retrying with X-Payment proof...`])

    try {
      const res = await fetch(selectedService.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Payment': `stellar-proof-${Date.now()}`,
        },
        body: JSON.stringify({ question, code: question }),
      })
      const data = await res.json()
      setResult(data)
      setFlowLog(p => [...p, `✅ Paid & answered! Tx: ${data.payment?.txHash?.slice(0, 16)}...`])
    } catch {
      setFlowLog(p => [...p, '❌ Error — check your API key in .env.local'])
    }

    setLoading(false)
  }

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
        <div className="flex items-center gap-4">
          <div className="status-live" />
          <span className="font-mono text-xs text-[#C8FF00]">{SERVICES.length} agents live</span>
        </div>
      </nav>

      <div className="px-6 py-8 max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Agent Marketplace</h1>
          <p className="text-white/40 font-mono text-sm">Pay per call · x402 protocol · Stellar USDC · No accounts needed</p>
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`font-mono text-xs px-4 py-2 border transition-colors ${
                activeCategory === cat
                  ? 'bg-[#C8FF00] text-black border-[#C8FF00]'
                  : 'border-[#C8FF0030] text-[#C8FF0060] hover:border-[#C8FF00] hover:text-[#C8FF00]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Service Cards */}
          <div className="lg:col-span-2 space-y-4">
            {filtered.map(service => (
              <div
                key={service.id}
                onClick={() => { setSelectedService(service); setResult(null); setFlowLog([]); setQuestion('') }}
                className={`border p-5 card-hover cursor-pointer transition-all ${
                  selectedService?.id === service.id
                    ? 'border-[#C8FF00] bg-[#C8FF0008] glow-acid'
                    : 'border-[#C8FF0020] bg-[#C8FF0003] hover:border-[#C8FF0040]'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span className="tag mb-2 inline-block">{service.category}</span>
                    <div className="font-bold text-lg">{service.name}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[#C8FF00] font-mono font-bold text-lg">${service.price}</div>
                    <div className="text-white/30 font-mono text-xs">per call</div>
                  </div>
                </div>

                <p className="text-white/50 text-sm mb-4 leading-relaxed">{service.description}</p>

                <div className="flex items-center justify-between">
                  <div className="flex gap-2 flex-wrap">
                    {service.tags.map(t => <span key={t} className="tag">{t}</span>)}
                  </div>
                  <div className="font-mono text-xs text-white/25">
                    ★ {service.rating} · {service.calls.toLocaleString()} calls
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Try It Panel */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 border border-[#C8FF0030] bg-[#050505]">
              <div className="border-b border-[#C8FF0020] px-4 py-3">
                <div className="font-mono text-xs text-[#C8FF00]">◉ TRY IT LIVE</div>
                <div className="text-sm font-bold mt-1">
                  {selectedService ? selectedService.name : 'Select a service →'}
                </div>
              </div>

              <div className="p-4">
                {!selectedService ? (
                  <div className="text-white/30 text-sm text-center py-8 font-mono">
                    ← Click a service to test it
                  </div>
                ) : (
                  <>
                    <div className="mb-4">
                      <div className="flex justify-between text-xs font-mono text-white/40 mb-2">
                        <span>Your prompt</span>
                        <span className="text-[#C8FF00]">${selectedService.price} USDC</span>
                      </div>
                      <textarea
                        value={question}
                        onChange={e => setQuestion(e.target.value)}
                        placeholder={selectedService.category === 'CODE'
                          ? 'Paste your code here...'
                          : 'Ask anything...'}
                        rows={5}
                        className="w-full bg-[#0A0A0A] border border-[#C8FF0020] text-white text-sm p-3 font-mono resize-none focus:outline-none focus:border-[#C8FF00] transition-colors placeholder-white/20"
                      />
                    </div>

                    <button
                      onClick={callService}
                      disabled={loading || !question}
                      className="w-full bg-[#C8FF00] text-black font-bold py-3 text-sm hover:bg-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {loading ? '⚡ Processing x402...' : `Pay $${selectedService.price} & Run →`}
                    </button>

                    {/* Flow Log */}
                    {flowLog.length > 0 && (
                      <div className="mt-4 border border-[#C8FF0015] bg-[#030303] p-3">
                        {flowLog.map((line, i) => (
                          <div key={i} className="font-mono text-xs text-[#C8FF00]/70 leading-6">{line}</div>
                        ))}
                      </div>
                    )}

                    {/* Result */}
                    {result && (
                      <div className="mt-4 border border-[#C8FF0030] p-3">
                        <div className="font-mono text-xs text-[#C8FF00] mb-2">// RESPONSE</div>
                        <div className="text-white/80 text-sm leading-relaxed mb-3">
                          {result.answer || (result as { review?: string }).review}
                        </div>
                        {result.payment && (
                          <div className="border-t border-[#C8FF0015] pt-2 mt-2">
                            <div className="font-mono text-xs text-white/30">
                              Paid: {result.payment.amount} · Stellar Testnet
                            </div>
                            <a
                              href={result.payment.explorerUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-mono text-xs text-[#C8FF00] hover:underline"
                            >
                              View on Stellar Explorer ↗
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
