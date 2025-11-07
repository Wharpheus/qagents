// /home/wharpheus/tools/qagents/standalone/runtime-files/api/__tests__/mint.spec.ts
// TypeScript tests for POST /mint covering 201, 400, 401/403, 422, 500.
// - Uses Node's built-in test runner (node:test) and fetch (Node 18+).
// - Stubs service/repository via prototype overrides to avoid chain/DB.
// - Includes tool-agnostic scenario list and validation commands as comments.
//
// Tool-agnostic scenarios (can be ported to any framework):
//  1) 201 Created (happy path)
//     - Given valid Authorization and valid body
//     - When POST /mint
//     - Then 201 with { txHash, runtimeHash } and repository receives persisted record
//  2) 400 Validation error
//     - Given Authorization and invalid body (e.g., bad "to" or "amount")
//     - When POST /mint
//     - Then 400 with error.code === "VALIDATION_ERROR" and details
//  3) 401 Unauthorized
//     - Given no Authorization and no x-agent-key
//     - When POST /mint
//     - Then 401 with error.code === "UNAUTHORIZED"
//  4) 403 Forbidden (contract revert mapped: NotMinter / AgentNotCoinBacked)
//     - Given Authorization and valid body
//     - And MinterService.mint throws "execution reverted: NotMinter"
//     - Then 403 with error.code === "NOT_MINTER"
//  5) 422 Contract revert (unknown/custom reason)
//     - Given Authorization and valid body
//     - And MinterService.mint throws "execution reverted: SomeCustomReason"
//     - Then 422 with error.code === "CONTRACT_REVERT"
//  6) 500 Internal error
//     - Given Authorization and valid body
//     - And MintRepository.create throws
//     - Then 500 with error.code === "INTERNAL_ERROR"
//
// Spec validation (run outside tests):
//  - Redocly OpenAPI CLI:
//      npx @redocly/cli lint standalone/runtime-files/api/openapi.yaml
//  - Schemathesis (fuzz / property tests):
//      schemathesis run standalone/runtime-files/api/openapi.yaml --base-url=http://localhost:3000 --checks=all
//
// Note: Set API_TOKEN env for bearer auth before running tests if desired.
// These tests set API_TOKEN to a known value at runtime.

import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../server.js';
import { ethers } from 'ethers';
import { MinterService } from '../../services/MinterService.js';
import { MintRepository } from '../../repositories/MintRepository.js';

// Helpers
const hex32 = (ch = 'a') => '0x' + ch.repeat(64);
const addr = '0x' + '1'.repeat(40);

function computeRuntimeHash(c: {
  runtimeId: string; agentId: string; entropyScore: bigint | number; lineageURI: string; forensicClean: boolean;
}) {
  const coder = ethers.AbiCoder.defaultAbiCoder();
  const encoded = coder.encode(
    ['string', 'string', 'uint256', 'string', 'bool'],
    [c.runtimeId, c.agentId, BigInt(c.entropyScore as any), c.lineageURI, c.forensicClean]
  );
  return ethers.keccak256(encoded);
}

type PersistSpy = { calls: any[] };

let server: http.Server;
let baseURL: string;
let originalMint: typeof MinterService.prototype.mint;
let originalCreate: typeof MintRepository.prototype.create;
let persistSpy: PersistSpy = { calls: [] };

// Common valid payload
const validBody = {
  agentKey: hex32('a'),
  to: addr,
  amount: '1000000000000000000',
  collateral: {
    runtimeId: 'runtime-123',
    agentId: 'agent-42',
    entropyScore: 987,
    lineageURI: 'ipfs://bafy...',
    forensicClean: true
  }
};

before(async () => {
  // Env used by auth and service bootstrap (service will be stubbed)
  process.env.API_TOKEN = 'test-token';
  process.env.RPC_URL = 'http://localhost:8545';
  process.env.PRIVATE_KEY = hex32('b'); // not used due to stubbing
  process.env.TOKEN_CONTRACT_ADDRESS = addr;

  // Start app on ephemeral port
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const address = server.address();
      assert.ok(address && typeof address === 'object');
      baseURL = `http://127.0.0.1:${address.port}`;
      resolve();
    });
  });

  // Save originals
  originalMint = MinterService.prototype.mint;
  originalCreate = MintRepository.prototype.create;

  // Default stubs (can be overridden per-test)
  MinterService.prototype.mint = async function (p) {
    const rh = computeRuntimeHash(validBody.collateral);
    return {
      txHash: hex32('c'),
      runtimeHash: rh,
      amount: BigInt(p.amount),
    };
  };

  MintRepository.prototype.create = async function (data) {
    persistSpy.calls.push(data);
    return { id: 'rec_1', ...data, createdAt: new Date().toISOString() } as any;
  };
});

after(async () => {
  // Restore originals
  MinterService.prototype.mint = originalMint;
  MintRepository.prototype.create = originalCreate;

  await new Promise<void>((resolve) => server.close(() => resolve()));
});

// Lightweight JSON fetch wrapper
async function postMint(body: any, auth?: { bearer?: string; agentKey?: string }) {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (auth?.bearer) headers['authorization'] = `Bearer ${auth.bearer}`;
  if (auth?.agentKey) headers['x-agent-key'] = auth.agentKey;
  const res = await fetch(`${baseURL}/mint`, { method: 'POST', headers, body: JSON.stringify(body) });
  let json: any = null;
  try { json = await res.json(); } catch { /* ignore */ }
  return { status: res.status, body: json };
}

// 1) 201 Created (happy path)
test('POST /mint -> 201 Created (happy path)', async () => {
  persistSpy.calls = [];

  // Ensure service stub returns runtimeHash matching body
  const expectedRuntimeHash = computeRuntimeHash(validBody.collateral);
  MinterService.prototype.mint = async function (p) {
    return { txHash: hex32('d'), runtimeHash: expectedRuntimeHash, amount: BigInt(p.amount) };
  };

  const { status, body } = await postMint(validBody, { bearer: 'test-token' });
  assert.equal(status, 201);
  assert.ok(body?.txHash);
  assert.equal(body?.runtimeHash, expectedRuntimeHash);

  // Repository persisted record
  assert.equal(persistSpy.calls.length, 1);
  const saved = persistSpy.calls[0];
  assert.equal(saved.txHash, body.txHash);
  assert.equal(saved.runtimeHash, expectedRuntimeHash);
  assert.equal(saved.agentKey, validBody.agentKey);
  assert.equal(saved.to, validBody.to);
  assert.equal(saved.amount, String(BigInt(validBody.amount)));
  assert.deepEqual(saved.collateral, validBody.collateral);
});

// 2) 400 Validation error
test('POST /mint -> 400 when validation fails', async () => {
  const badBody = {
    ...validBody,
    to: '0xNOTANADDRESS',
    amount: 'not-a-number'
  };
  const { status, body } = await postMint(badBody, { bearer: 'test-token' });
  assert.equal(status, 400);
  assert.equal(body?.error?.code, 'VALIDATION_ERROR');
  assert.ok(Array.isArray(body?.error?.details));
  assert.ok(body.error.details.some((s: string) => s.includes('to')));
});

// 3) 401 Unauthorized
test('POST /mint -> 401 when missing auth', async () => {
  const { status, body } = await postMint(validBody);
  assert.equal(status, 401);
  assert.equal(body?.error?.code, 'UNAUTHORIZED');
});

// 4) 403 Forbidden (revert NotMinter)
test('POST /mint -> 403 when contract reverts NotMinter', async () => {
  MinterService.prototype.mint = async function () {
    throw new Error('execution reverted: NotMinter');
  };

  const { status, body } = await postMint(validBody, { bearer: 'test-token' });
  assert.equal(status, 403);
  assert.equal(body?.error?.code, 'NOT_MINTER');
});

// 5) 422 Contract revert (unknown/custom reason)
test('POST /mint -> 422 when contract reverts with unknown reason', async () => {
  MinterService.prototype.mint = async function () {
    throw new Error('execution reverted: SomeCustomReason');
  };

  const { status, body } = await postMint(validBody, { bearer: 'test-token' });
  assert.equal(status, 422);
  assert.equal(body?.error?.code, 'CONTRACT_REVERT');
});

// 6) 500 Internal error (repository failure)
test('POST /mint -> 500 when repository fails', async () => {
  // Restore happy-path mint
  MinterService.prototype.mint = async function (p) {
    return { txHash: hex32('e'), runtimeHash: computeRuntimeHash(validBody.collateral), amount: BigInt(p.amount) };
  };
  // Force repo error
  MintRepository.prototype.create = async function () {
    throw new Error('DB down');
  };

  const { status, body } = await postMint(validBody, { bearer: 'test-token' });
  assert.equal(status, 500);
  assert.equal(body?.error?.code, 'INTERNAL_ERROR');
});

// 7) Auth via x-agent-key (alternate gate) -> 201 Created
test('POST /mint -> 201 with x-agent-key auth (no bearer)', async () => {
  // Restore repo stub to succeed
  MintRepository.prototype.create = async function (data) {
    persistSpy.calls.push(data);
    return { id: 'rec_2', ...data, createdAt: new Date().toISOString() } as any;
  };
  persistSpy.calls = [];

  MinterService.prototype.mint = async function (p) {
    return { txHash: hex32('f'), runtimeHash: computeRuntimeHash(validBody.collateral), amount: BigInt(p.amount) };
  };

  const { status, body } = await postMint(validBody, { agentKey: hex32('a') });
  assert.equal(status, 201);
  assert.ok(body?.txHash);
  assert.ok(body?.runtimeHash);
  assert.equal(persistSpy.calls.length, 1);
});