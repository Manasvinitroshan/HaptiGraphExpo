/**
 * HaptiGraph advisor server.
 *
 * Runs on your laptop and holds the Anthropic API key, so the key never ships
 * inside the app bundle. The phone (Expo Go, same Wi-Fi) calls it over the LAN.
 *
 *   GET  /health     liveness + which model is configured
 *   POST /recommend  session history in, validated preset recommendation out
 *   POST /decision   participant accepted or declined a recommendation
 *
 * Every recommendation and decision is appended to logs/advisor.jsonl. That
 * file is the start of the Stage 2 dataset (setting used → what happened next).
 */

import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { AdvisorError, EFFORT, MODEL, RecommendRequest, recommendPreset } from './advisor.js';

const PORT = Number(process.env.PORT ?? 8787);
const MAX_BODY_BYTES = 64 * 1024;

const here = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = path.join(here, 'logs');
const LOG_FILE = path.join(LOG_DIR, 'advisor.jsonl');
fs.mkdirSync(LOG_DIR, { recursive: true });

function appendLog(entry) {
  fs.appendFile(LOG_FILE, JSON.stringify({ ts: new Date().toISOString(), ...entry }) + '\n', (err) => {
    if (err) console.error('Could not write log:', err.message);
  });
}

const Decision = z.object({
  id:             z.string().uuid(),
  participant_id: z.string().min(1).max(64),
  accepted:       z.boolean(),
  preset_before:  z.enum(['light', 'normal', 'heavy']),
  preset_after:   z.enum(['light', 'normal', 'heavy']),
});

// ─── HTTP plumbing ───────────────────────────────────────────────────────────

function send(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',          // for `expo start --web`
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request body too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        reject(Object.assign(new Error('Body is not valid JSON'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

// ─── Routes ──────────────────────────────────────────────────────────────────

async function handleRecommend(req, res) {
  const parsed = RecommendRequest.safeParse(await readJson(req));
  if (!parsed.success) {
    return send(res, 400, { error: 'Invalid request', issues: parsed.error.issues.slice(0, 5) });
  }

  const id = randomUUID();
  try {
    const recommendation = await recommendPreset(parsed.data);
    appendLog({ type: 'recommendation', id, request: parsed.data, response: recommendation });
    console.log(
      `[${parsed.data.participant_id}] ${parsed.data.current_preset} → ${recommendation.recommended_preset}` +
      ` (${recommendation.evidence}${recommendation.policy_override ? `, ${recommendation.policy_override}` : ''})` +
      ` in ${recommendation.latency_ms} ms`);
    return send(res, 200, { id, ...recommendation });
  } catch (err) {
    let status = 502;
    let message = 'The advisor could not reach Claude.';
    if (err instanceof AdvisorError) {
      message = err.message;
    } else if (err instanceof Anthropic.AuthenticationError) {
      message = 'The API key was rejected. Check ANTHROPIC_API_KEY in server/.env.';
    } else if (err instanceof Anthropic.RateLimitError) {
      status = 429;
      message = 'Rate limited by the Claude API. Try again shortly.';
    } else if (err instanceof Anthropic.APIError) {
      message = `Claude API error ${err.status ?? ''}`.trim();
    }
    console.error(`[${parsed.data.participant_id}] recommendation failed:`, err.message);
    appendLog({ type: 'recommendation_error', id, request: parsed.data, error: err.message });
    return send(res, status, { error: message });
  }
}

async function handleDecision(req, res) {
  const parsed = Decision.safeParse(await readJson(req));
  if (!parsed.success) {
    return send(res, 400, { error: 'Invalid decision', issues: parsed.error.issues.slice(0, 5) });
  }
  appendLog({ type: 'decision', ...parsed.data });
  return send(res, 200, { ok: true });
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') return send(res, 204, {});
    if (req.method === 'GET'  && req.url === '/health')    return send(res, 200, { ok: true, model: MODEL, effort: EFFORT });
    if (req.method === 'POST' && req.url === '/recommend') return await handleRecommend(req, res);
    if (req.method === 'POST' && req.url === '/decision')  return await handleDecision(req, res);
    return send(res, 404, { error: 'Not found' });
  } catch (err) {
    if (!res.headersSent) send(res, err.status ?? 500, { error: err.message });
  }
});

// A second copy can't share the port. Say so plainly instead of crashing.
server.on('error', async (err) => {
  if (err.code !== 'EADDRINUSE') throw err;
  const alreadyRunning = await fetch(`http://localhost:${PORT}/health`, { signal: AbortSignal.timeout(1500) })
    .then((r) => r.ok)
    .catch(() => false);
  if (alreadyRunning) {
    console.log(`The advisor is already running on port ${PORT} (another terminal?). Nothing to do: the app will use that one.`);
    process.exit(0);
  }
  console.error(`Port ${PORT} is in use by another program. Find it with: lsof -i :${PORT}`);
  process.exit(1);
});

server.listen(PORT, '0.0.0.0', () => {
  const lan = Object.values(os.networkInterfaces())
    .flat()
    .filter((i) => i && i.family === 'IPv4' && !i.internal)
    .map((i) => i.address);

  console.log('HaptiGraph advisor is running');
  console.log(`  local:  http://localhost:${PORT}`);
  for (const ip of lan) console.log(`  phone:  http://${ip}:${PORT}`);
  console.log(`  model:  ${MODEL} (effort ${EFFORT})`);
  console.log(`  log:    ${path.relative(process.cwd(), LOG_FILE)}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('\n  ANTHROPIC_API_KEY is not set. Put it in server/.env or recommendations will fail.');
  }
});
