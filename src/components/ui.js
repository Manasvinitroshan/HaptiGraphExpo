/**
 * ui.js — small shared building blocks for the learning and study screens.
 * Every control has an explicit accessibility role and label, a touch target
 * of at least 48 dp, and visible pressed / disabled states.
 */

import { Pressable, StyleSheet, Text, View } from 'react-native';

export const COLORS = {
  bg: '#0f1117',
  panel: '#1a1d2e',
  border: '#2e3248',
  text: '#e8eaf6',
  muted: '#9fa8c0',
  accent: '#4f9eff',
  success: '#4fff91',
  danger: '#ff6b6b',
  warning: '#ffcc66',
};

export function Button({ label, onPress, disabled = false, tone = 'primary', hint, style, testID }) {
  const toneStyle = { primary: styles.primary, secondary: styles.secondary, danger: styles.danger }[tone];
  return (
    <Pressable
      testID={testID}
      onPress={disabled ? undefined : onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.button, toneStyle, disabled && styles.disabled, pressed && !disabled && styles.pressed, style]}>
      <Text style={[styles.buttonText, tone === 'secondary' && styles.secondaryText]}>{label}</Text>
    </Pressable>
  );
}

export function Panel({ children, style, live }) {
  return (
    <View style={[styles.panel, style]} accessibilityLiveRegion={live ? 'polite' : undefined}>
      {children}
    </View>
  );
}

export function Heading({ children, level = 1 }) {
  return (
    <Text accessibilityRole="header" style={level === 1 ? styles.h1 : styles.h2}>
      {children}
    </Text>
  );
}

export function Body({ children, muted, style }) {
  return <Text style={[styles.body, muted && styles.muted, style]}>{children}</Text>;
}

/** A row of mutually exclusive choices announced as radio buttons. */
export function Choice({ options, value, onChange, label }) {
  return (
    <View style={styles.choiceRow} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map((o) => {
        const selected = o.id === value;
        return (
          <Pressable
            key={o.id}
            onPress={() => onChange(o.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={o.label}
            style={({ pressed }) => [styles.choice, selected && styles.choiceSelected, pressed && styles.pressed]}>
            <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 52, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  primary: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  secondary: { backgroundColor: COLORS.panel, borderColor: COLORS.border },
  danger: { backgroundColor: '#5a1f24', borderColor: COLORS.danger },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.75 },
  buttonText: { color: '#0b0d14', fontSize: 17, fontWeight: '700', textAlign: 'center' },
  secondaryText: { color: COLORS.text },
  panel: { backgroundColor: COLORS.panel, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, padding: 16, gap: 12 },
  h1: { color: COLORS.text, fontSize: 24, fontWeight: '800' },
  h2: { color: COLORS.text, fontSize: 18, fontWeight: '700' },
  body: { color: COLORS.text, fontSize: 16, lineHeight: 23 },
  muted: { color: COLORS.muted, fontSize: 14 },
  choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { minHeight: 48, minWidth: 48, paddingHorizontal: 14, justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.bg },
  choiceSelected: { borderColor: COLORS.accent, backgroundColor: '#1d2f4d' },
  choiceText: { color: COLORS.muted, fontSize: 15, fontWeight: '600' },
  choiceTextSelected: { color: COLORS.text },
});
