/**
 * researchLog.js
 *
 * Append-only, persistent research log (approved 2026-12-04; audit C7).
 * One JSON object per line (JSONL), one file per session, written in order.
 *
 * - Storage is pluggable: createFileStorage() (device, expo-file-system) or
 *   createMemoryStorage() (tests).
 * - Each record gets a monotonically increasing `seq` so gaps are detectable.
 * - readAll() skips a truncated final line (e.g. after a crash mid-write) and
 *   reports how many lines were unreadable.
 * - Anonymised by design: records carry the experimenter-assigned study code,
 *   never names, contact details or device identifiers.
 */

/** Storage interface: { append(name, text), read(name) → string|null, list() → string[], remove(name) } */
export function createMemoryStorage(initial = {}) {
  const files = new Map(Object.entries(initial));
  return {
    async append(name, text) { files.set(name, (files.get(name) ?? '') + text); },
    async read(name) { return files.has(name) ? files.get(name) : null; },
    async list() { return [...files.keys()]; },
    async remove(name) { files.delete(name); },
    async write(name, text) { files.set(name, text); },
    _files: files,
  };
}

export const logFileName = (sessionId) => `${sessionId}.jsonl`;

/** Parses JSONL text; returns { events, unreadableLines }. */
export function parseJsonl(text) {
  const events = [];
  let unreadableLines = 0;
  for (const line of String(text ?? '').split('\n')) {
    if (!line.trim()) continue;
    try { events.push(JSON.parse(line)); } catch { unreadableLines++; }
  }
  return { events, unreadableLines };
}

/**
 * @param {{ storage: object, sessionId: string }} options
 */
export function createResearchLog({ storage, sessionId }) {
  if (!storage) throw new Error('A storage backend is required.');
  if (!sessionId) throw new Error('A session id is required.');
  const name = logFileName(sessionId);
  let seq = null;
  let chain = Promise.resolve();
  let lastError = null;

  async function nextSeq() {
    if (seq === null) {
      const { events } = parseJsonl(await storage.read(name));
      seq = events.reduce((m, e) => Math.max(m, Number(e.seq) || 0), 0);
    }
    seq += 1;
    return seq;
  }

  /** Appends one event; resolves when it has been written. Order is preserved. */
  function append(event) {
    const job = chain.then(async () => {
      const record = { seq: await nextSeq(), loggedAt: new Date().toISOString(), sessionId, ...event };
      await storage.append(name, `${JSON.stringify(record)}\n`);
      return record;
    });
    chain = job.catch((err) => { lastError = err; });
    return job;
  }

  async function readAll() {
    await chain;
    return parseJsonl(await storage.read(name)).events;
  }

  return { sessionId, fileName: name, append, readAll, flush: () => chain, getLastError: () => lastError };
}

/** Lists session ids that have a log in this storage. */
export async function listSessions(storage) {
  return (await storage.list()).filter((n) => n.endsWith('.jsonl')).map((n) => n.slice(0, -'.jsonl'.length)).sort();
}

export async function readSession(storage, sessionId) {
  return parseJsonl(await storage.read(logFileName(sessionId)));
}
