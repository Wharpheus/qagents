#!/usr/bin/env node
/*
  refactor-quarantine.js

  Purpose:
    - Scan quarantine/*.docx agent specs
    - Extract text via system unzip (no npm deps)
    - Compute quality metrics:
      * Normalized Shannon entropy (0..1)
      * Estimated branch count (bullets, numbered items, branch/id markers)
    - Cross-reference quarantine/manifest_*.json to skip known-flagged entries by default
    - Generate TypeScript agent stubs into ../../runtime-files/agents for acceptable entries
    - Write a detailed JSON report and append to QUARANTINE_REFACTOR_LOG.json

  Usage:
    node refactor-quarantine.js [--force] [--dry-run] [--include-flagged] [--min-entropy 0.4] [--min-branches 3]

  Notes:
    - Outputs:
      * Markdown: quarantine/<runtime_id>.md
      * TS agent: runtime-files/agents/<runtime_id>_Agent.ts
      * Report: quarantine/REFACTOR_REPORT.json
      * Log: runtime-files/agents/QUARANTINE_REFACTOR_LOG.json
*/

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CWD = __dirname;
const QUARANTINE_DIR = CWD;
const AGENTS_OUT_DIR = path.resolve(CWD, '../agents'); // shared agents dir
const REPORT_PATH = path.join(QUARANTINE_DIR, 'REFACTOR_REPORT.json');
const REFACTOR_LOG = path.join(AGENTS_OUT_DIR, 'QUARANTINE_REFACTOR_LOG.json');

const argv = process.argv.slice(2);
const FORCE = argv.includes('--force');
const DRY = argv.includes('--dry-run');
const INCLUDE_FLAGGED = argv.includes('--include-flagged');
const minEntropyIdx = Math.max(0, argv.indexOf('--min-entropy'));
const minBranchesIdx = Math.max(0, argv.indexOf('--min-branches'));
const MIN_ENTROPY = minEntropyIdx && argv[minEntropyIdx + 1] ? Number(argv[minEntropyIdx + 1]) : 0.4;
const MIN_BRANCHES = minBranchesIdx && argv[minBranchesIdx + 1] ? Number(argv[minBranchesIdx + 1]) : 3;

function ensureDir(p) {
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
}

function decodeXmlEntities(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function extractDocxXml(docxPath) {
  try {
    const xml = execSync(`unzip -p ${JSON.stringify(docxPath)} word/document.xml`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return xml;
  } catch (e) {
    return '';
  }
}

function docxXmlToText(xml) {
  if (!xml) return '';
  const paras = xml.split(/<\/w:p>/);
  const lines = [];
  for (const para of paras) {
    const texts = [];
    const re = /<w:t(?:\s+[^>]*)?>([\s\S]*?)<\/w:t>/g;
    let m;
    while ((m = re.exec(para)) !== null) texts.push(decodeXmlEntities(m[1]));
    const line = texts.join('');
    if (line.trim().length) lines.push(line.replace(/\r/g, ''));
  }
  return lines.join('\n');
}

function computeEntropy(str) {
  if (!str || !str.length) return 0;
  const freq = new Map();
  for (const ch of str) freq.set(ch, (freq.get(ch) || 0) + 1);
  const n = str.length;
  let H = 0;
  for (const c of freq.values()) {
    const p = c / n;
    H += -p * Math.log2(p);
  }
  // Normalize by max 8 bits/char to ~[0..1]
  return Math.min(1, H / 8);
}

function estimateBranchCount(text) {
  if (!text) return 0;
  const lines = text.split(/\n+/);
  let count = 0;
  const bullet = /^\s*([\-*•]+|\d+[\.)]|[A-Za-z]\))\s+/;
  for (const ln of lines) {
    if (bullet.test(ln)) { count++; continue; }
    const lc = ln.toLowerCase();
    if (lc.includes('branch') || lc.startsWith('id:') || lc.startsWith('content:')) count++;
  }
  return count;
}

function loadFlaggedRuntimeIds() {
  const flagged = new Set();
  const manifestFiles = fs.readdirSync(QUARANTINE_DIR).filter(f => /^manifest_.*\.json$/.test(f));
  for (const mf of manifestFiles) {
    try {
      const obj = JSON.parse(fs.readFileSync(path.join(QUARANTINE_DIR, mf), 'utf8'));
      const flaggedArr = Array.isArray(obj.flagged) ? obj.flagged : [];
      for (const item of flaggedArr) {
        const file = String(item.file || ''); // e.g., name_XXXX_Agent.ts
        const rid = file.replace(/\.ts$/i, '').replace(/_Agent$/i, '');
        if (rid) flagged.add(rid);
      }
    } catch {}
  }
  return flagged;
}

function runtimeIdFromFilename(base) {
  return base
    .replace(/_Agent\.ts$/i, '')
    .replace(/_Agent\.ts\.docx$/i, '')
    .replace(/\.docx$/i, '')
    .replace(/\.ts$/i, '');
}

function makeAgentTs(runtimeId, sourceDocx, sourceMarkdown, summary, metrics) {
  return `/**\n * Auto-generated Agent Stub (Quarantine Refactor)\n * RuntimeId: ${runtimeId}\n * Source: ${sourceDocx}\n * Markdown: ${sourceMarkdown}\n * GeneratedAt: ${new Date().toISOString()}\n * Metrics: ${JSON.stringify(metrics)}\n * Provenance: quarantine/refactor-quarantine.js\n */\n\nexport type AgentSpec = {\n  runtimeId: string;\n  sourceDocx: string;\n  sourceMarkdown: string;\n  generatedAt: string;\n  summary?: string;\n  metrics?: { entropy: number; branches: number };\n};\n\nexport async function run(spec: AgentSpec) {\n  // TODO: Implement executor logic per extracted branches/spec\n  return {\n    ok: true,\n    runtimeId: spec.runtimeId,\n    note: 'Generated from quarantine refactor; implement logic.',\n    summary: spec.summary,\n    metrics: spec.metrics,\n  };\n}\n\nexport function buildPayload(input: Record<string, unknown>) {\n  return { ...input };\n}\n`;
}

function appendRefactorLog(entry) {
  try {
    ensureDir(path.dirname(REFACTOR_LOG));
    let arr = [];
    if (fs.existsSync(REFACTOR_LOG)) {
      try { arr = JSON.parse(fs.readFileSync(REFACTOR_LOG, 'utf8')); } catch {}
      if (!Array.isArray(arr)) arr = [];
    }
    arr.unshift(entry);
    if (arr.length > 2000) arr = arr.slice(0, 2000);
    fs.writeFileSync(REFACTOR_LOG, JSON.stringify(arr, null, 2) + '\n', 'utf8');
  } catch {}
}

function main() {
  ensureDir(AGENTS_OUT_DIR);
  const flagged = loadFlaggedRuntimeIds();

  const files = fs.readdirSync(QUARANTINE_DIR).filter(f => f.toLowerCase().endsWith('.docx'));
  const report = { generatedAt: new Date().toISOString(), minEntropy: MIN_ENTROPY, minBranches: MIN_BRANCHES, includeFlagged: INCLUDE_FLAGGED, items: [] };

  for (const file of files) {
    const abs = path.join(QUARANTINE_DIR, file);
    const base = path.basename(file, path.extname(file));
    const runtimeId = runtimeIdFromFilename(base);

    const flaggedThis = flagged.has(runtimeId);
    const xml = extractDocxXml(abs);
    const text = docxXmlToText(xml);
    const entropy = computeEntropy(text);
    const branches = estimateBranchCount(text);
    const metrics = { entropy: Number(entropy.toFixed(3)), branches };

    const mdPath = path.join(QUARANTINE_DIR, `${runtimeId}.md`);
    const tsName = `${runtimeId}_Agent.ts`;
    const tsPath = path.join(AGENTS_OUT_DIR, tsName);

    const acceptable = (INCLUDE_FLAGGED || !flaggedThis) && entropy >= MIN_ENTROPY && branches >= MIN_BRANCHES;

    const item = { file, runtimeId, flagged: flaggedThis, metrics, acceptable, outputs: {} };

    if (!FORCE && fs.existsSync(tsPath)) {
      item.skipped = true;
      item.reason = 'ts_exists';
      report.items.push(item);
      continue;
    }

    // Always write MD for traceability unless dry-run
    const header = `# ${runtimeId}\n\n- Source: ${file}\n- Extracted: ${new Date().toISOString()}\n- Metrics: ${JSON.stringify(metrics)}\n- FlaggedByManifest: ${flaggedThis}\n\n---\n\n`;
    const md = header + (text || '*<no text extracted>*') + '\n';

    if (DRY) {
      item.outputs.md = mdPath; item.outputs.ts = acceptable ? tsPath : null;
      report.items.push(item);
      continue;
    }

    // Write MD dump
    try { fs.writeFileSync(mdPath, md, 'utf8'); item.outputs.md = mdPath; } catch {}

    if (acceptable) {
      const ts = makeAgentTs(runtimeId, path.relative(process.cwd(), abs), path.relative(process.cwd(), mdPath), (text || '').trim().slice(0, 200), metrics);
      try {
        fs.writeFileSync(tsPath, ts, 'utf8');
        item.outputs.ts = tsPath;
        appendRefactorLog({ runtimeId, sourceDocx: path.relative(process.cwd(), abs), markdown: path.relative(process.cwd(), mdPath), agentTs: path.relative(process.cwd(), tsPath), metrics, manifestFlagged: flaggedThis, generatedAt: new Date().toISOString() });
      } catch (e) {
        item.error = e && e.message ? e.message : String(e);
      }
    } else {
      item.reason = 'below_thresholds_or_flagged';
    }

    report.items.push(item);
  }

  // Summary
  const created = report.items.filter(i => i.outputs && i.outputs.ts);
  const skipped = report.items.filter(i => i.skipped);
  const rejected = report.items.filter(i => !i.outputs.ts && !i.skipped);
  report.summary = { total: report.items.length, created: created.length, skipped: skipped.length, rejected: rejected.length };

  try { fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + '\n', 'utf8'); } catch {}

  console.log(`[quarantine-refactor] total=${report.summary.total} created=${report.summary.created} skipped=${report.summary.skipped} rejected=${report.summary.rejected}`);
  if (created.length) {
    console.log('  created:');
    for (const c of created) console.log(`   - ${c.runtimeId} -> ${c.outputs.ts}`);
  }
  if (rejected.length) {
    console.log('  rejected (below thresholds or flagged):', rejected.length);
  }
}

if (process.argv[1] === __filename) {
  try { main(); } catch (e) { console.error('[quarantine-refactor] Failed:', e && e.message ? e.message : e); process.exitCode = 1; }
}
