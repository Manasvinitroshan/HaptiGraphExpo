/**
 * npm run dev: starts everything HaptiGraph needs in one terminal.
 *
 *   1. the Claude advisor server (server/), unless one is already running
 *   2. the Expo dev server, in the foreground, so the QR code and key
 *      shortcuts work exactly as with `npx expo start`
 *
 * Extra arguments go to Expo:  npm run dev -- --clear
 * Ctrl+C stops both.
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SERVER_DIR = path.join(ROOT, 'server');
const EXPO_BIN = path.join(ROOT, 'node_modules', '.bin', 'expo');
const ADVISOR_URL = 'http://localhost:8787/health';

const say = (line) => console.log(`[advisor] ${line}`);

async function advisorHealthy() {
  try {
    const res = await fetch(ADVISOR_URL, { signal: AbortSignal.timeout(1000) });
    return res.ok;
  } catch {
    return false;
  }
}

async function startAdvisor() {
  if (await advisorHealthy()) {
    say('already running, using that one');
    return null;
  }
  if (!fs.existsSync(path.join(SERVER_DIR, 'node_modules'))) {
    say('not installed yet. Run "npm run advisor:install" once. Starting Expo without it.');
    return null;
  }

  const child = spawn(process.execPath, ['--env-file-if-exists=.env', 'index.js'], {
    cwd: SERVER_DIR,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  for (const stream of [child.stdout, child.stderr]) {
    readline.createInterface({ input: stream }).on('line', say);
  }
  child.on('exit', (code, signal) => {
    if (code) say(`stopped (exit code ${code})`);
    else if (signal && signal !== 'SIGTERM' && signal !== 'SIGINT') say(`stopped (${signal})`);
  });

  // Wait for it to come up so its banner prints before Expo's QR code.
  for (let i = 0; i < 40 && child.exitCode === null; i++) {
    if (await advisorHealthy()) return child;
    await new Promise((r) => setTimeout(r, 250));
  }
  if (child.exitCode === null) say('is taking a while to start. Continuing with Expo.');
  return child;
}

if (!fs.existsSync(EXPO_BIN)) {
  console.error('Expo is not installed in this project. Run "npm install" first.');
  process.exit(1);
}

const advisor = await startAdvisor();
const expo = spawn(EXPO_BIN, ['start', ...process.argv.slice(2)], { cwd: ROOT, stdio: 'inherit' });

const stopAdvisor = () => {
  if (advisor && advisor.exitCode === null) advisor.kill('SIGTERM');
};

// Ctrl+C reaches Expo directly. Wait for it to exit, then stop the advisor.
process.on('SIGINT', () => {});
process.on('SIGTERM', () => expo.kill('SIGTERM'));
expo.on('exit', (code) => {
  stopAdvisor();
  process.exit(code ?? 0);
});
