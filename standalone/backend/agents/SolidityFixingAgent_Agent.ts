/**
 * Specialized Solidity Fixing Agent
 * RuntimeId: SolidityFixingAgent
 * Automated bug fixes, security improvements, and code optimization for Solidity contracts
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-var-requires */
// @ts-ignore
import SmartPayloadBuilder from '../utils.js';
// @ts-ignore
import eventBus from '../eventBus.js';
// @ts-ignore
import { FlowomaticCoinsProcessor } from '../copilot-agent-runtime/flowomaticCoinsProcessor.js';

const TOKEN_THRESHOLDS = {
  BASIC_FIX: 0,        // Free basic fixes
  SECURITY_FIX: 10,    // Critical security fixes
  OPTIMIZATION: 15,    // Gas and performance optimization
  COMPREHENSIVE: 30    // Full code overhaul
};

export type SolidityFixPayload = {
  contractCode: string;
  contractName?: string;
  issues?: string[]; // Known issues to fix
  priorities?: ('security' | 'gas' | 'logic' | 'style')[];
  userId?: string;
  operation: 'fix' | 'audit-fix' | 'optimize' | 'refactor';
  autoApply?: boolean; // Whether to automatically apply fixes
  model?: 'gpt4' | 'claude' | 'grok';
};

export type AgentSpec = {
  runtimeId: string;
  sourceDocx: string;
  sourceMarkdown: string;
  generatedAt: string;
  summary?: string;
};

class SolidityFixingAgent {
  private securityPatterns = {
    reentrancy: [/\.call\s*\(/g, /\.send\s*\(/g, /\.transfer\s*\(/g],
    accessControl: [/public\s+function/g, /external\s+function/g],
    integerOverflow: [/uint\d*\s*[\+\-\*\/]/g],
    uncheckedCalls: [/\.call\s*\{/g]
  };

  private fixTemplates = {
    reentrancyGuard: `
    modifier nonReentrant() {
        require(!_locked, "ReentrancyGuard: reentrant call");
        _locked = true;
        _;
        _locked = false;
    }

    bool private _locked;
    `,

    safeTransfer: `
    function safeTransfer(address to, uint256 amount) internal {
        (bool success, ) = to.call{value: amount}("");
        require(success, "Transfer failed");
    }
    `,

    accessControl: `
    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }
    `
  };

  constructor() {
    // Initialize fixing patterns
  }

  private async checkTokenGating(userId: string, operation: string): Promise<boolean> {
    if (!userId) return operation === 'fix'; // Allow basic fixes without userId

    try {
      const accessResult = await FlowomaticCoinsProcessor.validateAgentAccess(userId, operation);
      return accessResult.hasAccess;
    } catch (error) {
      console.warn('Token validation failed, allowing basic operations:', error);
      return operation === 'fix';
    }
  }

  private detectIssues(code: string): any[] {
    const issues = [] as any[];

    // Security issues
    if (code.includes('.call(') && !code.includes('nonReentrant')) {
      issues.push({
        type: 'security',
        severity: 'high',
        issue: 'Potential reentrancy vulnerability',
        location: 'External calls without reentrancy guard',
        fix: 'Add nonReentrant modifier to functions making external calls'
      });
    }

    if (code.includes('public function') && !code.includes('onlyOwner') && !code.includes('require(')) {
      issues.push({
        type: 'security',
        severity: 'medium',
        issue: 'Missing access control',
        location: 'Public functions without authorization',
        fix: 'Add onlyOwner modifier or require statements for access control'
      });
    }

    // Gas optimization issues
    if (code.includes('uint256') && code.includes('storage') && code.includes('public')) {
      issues.push({
        type: 'gas',
        severity: 'low',
        issue: 'Inefficient storage variable type',
        location: 'uint256 storage variables',
        fix: 'Consider using uint128 or smaller types where appropriate'
      });
    }

    // Logic issues
    if (code.includes('require(') && code.includes('== 0') && code.includes('balance')) {
      issues.push({
        type: 'logic',
        severity: 'medium',
        issue: 'Potential zero balance check',
        location: 'Balance validation',
        fix: 'Ensure proper balance checks before transfers'
      });
    }

    return issues;
  }

  private applyFixes(code: string, issues: any[], autoApply: boolean = false): any {
    let fixedCode = code;
    const appliedFixes = [] as string[];
    const suggestions = [] as string[];

    issues.forEach((issue, index) => {
      if (autoApply && issue.severity === 'high') {
        // Apply critical fixes automatically
        switch (issue.issue) {
          case 'Potential reentrancy vulnerability':
            if (!fixedCode.includes('nonReentrant')) {
              // Add reentrancy guard
              fixedCode = fixedCode.replace(
                /(contract\s+\w+\s*\{)/,
                `$1\n${this.fixTemplates.reentrancyGuard}`
              );
              appliedFixes.push('Added reentrancy guard');
            }
            break;

          case 'Missing access control':
            if (!fixedCode.includes('onlyOwner')) {
              // Add owner modifier
              fixedCode = fixedCode.replace(
                /(contract\s+\w+\s*\{)/,
                `$1\n    address public owner;\n    ${this.fixTemplates.accessControl}`
              );
              appliedFixes.push('Added access control modifier');
            }
            break;
        }
      } else {
        suggestions.push(`${index + 1}. ${issue.fix}`);
      }
    });

    return {
      originalCode: code,
      fixedCode,
      appliedFixes,
      suggestions,
      issuesFound: issues.length
    };
  }

  private optimizeGas(code: string): any {
    const optimizations = {
      suggestions: [] as string[],
      optimizedCode: code,
      gasSavings: {} as any
    };

    // Storage optimizations
    if (code.includes('uint256') && code.includes('public')) {
      optimizations.suggestions.push('Use uint128 or uint64 for smaller numbers to reduce storage costs');
      optimizations.gasSavings.storage = '~20-50% storage gas savings';
    }

    // Function optimizations
    if (code.includes('view') && code.includes('returns')) {
      optimizations.suggestions.push('Ensure view functions are truly read-only to avoid unnecessary gas costs');
    }

    // Loop optimizations
    if (code.includes('for(') || code.includes('while(')) {
      optimizations.suggestions.push('Consider caching array length in loops to save gas');
      optimizations.gasSavings.loops = '~15% gas savings in loops';
    }

    // Event optimizations
    if (!code.includes('event') && code.includes('emit')) {
      optimizations.suggestions.push('Define events for important state changes to enable off-chain monitoring');
    }

    return optimizations;
  }

  private refactorCode(code: string): any {
    const refactor = {
      suggestions: [] as string[],
      refactoredCode: code,
      improvements: [] as string[]
    };

    // Code structure improvements
    const lines = code.split('\n');
    if (lines.length > 50) {
      refactor.suggestions.push('Consider splitting large contracts into multiple files');
      refactor.improvements.push('Improved maintainability');
    }

    // Naming conventions
    if (code.includes('function ') && !code.includes('function _')) {
      refactor.suggestions.push('Use underscore prefix for private functions');
    }

    // Constant usage
    if (code.includes('uint256') && code.includes(' = ') && !code.includes('constant')) {
      refactor.suggestions.push('Use constant/immutable for values that don\'t change');
      refactor.improvements.push('Reduced gas costs for repeated reads');
    }

    return refactor;
  }

  async process(payload: SolidityFixPayload): Promise<any> {
    const { contractCode, operation, userId, autoApply, priorities } = payload;

    // Validate token gating
    const hasAccess = await this.checkTokenGating(userId || '', operation);
    if (!hasAccess) {
      const accessCheck = userId ? await FlowomaticCoinsProcessor.validateAgentAccess(userId, operation) : null;
      const errorMsg = accessCheck
        ? `Insufficient tokens for operation "${operation}". Required: ${accessCheck.requiredTokens}, Current: ${accessCheck.currentBalance}`
        : `Premium operation "${operation}" requires Flowomatic token validation.`;
      return SmartPayloadBuilder.error('Access Denied', errorMsg);
    }

    // Process token deduction for premium operations
    if (userId && operation !== 'fix') {
      try {
        await FlowomaticCoinsProcessor.processSmartContractAgentRequest(userId, operation, { contractLength: contractCode.length });
      } catch (tokenError: any) {
        return SmartPayloadBuilder.error('Token Processing Failed', tokenError.message || '');
      }
    }

    // Detect issues
    const issues = this.detectIssues(contractCode);
    const filteredIssues = priorities
      ? issues.filter(issue => priorities.includes(issue.type))
      : issues;

    switch (operation) {
      case 'fix':
        const fixes = this.applyFixes(contractCode, filteredIssues, autoApply);
        return SmartPayloadBuilder.success('Fixes Applied', fixes);

      case 'audit-fix':
        // Focus on security fixes
        const securityIssues = filteredIssues.filter(issue => issue.type === 'security');
        const securityFixes = this.applyFixes(contractCode, securityIssues, autoApply);
        return SmartPayloadBuilder.success('Security Audit & Fixes Complete', {
          ...securityFixes,
          auditSummary: `${securityIssues.length} security issues found`
        });

      case 'optimize':
        const optimization = this.optimizeGas(contractCode);
        return SmartPayloadBuilder.success('Gas Optimization Complete', optimization);

      case 'refactor':
        const refactor = this.refactorCode(contractCode);
        return SmartPayloadBuilder.success('Refactoring Complete', refactor);

      default:
        return SmartPayloadBuilder.error('Unknown Operation', `Operation "${operation}" not supported`);
    }
  }
}

const fixingAgent = new SolidityFixingAgent();

export async function run(spec: AgentSpec, payload?: SolidityFixPayload) {
  if (!payload) {
    return {
      ok: false,
      runtimeId: spec.runtimeId,
      error: 'Missing payload for Solidity fixing'
    };
  }

  try {
    const result = await fixingAgent.process(payload);

    // Emit events for dashboard tracking
    eventBus.emit('agent:executed', {
      agentId: spec.runtimeId,
      operation: payload.operation,
      success: result.ok,
      userId: payload.userId
    });

    return {
      ok: result.ok,
      runtimeId: spec.runtimeId,
      result: result.data || result.error,
      summary: spec.summary
    };
  } catch (error: any) {
    console.error('SolidityFixingAgent error:', error);
    return {
      ok: false,
      runtimeId: spec.runtimeId,
      error: error.message || 'Unknown error occurred'
    };
  }
}

// Optional helper
export function buildPayload(input: Record<string, unknown>) {
  return { ...input };
}