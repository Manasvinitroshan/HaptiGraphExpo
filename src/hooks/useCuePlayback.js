/**
 * useCuePlayback.js
 *
 * Plays an encoded cue stream (encodeGraph().events) left to right with
 * play / pause / resume / stop. Shared by learning mode and study mode.
 *
 * Stop is immediate: it cancels the loop, pending second pulses and landmark
 * speech (CLAUDE.md: stop controls must be accessible and effective).
 *
 * onEvent(type, detail) receives playback_start / playback_pause /
 * playback_resume / playback_stop / playback_complete for research logging.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { playCueEvent, silenceAll } from '../feedback/player';
import { getLandmarkCues } from '../utils/landmarkCues';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function useCuePlayback({ onEvent } = {}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('idle');
  const [currentIndex, setCurrentIndex] = useState(-1);

  const cancelledRef = useRef(false);
  const pausedRef = useRef(false);
  const runIdRef = useRef(0);
  const indexRef = useRef(0);
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  const emit = (type, detail = {}) => {
    try { onEventRef.current?.(type, { atIndex: indexRef.current, ...detail }); } catch { /* logging must never break playback */ }
  };

  const run = useCallback(async (encoded, landmarks, runId) => {
    const { events, config } = encoded;
    for (let i = 0; i < events.length; i++) {
      if (cancelledRef.current || runIdRef.current !== runId) return;
      while (pausedRef.current && !cancelledRef.current) await sleep(50);
      if (cancelledRef.current || runIdRef.current !== runId) return;
      const ev = events[i];
      if (ev.gapBeforeMs) await sleep(ev.gapBeforeMs);
      indexRef.current = i;
      const wait = playCueEvent(ev, landmarks, config);
      setCurrentIndex(i);
      setProgress((i + 1) / events.length);
      if (i < events.length - 1) await sleep(wait);
    }
    if (runIdRef.current === runId && !cancelledRef.current) {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentIndex(-1);
      setStatus('done');
      emit('playback_complete', { events: events.length });
    }
  }, []);

  /** Starts playback of an encoded stream. Ignored while already playing. */
  const play = useCallback((encoded, { landmarks } = {}) => {
    if (!encoded?.events?.length) return false;
    silenceAll();
    cancelledRef.current = false;
    pausedRef.current = false;
    indexRef.current = 0;
    const runId = ++runIdRef.current;
    setIsPlaying(true);
    setIsPaused(false);
    setProgress(0);
    setStatus('playing');
    emit('playback_start', { events: encoded.events.length, condition: encoded.config?.condition, preset: encoded.config?.preset });
    run(encoded, landmarks ?? getLandmarkCues(), runId);
    return true;
  }, [run]);

  const pause = useCallback(() => {
    if (!isPlaying || pausedRef.current) return;
    pausedRef.current = true;
    silenceAll();
    setIsPaused(true);
    setStatus('paused');
    emit('playback_pause');
  }, [isPlaying]);

  const resume = useCallback(() => {
    if (!pausedRef.current) return;
    pausedRef.current = false;
    setIsPaused(false);
    setStatus('playing');
    emit('playback_resume');
  }, []);

  const stop = useCallback(() => {
    const wasActive = isPlaying || pausedRef.current;
    cancelledRef.current = true;
    pausedRef.current = false;
    runIdRef.current++;
    silenceAll();
    setIsPlaying(false);
    setIsPaused(false);
    setProgress(0);
    setCurrentIndex(-1);
    setStatus('stopped');
    if (wasActive) emit('playback_stop');
  }, [isPlaying]);

  // Stop everything if the screen unmounts mid-playback.
  useEffect(() => () => { cancelledRef.current = true; runIdRef.current++; silenceAll(); }, []);

  const statusLabel = { idle: 'Ready', playing: 'Playing', paused: 'Paused', stopped: 'Stopped', done: 'Finished' }[status] ?? status;

  return { isPlaying, isPaused, progress, currentIndex, status, statusLabel, play, pause, resume, stop };
}
