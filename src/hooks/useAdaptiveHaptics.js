/**
 * @deprecated LEGACY (not used since 2026-12-04; kept for reference and to
 * preserve the original implementation). Superseded by the per-trial design:
 * src/feedback/encoding.js, src/ml/trialBandit.js, src/study/questions.js.
 * Reasons: per-point exploration scrambled the encoding, one reward was
 * credited to ~200 actions, and the regex reward mislabelled functions
 * (research/codebase-audit.md A5, C1, C5). Do not wire back into the app.
 */
/**
 * useAdaptiveHaptics.js  (Expo version)
 *
 * Closed-loop RLHF hook. Identical logic to the bare-RN version but
 * uses expo-haptics via hapticEngine.js instead of react-native-haptic-feedback.
 *
 * Flow:
 *   1. playAdaptiveHaptics(graphData)
 *      — for each point: bandit selects action → haptic fires → action recorded
 *   2. submitUserFeedback(userGuess, confidence, trueFunction)
 *      — computes reward → updates bandit Q-table → logs interaction
 *
 * Compatible with HapticController (pass as haptics prop).
 * Extra fields: sessionReady, lastReward, lastBreakdown, submitUserFeedback.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { getAdaptiveHaptic } from '../ml/adaptiveEngine';
import interactionLogger from '../ml/interactionLogger';
import banditModel from '../ml/banditModel';
import { computeReward } from '../ml/rewardModel';
import { DEFAULT_PRESET, applyPreset, presetForArm } from '../constants/hapticPresets';
import { buildHapticSequence, playHapticEvent } from '../utils/hapticEngine';
import {
  getLandmarkCues,
  landmarkHoldMs,
  playLandmarkCue,
  stopLandmarkSpeech,
} from '../utils/landmarkCues';
import soundEngine from '../utils/soundEngine';

export default function useAdaptiveHaptics() {

  const [isPlaying,    setIsPlaying]    = useState(false);
  const [isPaused,     setIsPaused]     = useState(false);
  const [progress,     setProgress]     = useState(0);
  const [status,       setStatus]       = useState('idle');
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [lastReward,    setLastReward]    = useState(null);
  const [lastBreakdown, setLastBreakdown] = useState(null);

  const cancelledRef        = useRef(false);
  const pausedRef           = useRef(false);
  const indexRef            = useRef(0);
  const totalRef            = useRef(0);
  const sessionActionsRef   = useRef([]);
  const playbackDoneTimeRef = useRef(0);
  // 'bandit': per-point arm chosen by the bandit (original behaviour).
  // 'claude': fixed gain preset the participant accepted from Claude.
  // landmarks: the participant's landmark cues, fixed for the whole session.
  const sessionConfigRef    = useRef({ mode: 'bandit', preset: DEFAULT_PRESET, landmarks: getLandmarkCues() });

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const waitWhilePaused = useCallback(async () => {
    while (pausedRef.current && !cancelledRef.current) await sleep(50);
  }, []);

  const runLoop = useCallback(async (sequence) => {
    const total = sequence.length;
    totalRef.current = total;
    const { mode, preset, landmarks } = sessionConfigRef.current;

    for (let i = 0; i < total; i++) {
      if (cancelledRef.current) break;

      if (pausedRef.current) {
        indexRef.current = i;
        await waitWhilePaused();
        if (cancelledRef.current) break;
      }

      const event = sequence[i];

      // The bandit picks this point's action (speed, volume, tap strength).
      // Claude mode keeps its speed and volume variation, but the accepted
      // preset sets tap strength and scales the volume. Claude-mode sessions
      // never update the bandit (see sessionActionsRef below).
      const banditEvent = getAdaptiveHaptic(
        { slope: event.slope, curvature: event.curvature, feature: event.feature },
        banditModel,
      );
      const adaptiveEvent = mode === 'claude'
        ? applyPreset(event, preset, banditEvent)
        : banditEvent;

      let delay = adaptiveEvent.delay;

      if (adaptiveEvent.feature) {
        // Landmarks fire the participant's chosen cue in both modes
        // (utils/landmarkCues.js), held long enough not to be cut off.
        playLandmarkCue(adaptiveEvent.feature, landmarks);
        delay = Math.max(delay, landmarkHoldMs(adaptiveEvent.feature, landmarks));
      } else {
        playHapticEvent(adaptiveEvent);

        // Baseline points: tone pitch driven by slope magnitude,
        //   |slope| ≈ 0  →  low pitch  (~150 Hz)
        //   |slope| ≥ 10 →  high pitch (~900 Hz)
        const slopeAbs  = Math.abs(event.slope ?? 0);
        const MIN_FREQ  = 150;
        const MAX_FREQ  = 900;
        const MAX_SLOPE = 10;
        const t         = Math.min(slopeAbs / MAX_SLOPE, 1);
        // Logarithmic interpolation so low-slope changes are perceptible
        const slopeFreq = Math.round(
          MIN_FREQ * Math.pow(MAX_FREQ / MIN_FREQ, t),
        );
        soundEngine.playTone({
          toneFreq: slopeFreq,
          toneVol:  adaptiveEvent.toneVol ?? adaptiveEvent.action?.toneVol ?? 0.5,
          toneWave: adaptiveEvent.action?.toneWave ?? 'sine',
          delay:    adaptiveEvent.delay,
        });
      }

      // Record bandit actions for the reward update later. Claude-mode
      // sessions are not credited to the bandit, so the two stay separate.
      if (mode === 'bandit') {
        sessionActionsRef.current.push({
          stateKey:  adaptiveEvent.stateKey,
          actionIdx: adaptiveEvent.actionIdx,
        });
      }

      indexRef.current = i;
      setCurrentIndex(i);
      setProgress((i + 1) / total);

      if (i < total - 1) await sleep(delay);
    }

    if (!cancelledRef.current) {
      playbackDoneTimeRef.current = Date.now();
      setStatus('done');
      setIsPlaying(false);
      setIsPaused(false);
      setProgress(1);
      setCurrentIndex(-1);
    }
  }, [waitWhilePaused]);

  /**
   * @param {Object} graphData
   * @param {{ mode?: 'bandit'|'claude', preset?: 'light'|'normal'|'heavy' }} [config]
   */
  const playAdaptiveHaptics = useCallback((graphData, config) => {
    if (isPlaying) return;
    if (!graphData?.points?.length) { setStatus('idle'); return; }

    const sequence = buildHapticSequence(graphData);
    if (!sequence.length) { setStatus('idle'); return; }

    sessionConfigRef.current = {
      mode:      config?.mode === 'claude' ? 'claude' : 'bandit',
      preset:    config?.preset ?? DEFAULT_PRESET,
      landmarks: getLandmarkCues(),   // snapshot: changes apply from the next play
    };

    cancelledRef.current        = false;
    pausedRef.current           = false;
    indexRef.current            = 0;
    sessionActionsRef.current   = [];
    playbackDoneTimeRef.current = 0;
    totalRef.current            = sequence.length;

    setProgress(0);
    setCurrentIndex(-1);
    setLastReward(null);
    setLastBreakdown(null);
    setIsPlaying(true);
    setIsPaused(false);
    setStatus('playing');

    runLoop(sequence);
  }, [isPlaying, runLoop]);

  const startHaptics = playAdaptiveHaptics;

  const stopHaptics = useCallback(() => {
    cancelledRef.current = true;
    pausedRef.current    = false;
    stopLandmarkSpeech();
    setIsPlaying(false);
    setIsPaused(false);
    setProgress(0);
    setCurrentIndex(-1);
    setStatus('stopped');
  }, []);

  const pauseHaptics = useCallback(() => {
    if (!isPlaying || isPaused) return;
    pausedRef.current = true;
    setIsPaused(true);
    setStatus('paused');
  }, [isPlaying, isPaused]);

  const resumeHaptics = useCallback(() => {
    if (!isPlaying || !isPaused) return;
    pausedRef.current = false;
    setIsPaused(false);
    setStatus('playing');
  }, [isPlaying, isPaused]);

  /**
   * Close the RLHF loop — compute reward and update the bandit.
   * @param {string} userGuess      e.g. "x^2"
   * @param {number} confidence     0–1
   * @param {string} trueFunction   the actual equation played
   * @param {{ comment?: string }} [extras]  optional free-text comment
   */
  const submitUserFeedback = useCallback((userGuess, confidence, trueFunction, extras) => {
    const responseTime = playbackDoneTimeRef.current > 0
      ? Date.now() - playbackDoneTimeRef.current
      : 0;

    const { reward, breakdown } = computeReward({
      trueFunction: trueFunction ?? '',
      userGuess:    userGuess    ?? '',
      responseTime,
      confidence:   confidence   ?? 0,
    });

    // Update bandit for every (state, action) pair from this session
    const { updateModel } = require('../ml/adaptiveEngine');
    for (const { stateKey, actionIdx } of sessionActionsRef.current) {
      updateModel(stateKey, actionIdx, reward, banditModel);
    }

    // Build dominant state/action summary for logging
    const stateCounts  = {};
    const actionCounts = [0, 0, 0];
    for (const { stateKey, actionIdx } of sessionActionsRef.current) {
      stateCounts[stateKey] = (stateCounts[stateKey] ?? 0) + 1;
      actionCounts[actionIdx]++;
    }
    const dominantStateKey  = Object.entries(stateCounts).sort((a,b) => b[1]-a[1])[0]?.[0] ?? 'low_flat';
    const dominantActionIdx = actionCounts.indexOf(Math.max(...actionCounts));
    const { ACTIONS } = require('../ml/banditModel');
    const dominantAction = ACTIONS[dominantActionIdx] ?? { intensity: 1.0, frequency: 150, duration: 80 };
    const [slopeBucket, curvBucket] = dominantStateKey.split('_');

    const { mode, preset, landmarks } = sessionConfigRef.current;
    const isBandit = mode === 'bandit';

    interactionLogger.logInteraction({
      state:        { slope: slopeBucket ?? 'unknown', curvature: curvBucket ?? 'unknown' },
      action:       isBandit
        ? { intensity: dominantAction.intensity, frequency: dominantAction.frequency, duration: dominantAction.duration }
        : undefined,
      userGuess:    userGuess    ?? '',
      trueFunction: trueFunction ?? '',
      responseTime,
      confidence:   confidence   ?? 0,
      reward,
      mode,
      preset:       isBandit ? presetForArm(dominantActionIdx) : preset,
      landmarks,
      trueClass:    breakdown.trueClass,
      guessClass:   breakdown.guessClass,
      result:       breakdown.isExact ? 'correct' : breakdown.isSameSuperclass ? 'partial' : 'incorrect',
      comment:      extras?.comment ?? '',
      timestamp: Date.now(),
    });

    setLastReward(reward);
    setLastBreakdown(breakdown);
    sessionActionsRef.current = [];

    return { reward, breakdown };
  }, []);

  useEffect(() => () => {
    cancelledRef.current = true;
    pausedRef.current    = false;
  }, []);

  const statusLabel = {
    idle:    'Ready',
    playing: `Playing… ${Math.round(progress * 100)}%`,
    paused:  `Paused at ${Math.round(progress * 100)}%`,
    stopped: 'Stopped',
    done:    'Complete — enter your guess below',
  }[status] ?? 'Ready';

  return {
    isPlaying, isPaused, progress, currentIndex,
    status, statusLabel,
    startHaptics, stopHaptics, pauseHaptics, resumeHaptics,
    playAdaptiveHaptics, submitUserFeedback,
    sessionReady: status === 'done' || status === 'stopped',
    lastReward, lastBreakdown,
  };
}
