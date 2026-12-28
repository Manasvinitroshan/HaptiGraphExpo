/**
 * StudySetupScreen.js — experimenter-only entry to experimental mode.
 *
 * Collects an anonymous study code and the participant number (which fixes
 * the counterbalanced condition order and stimulus sets), and whether to
 * include the exploratory adaptive condition (off by default: the approved
 * plan is to validate audio-only and fixed audio-haptic first).
 */

import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Body, Button, COLORS, Heading, Panel } from '../components/ui';
import { assignOrder } from '../study/counterbalance';
import { CONDITION_LABELS } from '../study/session';

const CODE_PATTERN = /^[A-Za-z0-9_-]{1,20}$/;

export default function StudySetupScreen({ onStart, onOpenData, onBack }) {
  const [code, setCode] = useState('');
  const [numberText, setNumberText] = useState('');
  const [includeAdaptive, setIncludeAdaptive] = useState(false);

  const number = Number(numberText);
  const codeOk = CODE_PATTERN.test(code);
  const numberOk = Number.isInteger(number) && number >= 1;

  const order = useMemo(
    () => (numberOk ? assignOrder(number, { includeAdaptive }) : null),
    [number, numberOk, includeAdaptive],
  );

  const error = code && !codeOk
    ? 'Use letters, numbers, - or _ only (for example P01). Never enter a name.'
    : numberText && !numberOk ? 'Participant number must be a whole number of 1 or more.' : null;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Button label="Back" tone="secondary" onPress={onBack} style={styles.back} />
      <Heading>Research study setup</Heading>
      <Body muted>For the researcher. In study mode graphs are never shown or spoken, answers are not revealed, and no data leaves the device.</Body>

      <Panel>
        <Text style={styles.label}>Study code (anonymous)</Text>
        <TextInput
          value={code}
          onChangeText={setCode}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder="P01"
          placeholderTextColor={COLORS.muted}
          accessibilityLabel="Study code, anonymous, for example P01"
          style={styles.input}
        />
        <Text style={styles.label}>Participant number (sets the counterbalancing order)</Text>
        <TextInput
          value={numberText}
          onChangeText={setNumberText}
          keyboardType="number-pad"
          placeholder="1"
          placeholderTextColor={COLORS.muted}
          accessibilityLabel="Participant number"
          style={styles.input}
        />
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Include adaptive condition (exploratory)</Text>
          <Switch
            value={includeAdaptive}
            trackColor={{ false: COLORS.secondary, true: COLORS.accent }}
            thumbColor={includeAdaptive ? COLORS.onAccent : COLORS.muted}
            ios_backgroundColor={COLORS.secondary}
            onValueChange={setIncludeAdaptive}
            accessibilityLabel="Include the exploratory adaptive condition"
          />
        </View>
        {error ? <Text style={styles.error} accessibilityLiveRegion="assertive">{error}</Text> : null}
      </Panel>

      {order && codeOk ? (
        <Panel live>
          <Text style={styles.label}>Plan for this participant</Text>
          {order.conditionOrder.map((c, k) => (
            <Body key={c}>{`Part ${k + 1}: ${CONDITION_LABELS[c]} (stimulus set ${order.setOrder[k]})`}</Body>
          ))}
          <Body muted>Each part: 2 practice graphs with feedback, then 4 scored graphs with questions and Wikki Stix reconstruction.</Body>
        </Panel>
      ) : null}

      <Button
        label="Start session"
        disabled={!(codeOk && numberOk)}
        onPress={() => onStart({ participantCode: code, participantNumber: number, includeAdaptive })}
        hint="Starts the study. Hand the phone to the participant afterwards."
      />
      <Button label="Research data and export" tone="secondary" onPress={onOpenData} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: 20, gap: 16 },
  back: { alignSelf: 'flex-start' },
  label: { color: COLORS.text, fontSize: 14, fontWeight: '500' },
  input: { minHeight: 48, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border, color: COLORS.text, fontSize: 18, paddingHorizontal: 12, backgroundColor: 'rgba(39, 39, 42, 0.3)' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 48 },
  switchLabel: { color: COLORS.text, fontSize: 15, flex: 1 },
  error: { color: COLORS.danger, fontSize: 14 },
});
