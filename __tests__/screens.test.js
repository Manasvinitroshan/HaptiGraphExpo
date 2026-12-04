/**
 * Screen-level tests (Phase 5): the real screens rendered with React Native
 * Testing Library (v14: render and fireEvent are async). Device APIs are
 * mocked; physical behaviour is covered by research/device-testing-checklist.md.
 */

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { createMemoryStorage, createResearchLog, readSession, listSessions } from '../src/research/researchLog';
import { allStimuli } from '../src/study/stimuli';

jest.mock('react-native-webview', () => ({ WebView: () => null }));
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  selectionAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));
jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn() }));
jest.mock('expo-sharing', () => ({ isAvailableAsync: jest.fn(() => Promise.resolve(false)), shareAsync: jest.fn() }));

/** Every string the screen exposes: visible text plus accessibility labels and hints. */
function exposedStrings(root) {
  const out = [];
  const walk = (node) => {
    if (!node) return;
    if (typeof node === 'string') { out.push(node); return; }
    const p = node.props ?? {};
    for (const k of ['accessibilityLabel', 'accessibilityHint', 'placeholder']) if (typeof p[k] === 'string') out.push(p[k]);
    (node.children ?? []).forEach(walk);
  };
  walk(root);
  return out.join(' | ');
}

const EXPRESSIONS = allStimuli().map((s) => s.expression).filter((e) => e.length >= 3);
const IDS = allStimuli().map((s) => s.id);

function expectNoLeak() {
  const text = exposedStrings(screen.toJSON());
  for (const e of EXPRESSIONS) expect(text).not.toContain(e);
  for (const id of IDS) expect(text).not.toContain(id);
}

describe('StudySessionScreen', () => {
  const StudySessionScreen = require('../src/screens/StudySessionScreen').default;
  const guard = require('../src/study/studyGuard');

  test('runs a practice trial without exposing the stimulus; guard held while mounted; events logged', async () => {
    const storage = createMemoryStorage();
    const view = await render(
      <StudySessionScreen config={{ participantCode: 'P01', participantNumber: 1 }} onExit={jest.fn()} storageFactory={() => storage} />,
    );
    expect(guard.isStudySessionActive()).toBe(true);
    expectNoLeak();

    await fireEvent.press(screen.getByLabelText('Start this part'));
    expectNoLeak();
    await fireEvent.press(screen.getByLabelText('Start'));
    expect(screen.getByLabelText('Stop sound and vibration')).toBeTruthy();
    // "Done" is disabled until the graph has been played once.
    expect(screen.getByLabelText('I am done listening').props.accessibilityState.disabled).toBe(true);
    await fireEvent.press(screen.getByLabelText('Play the graph'));
    expectNoLeak();
    await fireEvent.press(screen.getByLabelText('I am done listening'));
    expect(screen.getByText(/Question 1 of/)).toBeTruthy();
    expectNoLeak();
    // Answer every question of the practice trial; feedback appears after each.
    for (let guardN = 0; guardN < 12 && screen.queryByText(/Question \d+ of/); guardN++) {
      const options = screen.getAllByRole('button').filter((b) => !/End session|Continue/.test(b.props.accessibilityLabel ?? ''));
      await fireEvent.press(options[0]);
      expectNoLeak();
      await fireEvent.press(screen.getByLabelText('Continue'));
    }
    expect(screen.getByText(/finished/)).toBeTruthy();

    await view.unmount();
    expect(guard.isStudySessionActive()).toBe(false);

    await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
    const [sessionId] = await listSessions(storage);
    const { events } = await readSession(storage, sessionId);
    const types = events.map((e) => e.type);
    expect(types[0]).toBe('session_start');
    expect(types).toEqual(expect.arrayContaining(['device_info', 'block_start', 'trial_start', 'exploration_start', 'playback_start', 'exploration_end', 'question_answered', 'trial_end']));
  });
});

describe('StudySetupScreen', () => {
  const StudySetupScreen = require('../src/screens/StudySetupScreen').default;

  test('rejects name-like codes and starts with a valid configuration', async () => {
    const onStart = jest.fn();
    await render(<StudySetupScreen onStart={onStart} onBack={jest.fn()} onOpenData={jest.fn()} />);
    await fireEvent.changeText(screen.getByLabelText('Study code, anonymous, for example P01'), 'Jane Doe');
    expect(screen.getByText(/Never enter a name/)).toBeTruthy();
    expect(screen.getByLabelText('Start session').props.accessibilityState.disabled).toBe(true);
    await fireEvent.changeText(screen.getByLabelText('Study code, anonymous, for example P01'), 'P02');
    await fireEvent.changeText(screen.getByLabelText('Participant number'), '2');
    expect(screen.getByText(/Part 1: Sound and vibration/)).toBeTruthy();   // participant 2 starts with fixed
    await fireEvent.press(screen.getByLabelText('Start session'));
    expect(onStart).toHaveBeenCalledWith({ participantCode: 'P02', participantNumber: 2, includeAdaptive: false });
  });
});

describe('ResearchDataScreen', () => {
  const ResearchDataScreen = require('../src/screens/ResearchDataScreen').default;

  test('lists stored sessions', async () => {
    const storage = createMemoryStorage();
    storage.uriFor = (n) => `mem://${n}`;
    const log = createResearchLog({ storage, sessionId: 'S-list' });
    await log.append({ type: 'session_start', participantCode: 'P09', participantNumber: 9, t: 0 });
    await render(<ResearchDataScreen onBack={jest.fn()} storageFactory={() => storage} />);
    expect(await screen.findByText(/P09 \(participant 9\)/)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Trials CSV'));
    expect(await screen.findByText(/Saved S-list_trials.csv/)).toBeTruthy();
  });
});

describe('LearningScreen', () => {
  const LearningScreen = require('../src/screens/LearningScreen').default;
  const { parseEquationAdvanced } = require('../src/utils/graphParser');

  test('plays and runs structured practice questions with feedback', async () => {
    await render(<LearningScreen equation="x^2" graphData={parseEquationAdvanced('x^2')} onBack={jest.fn()} />);
    expect(screen.getByLabelText('Practice questions').props.accessibilityState.disabled).toBe(true);
    await fireEvent.press(screen.getByLabelText('Play'));
    await fireEvent.press(screen.getByLabelText('Practice questions'));
    expect(screen.getByText(/Question 1 of/)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Going down'));      // x^2 falls at the far left
    expect(screen.getByText('Correct.')).toBeTruthy();
  });
});
