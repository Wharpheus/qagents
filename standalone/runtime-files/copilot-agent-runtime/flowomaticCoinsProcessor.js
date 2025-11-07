// flowomaticCoinsProcessor.js — hardened replacement

import dotenv from 'dotenv';
dotenv.config();
import axios from 'axios';
import fs from 'fs';

const CONFIG = {
  REQUIRED_ENV_VARS: [
    'FLOWOMATIC_API_KEY',
    'FLOWOMATIC_API_URL',
    'FLOWOMATIC_DEFAULT_USER_ID',
    'FLOWOMATIC_USER_ID_ALIAS',
    'FLOWOMATIC_USER_EMAIL'
  ],
  ECONOMICAL_WINDOW_MS: 60 * 60 * 1000,
  BUDGET_LIMIT: 10000,
  BUDGET_RESET_INTERVAL_MS: 24 * 60 * 60 * 1000,
  QUEUE_EXPIRY_MS: 6 * 60 * 60 * 1000,
  PATTERNS: {
    transaction: /\b(transaction|transfer|exchange|spend|earn|redeem)\b/i,
    gamification: /\b(gamify|reward|level|badge|achievement|progress)\b/i,
    wallet: /\b(wallet|balance|account|deposit|withdraw)\b/i
  },
  ENTITY_REGEX: /\b(coin|user|reward|level|wallet|balance|transaction)\b/gi,
  STATE_FILE: './flowomatic_state.json', // persistence opt‑in
  ENABLE_STATE_PERSISTENCE: false
};

// state vars
let issuanceLog = {};
let analyticsLog = [];
let BUDGET_POOL = CONFIG.BUDGET_LIMIT;
let lastBudgetReset = Date.now();
let delayedQueue = [];
const errorLog = [];

// load persisted budget state if enabled
if (CONFIG.ENABLE_STATE_PERSISTENCE && fs.existsSync(CONFIG.STATE_FILE)) {
  try {
    const state = JSON.parse(fs.readFileSync(CONFIG.STATE_FILE, 'utf8'));
    BUDGET_POOL = state.BUDGET_POOL;
    lastBudgetReset = state.lastBudgetReset;
  } catch { /* ignore */ }
}

function persistState() {
  if (!CONFIG.ENABLE_STATE_PERSISTENCE) return;
  fs.writeFileSync(CONFIG.STATE_FILE, JSON.stringify({
    BUDGET_POOL,
    lastBudgetReset
  }), 'utf8');
}

function resetBudgetIfNeeded() {
  const now = Date.now();
  if (now - lastBudgetReset > CONFIG.BUDGET_RESET_INTERVAL_MS) {
    BUDGET_POOL = CONFIG.BUDGET_LIMIT;
    lastBudgetReset = now;
    persistState();
  }
}

class FlowomaticError extends Error {
  constructor({ type = 'FlowomaticError', message, context = {}, originalError = null, troubleshooting = '' }) {
    super(message);
    this.name = type;
    this.context = context;
    this.originalError = originalError;
    this.troubleshooting = troubleshooting;
    if (originalError?.stack) this.stack = originalError.stack;
  }
}

async function withRetry(fn, { retries = 2, delayMs = 500 } = {}) {
  let lastErr;
  for (let i = 0; i <= retries; i++) {
    try { return await fn(); }
    catch (err) { lastErr = err; if (i < retries) await new Promise(r => setTimeout(r, delayMs)); }
  }
  throw lastErr;
}

export class FlowomaticCoinsProcessor {
  static logEvent(type, detail) {
    const stamp = new Date().toISOString();
    console.info(`[${stamp}][${type}]`, detail);
  }

  static parseFlowomaticIntent(intent) {
    const parsed = {
      type: 'flowomatic-coins',
      action: 'unknown',
      entities: [],
      rewards: [],
      walletOps: []
    };
    for (const [type, pattern] of Object.entries(CONFIG.PATTERNS)) {
      if (pattern.test(intent)) { parsed.action = type; break; }
    }
    const entityMatches = intent.match(CONFIG.ENTITY_REGEX);
    if (entityMatches) parsed.entities = [...new Set(entityMatches.map(e => e.toLowerCase()))];
    return parsed;
  }

  static generateFlowomaticPayload(parsedIntent, options = {}) {
    const payload = {
      flowomaticAction: parsedIntent.action,
      rewardOps: parsedIntent.rewards,
      walletOps: parsedIntent.walletOps,
      implementationScope: options.scope || 'module',
      intelligenceMode: 'flowomatic-coins-enhanced'
    };
    if (parsedIntent.entities?.length) payload.entities = parsedIntent.entities;
    return payload;
  }

  static enhanceWithFlowomaticContext(basePayload, flowomaticContext) {
    return {
      ...basePayload,
      flowomaticIntelligence: {
        actionType: flowomaticContext.action,
        involvedEntities: flowomaticContext.entities,
        rewardOps: flowomaticContext.rewards,
        walletOps: flowomaticContext.walletOps
      },
      enhancedFeatures: [
        'transactional-logic',
        'gamification-rewards',
        'wallet-management',
        'user-balance-tracking'
      ]
    };
  }

  static async validateUserIds(possibleIds = null) {
    const token = process.env.FLOWOMATIC_API_KEY;
    const url = process.env.FLOWOMATIC_API_URL;
    const ids = possibleIds || [
      process.env.FLOWOMATIC_DEFAULT_USER_ID,
      process.env.FLOWOMATIC_USER_ID_ALIAS,
      process.env.FLOWOMATIC_USER_EMAIL
    ];
    const results = [];
    for (let id of ids) {
      try {
        const res = await withRetry(() =>
          axios.post(`${url}?type=random_tips`, {
            topic: 'validation test',
            voice: 'friendly',
            language: 'English',
            user_id: id
          }, {
            headers: { 'access-token': token, 'Content-Type': 'application/json' },
            timeout: 8000,
            validateStatus: s => s < 500
          })
        );
        this.logEvent('validateUserIds:success', { id, status: res.data.status });
        results.push({ id, status: res.data.status, success: true });
      } catch (err) {
        const errorData = err.response?.data || err.message;
        this.logEvent('validateUserIds:error', { id, error: errorData });
        results.push({ id, error: errorData, success: false });
      }
    }
    return results;
  }

  static async issueCoins(userId, amount, metadata = {}) {
    resetBudgetIfNeeded();
    const token = process.env.FLOWOMATIC_API_KEY;
    const url = process.env.FLOWOMATIC_API_URL;

    if (!userId || !amount) {
      const err = new FlowomaticError({
        type: 'FlowomaticCoinIssuanceError',
        message: 'userId and amount are required for coin issuance',
        context: { userId, amount },
        troubleshooting: 'Provide both userId and amount.'
      });
      errorLog.push(err);
      throw err;
    }

    if (BUDGET_POOL < amount) {
      const err = new FlowomaticError({
        type: 'FlowomaticBudgetExceeded',
        message: `Budget exceeded: Only ${BUDGET_POOL} coins left, tried to issue ${amount}.`,
        context: { userId, amount, BUDGET_POOL },
        troubleshooting: 'Wait for budget reset or reduce issuance amount.'
      });
      errorLog.push(err);
      analyticsLog.push({ event: 'budget_exceeded', userId, amount, BUDGET_POOL, time: Date.now() });
      return { success: false, error: err.message, flowomaticError: err };
    }

    return withRetry(async () => {
      const res = await axios.post(`${url}/issue`, {
        user_id: userId,
        amount,
        metadata
      }, {
        headers: { 'access-token': token, 'Content-Type': 'application/json' },
        timeout: 10000
      });
      BUDGET_POOL -= amount;
      issuanceLog[userId] = (issuanceLog[userId] || 0) + amount;
      persistState();
      this.logEvent('issueCoins:success', { userId, amount, remainingBudget: BUDGET_POOL });
      return { success: true, data: res.data };
    });
  }

  // Enhanced token gating for agent operations
  static TOKEN_THRESHOLDS = {
    REVIEW: 0,      // Free
    OPTIMIZE: 5,    // Code optimization
    DEBUG: 10,      // Debugging assistance
    GENERATE: 15,   // Code generation
    REFACTOR: 20,   // Refactoring
    ANALYZE: 25     // Comprehensive analysis
  };

  static async checkTokenBalance(userId) {
    const token = process.env.FLOWOMATIC_API_KEY;
    const url = process.env.FLOWOMATIC_API_URL;

    if (!userId) {
      throw new FlowomaticError({
        type: 'FlowomaticBalanceCheckError',
        message: 'userId is required for balance check',
        context: { userId },
        troubleshooting: 'Provide a valid userId.'
      });
    }

    try {
      const res = await withRetry(() =>
        axios.get(`${url}/balance/${userId}`, {
          headers: { 'access-token': token },
          timeout: 5000
        })
      );

      const balance = res.data?.balance || 0;
      this.logEvent('checkTokenBalance:success', { userId, balance });
      return { success: true, balance };
    } catch (err) {
      const errorData = err.response?.data || err.message;
      this.logEvent('checkTokenBalance:error', { userId, error: errorData });
      return { success: false, balance: 0, error: errorData };
    }
  }

  static async validateAgentAccess(userId, operation) {
    const threshold = this.TOKEN_THRESHOLDS[operation.toUpperCase()] || 0;

    if (threshold === 0) {
      // Free operation
      return { hasAccess: true, requiredTokens: 0, currentBalance: 0 };
    }

    const balanceResult = await this.checkTokenBalance(userId);
    if (!balanceResult.success) {
      return {
        hasAccess: false,
        requiredTokens: threshold,
        currentBalance: 0,
        error: 'Unable to check token balance'
      };
    }

    const hasAccess = balanceResult.balance >= threshold;
    return {
      hasAccess,
      requiredTokens: threshold,
      currentBalance: balanceResult.balance,
      shortfall: hasAccess ? 0 : threshold - balanceResult.balance
    };
  }

  static async deductTokensForOperation(userId, operation) {
    const accessCheck = await this.validateAgentAccess(userId, operation);

    if (!accessCheck.hasAccess) {
      throw new FlowomaticError({
        type: 'FlowomaticInsufficientTokens',
        message: `Insufficient tokens for operation "${operation}". Required: ${accessCheck.requiredTokens}, Current: ${accessCheck.currentBalance}`,
        context: { userId, operation, ...accessCheck },
        troubleshooting: 'Acquire more Flowomatic tokens or choose a free operation.'
      });
    }

    if (accessCheck.requiredTokens === 0) {
      // Free operation, no deduction needed
      return { success: true, tokensDeducted: 0 };
    }

    // Deduct tokens (assuming the API supports this, or implement via issuance of negative amount)
    try {
      const deductResult = await this.issueCoins(userId, -accessCheck.requiredTokens, {
        operation,
        type: 'agent_operation_deduction',
        timestamp: new Date().toISOString()
      });

      if (deductResult.success) {
        this.logEvent('deductTokensForOperation:success', {
          userId,
          operation,
          tokensDeducted: accessCheck.requiredTokens
        });
        return { success: true, tokensDeducted: accessCheck.requiredTokens };
      } else {
        throw new FlowomaticError({
          type: 'FlowomaticTokenDeductionError',
          message: 'Failed to deduct tokens for operation',
          context: { userId, operation, deductResult },
          troubleshooting: 'Check token balance and try again.'
        });
      }
    } catch (err) {
      errorLog.push(err);
      throw err;
    }
  }

  // Agent specific integration
  static async processSmartContractAgentRequest(userId, operation, options = {}) {
    try {
      // Validate access and deduct tokens if needed
      const tokenResult = await this.deductTokensForOperation(userId, operation);

      // Log the agent operation for analytics
      analyticsLog.push({
        event: 'coding_agent_operation',
        userId,
        operation,
        tokensDeducted: tokenResult.tokensDeducted,
        timestamp: new Date().toISOString(),
        options
      });

      return {
        success: true,
        operation,
        tokensDeducted: tokenResult.tokensDeducted,
        canProceed: true
      };
    } catch (err) {
      analyticsLog.push({
        event: 'coding_agent_operation_failed',
        userId,
        operation,
        error: err.message,
        timestamp: new Date().toISOString()
      });

      return {
        success: false,
        operation,
        error: err.message,
        canProceed: false
      };
    }
  }

  static getErrorLog() { return errorLog; }
  static getAnalyticsLog() { return analyticsLog; }
  static getIssuanceLog() { return issuanceLog; }

  // Additional methods for VS Code integration
  static async getTokenBalance(userId) {
    const result = await this.checkTokenBalance(userId);
    return result.success ? result.balance : 0;
  }

  static async getTokenUsageHistory(userId) {
    // Extract usage history from analytics log for this user
    const userTransactions = analyticsLog
      .filter(entry => entry.userId === userId && entry.event === 'coding_agent_operation')
      .map(entry => ({
        timestamp: entry.timestamp,
        operation: entry.operation,
        amount: entry.tokensDeducted || 0
      }))
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    const totalSpent = userTransactions.reduce((sum, tx) => sum + tx.amount, 0);
    const currentBalance = await this.getTokenBalance(userId);

    return {
      balance: currentBalance,
      totalSpent,
      transactions: userTransactions
    };
  }
}
