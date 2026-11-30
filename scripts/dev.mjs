#!/usr/bin/env node
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tsxCli = path.join(root, 'node_modules', 'tsx', 'dist', 'cli.mjs');
const viteCli = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');

/** @type {Map<string, import('node:child_process').ChildProcess>} */
const children = new Map();
let shuttingDown = false;

function start(name, args, extraEnv) {
  const child = spawn(process.execPath, args, {
    cwd: root,
    env: { ...process.env, ...extraEnv },
    stdio: 'inherit',
  });
  children.set(name, child);

  child.on('error', (error) => {
    console.error(`[dev] Failed to start ${name}:`, error);
    shutdown(1);
  });

  child.on('exit', (code, signal) => {
    children.delete(name);
    if (shuttingDown) {
      return;
    }
    console.error(
      `[dev] ${name} exited (${signal ?? code ?? 'unknown'}); stopping the other process.`
    );
    shutdown(typeof code === 'number' && code !== 0 ? code : 1);
  });

  return child;
}

function shutdown(exitCode) {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;

  for (const child of children.values()) {
    try {
      child.kill();
    } catch {
      // Already gone.
    }
  }

  // Give both dev servers a moment to close their sockets, then leave.
  setTimeout(() => process.exit(exitCode), 600);
}

start('api', [tsxCli, 'server/index.ts'], {
  NODE_ENV: 'development',
  PORT: '8787',
});

const webPort = process.env.WEB_PORT?.trim() || '3000';

start('web', [viteCli, `--port=${webPort}`, '--host=0.0.0.0'], {
  NODE_ENV: 'development',
});

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
