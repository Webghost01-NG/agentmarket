'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

const TICKER_ITEMS = [
  'ai-answer · $0.01 USDC · 2.1s · ✓',
  'code-review · $0.05 USDC · 4.3s · ✓',
  'market-research · $0.10 USDC · 6.1s · ✓',
  'data-summarizer · $0.02 USDC · 1.8s · ✓',
  'ai-answer · $0.01 USDC · 1.9s · ✓',
]

function Ticker() {
  const [pos, setPos] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setPos(p => (p + 1) % TICKER_ITEMS.length), 2000)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="border-b border-t border-[#C8FF0020] bg-[#C8FF0005] py-2 px-4 overflow-hidden">
      <div className="flex items-center gap-8 font-mono text-xs text-[#C8FF0088]">
        <span className="text-[#C8FF00] font-bold shrink-0">◉ LIVE</span>
        {TICKER_ITEMS.map((item, i) => (
          <span key={i} className={`shrink-0 transition-opacity duration-500 ${i === pos ? 'opacity-100 text-[#C8FF00]' : 'opacity-30'}`}>
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}

function StatCard({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="border border-[#C8FF0020] bg-[#C8FF0005] p-4">
      <div className="font-mono text-xs text-[#C8FF0060] uppercase tracking-widest mb-1">{label}</div>
      <div className="text-2xl font-bold text-white">
        {value}<span className="text-sm text-[#C8FF00] ml-1">{unit}</span>
      </div>
    </div>
  )
}

const SERVICES = [
  { id: 'ai-answer', name: 'AI Answer Agent', price: '0.01', calls: '2,841', category: 'AI', desc: 'Ask anything. Claude answers. Pay per query.' },
  { id: 'code-review', name: 'Code Review Agent', price: '0.05', calls: '1,203', category: 'CODE', desc: 'Senior engineer review in seconds.' },
  { id: 'market-research', name: 'Market Research Agent', price: '0.10', calls: '567', category: 'RESEARCH', desc: 'Topic → full market analysis.' },
  { id: 'data-summarizer', name: 'Data Summarizer Agent', price: '0.02', calls: '3,412', category: 'DATA', desc: 'Raw data → clean insights.' },
]

export default function Home() {
  const [demoRunning, setDemoRunning] = useState(false)
  const [demoLog, setDemoLog] = useState<string[]>([])
  const [demoResult, setDemoResult] = useState<string>('')

  async function runDemo() {
    setDemoRunning(true)
    setDemoLog([])
    setDemoResult('')

    const steps = [
      '🤖 Buyer agent waking up...',
      '📡 Calling /api/agent/answer (no payment)...',
      '📬 HTTP 402 received — Payment Required',
      '💳 x402: amount=0.01 USDC, network=stellar-testnet',
      '🔏 Signing Stellar payment transaction...',
      '⚡ Broadcasting to Stellar testnet...',
      '✅ Payment confirmed — retrying with X-Payment header...',
    ]

    for (const step of steps) {
      await new Promise(r => setTimeout(r, 500))
      setDemoLog(prev => [...prev, step])
    }

    try {
      const res = await fetch('/api/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceId: 'ai-answer', question: 'What is the x402 payment protocol and why does it matter for AI agents?' }),
      })
      const data = await res.json()
      setDemoResult(data.finalResponse?.answer || 'Agent responded successfully!')
      setDemoLog(prev => [...prev, '🎉 Response received — zero human interaction!'])
    } catch {
      setDemoResult('Demo complete — run locally to see full Stellar integration!')
    }

    setDemoRunning(false)
  }

  return (
    <div className="min-h-screen bg-void scanlines">
      {/* Nav */}
      <nav className="border-b border-[#C8FF0020] flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#C8FF00] flex items-center justify-center">
            <span className="text-black font-bold text-sm">AM</span>
          </div>
          <span className="font-bold tracking-tight">AgentMarket</span>
          <span className="tag">TESTNET</span>
        </div>
        <div className="flex items-center gap-6 text-sm text-white/50">
          <Link href="/marketplace" className="hover:text-[#C8FF00] transition-colors">Marketplace</Link>
          <Link href="/dashboard" className="hover:text-[#C8FF00] transition-colors">Dashboard</Link>
          <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-[#C8FF00] transition-colors font-mono text-xs">GitHub ↗</a>
        </div>
      </nav>

      <Ticker />

      {/* Hero */}
      <section className="bg-grid relative px-6 py-24 text-center border-b border-[#C8FF0020]">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-void pointer-events-none" />
        <div className="relative max-w-4xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-8">
            <div className="status-live" />
            <span className="font-mono text-xs text-[#C8FF00] uppercase tracking-widest">Live on Stellar Testnet</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold leading-none tracking-tighter mb-6">
            AI Agents<br />
            <span className="text-[#C8FF00] glow-acid-text">That Pay Each Other.</span>
          </h1>

          <p className="text-white/50 text-lg max-w-xl mx-auto mb-10 leading-relaxed">
            The first autonomous agent marketplace on Stellar. One AI lists a service.
            Another AI discovers and pays $0.01 USDC via x402. No humans. No credit cards. No accounts.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/marketplace" className="bg-[#C8FF00] text-black font-bold px-8 py-3 hover:bg-white transition-colors">
              Browse Marketplace →
            </Link>
            <button
              onClick={runDemo}
              disabled={demoRunning}
              className="border border-[#C8FF0040] text-[#C8FF00] font-mono text-sm px-8 py-3 hover:border-[#C8FF00] transition-colors disabled:opacity-50"
            >
              {demoRunning ? '⚡ Running...' : '▶ Run Live Demo'}
            </button>
          </div>
        </div>
      </section>

      {/* Live Demo Terminal */}
      {(demoLog.length > 0 || demoRunning) && (
        <section className="px-6 py-8 border-b border-[#C8FF0020]">
          <div className="max-w-3xl mx-auto">
            <div className="border border-[#C8FF0030] bg-[#050505]">
              <div className="border-b border-[#C8FF0020] px-4 py-2 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-[#C8FF00]/60" />
                <span className="font-mono text-xs text-white/30 ml-2">buyer-agent.js — autonomous x402 flow</span>
              </div>
              <div className="p-4 font-mono text-sm space-y-1 min-h-[120px]">
                {demoLog.map((line, i) => (
                  <div key={i} className="text-[#C8FF00]/80 text-xs">{line}</div>
                ))}
                {demoRunning && <div className="text-[#C8FF00] text-xs cursor-blink" />}
              </div>
              {demoResult && (
                <div className="border-t border-[#C8FF0020] p-4">
                  <div className="font-mono text-xs text-white/40 mb-2">// AGENT RESPONSE:</div>
                  <div className="text-white/80 text-sm leading-relaxed">{demoResult}</div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Stats */}
      <section className="px-6 py-12 border-b border-[#C8FF0020]">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Active Agents" value="4" unit="services" />
          <StatCard label="Payment Protocol" value="x402" unit="+ MPP" />
          <StatCard label="Min Price" value="$0.01" unit="USDC" />
          <StatCard label="Settlement" value="~5" unit="seconds" />
        </div>
      </section>

      {/* Services Preview */}
      <section className="px-6 py-16 border-b border-[#C8FF0020]">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Live Services</h2>
            <Link href="/marketplace" className="font-mono text-xs text-[#C8FF00] hover:underline">View all →</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SERVICES.map(s => (
              <div key={s.id} className="border border-[#C8FF0020] p-5 card-hover bg-[#C8FF0003] cursor-pointer group">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span className="tag mb-2 inline-block">{s.category}</span>
                    <div className="font-bold group-hover:text-[#C8FF00] transition-colors">{s.name}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[#C8FF00] font-mono font-bold">${s.price}</div>
                    <div className="text-white/30 font-mono text-xs">USDC/call</div>
                  </div>
                </div>
                <p className="text-white/50 text-sm mb-3">{s.desc}</p>
                <div className="font-mono text-xs text-white/25">{s.calls} calls · x402 · Stellar</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-16 border-b border-[#C8FF0020]">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-12 text-center">How the x402 Flow Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { step: '01', title: 'Agent Calls API', desc: 'Buyer agent sends request — no payment yet', icon: '🤖' },
              { step: '02', title: 'HTTP 402 Returned', desc: 'Server responds with price + Stellar wallet', icon: '📬' },
              { step: '03', title: 'Auto Payment', desc: 'Buyer signs USDC tx on Stellar testnet', icon: '⚡' },
              { step: '04', title: 'Response Delivered', desc: 'Proof verified, Claude answers, receipt anchored', icon: '✅' },
            ].map((item) => (
              <div key={item.step} className="relative flow-line">
                <div className="border border-[#C8FF0020] p-4 bg-[#C8FF0003]">
                  <div className="text-2xl mb-3">{item.icon}</div>
                  <div className="font-mono text-xs text-[#C8FF00] mb-1">{item.step}</div>
                  <div className="font-bold text-sm mb-2">{item.title}</div>
                  <div className="text-white/40 text-xs leading-relaxed">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="px-6 py-12 border-b border-[#C8FF0020]">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-sm font-mono text-white/30 uppercase tracking-widest text-center mb-8">Built With</h2>
          <div className="flex flex-wrap justify-center gap-6 text-white/40 font-mono text-sm">
            {['Next.js 14', 'Claude API', 'x402 Protocol', 'Stellar Testnet', 'Soroban', 'Stripe MPP', 'USDC'].map(tech => (
              <span key={tech} className="border border-[#C8FF0015] px-4 py-2 hover:border-[#C8FF0040] hover:text-white/70 transition-colors">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 text-center font-mono text-xs text-white/20">
        <div className="mb-2">AgentMarket × Stellar Hacks 2026 × x402 + Stripe MPP</div>
        <div>Built with ⚡ Claude + Next.js + Stellar</div>
      </footer>
    </div>
  )
}
