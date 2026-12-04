/**
 * Persistence and export tests (Phase 3 / Phase 5).
 */

import { createMemoryStorage, createResearchLog, listSessions, parseJsonl, readSession } from '../src/research/researchLog';
import { RESPONSE_COLUMNS, TRIAL_COLUMNS, buildExportFiles, csvEscape, toCsv } from '../src/research/exportData';
import { createStudySession } from '../src/study/session';

// In-memory stand-in for expo-file-system's File / Directory / Paths API, so
// the real fileStorage adapter code is exercised (simulates the device disk).
jest.mock('expo-file-system', () => {
  const disk = new Map();
  class File {
    constructor(dir, name) { this.uri = `${dir.uri}/${name}`; this.name = name; }
    get exists() { return disk.has(this.uri); }
    create() { if (!disk.has(this.uri)) disk.set(this.uri, ''); }
    writeSync(text, opts = {}) { disk.set(this.uri, (opts.append ? disk.get(this.uri) ?? '' : '') + text); }
    textSync() { return disk.get(this.uri); }
    delete() { disk.delete(this.uri); }
  }
  class Directory {
    constructor(parent, name) { this.uri = `${parent.uri}/${name}`; }
    get exists() { return disk.has(`${this.uri}/`); }
    create() { disk.set(`${this.uri}/`, null); }
    list() {
      return [...disk.keys()].filter((k) => k.startsWith(`${this.uri}/`) && k !== `${this.uri}/`)
        .map((k) => new File(this, k.slice(this.uri.length + 1)));
    }
  }
  return { File, Directory, Paths: { document: { uri: 'file:///docs' } }, __disk: disk };
});

const clock = () => { let t = 5_000_000; return () => (t += 300); };

describe('research log', () => {
  test('sequence numbers continue after a restart, and order is preserved', async () => {
    const storage = createMemoryStorage();
    const a = createResearchLog({ storage, sessionId: 'S-1' });
    await Promise.all([a.append({ type: 'a' }), a.append({ type: 'b' }), a.append({ type: 'c' })]);
    const b = createResearchLog({ storage, sessionId: 'S-1' });
    await b.append({ type: 'd' });
    const events = await b.readAll();
    expect(events.map((e) => e.type)).toEqual(['a', 'b', 'c', 'd']);
    expect(events.map((e) => e.seq)).toEqual([1, 2, 3, 4]);
    expect(events.every((e) => e.sessionId === 'S-1' && e.loggedAt)).toBe(true);
  });

  test('order is preserved even when the storage is slow and variable', async () => {
    const mem = createMemoryStorage();
    let n = 0;
    const slow = { ...mem, append: (name, text) => new Promise((r) => setTimeout(() => r(mem.append(name, text)), (n++ % 3) * 5)) };
    const log = createResearchLog({ storage: slow, sessionId: 'S-2' });
    for (let i = 0; i < 10; i++) log.append({ type: 'e', i });
    const events = await log.readAll();
    expect(events.map((e) => e.i)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  test('a truncated final line (crash mid-write) is skipped and counted', () => {
    const { events, unreadableLines } = parseJsonl('{"seq":1,"type":"a"}\n{"seq":2,"ty');
    expect(events).toHaveLength(1);
    expect(unreadableLines).toBe(1);
  });

  test('sessions are listed and read back', async () => {
    const storage = createMemoryStorage();
    await createResearchLog({ storage, sessionId: 'S-b' }).append({ type: 'x' });
    await createResearchLog({ storage, sessionId: 'S-a' }).append({ type: 'y' });
    expect(await listSessions(storage)).toEqual(['S-a', 'S-b']);
    expect((await readSession(storage, 'S-a')).events[0].type).toBe('y');
  });
});

describe('device file storage adapter', () => {
  test('appends persist across adapter instances (app restart) and are listed', async () => {
    const { createFileStorage } = require('../src/research/fileStorage');
    const first = createFileStorage('test-dir');
    const log1 = createResearchLog({ storage: first, sessionId: 'S-file' });
    await log1.append({ type: 'session_start' });
    await log1.append({ type: 'trial_end' });
    const second = createFileStorage('test-dir');           // simulated relaunch
    const log2 = createResearchLog({ storage: second, sessionId: 'S-file' });
    await log2.append({ type: 'session_end' });
    expect((await log2.readAll()).map((e) => `${e.seq}:${e.type}`)).toEqual(['1:session_start', '2:trial_end', '3:session_end']);
    expect(await listSessions(second)).toEqual(['S-file']);
  });

  test('rejects unsafe file names', async () => {
    const { createFileStorage } = require('../src/research/fileStorage');
    await expect(createFileStorage('test-dir').append('../escape.jsonl', 'x')).rejects.toThrow(/Unsafe/);
  });
});

describe('logging failures are surfaced', () => {
  test('a throwing or rejecting logger is counted, not silently ignored', async () => {
    const s = createStudySession({ participantCode: 'P01', participantNumber: 1, seed: 1, now: clock(), log: () => { throw new Error('disk full'); } });
    expect(s.getLogErrorCount()).toBeGreaterThan(0);
    const r = createStudySession({ participantCode: 'P01', participantNumber: 1, seed: 1, now: clock(), log: () => Promise.reject(new Error('disk full')) });
    await Promise.resolve();
    expect(r.getLogErrorCount()).toBeGreaterThan(0);
  });
});

describe('export', () => {
  test('CSV escaping handles commas, quotes and newlines', () => {
    expect(csvEscape('a,b')).toBe('"a,b"');
    expect(csvEscape('say "hi"')).toBe('"say ""hi"""');
    expect(csvEscape('line\nbreak')).toBe('"line\nbreak"');
    expect(csvEscape(null)).toBe('');
    expect(toCsv(['a', 'b'], [{ a: 1, b: 'x,y' }])).toBe('a,b\n1,"x,y"\n');
  });

  test('end to end: a logged session exports one row per trial and per answer', async () => {
    // The log must exist before the session, because session_start is
    // emitted during construction (this is also how the screen wires it).
    const storage = createMemoryStorage();
    const log = createResearchLog({ storage, sessionId: 'S-e2e' });
    const s = createStudySession({ participantCode: 'P07', participantNumber: 7, seed: 9, includeAdaptive: true, now: clock(), sessionId: 'S-e2e',
      log: (e) => log.append(e) });
    expect(s.getLogErrorCount()).toBe(0);
    let guard = 0;
    while (s.getView().phase !== 'complete' && guard++ < 1000) s.autoAdvanceForTest();
    const events = await log.readAll();

    const files = buildExportFiles(s.sessionId, events);
    expect(Object.keys(files)).toEqual(['S-e2e.json', 'S-e2e_trials.csv', 'S-e2e_responses.csv']);
    const trialLines = files['S-e2e_trials.csv'].trim().split('\n');
    const responseLines = files['S-e2e_responses.csv'].trim().split('\n');
    expect(trialLines[0]).toBe(TRIAL_COLUMNS.join(','));
    expect(responseLines[0]).toBe(RESPONSE_COLUMNS.join(','));
    expect(trialLines).toHaveLength(1 + events.filter((e) => e.type === 'trial_end').length);
    expect(responseLines).toHaveLength(1 + events.filter((e) => e.type === 'question_answered').length);
    expect(files['S-e2e_trials.csv']).toContain('P07');
    const json = JSON.parse(files['S-e2e.json']);
    expect(json.events).toHaveLength(events.length);
    // Adaptive trials carry their bandit decision in the trial export.
    expect(files['S-e2e_trials.csv']).toMatch(/adaptive,.*d\d+,(true|false),0\.\d+/);
  });
});
