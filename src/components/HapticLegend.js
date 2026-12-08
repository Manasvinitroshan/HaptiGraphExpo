/**
 * HapticLegend.js
 *
 * Interactive feedback key: tap a row to preview that cue for 5 s; tap it
 * again, or another row, to stop. One preview plays at a time.
 *
 * Used on the learning screen and, filtered by condition, in every phase of a
 * study session (approved 2026-12-06):
 *   condition 'audio'               sound rows only; landmark previews play
 *                                   their sound and never vibrate
 *   'fixed', 'adaptive' or none     sound and vibration rows
 * Vibration previews use `preset`, so in the adaptive condition the key feels
 * like the graph being explored.
 *
 * Props (all optional):
 *   condition         'audio' | 'fixed' | 'adaptive'
 *   preset            haptic strength preset id (default: DEFAULT_PRESET)
 *   onPreview({ cue, channels })  called before a preview starts; if it
 *                     throws, the preview does not play
 *   onBeforePreview() called before a preview starts (e.g. to pause a graph)
 *   stopSignal        any change stops the current preview
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { ENCODING } from '../constants/encodingConfig';
import { DEFAULT_PRESET } from '../constants/hapticPresets';
import { hapticForSlope, pitchForHeight } from '../feedback/encoding';
import { fireHaptic, fireTone } from '../feedback/player';
import useLandmarkCues from '../hooks/useLandmarkCues';
import { SOUND_CUES, cueSummary, playLandmarkCue } from '../utils/landmarkCues';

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

const hapticPreview = (slopeClass, direction, preset) => () => loop(() => {
  fireHaptic(hapticForSlope(slopeClass, direction, preset));
}, PERIOD);

const LANDMARK_ROWS = [
  { landmark: 'peak',         icon: '🔔', label: 'Peak',   detail: 'Local maximum', intervalMs: 1200 },
  { landmark: 'valley',       icon: '⚠️', label: 'Valley', detail: 'Local minimum', intervalMs: 1200 },
  { landmark: 'zeroCrossing', icon: '✦',  label: 'Zero',   detail: 'Crosses y = 0', intervalMs: 900 },
];

// Landmark rows follow the participant's cue choices (Landmark cues card on
// the learning screen), so the key always previews what playback will fire.
function landmarkSection(cues, soundOnly) {
  return {
    id: 'events',
    heading: 'Landmarks',
    rows: LANDMARK_ROWS.map(({ landmark, icon, label, detail, intervalMs }) => {
      const cue = cues?.[landmark] ?? {};
      const hasSound = Boolean(cue.sound) && cue.sound !== 'off';
      const hasVibration = Boolean(cue.vibration) && cue.vibration !== 'off';
      if (soundOnly) {
        return {
          id: `landmark-${landmark}`,
          icon,
          label,
          detail: `${detail} · ${hasSound ? (SOUND_CUES[cue.sound]?.label ?? cue.sound) : 'No sound set'}`,
          channels: ['sound'],
          preview: hasSound ? () => loop(() => playLandmarkCue(landmark, cues, { vibration: false }), intervalMs) : null,
        };
      }
      const channels = [hasSound && 'sound', hasVibration && 'vibration'].filter(Boolean);
      return {
        id: `landmark-${landmark}`,
        icon,
        label,
        detail: `${detail} · ${cueSummary(landmark, cues)}`,
        channels,
        preview: channels.length ? () => loop(() => playLandmarkCue(landmark, cues), intervalMs) : null,
      };
    }),
  };
}

/**
 * The key's sections for a condition. Pure, so the filtering is unit-tested.
 * @param {{ condition?: string, preset?: string, cues?: object }} options
 */
export function cueKeySections({ condition, preset = DEFAULT_PRESET, cues } = {}) {
  const soundOnly = condition === 'audio';
  const sections = [
    {
      id: 'height',
      heading: 'Sound pitch: height of the curve',
      rows: [
        { id: 'height-low', icon: '⬇', label: 'Low', detail: 'Bottom of the graph', channels: ['sound'], preview: tonePreview(0) },
        { id: 'height-middle', icon: '➡', label: 'Middle', detail: 'Middle height', channels: ['sound'], preview: tonePreview(0.5) },
        { id: 'height-high', icon: '⬆', label: 'High', detail: 'Top of the graph', channels: ['sound'], preview: tonePreview(1) },
      ],
    },
  ];
  if (!soundOnly) {
    sections.push(
      {
        id: 'direction',
        heading: 'Vibration rhythm: direction',
        rows: [
          { id: 'direction-rising', icon: '↗', label: 'Rising', detail: 'Single pulses', channels: ['vibration'], preview: hapticPreview('steep', 'rising', preset) },
          { id: 'direction-falling', icon: '↘', label: 'Falling', detail: 'Double pulses', channels: ['vibration'], preview: hapticPreview('steep', 'falling', preset) },
          { id: 'direction-flat', icon: '〰', label: 'Flat', detail: 'Light ticks', channels: ['vibration'], preview: hapticPreview('flat', 'none', preset) },
        ],
      },
      {
        id: 'steepness',
        heading: 'Vibration strength: steepness',
        rows: [
          { id: 'steepness-gentle', icon: '◔', label: 'Gentle slope', detail: 'Lighter pulses', channels: ['vibration'], preview: hapticPreview('moderate', 'rising', preset) },
          { id: 'steepness-steep', icon: '●', label: 'Steep slope', detail: 'Stronger pulses', channels: ['vibration'], preview: hapticPreview('steep', 'rising', preset) },
        ],
      },
    );
  }
  sections.push(landmarkSection(cues, soundOnly));
  return sections;
}

// ─── Row ──────────────────────────────────────────────────────────────────────

function LegendRow({ icon, label, detail, playing, progress, disabled, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.row, (pressed || playing) && styles.rowActive, disabled && styles.rowDisabled]}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled), selected: Boolean(playing) }}
      accessibilityLabel={disabled ? `${label}: nothing to preview` : playing ? `Stop ${label} preview` : `Preview ${label} feedback for 5 seconds`}
      accessibilityHint={detail}>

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
        {disabled ? '–' : playing ? '■' : '▶'}
      </Text>
    </Pressable>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function HapticLegend({ condition, preset = DEFAULT_PRESET, onPreview, onBeforePreview, stopSignal } = {}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(null);     // id of the row playing
  const [progress, setProgress] = useState(0);    // 0–1 over 5 s
  const timers = useRef({ stop: null, auto: null, tick: null });
  const cues = useLandmarkCues();
  const sections = cueKeySections({ condition, preset, cues });
  const soundOnly = condition === 'audio';
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const clearTimers = useCallback(() => {
    const t = timers.current;
    t.stop?.();
    clearTimeout(t.auto);
    clearInterval(t.tick);
    timers.current = { stop: null, auto: null, tick: null };
  }, []);

  const stopPreview = useCallback(() => {
    clearTimers();
    setActive(null);
    setProgress(0);
  }, [clearTimers]);

  // Stop on unmount, and whenever the host signals or the setting changes.
  useEffect(() => clearTimers, [clearTimers]);
  useEffect(() => { stopPreview(); }, [stopSignal, condition, preset, stopPreview]);

  function handlePress(row) {
    if (active === row.id) {
      stopPreview();
      return;
    }
    clearTimers();
    try {
      onBeforePreview?.();
      onPreview?.({ cue: row.id, channels: row.channels });
    } catch {
      stopPreview();
      return;
    }
    timers.current.stop = row.preview?.() ?? null;
    setActive(row.id);
    setProgress(0);

    const start = Date.now();
    timers.current.tick = setInterval(() => {
      setProgress(Math.min((Date.now() - start) / PREVIEW_DURATION, 1));
    }, 50);
    timers.current.auto = setTimeout(stopPreview, PREVIEW_DURATION);
  }

  function toggle() {
    if (open) stopPreview();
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
        <Text style={styles.toggleHint}>{soundOnly ? 'tap row to hear (5 s)' : 'tap row to preview (5 s)'}</Text>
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
                <LegendRow
                  key={r.id}
                  icon={r.icon}
                  label={r.label}
                  detail={r.detail}
                  disabled={!r.preview}
                  playing={active === r.id}
                  progress={active === r.id ? progress : 0}
                  onPress={() => handlePress(r)}
                />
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
  rowActive:   { backgroundColor: C.active },
  rowDisabled: { opacity: 0.5 },
  rowIcon:     { fontSize: 18, width: 26, textAlign: 'center' },
  rowText:     { flex: 1 },
  rowLabel:    { fontSize: 13, fontWeight: '600', color: C.text },
  rowDetail:   { fontSize: 11, color: C.textSub, marginBottom: 3 },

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
