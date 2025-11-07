/**
 * Express application bootstrap for the mint flow.
 * - Registers JSON parsing
 * - Wires /mint route
 * - Basic error handler
 *
 * Environment:
 *  - PORT (default 3000)
 */
import express from 'express';
import { mintRouter } from './routes/mint.js';

export interface ApiLocals {
  // place to attach auth/user context if needed
  user?: { id: string; roles?: string[] } | null;
}

const app = express();
app.use(express.json());

// Health
app.get('/health', (_req, res) => res.status(200).json({ ok: true }));

// Mint route
app.use(mintRouter);

// Central error handler (keeps responses consistent)
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message = err.message || 'Unexpected error';
  const details = err.details || undefined;
  // Avoid leaking internal error objects
  res.status(status).json({ error: { code, message, ...(details ? { details } : {}) } });
});

// Start if invoked directly (optional for tests)
if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT || 3000);
  app.listen(port, () => {
    console.log(`[mint-api] listening on http://localhost:${port}`);
  });
}

export default app;