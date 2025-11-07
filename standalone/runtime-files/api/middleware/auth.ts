/**
 * Auth middleware
 * Supports:
 *  - Bearer token (Authorization: Bearer <API_TOKEN>)
 *  - Agent key header match (x-agent-key must be a 0x-prefixed 32-byte hex)
 *
 * This is a lightweight scaffold – replace with your IAM of choice.
 */
import { Request, Response, NextFunction } from 'express';

const isHex32 = (s: string) => /^0x[0-9a-fA-F]{64}$/.test(s);

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  // 1) Bearer token
  const auth = req.header('authorization') || '';
  const [, bearer] = auth.match(/^Bearer\s+(.+)$/i) || [];
  const expected = process.env.API_TOKEN;

  if (bearer && expected && bearer === expected) {
    // Attach user context if needed
    (res.locals as any).user = { id: 'api-token', roles: ['minter'] };
    return next();
  }

  // 2) Agent key header (optional second gate)
  const agentKeyHeader = req.header('x-agent-key');
  if (agentKeyHeader && isHex32(agentKeyHeader)) {
    (res.locals as any).user = { id: 'agent-key', roles: ['minter'] };
    return next();
  }

  return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Missing or invalid credentials' } });
}