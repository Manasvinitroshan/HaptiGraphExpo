/**
 * LearningSetupScreen.js — entry to learning mode: type or pick a function,
 * preview the cues in the Feedback key, then generate the graph.
 */

import { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import AudioEngine from '../components/AudioEngine';
import GraphInput from '../components/GraphInput';
import { Body, Button, COLORS, Heading } from '../components/ui';
import soundEngine from '../utils/soundEngine';

export default function LearningSetupScreen({ equation, setEquation, onStart, isLoading, onBack }) {
  const audioRef = useRef(null);

  useEffect(() => {
    soundEngine.setRef(audioRef.current);
  }, []);

  return (
    <View style={styles.flex}>
      <View style={styles.hidden}>
        <AudioEngine engineRef={audioRef} />
      </View>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled">
        <Button label="Back" tone="secondary" onPress={onBack} style={styles.back} />
        <View style={styles.header}>
          <Heading>Learning mode</Heading>
          <Body muted>Type a function to hear and feel its graph.</Body>
        </View>
        <GraphInput
          equation={equation}
          onChangeEquation={setEquation}
          onSubmit={onStart}
          isLoading={isLoading}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.bg },
  hidden: { position: 'absolute', width: 0, height: 0, overflow: 'hidden' },
  container: { padding: 20, gap: 20, flexGrow: 1 },
  back: { alignSelf: 'flex-start' },
  header: { gap: 4 },
});
