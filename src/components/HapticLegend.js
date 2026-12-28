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
import {
  ArrowDownToLine,
  ArrowUpToLine,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Minus,
  MoveRight,
  Play,
  SignalHigh,
  SignalLow,
  SlidersHorizontal,
  Square,
  TrendingDown,
  TrendingUp,
} from 'lucide-react-native';
import { ENCODING } from '../constants/encodingConfig';
import { DEFAULT_PRESET } from '../constants/hapticPresets';
import { hapticForSlope, pitchForHeight } from '../feedback/encoding';
import { fireHaptic, fireTone } from '../feedback/player';
import useLandmarkCues from '../hooks/useLandmarkCues';
import { SOUND_CUES, cueSummary, playLandmarkCue } from '../utils/landmarkCues';
import { COLORS, RADIUS } from './ui';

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
  { landmark: 'peak',         icon: ArrowUpToLine,   label: 'Peak',   detail: 'Local maximum', intervalMs: 1200 },
  { landmark: 'valley',       icon: ArrowDownToLine, label: 'Valley', detail: 'Local minimum', intervalMs: 1200 },
  { landmark: 'zeroCrossing', icon: Crosshair,       label: 'Zero',   detail: 'Crosses y = 0', intervalMs: 900 },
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
        { id: 'height-low', icon: ChevronDown, label: 'Low', detail: 'Bottom of the graph', channels: ['sound'], preview: tonePreview(0) },
        { id: 'height-middle', icon: Minus, label: 'Middle', detail: 'Middle height', channels: ['sound'], preview: tonePreview(0.5) },
        { id: 'height-high', icon: ChevronUp, label: 'High', detail: 'Top of the graph', channels: ['sound'], preview: tonePreview(1) },
      ],
    },
  ];
  if (!soundOnly) {
    sections.push(
      {
        id: 'direction',
        heading: 'Vibration rhythm: direction',
        rows: [
          { id: 'direction-rising', icon: TrendingUp, label: 'Rising', detail: 'Single pulses', channels: ['vibration'], preview: hapticPreview('steep', 'rising', preset) },
          { id: 'direction-falling', icon: TrendingDown, label: 'Falling', detail: 'Double pulses', channels: ['vibration'], preview: hapticPreview('steep', 'falling', preset) },
          { id: 'direction-flat', icon: MoveRight, label: 'Flat', detail: 'Light ticks', channels: ['vibration'], preview: hapticPreview('flat', 'none', preset) },
        ],
      },
      {
        id: 'steepness',
        heading: 'Vibration strength: steepness',
        rows: [
          { id: 'steepness-gentle', icon: SignalLow, label: 'Gentle slope', detail: 'Lighter pulses', channels: ['vibration'], preview: hapticPreview('moderate', 'rising', preset) },
          { id: 'steepness-steep', icon: SignalHigh, label: 'Steep slope', detail: 'Stronger pulses', channels: ['vibration'], preview: hapticPreview('steep', 'rising', preset) },
        ],
      },
    );
  }
  sections.push(landmarkSection(cues, soundOnly));
  return sections;
}

// ─── Row ──────────────────────────────────────────────────────────────────────

function LegendRow({ icon: Icon, label, detail, playing, progress, disabled, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.row, (pressed || playing) && styles.rowActive, disabled && styles.rowDisabled]}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled), selected: Boolean(playing) }}
      accessibilityLabel={disabled ? `${label}: nothing to preview` : playing ? `Stop ${label} preview` : `Preview ${label} feedback for 5 seconds`}
      accessibilityHint={detail}>

      <View style={styles.rowIcon}>
        <Icon size={16} color={playing ? C.text : C.textSub} />
      </View>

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

      <View style={styles.playBtn}>
        {disabled ? <Minus size={14} color={C.textMuted} />
          : playing ? <Square size={12} color={C.text} fill={C.text} />
          : <Play size={14} color={C.textSub} />}
      </View>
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
        <SlidersHorizontal size={16} color={C.textSub} />
        <Text style={styles.toggleLabel}>Feedback key</Text>
        <Text style={styles.toggleHint}>{soundOnly ? 'Tap a row to hear it' : 'Tap a row to preview'}</Text>
        <Animated.View style={{ transform: [{ rotate: chevronRotate }] }}>
          <ChevronDown size={16} color={C.textSub} />
        </Animated.View>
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
  border:    COLORS.border,
  raised:    COLORS.raised,
  primary:   COLORS.accent,
  text:      COLORS.text,
  textSub:   COLORS.muted,
  textMuted: COLORS.placeholder,
  track:     COLORS.secondary,
};

const styles = StyleSheet.create({
  root: {
    marginTop: 12,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 10,
  },
  togglePressed: { backgroundColor: C.raised },
  toggleLabel:  { flex: 1, fontSize: 15, fontWeight: '500', color: C.text },
  toggleHint:   { fontSize: 12, color: C.textSub },

  body: {
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingHorizontal: 8,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 16,
  },

  section: { gap: 2 },
  sectionHeading: {
    fontSize: 13,
    fontWeight: '500',
    color: C.textSub,
    marginBottom: 4,
    paddingHorizontal: 8,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: RADIUS.md,
  },
  rowActive:   { backgroundColor: C.raised },
  rowDisabled: { opacity: 0.5 },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText:     { flex: 1 },
  rowLabel:    { fontSize: 14, fontWeight: '500', color: C.text },
  rowDetail:   { fontSize: 13, color: C.textSub, marginTop: 1 },

  progressTrack: {
    height: 2,
    backgroundColor: C.track,
    borderRadius: 1,
    overflow: 'hidden',
    marginTop: 6,
  },
  progressFill: {
    height: 2,
    backgroundColor: C.primary,
    borderRadius: 1,
  },

  playBtn: { width: 20, alignItems: 'center', justifyContent: 'center' },
});
