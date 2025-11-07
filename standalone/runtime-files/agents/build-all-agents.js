#!/usr/bin/env node
/*
  build-all-agents.js — Orchestrate agent generation across sources

  Runs the following in order:
    1) staging generator:   ../../deploy/staging/generate-agents.js
    2) copilot generator:   ../copilot-agent-runtime/agents/generate-agents.js
    3) quarantine refactor: ../quarantine/refactor-quarantine.js

  Then creates:
    - AgentsIndex.json: consolidated index of generated agents with provenance/metrics
    - index.ts: barrel re-exports for all *_Agent.ts files

  Usage:
    node build-all-agents.js [--force] [--dry-run] [...quarantine_flags]

  Notes:
    - Flags are forwarded to the invoked generators/refactor script.
    - *_Agent.ts files are treated as TypeScript stubs; index.ts is for TS consumers.
*/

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
  // Convert to PascalCase and strip non-alphanumerics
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

  // Map runtimeId -> provenance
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

  // Create barrel file (TypeScript)
  const lines = [];
  lines.push('/**');
  lines.push(' * Auto-generated barrel exports for agent stubs');
  lines.push(` * GeneratedAt: ${new Date().toISOString()}`);
  lines.push(' * Do not edit manually.');
  lines.push(' */');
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

  // Run generators in parallel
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

  // Wait for all generators to complete
  await Promise.all(tasks);

  // Index
  buildIndex();

  // Emit JS stubs
  const emitter = path.join(AGENTS_DIR, 'emit-js-stubs.js')
  if (fs.existsSync(emitter)) {
    await runAsync(`node ${JSON.stringify(emitter)}`)
  }
}

if (process.argv[1] === __filename) {
  main().catch(e => { console.error('[build-all] Failed:', e && e.message ? e.message : e); process.exitCode = 1; });
}
