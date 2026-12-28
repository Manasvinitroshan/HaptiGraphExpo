/**
 * GraphInput.js
 *
 * Math equation input for the HaptiGraph learning app.
 * Designed for accessibility (VoiceOver / TalkBack), real-time validation,
 * and a touch-friendly math keyboard.
 *
 * Props:
 *   equation:           string                    current equation value
 *   onChangeEquation:   (value: string) => void   called on every change
 *   onSubmit:           () => void                called when graph is generated
 */

import React, {
  useCallback,
  useRef,
  useState,
} from 'react';
import {
  AccessibilityInfo,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { Check, CircleAlert, Delete, X } from 'lucide-react-native';
import { parseEquation } from '../utils/graphParser';
import HapticLegend from './HapticLegend';
import { COLORS, RADIUS } from './ui';

// ─── Constants ────────────────────────────────────────────────────────────────

/** Preset example equations shown as quick-select chips */
const EXAMPLES = [
  { label: 'x²',        value: 'x^2'       },
  { label: 'sin(x)',    value: 'sin(x)'     },
  { label: 'cos(x)',    value: 'cos(x)'     },
  { label: 'x³',        value: 'x^3'        },
  { label: 'log(x+10)', value: 'log(x+10)'  },
  { label: '|x|',       value: 'abs(x)'     },
];

/** Buttons shown in the inline math keyboard */
const MATH_KEYS = [
  { label: 'x',    insert: 'x'    },
  { label: '+',    insert: '+'    },
  { label: '−',    insert: '-'    },
  { label: '×',    insert: '*'    },
  { label: '÷',    insert: '/'    },
  { label: '^',    insert: '^'    },
  { label: '(',    insert: '('    },
  { label: ')',    insert: ')'    },
  { label: 'sin',  insert: 'sin(' },
  { label: 'cos',  insert: 'cos(' },
  { label: 'tan',  insert: 'tan(' },
  { label: 'sqrt', insert: 'sqrt('},
  { label: 'log',  insert: 'log(' },
  { label: 'Backspace', insert: null },   // handled specially, drawn as an icon
];

const DEBOUNCE_MS = 350;

// ─── Colours ──────────────────────────────────────────────────────────────────

const C = {
  bg:          COLORS.bg,
  surface:     COLORS.raised,
  border:      COLORS.border,
  borderFocus: COLORS.ring,
  borderError: COLORS.danger,
  primary:     COLORS.accent,
  onPrimary:   COLORS.onAccent,
  text:        COLORS.text,
  textSub:     COLORS.muted,
  textMuted:   COLORS.placeholder,
  selected:    COLORS.secondary,
  error:       COLORS.danger,
  success:     COLORS.success,
};

// ─── Validation ───────────────────────────────────────────────────────────────

/**
 * Validates an equation string.
 * Compiles via the parser — returns null on success, error string on failure.
 * @param {string} eq
 * @returns {string | null}
 */
function validateEquation(eq) {
  if (!eq.trim()) return null;                     // empty → no error shown
  try {
    const result = parseEquation(eq.trim());
    if (result.length === 0) return 'Invalid expression — check your syntax.';
    return null;
  } catch {
    return 'Invalid expression — check your syntax.';
  }
}

// ─── Debounce Hook ────────────────────────────────────────────────────────────

function useDebounce(fn, delay) {
  const timer = useRef(null);
  return useCallback((...args) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => fn(...args), delay);
  }, [fn, delay]);
}

// ─── Sub-components ───────────────────────────────────────────────────────────

/** A single quick-select example chip */
const ExampleChip = React.memo(({ label, value, active, onPress }) => (
  <Pressable
    onPress={() => onPress(value)}
    style={({ pressed }) => [
      styles.chip,
      active  && styles.chipActive,
      pressed && styles.chipPressed,
    ]}
    accessibilityRole="button"
    accessibilityLabel={`Use example: ${value}`}
    accessibilityState={{ selected: active }}
    hitSlop={6}>
    <Text style={[styles.chipText, active && styles.chipTextActive]}>
      {label}
    </Text>
  </Pressable>
));

/** A single key on the inline math keyboard */
const MathKey = React.memo(({ label, onPress }) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      styles.mathKey,
      pressed && styles.mathKeyPressed,
    ]}
    accessibilityRole="button"
    accessibilityLabel={label === 'Backspace' ? 'Backspace' : `Insert ${label}`}
    hitSlop={4}>
    {label === 'Backspace'
      ? <Delete size={18} color={C.text} />
      : <Text style={styles.mathKeyText}>{label}</Text>}
  </Pressable>
));

// ─── Main Component ───────────────────────────────────────────────────────────

export default function GraphInput({ equation, onChangeEquation, onSubmit }) {
  const inputRef = useRef(null);

  // cursor position for math keyboard insertions
  const selectionRef = useRef({ start: equation?.length ?? 0, end: equation?.length ?? 0 });

  const [isFocused, setIsFocused] = useState(false);
  const [error, setError]         = useState(null);

  // ── Debounced validation ───────────────────────────────────────────────────
  const runValidation = useCallback((val) => {
    setError(validateEquation(val));
  }, []);
  const debouncedValidate = useDebounce(runValidation, DEBOUNCE_MS);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleChange = useCallback((text) => {
    onChangeEquation(text);
    debouncedValidate(text);
  }, [onChangeEquation, debouncedValidate]);

  const handleSubmit = useCallback(() => {
    const err = validateEquation(equation);
    if (err) {
      setError(err);
      AccessibilityInfo.announceForAccessibility(`Error: ${err}`);
      return;
    }
    setError(null);
    Keyboard.dismiss();
    AccessibilityInfo.announceForAccessibility(
      `Generating graph for equation: ${equation}`
    );
    onSubmit?.();
  }, [equation, onSubmit]);

  const handleExamplePress = useCallback((value) => {
    onChangeEquation(value);
    setError(null);
    AccessibilityInfo.announceForAccessibility(`Equation set to ${value}`);
  }, [onChangeEquation]);

  /** Insert a string at the current cursor position */
  const handleMathKey = useCallback((key) => {
    if (key === null) {
      // Backspace
      const { start, end } = selectionRef.current;
      if (start === end && start > 0) {
        const next = equation.slice(0, start - 1) + equation.slice(end);
        onChangeEquation(next);
        debouncedValidate(next);
      } else if (start !== end) {
        const next = equation.slice(0, start) + equation.slice(end);
        onChangeEquation(next);
        debouncedValidate(next);
      }
      return;
    }
    const { start, end } = selectionRef.current;
    const next = equation.slice(0, start) + key + equation.slice(end);
    onChangeEquation(next);
    debouncedValidate(next);
  }, [equation, onChangeEquation, debouncedValidate]);

  // ── Derived state ──────────────────────────────────────────────────────────
  const hasValue   = equation?.trim().length > 0;
  const isValid    = hasValue && !error;
  const borderColor = error
    ? C.borderError
    : isFocused
      ? C.borderFocus
      : C.border;

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.root}>

        {/* ── Header ───────────────────────────────────────────────────── */}
        <Text style={styles.title}
          accessibilityRole="header">
          Enter an equation
        </Text>
        <Text style={styles.description}>
          Type any equation using x as the variable. The graph will be
          generated across x = −10 to 10.
        </Text>

        {/* ── Example chips ────────────────────────────────────────────── */}
        <Text style={styles.sectionLabel}>Examples</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
          accessibilityLabel="Example equations">
          {EXAMPLES.map((ex) => (
            <ExampleChip
              key={ex.value}
              label={ex.label}
              value={ex.value}
              active={equation === ex.value}
              onPress={handleExamplePress} />
          ))}
        </ScrollView>

        {/* ── Text input ───────────────────────────────────────────────── */}
        <View style={[styles.inputWrapper, { borderColor }]}>
          <TextInput
            ref={inputRef}
            value={equation}
            onChangeText={handleChange}
            onSubmitEditing={handleSubmit}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onSelectionChange={(e) => {
              selectionRef.current = e.nativeEvent.selection;
            }}
            placeholder="e.g. sin(x) + x^2"
            placeholderTextColor={C.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            spellCheck={false}
            returnKeyType="done"
            keyboardType="default"
            style={[styles.input, error && styles.inputError]}
            accessibilityLabel="Equation input"
            accessibilityHint="Type a mathematical equation using x as the variable"
            accessibilityValue={{ text: equation }}
          />

          {/* Clear button */}
          {hasValue && (
            <Pressable
              onPress={() => {
                onChangeEquation('');
                setError(null);
                inputRef.current?.focus();
              }}
              style={styles.clearBtn}
              accessibilityRole="button"
              accessibilityLabel="Clear equation"
              hitSlop={8}>
              <X size={16} color={C.textSub} />
            </Pressable>
          )}
        </View>

        {/* ── Status row: error / valid indicator + char count ─────────── */}
        <View style={styles.statusRow}>
          {error ? (
            <View style={styles.statusItem}>
              <CircleAlert size={14} color={C.error} />
              <Text style={styles.errorText}
                accessibilityRole="alert"
                accessibilityLiveRegion="polite">
                {error}
              </Text>
            </View>
          ) : isValid ? (
            <View style={styles.statusItem}>
              <Check size={14} color={C.success} />
              <Text style={styles.validText}
                accessibilityLiveRegion="polite">
                Valid equation
              </Text>
            </View>
          ) : (
            <Text style={styles.hintText}>
              Use x, +, −, *, /, ^, and functions like sin( )
            </Text>
          )}
        </View>

        {/* ── Inline math keyboard ─────────────────────────────────────── */}
        {isFocused && (
          <View style={styles.mathKeyboard}
            accessibilityLabel="Math keyboard"
            accessibilityHint="Tap keys to insert math symbols">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.mathKeysRow}
              keyboardShouldPersistTaps="always">
              {MATH_KEYS.map((key) => (
                <MathKey
                  key={key.label}
                  label={key.label}
                  onPress={() => handleMathKey(key.insert)} />
              ))}
            </ScrollView>
          </View>
        )}

        {/* ── Generate button ───────────────────────────────────────────── */}
        <Pressable
          onPress={handleSubmit}
          disabled={!hasValue}
          style={({ pressed }) => [
            styles.generateBtn,
            !hasValue  && styles.generateBtnDisabled,
            pressed    && styles.generateBtnPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Generate graph"
          accessibilityHint={
            hasValue
              ? `Generate a haptic graph for ${equation}`
              : 'Enter an equation first'
          }
          accessibilityState={{ disabled: !hasValue }}>
          {({ pressed }) => (
            <Text style={[
              styles.generateBtnText,
              !hasValue && styles.generateBtnTextDisabled,
              pressed   && styles.generateBtnTextPressed,
            ]}>
              Generate graph
            </Text>
          )}
        </Pressable>

        {/* ── Haptic & sound feedback key ───────────────────────────────── */}
        <HapticLegend />

      </View>
    </TouchableWithoutFeedback>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    width: '100%',
  },

  // Header
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: C.text,
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  description: {
    fontSize: 14,
    color: C.textSub,
    lineHeight: 20,
    marginBottom: 20,
  },

  // Section label
  sectionLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: C.text,
    marginBottom: 8,
  },

  // Example chips
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 8,
    marginBottom: 20,
  },
  chip: {
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: C.border,
    minHeight: 36,
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: C.selected,
    borderColor: C.selected,
  },
  chipPressed: {
    backgroundColor: C.surface,
  },
  chipText: {
    fontSize: 14,
    color: C.textSub,
    fontWeight: '500',
  },
  chipTextActive: {
    color: C.text,
  },

  // Input wrapper
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(39, 39, 42, 0.3)',   // shadcn dark input fill
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    minHeight: 48,
  },
  input: {
    flex: 1,
    fontSize: 17,
    color: C.text,
    fontFamily: 'Menlo',    // monospace on iOS; falls back gracefully
    paddingVertical: 12,
  },
  inputError: {
    color: C.error,
  },
  clearBtn: {
    marginLeft: 4,
    minWidth: 32,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Status row
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 4,
    minHeight: 20,
  },
  statusItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  errorText: {
    fontSize: 13,
    color: C.error,
    flex: 1,
  },
  validText: {
    fontSize: 13,
    color: C.textSub,
    flex: 1,
  },
  hintText: {
    fontSize: 13,
    color: C.textSub,
    flex: 1,
  },

  // Math keyboard
  mathKeyboard: {
    marginTop: 10,
    marginBottom: 4,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: C.border,
    paddingVertical: 6,
  },
  mathKeysRow: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  mathKey: {
    minWidth: 44,
    minHeight: 44,
    backgroundColor: C.surface,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  mathKeyPressed: {
    backgroundColor: C.selected,
  },
  mathKeyText: {
    fontSize: 15,
    color: C.text,
    fontWeight: '500',
  },

  // Generate button
  generateBtn: {
    marginTop: 20,
    backgroundColor: C.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  generateBtnDisabled: {
    opacity: 0.4,
  },
  generateBtnPressed: {
    opacity: 0.85,
  },
  generateBtnText: {
    fontSize: 16,
    fontWeight: '500',
    color: C.onPrimary,
  },
  generateBtnTextDisabled: {},
  generateBtnTextPressed: {},
});
