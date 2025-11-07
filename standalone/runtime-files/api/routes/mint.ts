/**
 * POST /mint
 * - Auth: bearer token OR agentKey header
 * - Body validation: zod
 * - Calls MinterService to invoke TokenContract.mintWithRuntime
 * - Maps smart contract reverts to HTTP status codes
 * - Persists tx + runtimeHash + collateral via Prisma repository
 */
import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth.js';
import { MinterService, MintResult } from '../../services/MinterService.js';
import { MintRepository } from '../../repositories/MintRepository.js';

export const mintRouter = Router();

// ----- zod schema (mirrors SOVCLINECoin.RuntimeCollateral) -----
const runtimeCollateralSchema = z.object({
  runtimeId: z.string().min(1),
  agentId: z.string().min(1),
  entropyScore: z.coerce.bigint().or(z.coerce.number().int().nonnegative()),
  lineageURI: z.string().min(1),
  forensicClean: z.boolean()
});

const mintRequestSchema = z.object({
  agentKey: z.string().regex(/^0x[0-9a-fA-F]{64}$/, 'agentKey must be 32-byte hex (0x...)'),
  to: z.string().regex(/^0x[0-9a-fA-F]{40}$/, 'to must be an EVM address'),
  amount: z.union([z.coerce.bigint(), z.coerce.string().min(1), z.coerce.number().int().positive()]),
  collateral: runtimeCollateralSchema
});

type MintRequestDTO = z.infer<typeof mintRequestSchema>;

// ----- helpers -----
function normalizeAmount(amount: MintRequestDTO['amount']): bigint {
  if (typeof amount === 'bigint') return amount;
  if (typeof amount === 'number') return BigInt(amount);
  // string
  return BigInt(amount);
}

function mapRevertToHttp(reason: string | undefined) {
  // Known custom errors from SOVCLINECoin.sol
  if (!reason) return { status: 422, code: 'CONTRACT_REVERT', message: 'Contract reverted' };

  const table: Record<string, { status: number; code: string; message: string }> = {
    NotMinter: { status: 403, code: 'NOT_MINTER', message: 'Caller is not an authorized minter' },
    AgentNotCoinBacked: { status: 403, code: 'AGENT_NOT_COIN_BACKED', message: 'Agent is not coin-backed' },
    BadParams: { status: 400, code: 'BAD_PARAMS', message: 'Invalid mint parameters' },
    InsufficientBalance: { status: 422, code: 'INSUFFICIENT_BALANCE', message: 'Insufficient balance' },
    AllowanceLow: { status: 422, code: 'ALLOWANCE_LOW', message: 'Allowance too low' },
    ZeroTo: { status: 400, code: 'ZERO_TO', message: 'Transfer to zero address' }
  };

  const entry = table[reason];
  if (entry) return entry;
  // Fallback: generic 422
  return { status: 422, code: 'CONTRACT_REVERT', message: reason };
}

// ----- route -----
mintRouter.post(
  '/mint',
  authMiddleware,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validate request body
      const parsed = mintRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        const issues = parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`);
        return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid request body', details: issues } });
      }
      const dto = parsed.data;

      // Initialize service + repository
      const service = new MinterService({
        rpcUrl: process.env.RPC_URL || 'http://localhost:8545',
        privateKey: process.env.PRIVATE_KEY || '',
        contractAddress: process.env.TOKEN_CONTRACT_ADDRESS || '',
      });
      const repo = new MintRepository();

      // Execute mint
      let result: MintResult;
      try {
        result = await service.mint({
          agentKey: dto.agentKey,
          to: dto.to,
          amount: normalizeAmount(dto.amount),
          collateral: dto.collateral
        });
      } catch (e: any) {
        // Ethers reverts often include reason in e.shortMessage or e.info.error
        const reason =
          e?.reason ||
          e?.shortMessage ||
          e?.errorName ||
          e?.info?.error?.data?.message ||
          e?.info?.error?.message ||
          e?.message;

        const mapped = mapRevertToHttp(extractReasonLabel(reason));
        return res.status(mapped.status).json({ error: { code: mapped.code, message: mapped.message } });
      }

      // Persist to DB
      await repo.create({
        txHash: result.txHash,
        runtimeHash: result.runtimeHash,
        agentKey: dto.agentKey,
        to: dto.to,
        amount: result.amount.toString(),
        collateral: dto.collateral
      });

      // HTTP 201 Created
      return res.status(201).json({
        txHash: result.txHash,
        runtimeHash: result.runtimeHash
      });
    } catch (err) {
      next(err);
    }
  }
);

// Extract a concise revert reason label, e.g. "execution reverted: NotMinter" -> "NotMinter"
function extractReasonLabel(reason?: string): string | undefined {
  if (!reason) return undefined;
  const match = reason.match(/reverted(?: with reason string)?:?\s*("?)([A-Za-z0-9_]+)\1/i);
  if (match && match[2]) return match[2];
  // Ethers v6 sometimes gives "VM Exception while processing transaction: reverted with custom error 'NotMinter()'"
  const custom = reason.match(/custom error ['"]?([A-Za-z0-9_]+)\(?/i);
  if (custom && custom[1]) return custom[1];
  return reason;
}