
// ===== QODO AI AGENT ENHANCED =====
// File: build-all-agents.js
// Capabilities: Advanced code generation with context awareness, Multi-language support (Solidity, JavaScript, Python, etc.), Real-time collaboration and pair programming
// Integration: Enhanced concept relationship mapping, Token-gated premium features, Advanced Solidity troubleshooting, Real-time metrics and monitoring
// =================================










import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CWD = __dirname;
const AGENTS_DIR = CWD;
const STAGING_GEN = path.resolve(CWD, '../../deploy/staging/generate-agents.js');
const COPILOT_GEN = path.resolve(CWD, '../copilot-agent-runtime/agents/generate-agents.js');
const QUARANTINE_REF = path.resolve(CWD, '../quarantine/refactor-quarantine.js');

const BUILD_LOG = path.join(AGENTS_DIR, 'BUILD_LOG.json');
const QUARANTINE_LOG = path.join(AGENTS_DIR, 'QUARANTINE_REFACTOR_LOG.json');
const AGENTS_INDEX = path.join(AGENTS_DIR, 'AgentsIndex.json');
const BARREL_TS = path.join(AGENTS_DIR, 'index.ts');

const argv = process.argv.slice(2);
const DRY = argv.includes('--dry-run');

function run(cmd) {
  console.log(`[build-all] ${cmd}`);
  try {
    if (DRY) {
      console.log(`[build-all] (dry-run) skipped`);
      return;
    }
    execSync(cmd, { stdio: 'inherit' });
  } catch (e) {
    console.warn(`[build-all] step failed: ${cmd}`);
  }
}

function readJsonSafe(p) {
  try { if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8')); } catch {}
  return Array.isArray(p) ? [] : null;
}

function safeName(runtimeId) {

  const parts = String(runtimeId).split(/[^a-zA-Z0-9]+/).filter(Boolean);
  let name = parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join('');
  if (!name) name = 'Agent';
  if (/^[0-9]/.test(name)) name = 'A' + name; // identifier cannot start with digit
  return name;
}

function buildIndex() {
  const files = fs.readdirSync(AGENTS_DIR).filter(f => /_Agent\.ts$/.test(f));
  const buildLog = readJsonSafe(BUILD_LOG) || [];
  const quarLog = readJsonSafe(QUARANTINE_LOG) || [];

  const prov = {};
  for (const e of buildLog) {
    if (e.runtimeId) prov[e.runtimeId] = Object.assign(prov[e.runtimeId] || {}, { stagingOrCopilot: e });
  }
  for (const e of quarLog) {
    if (e.runtimeId) prov[e.runtimeId] = Object.assign(prov[e.runtimeId] || {}, { quarantine: e });
  }

  const index = [];
  for (const file of files) {
    const runtimeId = file.replace(/_Agent\.ts$/, '');
    const entry = {
      runtimeId,
      file,
      path: `./${file}`,
      exports: ['run', 'buildPayload'],
      provenance: prov[runtimeId] || {}
    };
    index.push(entry);
  }

  if (!DRY) {
    fs.writeFileSync(AGENTS_INDEX, JSON.stringify({ generatedAt: new Date().toISOString(), count: index.length, agents: index }, null, 2) + '\n', 'utf8');
  }

  const lines = [];
  lines.push('');
  lines.push('');
  for (const e of index) {
    const name = safeName(e.runtimeId);
    const mod = e.path.replace(/\.ts$/, '');
    lines.push(`export * as ${name} from '${mod}';`);
  }

  if (!DRY) {
    fs.writeFileSync(BARREL_TS, lines.join('\n') + '\n', 'utf8');
  }

  console.log(`[build-all] Indexed ${index.length} agents.`);
}

async function runAsync(cmd) {
  console.log(`[build-all] ${cmd}`);
  try {
    if (DRY) {
      console.log(`[build-all] (dry-run) skipped`);
      return;
    }
    const { exec } = await import('child_process');
    const { promisify } = await import('util');
    const execAsync = promisify(exec);
    await execAsync(cmd, { stdio: 'inherit' });
  } catch (e) {
    console.warn(`[build-all] step failed: ${cmd}`);
  }
}

async function main() {
  const tasks = [];

  if (fs.existsSync(STAGING_GEN)) {
    tasks.push(runAsync(`node ${JSON.stringify(STAGING_GEN)} ${argv.join(' ')}`));
  } else {
    console.log('[build-all] staging generator not found, skipping');
  }

  if (fs.existsSync(COPILOT_GEN)) {
    tasks.push(runAsync(`node ${JSON.stringify(COPILOT_GEN)} ${argv.join(' ')}`));
  } else {
    console.log('[build-all] copilot generator not found, skipping');
  }

  if (fs.existsSync(QUARANTINE_REF)) {
    tasks.push(runAsync(`node ${JSON.stringify(QUARANTINE_REF)} ${argv.join(' ')}`));
  } else {
    console.log('[build-all] quarantine refactor not found, skipping');
  }

  await Promise.all(tasks);

  buildIndex();

  const emitter = path.join(AGENTS_DIR, 'emit-js-stubs.js')
  if (fs.existsSync(emitter)) {
    await runAsync(`node ${JSON.stringify(emitter)}`)
  }
}

if (process.argv[1] === __filename) {
  main().catch(e => { console.error('[build-all] Failed:', e && e.message ? e.message : e); process.exitCode = 1; });
}
