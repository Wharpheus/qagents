/**
 * Advanced Coding Agent for multi-language programming assistance
 * RuntimeId: AdvancedCodingAgent
 * Supports code review, optimization, debugging, and generation across multiple languages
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
  BASIC_REVIEW: 0,      // Free
  ADVANCED_ANALYSIS: 5, // Code optimization, security review
  CODE_GENERATION: 10,  // Generate new code/features
  FULL_DEBUGGING: 25    // Complete debugging assistance
};

export type CodingPayload = {
  code: string;
  language: 'javascript' | 'typescript' | 'python' | 'java' | 'cpp' | 'go' | 'rust' | 'solidity' | 'other';
  operation: 'review' | 'optimize' | 'debug' | 'generate' | 'refactor' | 'analyze';
  context?: string;
  requirements?: string[];
  userId?: string;
  model?: 'gpt4' | 'claude' | 'grok';
};

export type AgentSpec = {
  runtimeId: string;
  sourceDocx: string;
  sourceMarkdown: string;
  generatedAt: string;
  summary?: string;
};

class AdvancedCodingAgent {
  private supportedLanguages = ['javascript', 'typescript', 'python', 'java', 'cpp', 'go', 'rust', 'solidity'];
  private codePatterns = new Map<string, any>();

  constructor() {
    this.initializePatterns();
  }

  private initializePatterns() {
    // Common code quality patterns
    this.codePatterns.set('security', {
      javascript: [/eval\s*\(/, /innerHTML\s*=/, /document\.write/],
      python: [/exec\s*\(/, /eval\s*\(/, /import\s+os/],
      solidity: [/tx\.origin/, /block\.timestamp/, /selfdestruct/]
    });
  }

  private async checkTokenGating(userId: string | undefined, operation: string): Promise<boolean> {
    if (!userId) return operation === 'review'; // Allow basic review without userId

    try {
      const accessResult = await FlowomaticCoinsProcessor.validateAgentAccess(userId, operation);
      return accessResult.hasAccess;
    } catch (error) {
      console.warn('Token validation failed, allowing basic operations:', error);
      return operation === 'review';
    }
  }

  private analyzeCodeQuality(code: string, language: string): any {
    const analysis = {
      lines: code.split('\n').length,
      complexity: this.calculateComplexity(code),
      patterns: this.detectPatterns(code, language),
      suggestions: [] as string[]
    };

    // Generate suggestions based on analysis
    if (analysis.complexity > 10) {
      analysis.suggestions.push('Consider breaking down complex functions');
    }

    if (analysis.lines > 100) {
      analysis.suggestions.push('File is quite large, consider splitting into modules');
    }

    return analysis;
  }

  private calculateComplexity(code: string): number {
    let complexity = 1; // Base complexity

    // Count control structures
    const controlPatterns = [/if\s*\(/g, /for\s*\(/g, /while\s*\(/g, /case\s+/g, /catch\s*\(/g];
    controlPatterns.forEach(pattern => {
      const matches = code.match(pattern);
      if (matches) complexity += matches.length;
    });

    return complexity;
  }

  private detectPatterns(code: string, language: string): any[] {
    const patterns: any[] = [];
    const securityPatterns = this.codePatterns.get('security')?.[language] || [];

    securityPatterns.forEach((pattern: RegExp) => {
      if (pattern.test(code)) {
        patterns.push({
          type: 'security',
          pattern: pattern.source,
          severity: 'high',
          message: `Potential security issue detected: ${pattern.source}`
        });
      }
    });

    return patterns;
  }

  private optimizeCode(code: string, language: string): any {
    const optimizations = {
      suggestions: [] as string[],
      optimizedCode: code,
      improvements: [] as string[]
    };

    // Language-specific optimizations
    switch (language) {
      case 'javascript':
      case 'typescript':
        if (code.includes('var ')) {
          optimizations.suggestions.push('Replace var with let/const for better scoping');
        }
        if (code.includes('for (let i = 0; i < arr.length; i++)')) {
          optimizations.suggestions.push('Consider using for...of or array methods for better readability');
        }
        break;

      case 'python':
        if (code.includes('print(')) {
          optimizations.suggestions.push('Consider using logging instead of print for production code');
        }
        break;

      case 'solidity':
        if (code.includes('uint256')) {
          optimizations.suggestions.push('Consider using uint128 or smaller types where appropriate to save gas');
        }
        break;
    }

    return optimizations;
  }

  private debugCode(code: string, language: string): any {
    const debug = {
      issues: [] as string[],
      suggestions: [] as string[],
      fixedCode: code
    };

    // Basic syntax checking (simplified)
    switch (language) {
      case 'javascript':
      case 'typescript':
        if (code.includes('console.log(') && !code.includes('// DEBUG')) {
          debug.issues.push('Debug console.log statements found in code');
          debug.suggestions.push('Remove or comment out debug statements');
        }
        break;

      case 'python':
        if (code.includes('print(') && !code.includes('# DEBUG')) {
          debug.issues.push('Debug print statements found in code');
          debug.suggestions.push('Remove or comment out debug statements');
        }
        break;
    }

    return debug;
  }

  private generateCode(requirements: string[], language: string, context?: string): any {
    const generation = {
      code: '',
      explanation: '',
      dependencies: []
    };

    // Basic code generation based on requirements
    if (requirements.includes('function') || requirements.includes('method')) {
      switch (language) {
        case 'javascript':
          generation.code = `function exampleFunction(param) {\n  // Generated function\n  return param;\n}`;
          generation.explanation = 'Generated a basic JavaScript function';
          break;

        case 'python':
          generation.code = `def example_function(param):\n    """Generated function"""\n    return param`;
          generation.explanation = 'Generated a basic Python function';
          break;

        case 'solidity':
          generation.code = `// SPDX-License-Identifier: MIT\npragma solidity ^0.8.0;\n\ncontract Example {\n    function exampleFunction(uint256 param) public pure returns (uint256) {\n        return param;\n    }\n}`;
          generation.explanation = 'Generated a basic Solidity contract function';
          break;
      }
    }

    return generation;
  }

  async process(payload: CodingPayload): Promise<any> {
    const { code, language, operation, userId, requirements, context } = payload;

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
    if (userId && operation !== 'review') {
      try {
        await FlowomaticCoinsProcessor.processSmartContractAgentRequest(userId, operation, { codeLength: code.length, language });
      } catch (tokenError: any) {
        return SmartPayloadBuilder.error('Token Processing Failed', tokenError.message || '');
      }
    }

    // Validate language support
    if (!this.supportedLanguages.includes(language)) {
      return SmartPayloadBuilder.error('Unsupported Language', `Language "${language}" is not currently supported`);
    }

    switch (operation) {
      case 'review':
        const quality = this.analyzeCodeQuality(code, language);
        return SmartPayloadBuilder.success('Code Review Complete', quality);

      case 'optimize':
        const optimization = this.optimizeCode(code, language);
        return SmartPayloadBuilder.success('Optimization Analysis Complete', optimization);

      case 'debug':
        const debug = this.debugCode(code, language);
        return SmartPayloadBuilder.success('Debug Analysis Complete', debug);

      case 'generate':
        if (!requirements || requirements.length === 0) {
          return SmartPayloadBuilder.error('Missing Requirements', 'Code generation requires specific requirements');
        }
        const generation = this.generateCode(requirements, language, context);
        return SmartPayloadBuilder.success('Code Generation Complete', generation);

      case 'refactor':
        const refactor = {
          original: code,
          refactored: code, // In real implementation, would apply refactoring
          changes: ['Refactoring suggestions would be applied here']
        };
        return SmartPayloadBuilder.success('Refactoring Complete', refactor);

      case 'analyze':
        const analysis = {
          quality: this.analyzeCodeQuality(code, language),
          optimization: this.optimizeCode(code, language),
          debug: this.debugCode(code, language)
        };
        return SmartPayloadBuilder.success('Comprehensive Analysis Complete', analysis);

      default:
        return SmartPayloadBuilder.error('Unknown Operation', `Operation "${operation}" not supported`);
    }
  }
}

const codingAgent = new AdvancedCodingAgent();

export async function run(spec: AgentSpec, payload?: CodingPayload) {
  if (!payload) {
    return {
      ok: false,
      runtimeId: spec.runtimeId,
      error: 'Missing payload for coding assistance'
    };
  }

  try {
    const result = await codingAgent.process(payload);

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
    console.error('AdvancedCodingAgent error:', error);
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