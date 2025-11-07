
// ===== QODO AI AGENT ENHANCED =====
// File: run-agent.js
// Capabilities: Advanced code generation with context awareness, Multi-language support (Solidity, JavaScript, Python, etc.), Real-time collaboration and pair programming
// Integration: Enhanced concept relationship mapping, Token-gated premium features, Advanced Solidity troubleshooting, Real-time metrics and monitoring
// =================================










import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DIST_DIR = path.join(__dirname, 'dist')
const DIST_INDEX = path.join(DIST_DIR, 'DistIndex.json')

async function main() {
  const [,, rid, ...rest] = process.argv
  if (!rid) {
    console.error('Usage: node run-agent.js <runtimeId> [--summary "text"]')
    process.exit(1)
  }
  const args = new Map()
  for (let i = 0; i < rest.length; i += 2) {
    const k = rest[i]
    const v = rest[i+1]
    if (k && k.startsWith('--')) args.set(k.slice(2), v)
  }

  const idx = JSON.parse(fs.readFileSync(DIST_INDEX, 'utf8'))
  const entry = idx.stubs.find(s => s.runtimeId === rid)
  if (!entry) {
    console.error(`Agent not found for runtimeId: ${rid}`)
    process.exit(1)
  }
  const mod = await import(path.join(__dirname, entry.js))
  if (typeof mod.run !== 'function') {
    console.error('Selected agent has no run() export')
    process.exit(1)
  }
  const spec = {
    runtimeId: rid,
    sourceDocx: '',
    sourceMarkdown: '',
    generatedAt: new Date().toISOString(),
    summary: args.get('summary') || ''
  }
  const res = await mod.run(spec)
  console.log(JSON.stringify(res, null, 2))
}

if (process.argv[1] === __filename) {
  main().catch(err => { console.error('[run-agent] Failed:', err?.message || String(err)); process.exit(1) })
}
