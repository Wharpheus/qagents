export declare class FlowomaticCoinsProcessor {
  static logEvent(type: string, detail: any): void;
  static parseFlowomaticIntent(intent: string): {
    type: string;
    action: string;
    entities: string[];
    rewards: any[];
    walletOps: any[];
  };
  static generateFlowomaticPayload(parsedIntent: any, options?: any): any;
  static enhanceWithFlowomaticContext(basePayload: any, flowomaticContext: any): any;
  static validateUserIds(possibleIds?: string[]): Promise<any[]>;
  static issueCoins(userId: string, amount: number, metadata?: any): Promise<any>;
  static TOKEN_THRESHOLDS: { [key: string]: number };
  static checkTokenBalance(userId: string): Promise<{ success: boolean; balance: number; error?: any }>;
  static validateAgentAccess(userId: string, operation: string): Promise<{
    hasAccess: boolean;
    requiredTokens: number;
    currentBalance: number;
    shortfall?: number;
    error?: string;
  }>;
  static deductTokensForOperation(userId: string, operation: string): Promise<{ success: boolean; tokensDeducted: number }>;
  static processSmartContractAgentRequest(userId: string, operation: string, options?: any): Promise<{
    success: boolean;
    operation: string;
    tokensDeducted?: number;
    error?: string;
    canProceed: boolean;
  }>;
  static getErrorLog(): any[];
  static getAnalyticsLog(): any[];
  static getIssuanceLog(): { [userId: string]: number };
  static getTokenBalance(userId: string): Promise<number>;
  static getTokenUsageHistory(userId: string): Promise<{
    balance: number;
    totalSpent: number;
    transactions: any[];
  }>;
}