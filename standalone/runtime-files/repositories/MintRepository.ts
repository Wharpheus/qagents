/**
 * MintRepository
 * - Persists mint outcome to PostgreSQL via Prisma
 */
import { prisma } from '../prisma/client.js';
import { RuntimeCollateral } from '../services/MinterService.js';

export interface MintRecordCreate {
  txHash: string;
  runtimeHash: string;
  agentKey: string;
  to: string;
  amount: string; // store as string (NUMERIC in DB)
  collateral: RuntimeCollateral;
}

export class MintRepository {
  async create(data: MintRecordCreate) {
    return prisma.mintRecord.create({
      data: {
        txHash: data.txHash,
        runtimeHash: data.runtimeHash,
        agentKey: data.agentKey,
        to: data.to,
        amount: data.amount,
        collateral: data.collateral as any
      }
    });
  }

  async findByTxHash(txHash: string) {
    return prisma.mintRecord.findUnique({ where: { txHash } });
  }
}