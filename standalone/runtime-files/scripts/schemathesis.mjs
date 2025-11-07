#!/usr/bin/env node
// Pass-through wrapper to run Schemathesis in Docker with extra args.
// Usage examples:
//  - npm run spec:fuzz -- --base-url=http://localhost:3000 --checks=all
//  - npm run spec:fuzz -- --base-url=http://localhost:3000 -H "Authorization: Bearer test-token"

import { spawn } from 'node:child_process';
import { cwd } from 'node:process';

const extraArgs = process.argv.slice(2);

const dockerArgs = [
  'run',
  '--rm',
  // Host networking lets the container reach http://localhost:3000 on Linux CI
  '--network=host',
  '-v', `${cwd()}:/work`,
  '-w', '/work',
  'schemathesis/schemathesis:latest',
  'run',
  'standalone/runtime-files/api/openapi.yaml',
  // Default checks; can be overridden/extended via extraArgs
  '--checks=all',
  ...extraArgs
];

const child = spawn('docker', dockerArgs, { stdio: 'inherit' });

child.on('exit', (code) => {
  process.exit(code ?? 1);
});