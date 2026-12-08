/**
 * Feedback Key in study sessions (approved 2026-12-06): available in every
 * phase, filtered by condition. Sound-only parts never preview vibration;
 * vibration previews use the current graph's strength preset.
 */

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { cueKeySections } from '../src/components/HapticLegend';
import { buildTrialRows } from '../src/research/exportData';
import { createMemoryStorage, listSessions, readSession } from '../src/research/researchLog';
import { assignOrder } from '../src/study/counterbalance';
import { createStudySession } from '../src/study/session';
import { CUE_SETS } from '../src/utils/landmarkCues';

jest.mock('react-native-webview', () => ({ WebView: () => null }));
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  selectionAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));
jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn() }));

const clock = () => { let t = 1_000_000; return () => (t += 250); };
const hapticCalls = () => Haptics.impactAsync.mock.calls.length
  + Haptics.notificationAsync.mock.calls.length + Haptics.selectionAsync.mock.calls.length;
const allRows = (sections) => sections.flatMap((s) => s.rows);

beforeEach(() => jest.clearAllMocks());

describe('cueKeySections', () => {
  const cues = CUE_SETS.standard.cues;

  test('sound-only shows no vibration rows, and landmark previews never vibrate', () => {
    const rows = allRows(cueKeySections({ condition: 'audio', cues }));
    expect(rows.length).toBeGreaterThan(0);
    rows.forEach((r) => expect(r.channels).toEqual(['sound']));
    expect(rows.map((r) => r.id)).not.toEqual(expect.arrayContaining(['direction-rising']));

    for (const r of rows.filter((x) => x.id.startsWith('landmark-'))) {
      const stop = r.preview();
      stop();
    }
    expect(hapticCalls()).toBe(0);
  });

  test('sound-only marks a landmark with its sound switched off as having nothing to preview', () => {
    const custom = { ...cues, peak: { vibration: 'success', sound: 'off' } };
    const peak = allRows(cueKeySections({ condition: 'audio', cues: custom })).find((r) => r.id === 'landmark-peak');
    expect(peak.preview).toBeNull();
    expect(peak.detail).toMatch(/No sound set/);
  });

  test.each(['fixed', 'adaptive', undefined])('%s shows sound and vibration rows', (condition) => {
    const rows = allRows(cueKeySections({ condition, cues }));
    const ids = rows.map((r) => r.id);
    expect(ids).toEqual(expect.arrayContaining(['height-low', 'direction-rising', 'direction-falling', 'steepness-steep', 'landmark-peak']));
    expect(rows.find((r) => r.id === 'landmark-peak').channels).toEqual(['sound', 'vibration']);
  });

  test('vibration previews use the given strength preset', () => {
    const strength = (preset) => {
      jest.clearAllMocks();
      const steep = allRows(cueKeySections({ condition: 'adaptive', preset, cues })).find((r) => r.id === 'steepness-steep');
      steep.preview()();
      return Haptics.impactAsync.mock.calls[0][0];
    };
    expect(strength('light')).toBe('medium');   // light preset: steep → medium tap
    expect(strength('normal')).toBe('heavy');
    expect(strength('heavy')).toBe('heavy');
  });
});

describe('session cue-key state and logging', () => {
  function walk(opts) {
    const events = [];
    const s = createStudySession({ participantCode: 'P01', participantNumber: 1, seed: 7, now: clock(), log: (e) => events.push(e), ...opts });
    const seen = [];
    for (let guard = 0; guard < 1000 && !['complete', 'aborted'].includes(s.getView().phase); guard++) {
      seen.push({ view: s.getView(), trial: events.filter((e) => e.type === 'trial_start').at(-1) ?? null });
      s.autoAdvanceForTest();
    }
    return { s, events, seen };
  }

  test('the key is available in every phase until the session ends', () => {
    const { s, seen } = walk({ includeAdaptive: true });
    const phases = new Set(seen.map((x) => x.view.phase));
    expect(phases).toEqual(new Set(['block_intro', 'trial_intro', 'explore', 'questions', 'feedback', 'reconstruction', 'trial_done']));
    seen.forEach((x) => expect(x.view.cueKey).not.toBeNull());
    expect(s.getView().cueKey).toBeNull();
  });

  test('preset: none in sound-only; the graph\'s own strength in adaptive; normal elsewhere', () => {
    const { seen, events } = walk({ includeAdaptive: true, participantNumber: 3 });
    const arms = new Map(events.filter((e) => e.type === 'bandit_decision').map((e) => [e.trialId, e.arm]));
    for (const { view, trial } of seen) {
      const { condition, preset } = view.cueKey;
      if (condition === 'audio') expect(preset).toBeNull();
      else if (view.phase === 'block_intro') expect(preset).toBe('normal');
      else if (condition === 'adaptive' && arms.has(trial.trialId)) expect(preset).toBe(arms.get(trial.trialId));
      else expect(preset).toBe('normal');
    }
  });

  test('previews are logged with phase, trial and condition, and counted in the trial export', () => {
    const events = [];
    const s = createStudySession({ participantCode: 'P01', participantNumber: 2, seed: 7, now: clock(), log: (e) => events.push(e) });
    s.recordCueKeyPreview({ cue: 'height-low', channels: ['sound'] });           // block intro, no trial yet
    while (s.getView().phase !== 'explore') s.autoAdvanceForTest();
    s.recordCueKeyPreview({ cue: 'direction-rising', channels: ['vibration'] });
    s.recordCueKeyPreview({ cue: 'landmark-peak', channels: ['sound', 'vibration', 'bogus'] });
    while (s.getView().phase !== 'trial_done') s.autoAdvanceForTest();

    const logged = events.filter((e) => e.type === 'cue_key_preview');
    expect(logged).toHaveLength(3);
    expect(logged[0]).toMatchObject({ phase: 'block_intro', trialId: null, cue: 'height-low', channels: ['sound'] });
    expect(logged[1]).toMatchObject({ phase: 'explore', condition: 'fixed', preset: 'normal', cue: 'direction-rising' });
    expect(logged[2].channels).toEqual(['sound', 'vibration']);

    const trialId = logged[1].trialId;
    expect(buildTrialRows(events).find((r) => r.trial_id === trialId).key_previews).toBe(2);
  });

  test('vibration previews are refused in the sound-only part, and nothing is logged after the end', () => {
    const order = assignOrder(1).conditionOrder;
    expect(order[0]).toBe('audio');
    const events = [];
    const s = createStudySession({ participantCode: 'P01', participantNumber: 1, seed: 7, now: clock(), log: (e) => events.push(e) });
    expect(() => s.recordCueKeyPreview({ cue: 'direction-rising', channels: ['vibration'] })).toThrow(/sound-only/);
    s.abort();
    expect(() => s.recordCueKeyPreview({ cue: 'height-low', channels: ['sound'] })).toThrow(/not available/);
    expect(events.filter((e) => e.type === 'cue_key_preview')).toHaveLength(0);
  });
});

describe('StudySessionScreen feedback key', () => {
  const StudySessionScreen = require('../src/screens/StudySessionScreen').default;

  async function openKey(participantNumber) {
    const storage = createMemoryStorage();
    const view = await render(
      <StudySessionScreen config={{ participantCode: 'P01', participantNumber }} onExit={jest.fn()} storageFactory={() => storage} />,
    );
    await fireEvent.press(screen.getByLabelText('Feedback key'));
    return { storage, view };
  }

  test('sound-only part: sound rows only, no vibration when previewing landmarks, preview logged', async () => {
    const { storage, view } = await openKey(1);              // participant 1 starts with sound only
    expect(screen.getByText('Part 1 of 2: Sound only')).toBeTruthy();
    expect(screen.queryByLabelText('Preview Rising feedback for 5 seconds')).toBeNull();
    expect(screen.getByLabelText('Preview Low feedback for 5 seconds')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Preview Peak feedback for 5 seconds'));
    expect(hapticCalls()).toBe(0);
    await fireEvent.press(screen.getByLabelText('Stop Peak preview'));

    // Still there during exploration.
    await fireEvent.press(screen.getByLabelText('Start this part'));
    await fireEvent.press(screen.getByLabelText('Start'));
    expect(screen.getByLabelText('Preview Low feedback for 5 seconds')).toBeTruthy();

    await view.unmount();
    await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
    const [sessionId] = await listSessions(storage);
    const { events } = await readSession(storage, sessionId);
    const previews = events.filter((e) => e.type === 'cue_key_preview');
    expect(previews).toHaveLength(1);
    expect(previews[0]).toMatchObject({ cue: 'landmark-peak', channels: ['sound'], condition: 'audio' });
  });

  test('sound-and-vibration part: vibration rows present and they vibrate', async () => {
    const { view } = await openKey(2);                       // participant 2 starts with fixed
    expect(screen.getByLabelText('Preview Rising feedback for 5 seconds')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Preview Rising feedback for 5 seconds'));
    expect(hapticCalls()).toBeGreaterThan(0);
    await view.unmount();
  });
});
