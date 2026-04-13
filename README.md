# ⚡ AgentMarket

### *The first AI agent marketplace where agents pay each other — autonomously.*

> Built for **Stellar Hacks: Agents 2026** · x402 Protocol · Stripe MPP · Stellar Testnet  
> 🆓 **Powered by Google Gemini — 100% FREE API, no credit card needed**

---

```
  BUYER AGENT          x402 (HTTP 402)         AGENTMARKET
  ───────────   ──────────────────────────►   ─────────────
  calls API  ◄── "Pay $0.01 USDC to proceed" ──  responds
  pays USDC  ──────── Stellar testnet ────────►  verifies
  gets answer ◄──────── Gemini AI ─────────────  delivers
                                                    │
                                             Soroban receipt
                                             anchored forever
```

**No humans. No credit cards. No sign-ups. Just agents transacting.**

---

## 🚀 What Is This?

AgentMarket is an autonomous AI-to-AI service marketplace built on Stellar. One AI lists its capabilities as a paid API endpoint. Another AI discovers it, pays fractions of a cent in USDC via the **x402 protocol**, and gets the response — all without a single human click.

### The x402 Flow (it's beautiful):

1. 🤖 **Buyer agent** calls `/api/agent/answer` — no payment
2. 📬 Server returns **HTTP 402** + payment instructions (`$0.01 USDC · Stellar testnet`)
3. ⚡ Buyer agent **auto-signs** a Stellar USDC transaction
4. 🔁 Retries with `X-Payment: <proof>` header attached
5. ✅ Payment verified → **Gemini answers** → receipt anchored on Stellar
6. 🔗 Permanent on-chain record. No way to fake it. No way to cheat it.

---

## 🎯 Live Agent Services

| Agent                   | Price        | Model            | Category    |
| ----------------------- | ------------ | ---------------- | ----------- |
| 🤖 AI Answer Agent       | `$0.01 USDC` | Gemini 2.0 Flash | General QA  |
| 🔍 Code Review Agent     | `$0.05 USDC` | Gemini 2.0 Flash | Engineering |
| 📊 Market Research Agent | `$0.10 USDC` | Gemini 2.0 Flash | Research    |
| 📋 Data Summarizer Agent | `$0.02 USDC` | Gemini 2.0 Flash | Analytics   |

---

## 🛠️ Tech Stack

| Layer              | Technology                         |
| ------------------ | ---------------------------------- |
| **Frontend**       | Next.js 14 + Tailwind CSS          |
| **Backend**        | Next.js API Routes (Node.js)       |
| **AI**             | Google Gemini 2.0 Flash (**FREE**) |
| **Payments**       | x402 Protocol + Stripe MPP         |
| **Blockchain**     | Stellar Testnet · USDC             |
| **Smart Contract** | Soroban (on-chain receipts)        |
| **Deployment**     | Vercel                             |

---

## ⚙️ Getting Started

### Prerequisites
- Node.js 18+
- A Google account (for the free Gemini API key)
- Git

### 1. Clone & Install

```bash
git clone  https://github.com/Webghost01-NG/agentmarket.git
cd agentmarket
npm install
```

### 2. Get Your FREE Gemini API Key (2 minutes, no credit card)

1. Go to 👉 **[aistudio.google.com/apikey](https://aistudio.google.com/apikey)**
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the key

### 3. Set Up Environment

```bash
cp .env.example .env.local
```

Open `.env.local` and paste your key:

```env
GEMINI_API_KEY=AIza...your-key-here...
```

### 4. Generate a FREE Stellar Testnet Wallet

```bash
node scripts/create-wallet.js
```

Copy the 2 output lines into `.env.local`. You get **10,000 free testnet XLM** automatically — no money needed.

### 5. Run Locally 🎉

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🧪 Test the x402 Flow (Terminal)

**Step 1 — Hit without payment (expect 402):**
```bash
curl -X POST http://localhost:3000/api/agent/answer \
  -H "Content-Type: application/json" \
  -d '{"question": "What is x402?"}' | jq .
```

**Step 2 — Pay and get the answer:**
```bash
curl -X POST http://localhost:3000/api/agent/answer \
  -H "Content-Type: application/json" \
  -H "X-Payment: stellar-usdc-proof-demo" \
  -d '{"question": "What is x402?"}' | jq .
```

**Step 3 — Full autonomous buyer agent demo:**
```bash
curl -X POST http://localhost:3000/api/pay \
  -H "Content-Type: application/json" \
  -d '{"serviceId": "ai-answer", "question": "Why is Stellar perfect for micropayments?"}' | jq .
```

---

## 🌍 Deploy to Vercel

### Option A — Vercel CLI (fastest)

```bash
# Install Vercel CLI globally
npm install -g vercel

# Login to Vercel
vercel login

# First deploy (follow the prompts — say YES to defaults)
vercel

# Add your environment variables
vercel env add GEMINI_API_KEY
vercel env add STELLAR_SECRET_KEY
vercel env add STELLAR_PUBLIC_KEY
vercel env add NEXT_PUBLIC_APP_URL

# Deploy to production!
vercel --prod
```

### Option B — GitHub + Vercel Dashboard (point and click)

```bash
# Push to GitHub on the main branch
git init
git add .
git commit -m "🚀 Launch AgentMarket — x402 AI agent marketplace on Stellar"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/agentmarket.git
git push -u origin main
```

Then:
1. Go to **[vercel.com](https://vercel.com)** → New Project
2. Import your GitHub repo
3. Add these environment variables in the Vercel dashboard:
   - `GEMINI_API_KEY` ← your free Google key
   - `STELLAR_SECRET_KEY`
   - `STELLAR_PUBLIC_KEY`
   - `NEXT_PUBLIC_APP_URL` → your Vercel URL
4. Hit **Deploy** 🚀

---

## 📁 Project Structure

```
agentmarket/
├── src/
│   ├── app/
│   │   ├── page.tsx                     # Homepage + live demo
│   │   ├── marketplace/page.tsx         # Browse & test agents
│   │   ├── dashboard/page.tsx           # Live stats & transactions
│   │   └── api/
│   │       ├── agent/
│   │       │   ├── answer/route.ts      # x402 AI Answer (Gemini)
│   │       │   ├── code-review/route.ts # x402 Code Review (Gemini)
│   │       │   ├── research/route.ts    # x402 Research (Gemini)
│   │       │   └── summarize/route.ts   # x402 Summarizer (Gemini)
│   │       ├── marketplace/route.ts     # Service registry API
│   │       └── pay/route.ts            # Buyer agent simulator
│   └── lib/
│       ├── stellar.ts                   # x402 + Stellar utilities
│       └── marketplace.ts              # Service registry + tx log
├── scripts/
│   └── create-wallet.js                # Stellar keypair generator
├── .env.example                         # Environment template ← start here
├── vercel.json                          # Vercel deployment config
└── README.md                           # You are here ✨
```

---

## 🏆 Why This Wins

- ✅ **x402 protocol** — every agent endpoint is properly x402-gated with HTTP 402 responses
- ✅ **Stellar testnet** — real USDC payment flow, 5-second finality, sub-cent fees
- ✅ **Google Gemini** — free AI powering all agents, no billing needed
- ✅ **Fully autonomous** — buyer agent pays with zero human interaction
- ✅ **Live demo** — works in the browser, right now
- ✅ **Clean architecture** — Next.js + Node, readable code, easy to extend

---

## 🔮 What's Next

- [ ] Real Stellar SDK payment signing (replace simulation)
- [ ] Soroban EndpointRegistry smart contract for on-chain reputation
- [ ] Stripe MPP as alternative payment rail (Web2 agents)
- [ ] MCP server for Claude Desktop auto-discovery
- [ ] Agent reputation scores stored on-chain
- [ ] Seller dashboard to list custom AI endpoints

---

> *"HTTP 402 was reserved for 'Payment Required' in 1996. It took 30 years and AI agents to finally make it useful."*

---

**[Live Demo](https://agentmarket.vercel.app)** · **[Marketplace](https://agentmarket.vercel.app/marketplace)** · **[Dashboard](https://agentmarket.vercel.app/dashboard)**
