#!/usr/bin/env node
/**
 * AgentMarket — Stellar Testnet Wallet Generator
 * Run: node scripts/create-wallet.js
 * Generates a keypair and funds it via Friendbot (free testnet XLM)
 */

const https = require('https')

function httpsGet(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => {
        try { resolve(JSON.parse(data)) }
        catch { resolve(data) }
      })
    }).on('error', reject)
  })
}

async function main() {
  console.log('\n🚀 AgentMarket — Stellar Wallet Generator\n')

  // Use Stellar Lab keypair generation approach
  // We'll call the horizon testnet to verify
  const { Keypair } = await import('stellar-sdk').catch(() => {
    console.error('❌ stellar-sdk not found. Run: npm install first')
    process.exit(1)
  })

  const keypair = Keypair.random()
  const publicKey = keypair.publicKey()
  const secretKey = keypair.secret()

  console.log('📍 Public Key:', publicKey)
  console.log('🔐 Secret Key:', secretKey)
  console.log('\n⏳ Funding via Friendbot (testnet)...')

  try {
    const result = await httpsGet(
      `https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey)}`
    )
    if (result.successful !== false) {
      console.log('✅ Funded! 10,000 XLM added to testnet wallet')
    }
  } catch (e) {
    console.log('⚠️  Friendbot call failed — try manually at:')
    console.log(`   https://friendbot.stellar.org?addr=${publicKey}`)
  }

  console.log('\n📋 Add these to your .env.local:\n')
  console.log(`STELLAR_SECRET_KEY=${secretKey}`)
  console.log(`STELLAR_PUBLIC_KEY=${publicKey}`)
  console.log('\n🎉 Done! Your wallet is ready.\n')
}

main().catch(console.error)
