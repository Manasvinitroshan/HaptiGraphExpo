/**
 * ResearchDataScreen.js — researcher-only list and export of stored sessions.
 *
 * Writes JSON + trial CSV + response CSV next to the log and opens the system
 * share sheet for the chosen file. Export is a deliberate researcher action;
 * nothing is uploaded automatically. There is no delete control.
 */

import * as Sharing from 'expo-sharing';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Body, Button, COLORS, Heading, Panel } from '../components/ui';
import { buildExportFiles } from '../research/exportData';
import { createFileStorage } from '../research/fileStorage';
import { listSessions, readSession } from '../research/researchLog';

function summarize(sessionId, events, unreadableLines) {
  const start = events.find((e) => e.type === 'session_start');
  const status = events.some((e) => e.type === 'session_end') ? 'complete'
    : events.some((e) => e.type === 'session_abort') ? 'ended early' : 'incomplete';
  return {
    sessionId,
    code: start?.participantCode ?? '?',
    number: start?.participantNumber ?? '?',
    started: start ? new Date(start.t).toLocaleString() : '?',
    status,
    trials: events.filter((e) => e.type === 'trial_end').length,
    events: events.length,
    unreadableLines,
  };
}

export default function ResearchDataScreen({ onBack, storageFactory = createFileStorage }) {
  const [storage] = useState(() => storageFactory());
  const [sessions, setSessions] = useState(null);
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    const ids = await listSessions(storage);
    const rows = [];
    for (const id of ids) {
      const { events, unreadableLines } = await readSession(storage, id);
      rows.push(summarize(id, events, unreadableLines));
    }
    setSessions(rows.reverse());
  }, [storage]);

  useEffect(() => { load().catch((e) => setMessage(`Could not read data: ${e.message}`)); }, [load]);

  const exportSession = async (sessionId, which) => {
    try {
      const { events } = await readSession(storage, sessionId);
      const files = buildExportFiles(sessionId, events);
      const name = Object.keys(files).find((n) => n.endsWith(which));
      await storage.write(name, files[name]);
      if (!(await Sharing.isAvailableAsync())) {
        setMessage(`Saved ${name} in the app's documents folder (sharing is not available on this device).`);
        return;
      }
      await Sharing.shareAsync(storage.uriFor(name), {
        mimeType: which.endsWith('.json') ? 'application/json' : 'text/csv',
        dialogTitle: `Export ${name}`,
        UTI: which.endsWith('.json') ? 'public.json' : 'public.comma-separated-values-text',
      });
      setMessage(`Exported ${name}.`);
    } catch (e) {
      setMessage(`Export failed: ${e.message}`);
    }
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <Button label="Back" tone="secondary" onPress={onBack} style={styles.back} />
      <Heading>Research data</Heading>
      <Body muted>Sessions stored on this device. Export files contain study codes only. Share them only through channels your ethics approval allows.</Body>
      {message ? <Text style={styles.message} accessibilityLiveRegion="polite">{message}</Text> : null}
      {sessions === null ? <Body muted>Loading…</Body> : null}
      {sessions?.length === 0 ? <Body muted>No sessions recorded yet.</Body> : null}
      {sessions?.map((s) => (
        <Panel key={s.sessionId}>
          <Heading level={2}>{`${s.code} (participant ${s.number})`}</Heading>
          <Body muted>{`${s.sessionId} · ${s.started} · ${s.status} · ${s.trials} trials · ${s.events} events`}</Body>
          {s.unreadableLines > 0 ? <Text style={styles.message}>{`${s.unreadableLines} unreadable line(s) skipped.`}</Text> : null}
          <View style={styles.row}>
            <Button label="Trials CSV" tone="secondary" style={styles.flex} onPress={() => exportSession(s.sessionId, '_trials.csv')} />
            <Button label="Answers CSV" tone="secondary" style={styles.flex} onPress={() => exportSession(s.sessionId, '_responses.csv')} />
          </View>
          <Button label="Full log (JSON)" tone="secondary" onPress={() => exportSession(s.sessionId, '.json')} />
        </Panel>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: 20, gap: 16 },
  back: { alignSelf: 'flex-start' },
  message: { color: COLORS.warning, fontSize: 14 },
  row: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
});
