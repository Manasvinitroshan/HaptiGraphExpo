import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { COLORS, RADIUS } from '../components/ui';

export default function HomeScreen({ onLearningMode, onStudyMode }) {
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <Text style={styles.title} accessibilityRole="header">HaptiGraph</Text>
      <View style={styles.modes}>
        <ModeCard
          title="Learning mode"
          description="Type a function to hear and feel its graph."
          onPress={onLearningMode}
          accessibilityLabel="Learning mode"
          accessibilityHint="Type or pick a function, then explore its graph through sound and vibration"
        />
        <ModeCard
          title="Research study mode"
          description="For researchers: hidden graphs, structured questions, local data log."
          onPress={onStudyMode}
          accessibilityLabel="Research study mode, for researchers"
          accessibilityHint="Runs a counterbalanced study session with hidden graphs and local data logging"
        />
      </View>
    </ScrollView>
  );
}

function ModeCard({ title, description, onPress, accessibilityLabel, accessibilityHint }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}>
      <View style={styles.cardText}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardDescription}>{description}</Text>
      </View>
      <ChevronRight size={18} color={COLORS.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: 24, paddingTop: 40, flexGrow: 1 },
  title: { fontSize: 30, fontWeight: '600', letterSpacing: -0.6, marginBottom: 24, color: COLORS.text },
  modes: { gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  cardPressed: { backgroundColor: COLORS.raised },
  cardText: { flex: 1, gap: 4 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  cardDescription: { fontSize: 14, lineHeight: 20, color: COLORS.muted },
});
