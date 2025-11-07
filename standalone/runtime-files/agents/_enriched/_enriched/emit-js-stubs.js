
// ===== QODO AI AGENT ENHANCED =====
// File: emit-js-stubs.js
// Capabilities: Advanced code generation with context awareness, Multi-language support (Solidity, JavaScript, Python, etc.), Real-time collaboration and pair programming
// Integration: Enhanced concept relationship mapping, Token-gated premium features, Advanced Solidity troubleshooting, Real-time metrics and monitoring
// =================================










import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const SRC_DIR = __dirname
const DIST_DIR = path.join(__dirname, 'dist')
const DIST_INDEX = path.join(DIST_DIR, 'DistIndex.json')

function ensureDir(p) {
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true })
}

function transformTsToJs(ts) {
  let out = ts

  out = out.replace(/export\s+type\s+\w+\s*=\s*\{[\s\S]*?\};?/g, '')

  out = out.replace(/\n\s*\n\s*\n/g, '\n\n')
  return out.trim() + '\n'
}

function main() {
  ensureDir(DIST_DIR)
  const files = fs.readdirSync(SRC_DIR).filter(f => /_Agent\.ts$/i.test(f))
  const index = []
  for (const file of files) {
    const srcPath = path.join(SRC_DIR, file)
    const jsName = file.replace(/\.ts$/i, '.js')
    const distPath = path.join(DIST_DIR, jsName)
    const ts = fs.readFileSync(srcPath, 'utf8')
    const js = transformTsToJs(ts)
    fs.writeFileSync(distPath, js, 'utf8')
    const runtimeId = file.replace(/_Agent\.ts$/i, '')
    index.push({ runtimeId, ts: `./${file}`, js: `./dist/${jsName}` })
  }
  fs.writeFileSync(DIST_INDEX, JSON.stringify({ generatedAt: new Date().toISOString(), count: index.length, stubs: index }, null, 2) + '\n', 'utf8')
  console.log(`[emit-js-stubs] Emitted ${index.length} JS stubs -> dist/`)
}

if (process.argv[1] === __filename) {
  try { main() } catch (e) {
    console.error('[emit-js-stubs] Failed:', e && e.message ? e.message : e)
    process.exitCode = 1
  }
}
