/**
 * StudySessionScreen.js — experimental mode, participant-facing.
 *
 * Renders ONLY session.getView() (no expression, stimulus id or answers; see
 * src/study/session.js). Sound and vibration come from the encoded stream the
 * session hands to the player during exploration. Every action and playback
 * event is written to the persistent research log on this device. The Claude
 * advisor is blocked for the lifetime of this screen (studyGuard).
 */

import Constants from 'expo-constants';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import AudioEngine from '../components/AudioEngine';
import HapticLegend from '../components/HapticLegend';
import { Body, Button, COLORS, Heading, Panel } from '../components/ui';
import { DEFAULT_PRESET } from '../constants/hapticPresets';
import useCuePlayback from '../hooks/useCuePlayback';
import { createFileStorage } from '../research/fileStorage';
import { createResearchLog } from '../research/researchLog';
import { createStudySession } from '../study/session';
import { beginStudySession, endStudySession } from '../study/studyGuard';
import { getLandmarkCues } from '../utils/landmarkCues';
import { newSeed, randomId } from '../utils/rng';
import soundEngine from '../utils/soundEngine';

export default function StudySessionScreen({ config, onExit, storageFactory = createFileStorage }) {
  const audioRef = useRef(null);
  const [, setTick] = useState(0);
  const [keyStop, setKeyStop] = useState(0);
  const stopKeyPreview = useCallback(() => setKeyStop((n) => n + 1), []);
  const refresh = () => setTick((t) => t + 1);

  // Lazy one-time initialisation. The log is created first because
  // session_start is emitted while the session is being constructed.
  const [init] = useState(() => {
    try {
      const sessionId = randomId('S');
      const log = createResearchLog({ storage: storageFactory(), sessionId });
      const session = createStudySession({
        ...config,
        sessionId,
        seed: newSeed(),
        appVersion: Constants.expoConfig?.version ?? 'unknown',
        log: (e) => log.append(e),
      });
      log.append({ type: 'device_info', platform: Platform.OS, osVersion: String(Platform.Version), landmarkCues: getLandmarkCues() });
      return { session, log, error: null };
    } catch (err) {
      return { session: null, log: null, error: err.message };
    }
  });
  const { session, log: researchLog, error: startError } = init;

  // The advisor guard is held for exactly as long as this screen is mounted
  // (also correct under React's development double-mount).
  useEffect(() => {
    if (session) beginStudySession(session.sessionId);
    soundEngine.setRef(audioRef.current);
    return () => {
      endStudySession();
      researchLog?.flush();
    };
  }, [session, researchLog]);

  const playback = useCuePlayback({
    onEvent: (type, detail) => {
      try { session?.recordPlayback(type, detail); } catch { /* phase already moved on */ }
    },
  });

  const view = session ? session.getView() : null;

  // Announce trial and setting changes to screen-reader users.
  const lastAnnounced = useRef('');
  useEffect(() => {
    if (!view) return;
    const text = [view.phase === 'trial_intro' ? view.trialLabel : null, view.phase === 'trial_intro' ? view.settingAnnouncement : null]
      .filter(Boolean).join(' ');
    if (text && text !== lastAnnounced.current) {
      lastAnnounced.current = text;
      AccessibilityInfo.announceForAccessibility(text);
    }
  });

  const act = useCallback((fn) => {
    try {
      fn();
    } catch (err) {
      AccessibilityInfo.announceForAccessibility(err.message);
      Alert.alert('Not available', err.message);
    }
    refresh();
  }, []);

  const confirmEnd = () => {
    Alert.alert('End session?', 'Data recorded so far is kept on this device.', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'End session', style: 'destructive', onPress: () => act(() => { playback.stop(); session.abort('ended by experimenter'); }) },
    ]);
  };

  if (startError) {
    return (
      <View style={styles.root}>
        <Panel><Heading>Could not start</Heading><Body>{startError}</Body></Panel>
        <Button label="Back" tone="secondary" onPress={onExit} />
      </View>
    );
  }

  const logErrors = session.getLogErrorCount() + (researchLog?.getLastError() ? 1 : 0);

  return (
    <View style={styles.root}>
      <View style={styles.hidden}><AudioEngine engineRef={audioRef} /></View>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.progress} accessibilityRole="text">
          {`Part ${view.blockNumber} of ${view.blockCount}${view.conditionLabel ? `: ${view.conditionLabel}` : ''}`}
        </Text>
        <PhaseContent view={view} session={session} playback={playback} act={act} onExit={onExit} stopKeyPreview={stopKeyPreview} />
        {view.cueKey ? (
          // Feedback Key in every phase, filtered by condition (approved 2026-12-06):
          // sound only in the sound-only part; vibration at the current graph's strength.
          <HapticLegend
            condition={view.cueKey.condition}
            preset={view.cueKey.preset ?? DEFAULT_PRESET}
            stopSignal={`${view.blockNumber}|${view.phase}|${view.trialLabel ?? ''}|${keyStop}`}
            onBeforePreview={() => { if (playback.isPlaying && !playback.isPaused) playback.pause(); }}
            onPreview={(info) => session.recordCueKeyPreview(info)}
          />
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        {logErrors > 0 ? (
          <Text style={styles.warning} accessibilityLiveRegion="assertive">{`Warning: ${logErrors} log write error(s). Tell the researcher.`}</Text>
        ) : null}
        {!['complete', 'aborted'].includes(view.phase) ? (
          <Button label="End session (researcher)" tone="secondary" onPress={confirmEnd} />
        ) : null}
      </View>
    </View>
  );
}

function PhaseContent({ view, session, playback, act, onExit, stopKeyPreview }) {
  switch (view.phase) {
    case 'block_intro':
      return (
        <Panel>
          <Heading>{view.conditionLabel}</Heading>
          <Body>{view.instructions}</Body>
          <Body muted>You will start with practice graphs. During practice you will hear whether each answer was right.</Body>
          <Body muted>
            {view.cueKey?.condition === 'audio'
              ? 'The Feedback Key below lets you hear each sound again at any time.'
              : 'The Feedback Key below lets you hear and feel each cue again at any time.'}
          </Body>
          <Button label="Start this part" onPress={() => act(() => session.beginBlock())} />
        </Panel>
      );

    case 'trial_intro':
      return (
        <Panel>
          <Heading>{view.trialLabel}</Heading>
          {view.settingAnnouncement ? <Body>{view.settingAnnouncement}</Body> : null}
          <Body muted>When you start, play the graph as many times as you like, then say you are done.</Body>
          <Button label="Start" onPress={() => act(() => session.startExploring())} />
        </Panel>
      );

    case 'explore': {
      const startPlay = () => act(() => {
        stopKeyPreview();
        const pb = session.getPlayback();
        if (pb) playback.play(pb.encoded, { landmarks: getLandmarkCues() });
      });
      return (
        <Panel>
          <Heading>{view.trialLabel}</Heading>
          {view.settingAnnouncement ? <Body>{view.settingAnnouncement}</Body> : null}
          <Text style={styles.status} accessibilityLiveRegion="polite">{`Playback: ${playback.statusLabel}`}</Text>
          {!playback.isPlaying ? (
            <Button label={view.canFinishExploring ? 'Play again' : 'Play the graph'} onPress={startPlay} />
          ) : playback.isPaused ? (
            <Button label="Resume" onPress={() => { stopKeyPreview(); playback.resume(); }} />
          ) : (
            <Button label="Pause" onPress={() => playback.pause()} />
          )}
          <Button label="Stop sound and vibration" tone="danger" onPress={() => { stopKeyPreview(); playback.stop(); }} disabled={!playback.isPlaying} />
          <Button
            label="I am done listening"
            tone="secondary"
            disabled={!view.canFinishExploring}
            hint="Moves on to the questions. The graph cannot be replayed after this."
            onPress={() => act(() => { playback.stop(); session.finishExploring(); })}
          />
        </Panel>
      );
    }

    case 'questions':
    case 'feedback': {
      const q = view.question;
      return (
        <Panel live>
          <Text style={styles.progress}>{`Question ${q.number} of ${q.count}`}</Text>
          <Heading level={2}>{q.prompt}</Heading>
          {view.phase === 'questions' ? (
            q.options.map((o) => (
              <Button key={o.id} label={o.label} tone="secondary" onPress={() => act(() => session.answer(o.id))} />
            ))
          ) : (
            <>
              <Body>{view.feedback.correct ? 'Correct.' : `Not quite. The answer was: ${view.feedback.correctAnswer}.`}</Body>
              <Button label="Continue" onPress={() => act(() => session.continueAfterFeedback())} />
            </>
          )}
        </Panel>
      );
    }

    case 'reconstruction':
      return (
        <Panel>
          <Heading>Rebuild the curve</Heading>
          <Body>Use the Wikki Stix on the board to make the shape of the curve you just explored. Tell the researcher when you are finished.</Body>
          <Button label="Reconstruction finished (researcher)" onPress={() => act(() => session.finishReconstruction())}
            hint="Researcher: photograph the board before pressing; the photo label is in the export." />
        </Panel>
      );

    case 'trial_done':
      return (
        <Panel>
          <Heading>{`${view.trialLabel} finished`}</Heading>
          <Button label="Next" onPress={() => act(() => session.nextTrial())} />
        </Panel>
      );

    case 'complete':
      return (
        <Panel>
          <Heading>Session complete</Heading>
          <Body>Thank you. All answers are saved on this device.</Body>
          <Button label="Finish" onPress={onExit} />
        </Panel>
      );

    case 'aborted':
      return (
        <Panel>
          <Heading>Session ended</Heading>
          <Body>Data recorded so far is saved on this device.</Body>
          <Button label="Finish" onPress={onExit} />
        </Panel>
      );

    default:
      return null;
  }
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  hidden: { width: 0, height: 0, overflow: 'hidden' },
  container: { padding: 20, gap: 16 },
  progress: { color: COLORS.muted, fontSize: 14, fontWeight: '600' },
  status: { color: COLORS.muted, fontSize: 15 },
  footer: { padding: 16, gap: 8, borderTopWidth: 1, borderTopColor: COLORS.border },
  warning: { color: COLORS.warning, fontSize: 14 },
});
