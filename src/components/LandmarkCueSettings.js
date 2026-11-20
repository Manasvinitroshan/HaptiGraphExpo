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
        <Text style={styles.chevron}>{open ? '▴' : '▾'}</Text>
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
                  <Text style={styles.previewText}>▶ Preview</Text>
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
            <Text key={problem} style={styles.problem}>⚠ {problem}</Text>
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
        <Text style={styles.arrow}>‹</Text>
      </Pressable>
      <Text style={styles.stepperValue} numberOfLines={1}>{valueLabel}</Text>
      <Pressable onPress={() => step(1)} disabled={disabled} hitSlop={10} style={styles.arrowBtn}>
        <Text style={styles.arrow}>›</Text>
      </Pressable>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const C = {
  surface: '#1a1d2e',
  inset:   '#12151f',
  border:  '#2e3248',
  primary: '#4f9eff',
  text:    '#e8eaf6',
  sub:     '#9fa8c0',
  muted:   '#5a6080',
  warn:    '#f0b429',
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.surface, borderRadius: 14,
    borderWidth: 1, borderColor: C.border, overflow: 'hidden',
  },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 10 },
  headerPressed: { backgroundColor: '#222638' },
  headerText: { flex: 1, gap: 2 },
  title: { fontSize: 14, fontWeight: '700', color: C.text },
  subtitle: { fontSize: 12, color: C.sub },
  chevron: { fontSize: 14, color: C.muted },

  body: {
    borderTopWidth: 1, borderTopColor: C.border,
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16, gap: 10,
  },
  hint: { fontSize: 12, color: C.sub, lineHeight: 17 },
  label: { fontSize: 12, color: C.sub, fontWeight: '600' },

  setRow: { flexDirection: 'row', gap: 8 },
  setBtn: {
    flex: 1, paddingVertical: 10, alignItems: 'center',
    borderRadius: 10, borderWidth: 1.5, borderColor: C.border,
  },
  setBtnSelected: { borderColor: C.primary, backgroundColor: C.primary + '22' },
  setBtnText: { fontSize: 12, fontWeight: '600', color: C.sub },
  setBtnTextSelected: { color: C.primary },

  landmark: { gap: 6, marginTop: 4 },
  landmarkHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  landmarkTitle: { fontSize: 13, fontWeight: '700', color: C.text },
  previewBtn: { paddingVertical: 4, paddingHorizontal: 8 },
  previewText: { fontSize: 12, fontWeight: '700', color: C.primary },

  stepper: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: C.inset, borderRadius: 10, paddingVertical: 6, paddingHorizontal: 10,
  },
  stepperTitle: { width: 66, fontSize: 12, color: C.sub },
  arrowBtn: { paddingHorizontal: 8, paddingVertical: 2 },
  arrow: { fontSize: 20, color: C.primary, fontWeight: '700' },
  stepperValue: { flex: 1, textAlign: 'center', fontSize: 13, fontWeight: '600', color: C.text },

  problem: { fontSize: 12, color: C.warn, lineHeight: 17 },
  dimmed: { opacity: 0.5 },
});
