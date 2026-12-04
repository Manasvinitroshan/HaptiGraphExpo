/**
 * HapticLegend.js
 *
 * Interactive feedback key — tap any row to preview its haptic + sound for 5 s.
 * Tap again to stop early. Each preview() returns a stop() cleanup function.
 */

import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { ENCODING } from '../constants/encodingConfig';
import { DEFAULT_PRESET } from '../constants/hapticPresets';
import { hapticForSlope, pitchForHeight } from '../feedback/encoding';
import { fireHaptic, fireTone } from '../feedback/player';
import useLandmarkCues from '../hooks/useLandmarkCues';
import { cueSummary, playLandmarkCue } from '../utils/landmarkCues';

const PREVIEW_DURATION = 5000;

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Repeats fn every intervalMs, fires immediately. Returns stop(). */
function loop(fn, intervalMs) {
  fn();
  const id = setInterval(fn, intervalMs);
  return () => clearInterval(id);
}

// ─── Preview definitions ──────────────────────────────────────────────────────
// Previews use the same encoder primitives and player as real playback
// (src/feedback/encoding.js, player.js), so the key cannot drift from what a
// graph actually sounds and feels like. Encoding approved 2026-12-04:
// pitch = height; vibration rhythm = slope direction; strength = steepness.

const PERIOD = ENCODING.pointIntervalMs * ENCODING.hapticEveryN;

const tonePreview = (heightFraction) => () => loop(() => {
  fireTone({ freq: pitchForHeight(heightFraction), volume: ENCODING.toneVolume, durMs: PERIOD });
}, PERIOD);

const hapticPreview = (slopeClass, direction) => () => loop(() => {
  fireHaptic(hapticForSlope(slopeClass, direction, DEFAULT_PRESET));
}, PERIOD);

const SECTIONS = [
  {
    id: 'height',
    heading: 'Sound pitch: height of the curve',
    rows: [
      { icon: '⬇', label: 'Low', detail: 'Bottom of the graph', preview: tonePreview(0) },
      { icon: '➡', label: 'Middle', detail: 'Middle height', preview: tonePreview(0.5) },
      { icon: '⬆', label: 'High', detail: 'Top of the graph', preview: tonePreview(1) },
    ],
  },
  {
    id: 'direction',
    heading: 'Vibration rhythm: direction',
    rows: [
      { icon: '↗', label: 'Rising', detail: 'Single pulses', preview: hapticPreview('steep', 'rising') },
      { icon: '↘', label: 'Falling', detail: 'Double pulses', preview: hapticPreview('steep', 'falling') },
      { icon: '〰', label: 'Flat', detail: 'Light ticks', preview: hapticPreview('flat', 'none') },
    ],
  },
  {
    id: 'steepness',
    heading: 'Vibration strength: steepness',
    rows: [
      { icon: '◔', label: 'Gentle slope', detail: 'Lighter pulses', preview: hapticPreview('moderate', 'rising') },
      { icon: '●', label: 'Steep slope', detail: 'Stronger pulses', preview: hapticPreview('steep', 'rising') },
    ],
  },
];

// Landmark rows follow the participant's cue choices (Landmark cues card on
// the learning screen), so the key always previews what playback will fire.
const LANDMARK_ROWS = [
  { landmark: 'peak',         icon: '🔔', label: 'Peak',   detail: 'Local maximum', intervalMs: 1200 },
  { landmark: 'valley',       icon: '⚠️', label: 'Valley', detail: 'Local minimum', intervalMs: 1200 },
  { landmark: 'zeroCrossing', icon: '✦',  label: 'Zero',   detail: 'Crosses y = 0', intervalMs: 900 },
];

function landmarkSection(cues) {
  return {
    id: 'events',
    heading: 'Landmarks',
    rows: LANDMARK_ROWS.map(({ landmark, icon, label, detail, intervalMs }) => ({
      icon,
      label,
      detail: `${detail} · ${cueSummary(landmark, cues)}`,
      preview: () => loop(() => playLandmarkCue(landmark), intervalMs),
    })),
  };
}

// ─── Row ──────────────────────────────────────────────────────────────────────

function LegendRow({ icon, label, detail, preview }) {
  const [playing, setPlaying]   = useState(false);
  const [progress, setProgress] = useState(0);  // 0–1 over 5 s
  const stopRef    = useRef(null);
  const autoStopRef = useRef(null);
  const progressRef = useRef(null);

  // Clean up on unmount
  useEffect(() => () => stopAll(), []);

  function stopAll() {
    stopRef.current?.();
    clearTimeout(autoStopRef.current);
    clearInterval(progressRef.current);
    stopRef.current    = null;
    autoStopRef.current = null;
    progressRef.current = null;
  }

  function handlePress() {
    if (playing) {
      stopAll();
      setPlaying(false);
      setProgress(0);
      return;
    }

    // Start preview
    stopRef.current = preview?.();
    setPlaying(true);
    setProgress(0);

    // Tick progress bar every 50 ms
    const start = Date.now();
    progressRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      setProgress(Math.min(elapsed / PREVIEW_DURATION, 1));
    }, 50);

    // Auto-stop after 5 s
    autoStopRef.current = setTimeout(() => {
      stopAll();
      setPlaying(false);
      setProgress(0);
    }, PREVIEW_DURATION);
  }

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [styles.row, (pressed || playing) && styles.rowActive]}
      accessibilityRole="button"
      accessibilityLabel={playing ? `Stop ${label} preview` : `Preview ${label} feedback for 5 seconds`}>

      <Text style={styles.rowIcon}>{icon}</Text>

      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowDetail}>{detail}</Text>
        {/* Progress bar — only visible while playing */}
        {playing && (
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
        )}
      </View>

      <Text style={[styles.playBtn, playing && styles.playBtnActive]}>
        {playing ? '■' : '▶'}
      </Text>
    </Pressable>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function HapticLegend() {
  const [open, setOpen] = useState(false);
  const cues = useLandmarkCues();
  const sections = [...SECTIONS, landmarkSection(cues)];
  const rotateAnim = useRef(new Animated.Value(0)).current;

  function toggle() {
    Animated.timing(rotateAnim, {
      toValue: open ? 0 : 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
    setOpen(!open);
  }

  const chevronRotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  return (
    <View style={styles.root}>
      <Pressable
        onPress={toggle}
        style={({ pressed }) => [styles.toggle, pressed && styles.togglePressed]}
        accessibilityRole="button"
        accessibilityLabel="Feedback key"
        accessibilityState={{ expanded: open }}>
        <Text style={styles.toggleIcon}>🎛</Text>
        <Text style={styles.toggleLabel}>Feedback Key</Text>
        <Text style={styles.toggleHint}>tap row to preview (5 s)</Text>
        <Animated.Text style={[styles.chevron, { transform: [{ rotate: chevronRotate }] }]}>
          ▾
        </Animated.Text>
      </Pressable>

      {open && (
        <View style={styles.body}>
          {sections.map((s) => (
            <View key={s.id} style={styles.section}>
              <Text style={styles.sectionHeading}>{s.heading}</Text>
              {s.rows.map((r) => (
                <LegendRow key={r.label} {...r} />
              ))}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const C = {
  surface:    '#1a1d2e',
  border:     '#2e3248',
  primary:    '#4f9eff',
  text:       '#e8eaf6',
  textSub:    '#9fa8c0',
  textMuted:  '#5a6080',
  active:     '#1e3a5f',
};

const styles = StyleSheet.create({
  root: {
    marginTop: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
    overflow: 'hidden',
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 8,
  },
  togglePressed: { backgroundColor: '#222638' },
  toggleIcon:   { fontSize: 16 },
  toggleLabel:  { flex: 1, fontSize: 14, fontWeight: '600', color: C.textSub },
  toggleHint:   { fontSize: 11, color: C.textMuted, fontStyle: 'italic' },
  chevron:      { fontSize: 14, color: C.textMuted },

  body: {
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 14,
    gap: 14,
  },

  section: { gap: 2 },
  sectionHeading: {
    fontSize: 11,
    fontWeight: '700',
    color: C.primary,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 6,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  rowActive:  { backgroundColor: C.active },
  rowIcon:    { fontSize: 18, width: 26, textAlign: 'center' },
  rowText:    { flex: 1 },
  rowLabel:   { fontSize: 13, fontWeight: '600', color: C.text },
  rowDetail:  { fontSize: 11, color: C.textSub, marginBottom: 3 },

  progressTrack: {
    height: 2,
    backgroundColor: '#2e3248',
    borderRadius: 1,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressFill: {
    height: 2,
    backgroundColor: C.primary,
    borderRadius: 1,
  },

  playBtn:       { fontSize: 13, color: C.textMuted, width: 16, textAlign: 'center' },
  playBtnActive: { color: C.primary },
});
