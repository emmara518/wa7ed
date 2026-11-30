#!/usr/bin/env node
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tsxCli = path.join(root, 'node_modules', 'tsx', 'dist', 'cli.mjs');

const child = spawn(process.execPath, [tsxCli, 'server/index.ts'], {
  cwd: root,
  env: { ...process.env, NODE_ENV: 'production' },
  stdio: 'inherit',
});

let stopping = false;

function forward(signal) {
  if (stopping) {
    return;
  }
  stopping = true;
  try {
    child.kill(signal);
  } catch {
    // Already gone.
  }
}

child.on('error', (error) => {
  console.error('[start] Failed to start the API server:', error);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  if (signal && !stopping) {
    console.error(`[start] API server exited with signal ${signal}.`);
  }
  process.exit(typeof code === 'number' ? code : 1);
});

process.on('SIGINT', () => forward('SIGINT'));
process.on('SIGTERM', () => forward('SIGTERM'));
