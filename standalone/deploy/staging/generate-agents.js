#!/usr/bin/env node
/*
  generate-agents.js
  - Scans the current directory for *.docx agent specs
  - Extracts text from .docx using system `unzip -p` to read word/document.xml
  - Writes a .md alongside each .docx with a plain-text/markdown dump
  - Generates TypeScript agent stubs into ../../runtime-files/agents
  - Maintains a build log at ../../runtime-files/agents/BUILD_LOG.json

  Usage:
    node generate-agents.js [--force] [--dry-run]
*/

import fs from 'fs'
import path from 'path'
import { execSync } from 'child_process'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const CWD = __dirname
const RUNTIME_AGENTS_DIR = path.resolve(CWD, '../../runtime-files/agents')
const BUILD_LOG = path.join(RUNTIME_AGENTS_DIR, 'BUILD_LOG.json')

const argv = process.argv.slice(2)
const FORCE = argv.includes('--force')
const DRY_RUN = argv.includes('--dry-run')

function ensureDir(p) {
  if (!fs.existsSync(p)) {
    fs.mkdirSync(p, { recursive: true })
  }
}

function decodeXmlEntities(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
}

function extractDocxXml(docxPath) {
  try {
    // Read the core document XML
    const xml = execSync(`unzip -p ${JSON.stringify(docxPath)} word/document.xml`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
    return xml
  } catch (e) {
    return ''
  }
}

function docxXmlToText(xml) {
  if (!xml) return ''
  // best-effort parse: split by paragraph end and collect all <w:t> text nodes
  const paras = xml.split(/<\/w:p>/)
  const lines = []
  for (const para of paras) {
    const texts = []
    const re = /<w:t(?:\s+[^>]*)?>([\s\S]*?)<\/w:t>/g
    let m
    while ((m = re.exec(para)) !== null) {
      texts.push(decodeXmlEntities(m[1]))
    }
    const line = texts.join('')
    if (line.trim().length) {
      lines.push(line.replace(/\r/g, ''))
    }
  }
  return lines.join('\n')
}

function writeFileSafe(filePath, content) {
  ensureDir(path.dirname(filePath))
  fs.writeFileSync(filePath, content, 'utf8')
}

function appendBuildLog(entry) {
  try {
    ensureDir(path.dirname(BUILD_LOG))
    let arr = []
    if (fs.existsSync(BUILD_LOG)) {
      try { arr = JSON.parse(fs.readFileSync(BUILD_LOG, 'utf8')) } catch {}
      if (!Array.isArray(arr)) arr = []
    }
    arr.unshift(entry)
    if (arr.length > 1000) arr = arr.slice(0, 1000)
    fs.writeFileSync(BUILD_LOG, JSON.stringify(arr, null, 2) + '\n', 'utf8')
  } catch {}
}

function runtimeIdFromFilename(base) {
  // Expect pattern like: <runtime_id>_Agent.ts.docx or <name>.docx or <name>.ts.docx
  let rid = base.replace(/_Agent\.ts$/i, '').replace(/_Agent\.ts\.docx$/i, '').replace(/\.docx$/i, '')
  // Strip stray .ts suffix if present in base name
  rid = rid.replace(/\.ts$/i, '')
  return rid
}

function makeAgentTs(runtimeId, sourceDocx, sourceMarkdown, summary) {
  const ts = `/**\n * Auto-generated Agent Stub\n * RuntimeId: ${runtimeId}\n * Source: ${sourceDocx}\n * Markdown: ${sourceMarkdown}\n * GeneratedAt: ${new Date().toISOString()}\n */\n\nexport type AgentSpec = {\n  runtimeId: string\n  sourceDocx: string\n  sourceMarkdown: string\n  generatedAt: string\n  summary?: string\n}\n\nexport async function run(spec: AgentSpec) {\n  // TODO: Implement executor logic per mindmap branches\n  // This is a placeholder that echoes inputs for now.\n  return {\n    ok: true,\n    runtimeId: spec.runtimeId,\n    note: 'Generated agent stub; implement logic per branches/spec',\n    summary: spec.summary,\n  }\n}\n\n// Optional helper: SmartPayloadBuilder placeholder\nexport function buildPayload(input: Record<string, unknown>) {\n  return { ...input }\n}\n` 
  return ts
}

async function processDocx(file) {
  const abs = path.join(CWD, file)
  const base = path.basename(file, path.extname(file)) // e.g., runtimeId_Agent.ts or runtimeId.ts
  const runtimeId = runtimeIdFromFilename(base)

  const mdPath = path.join(CWD, `${runtimeId}.md`)
  const tsName = `${runtimeId}_Agent.ts`
  const tsPath = path.join(RUNTIME_AGENTS_DIR, tsName)

  const existsMd = fs.existsSync(mdPath)
  const existsTs = fs.existsSync(tsPath)

  if (!FORCE && (existsMd || existsTs)) {
    console.log(`[agent-gen] Skipping ${file} (exists: md=${existsMd}, ts=${existsTs}). Use --force to overwrite.`)
    return { file, runtimeId, skipped: true, mdPath: existsMd ? mdPath : undefined, tsPath: existsTs ? tsPath : undefined }
  }

  const xml = extractDocxXml(abs)
  const text = docxXmlToText(xml)

  const header = `# ${runtimeId}\n\n- Source: ${file}\n- Extracted: ${new Date().toISOString()}\n\n---\n\n`
  const md = header + (text || '*<no text extracted>*') + '\n'

  const summary = (text || '').trim().slice(0, 200)

  const ts = makeAgentTs(runtimeId, path.relative(process.cwd(), abs), path.relative(process.cwd(), mdPath), summary)

  if (DRY_RUN) {
    console.log(`[agent-gen] (dry-run) Would write MD: ${mdPath}`)
    console.log(`[agent-gen] (dry-run) Would write TS: ${tsPath}`)
  } else {
    writeFileSafe(mdPath, md)
    writeFileSafe(tsPath, ts)
    appendBuildLog({
      runtimeId,
      sourceDocx: path.relative(process.cwd(), abs),
      markdown: path.relative(process.cwd(), mdPath),
      agentTs: path.relative(process.cwd(), tsPath),
      generatedAt: new Date().toISOString(),
    })
  }

  return { file, runtimeId, mdPath, tsPath, skipped: false }
}

async function main() {
  const files = fs.readdirSync(CWD).filter(f => f.toLowerCase().endsWith('.docx'))
  if (!files.length) {
    console.log('[agent-gen] No .docx files found in', CWD)
    return
  }

  ensureDir(RUNTIME_AGENTS_DIR)

  // Process files in parallel with concurrency limit
  const concurrency = 4 // Process up to 4 files simultaneously
  const results = []

  for (let i = 0; i < files.length; i += concurrency) {
    const batch = files.slice(i, i + concurrency)
    const batchResults = await Promise.all(batch.map(processDocx))
    results.push(...batchResults)
  }

  // Summary
  const created = results.filter(r => !r.skipped)
  const skipped = results.filter(r => r.skipped)
  console.log(`[agent-gen] Created: ${created.length}, Skipped: ${skipped.length}`)
  for (const r of created) {
    console.log(`  - ${r.runtimeId}:`)
    console.log(`      md: ${r.mdPath}`)
    console.log(`      ts: ${r.tsPath}`)
  }
}

if (process.argv[1] === __filename) {
  try {
    main()
  } catch (e) {
    console.error('[agent-gen] Failed:', e && e.message ? e.message : e)
    process.exitCode = 1
  }
}
