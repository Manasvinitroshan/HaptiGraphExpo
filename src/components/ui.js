/**
 * ui.js — small shared building blocks for the learning and study screens.
 * Every control has an explicit accessibility role and label, a touch target
 * of at least 48 dp, and visible pressed / disabled states.
 *
 * Visual language follows shadcn/ui's dark "zinc" theme: neutral greys,
 * 1 px borders, 8–12 px radii, no shadows or glows, and colour reserved for
 * meaning (errors, warnings, graph features). shadcn/ui itself is a web
 * library, so the tokens are reproduced here for React Native.
 */

import { Pressable, StyleSheet, Text, View } from 'react-native';

export const COLORS = {
  bg: '#09090b',        // background (zinc-950)
  panel: '#09090b',     // card: same as background, separated by its border
  raised: '#18181b',    // muted surface: hover, pressed, insets (zinc-900)
  secondary: '#27272a', // secondary fill (zinc-800)
  border: '#27272a',    // borders and inputs (zinc-800)
  borderStrong: '#3f3f46', // axes, emphasised borders (zinc-700)
  ring: '#d4d4d8',      // focus ring (zinc-300)
  text: '#fafafa',      // foreground (zinc-50)
  muted: '#a1a1aa',     // muted foreground (zinc-400), 7.7:1 on bg
  placeholder: '#71717a', // placeholders only (zinc-500)
  accent: '#fafafa',    // primary fill
  onAccent: '#18181b',  // text on primary fill
  success: '#4ade80',   // green-400
  danger: '#f87171',    // red-400, for text and icons
  dangerFill: '#991b1b', // red-800, destructive buttons (8:1 with white text)
  warning: '#fbbf24',   // amber-400
};

export const RADIUS = { sm: 6, md: 8, lg: 12 };

export function Button({ label, onPress, disabled = false, tone = 'primary', hint, style, testID }) {
  const toneStyle = { primary: styles.primary, secondary: styles.secondary, danger: styles.danger }[tone];
  const textStyle = { primary: styles.primaryText, secondary: styles.secondaryText, danger: styles.dangerText }[tone];
  return (
    <Pressable
      testID={testID}
      onPress={disabled ? undefined : onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        toneStyle,
        disabled && styles.disabled,
        pressed && !disabled && (tone === 'secondary' ? styles.secondaryPressed : styles.pressed),
        style,
      ]}>
      <Text style={[styles.buttonText, textStyle]}>{label}</Text>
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

/** Small outlined label, e.g. to mark where a suggestion came from. */
export function Badge({ label }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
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
            style={({ pressed }) => [styles.choice, selected && styles.choiceSelected, pressed && !selected && styles.choicePressed]}>
            <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, borderRadius: RADIUS.md, paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  primary: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  secondary: { backgroundColor: 'transparent', borderColor: COLORS.border },
  danger: { backgroundColor: COLORS.dangerFill, borderColor: COLORS.dangerFill },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.85 },
  secondaryPressed: { backgroundColor: COLORS.raised },
  buttonText: { fontSize: 16, fontWeight: '500', textAlign: 'center' },
  primaryText: { color: COLORS.onAccent },
  secondaryText: { color: COLORS.text },
  dangerText: { color: COLORS.text },
  panel: { backgroundColor: COLORS.panel, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, padding: 16, gap: 12 },
  h1: { color: COLORS.text, fontSize: 24, fontWeight: '600', letterSpacing: -0.4 },
  h2: { color: COLORS.text, fontSize: 18, fontWeight: '600', letterSpacing: -0.2 },
  body: { color: COLORS.text, fontSize: 16, lineHeight: 24 },
  muted: { color: COLORS.muted, fontSize: 14, lineHeight: 20 },
  badge: { alignSelf: 'flex-start', borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { color: COLORS.muted, fontSize: 12, fontWeight: '500' },
  choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { minHeight: 48, minWidth: 48, paddingHorizontal: 14, justifyContent: 'center', borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, backgroundColor: 'transparent' },
  choicePressed: { backgroundColor: COLORS.raised },
  choiceSelected: { borderColor: COLORS.accent, backgroundColor: COLORS.accent },
  choiceText: { color: COLORS.muted, fontSize: 15, fontWeight: '500' },
  choiceTextSelected: { color: COLORS.onAccent },
});
