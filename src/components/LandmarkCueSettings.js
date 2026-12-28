/**
 * LandmarkCueSettings.js
 *
 * Lets the participant choose the vibration and the sound fired at peaks,
 * valleys and zero crossings, in both Bandit and Claude modes. Every change
 * plays the new cue straight away, so choices are made by feel and ear.
 *
 * Screen readers: each setting is one adjustable control (swipe up or down
 * to change it); the arrows are for touch.
 */

import { useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Play, TriangleAlert } from 'lucide-react-native';
import useLandmarkCues from '../hooks/useLandmarkCues';
import {
  CUE_SETS,
  LANDMARKS,
  LANDMARK_LABELS,
  SOUND_CUES,
  VIBRATION_CUES,
  applyCueSet,
  cueSummary,
  findCueProblems,
  matchingCueSet,
  playLandmarkCue,
  setLandmarkCue,
} from '../utils/landmarkCues';
import { COLORS, RADIUS } from './ui';

export default function LandmarkCueSettings({ disabled = false }) {
  const cues = useLandmarkCues();
  const [open, setOpen] = useState(false);

  const activeSet = matchingCueSet(cues);
  const setLabel  = activeSet ? CUE_SETS[activeSet].label : 'Custom';
  const problems  = findCueProblems(cues);

  const changeCue = (landmark, channel, optionId) => {
    setLandmarkCue(landmark, channel, optionId);
    // Play only the channel that changed, so the new choice is easy to judge.
    playLandmarkCue(landmark, undefined, {
      vibration: channel === 'vibration',
      sound:     channel === 'sound',
    });
  };

  const chooseSet = (setId) => {
    applyCueSet(setId);
    AccessibilityInfo.announceForAccessibility(
      `${CUE_SETS[setId].label} cues. ${CUE_SETS[setId].description}`,
    );
  };

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => setOpen(!open)}
        style={({ pressed }) => [styles.header, pressed && styles.headerPressed]}
        accessibilityRole="button"
        accessibilityLabel={`Landmark cues: ${setLabel}`}
        accessibilityState={{ expanded: open }}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Landmark cues</Text>
          <Text style={styles.subtitle}>{setLabel} · peaks, valleys, zero crossings</Text>
        </View>
        {open ? <ChevronUp size={16} color={C.sub} /> : <ChevronDown size={16} color={C.sub} />}
      </Pressable>

      {open && (
        <View style={styles.body}>
          <Text style={styles.hint}>
            Used in Bandit and Claude modes. Changing a cue plays it; changes apply from the next play.
          </Text>

          <Text style={styles.label}>Start from</Text>
          <View style={styles.setRow} accessibilityRole="radiogroup">
            {Object.entries(CUE_SETS).map(([id, set]) => {
              const selected = activeSet === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => chooseSet(id)}
                  disabled={disabled}
                  style={({ pressed }) => [
                    styles.setBtn,
                    selected && styles.setBtnSelected,
                    (pressed || disabled) && styles.dimmed,
                  ]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected, disabled }}
                  accessibilityLabel={`${set.label} cues`}
                  accessibilityHint={set.description}>
                  <Text style={[styles.setBtnText, selected && styles.setBtnTextSelected]}>
                    {set.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {activeSet && <Text style={styles.hint}>{CUE_SETS[activeSet].description}</Text>}

          {LANDMARKS.map((landmark) => (
            <View key={landmark} style={styles.landmark}>
              <View style={styles.landmarkHeader}>
                <Text style={styles.landmarkTitle}>{LANDMARK_LABELS[landmark]}</Text>
                <Pressable
                  onPress={() => playLandmarkCue(landmark)}
                  disabled={disabled}
                  hitSlop={8}
                  style={({ pressed }) => [styles.previewBtn, (pressed || disabled) && styles.dimmed]}
                  accessibilityRole="button"
                  accessibilityLabel={`Preview ${LANDMARK_LABELS[landmark].toLowerCase()} cue, ${cueSummary(landmark, cues)}`}>
                  <Play size={12} color={C.text} />
                  <Text style={styles.previewText}>Preview</Text>
                </Pressable>
              </View>
              <CueStepper
                title="Vibration"
                landmarkLabel={LANDMARK_LABELS[landmark]}
                options={VIBRATION_CUES}
                value={cues[landmark].vibration}
                disabled={disabled}
                onChange={(id) => changeCue(landmark, 'vibration', id)}
              />
              <CueStepper
                title="Sound"
                landmarkLabel={LANDMARK_LABELS[landmark]}
                options={SOUND_CUES}
                value={cues[landmark].sound}
                disabled={disabled}
                onChange={(id) => changeCue(landmark, 'sound', id)}
              />
            </View>
          ))}

          {problems.map((problem) => (
            <View key={problem} style={styles.problemRow}>
              <TriangleAlert size={14} color={C.warn} />
              <Text style={styles.problem}>{problem}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

// ─── CueStepper ───────────────────────────────────────────────────────────────

function CueStepper({ title, landmarkLabel, options, value, disabled, onChange }) {
  const ids   = Object.keys(options);
  const index = Math.max(0, ids.indexOf(value));
  const step  = (delta) => {
    if (disabled) return;
    onChange(ids[(index + delta + ids.length) % ids.length]);
  };
  const valueLabel = options[value]?.label ?? value;

  return (
    <View
      style={[styles.stepper, disabled && styles.dimmed]}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={`${landmarkLabel} ${title.toLowerCase()}`}
      accessibilityValue={{ text: valueLabel }}
      accessibilityHint="Swipe up or down to change."
      accessibilityState={{ disabled }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'increment') step(1);
        else if (e.nativeEvent.actionName === 'decrement') step(-1);
      }}>
      <Text style={styles.stepperTitle}>{title}</Text>
      <Pressable onPress={() => step(-1)} disabled={disabled} hitSlop={10} style={styles.arrowBtn}>
        <ChevronLeft size={18} color={C.text} />
      </Pressable>
      <Text style={styles.stepperValue} numberOfLines={1}>{valueLabel}</Text>
      <Pressable onPress={() => step(1)} disabled={disabled} hitSlop={10} style={styles.arrowBtn}>
        <ChevronRight size={18} color={C.text} />
      </Pressable>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const C = {
  raised:  COLORS.raised,
  border:  COLORS.border,
  primary: COLORS.accent,
  onPrimary: COLORS.onAccent,
  text:    COLORS.text,
  sub:     COLORS.muted,
  warn:    COLORS.warning,
};

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: C.border, overflow: 'hidden',
  },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 48, padding: 16, gap: 10 },
  headerPressed: { backgroundColor: C.raised },
  headerText: { flex: 1, gap: 2 },
  title: { fontSize: 16, fontWeight: '600', color: C.text },
  subtitle: { fontSize: 13, color: C.sub },

  body: {
    borderTopWidth: 1, borderTopColor: C.border,
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16, gap: 10,
  },
  hint: { fontSize: 13, color: C.sub, lineHeight: 18 },
  label: { fontSize: 14, color: C.text, fontWeight: '500' },

  setRow: { flexDirection: 'row', gap: 8 },
  setBtn: {
    flex: 1, minHeight: 44, justifyContent: 'center', alignItems: 'center',
    borderRadius: RADIUS.md, borderWidth: 1, borderColor: C.border,
  },
  setBtnSelected: { borderColor: C.primary, backgroundColor: C.primary },
  setBtnText: { fontSize: 14, fontWeight: '500', color: C.sub },
  setBtnTextSelected: { color: C.onPrimary },

  landmark: { gap: 6, marginTop: 6 },
  landmarkHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  landmarkTitle: { fontSize: 14, fontWeight: '600', color: C.text },
  previewBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    minHeight: 32, paddingHorizontal: 10,
    borderRadius: RADIUS.md, borderWidth: 1, borderColor: C.border,
  },
  previewText: { fontSize: 13, fontWeight: '500', color: C.text },

  stepper: {
    flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44,
    backgroundColor: C.raised, borderRadius: RADIUS.md, paddingVertical: 4, paddingHorizontal: 10,
  },
  stepperTitle: { width: 70, fontSize: 13, color: C.sub },
  arrowBtn: { minWidth: 32, minHeight: 32, alignItems: 'center', justifyContent: 'center' },
  stepperValue: { flex: 1, textAlign: 'center', fontSize: 14, fontWeight: '500', color: C.text },

  problemRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  problem: { flex: 1, fontSize: 13, color: C.warn, lineHeight: 18 },
  dimmed: { opacity: 0.5 },
});
