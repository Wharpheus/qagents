/**
 * MinterService
 * - Computes runtimeHash (keccak256 abi.encode(runtimeId, agentId, entropyScore, lineageURI, forensicClean))
 * - Sends mintWithRuntime(agentKey, to, amount, collateral) via ethers.js
 * - Returns txHash and runtimeHash
 */
import { ethers } from 'ethers';

export interface RuntimeCollateral {
  runtimeId: string;
  agentId: string;
  entropyScore: bigint | number; // will be coerced to BigInt
  lineageURI: string;
  forensicClean: boolean;
}

export interface MintParams {
  agentKey: string;        // bytes32 hex
  to: string;              // address
  amount: bigint;          // wei (use BigInt to avoid precision issues)
  collateral: RuntimeCollateral;
}

export interface MintResult {
  txHash: string;
  runtimeHash: string;     // 0x...
  amount: bigint;
}

export interface MinterServiceConfig {
  rpcUrl: string;
  privateKey: string;
  contractAddress: string;
}

const ABI = [
  // minimal function + event needed for mint
  "function mintWithRuntime(bytes32 agentKey, address to, uint256 amount, (string runtimeId, string agentId, uint256 entropyScore, string lineageURI, bool forensicClean) collateral)",
  "event MintedWithRuntime(address indexed to,uint256 amount,bytes32 indexed agentKey,bytes32 runtimeHash,string runtimeId,string agentId,uint256 entropyScore,string lineageURI,bool forensicClean)"
] as const;

export class MinterService {
  private provider: ethers.JsonRpcProvider;
  private wallet: ethers.Wallet;
  private contract: ethers.Contract;

  constructor(cfg: MinterServiceConfig) {
    this.provider = new ethers.JsonRpcProvider(cfg.rpcUrl);
    this.wallet = new ethers.Wallet(cfg.privateKey, this.provider);
    this.contract = new ethers.Contract(cfg.contractAddress, ABI, this.wallet);
  }

  /**
   * Computes the same runtime hash as SOVCLINECoin.computeRuntimeHash
   */
  computeRuntimeHash(c: RuntimeCollateral): string {
    const coder = ethers.AbiCoder.defaultAbiCoder();
    const encoded = coder.encode(
      ['string', 'string', 'uint256', 'string', 'bool'],
      [c.runtimeId, c.agentId, BigInt(c.entropyScore as any), c.lineageURI, c.forensicClean]
    );
    return ethers.keccak256(encoded);
  }

  /**
   * Sends the mint transaction and returns tx hash + runtime hash.
   * Throws if the contract reverts; caller should map the revert to HTTP status.
   */
  async mint(p: MintParams): Promise<MintResult> {
    const collateralTuple = [
      p.collateral.runtimeId,
      p.collateral.agentId,
      BigInt(p.collateral.entropyScore as any),
      p.collateral.lineageURI,
      p.collateral.forensicClean
    ];

    const tx = await this.contract.mintWithRuntime(
      p.agentKey,
      p.to,
      p.amount,
      collateralTuple
    );

    const receipt = await tx.wait();
    const runtimeHash = this.computeRuntimeHash(p.collateral);

    return {
      txHash: receipt?.hash || tx.hash,
      runtimeHash,
      amount: p.amount
    };
  }
}