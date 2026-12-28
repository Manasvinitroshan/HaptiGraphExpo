/**
 * LearningScreen.js — learning mode (self-directed practice; NOT a study).
 *
 * Rewritten 2026-12-04 (previous version is in commit 128f03e):
 * - Playback uses the shared encoder: pitch = height; vibration rhythm =
 *   slope direction; strength = steepness (src/feedback/encoding.js).
 * - Typed function guesses and the regex reward are replaced by structured
 *   practice questions with immediate feedback (src/study/questions.js).
 * - Adaptation: Manual (the user picks a preset), Bandit (one preset per
 *   round, rewarded by that round's feature accuracy) or Claude (advisor).
 *   The advisor is available here only; it is blocked during study sessions.
 *
 * The equation and graph ARE shown here on purpose: this is learning mode.
 * Experimental mode (StudySessionScreen) never shows or speaks them.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import AudioEngine from '../components/AudioEngine';
import GraphVisualizer from '../components/GraphVisualizer';
import LandmarkCueSettings from '../components/LandmarkCueSettings';
import { Badge, Body, Button, COLORS, Choice, Heading, Panel, RADIUS } from '../components/ui';
import { DEFAULT_PRESET, HAPTIC_PRESETS, PRESET_IDS } from '../constants/hapticPresets';
import { encodeGraph } from '../feedback/encoding';
import useCuePlayback from '../hooks/useCuePlayback';
import interactionLogger from '../ml/interactionLogger';
import { getLearningBandit } from '../ml/learningAdaptation';
import { getAdvisorState, reportDecision, requestRecommendation, setAdaptationMode, setPreset } from '../ml/llmAdvisor';
import { familyResult, generateQuestions, scoreResponses } from '../study/questions';
import { FAMILY_LABELS, classifyFamily } from '../utils/functionFamily';
import { getLandmarkCues } from '../utils/landmarkCues';
import soundEngine from '../utils/soundEngine';

const MODES = [
  { id: 'manual', label: 'Manual' },
  { id: 'bandit', label: 'Bandit' },
  { id: 'claude', label: 'Claude' },
];
const CHANNELS = [
  { id: 'fixed', label: 'Sound and vibration' },
  { id: 'audio', label: 'Sound only' },
];
const CONFIDENCE = [
  { id: '0.2', label: 'Not sure' },
  { id: '0.5', label: 'Maybe' },
  { id: '0.9', label: 'Certain' },
];

export default function LearningScreen({ equation, graphData, onBack }) {
  const audioRef = useRef(null);
  const { width: windowWidth } = useWindowDimensions();
  const [muted, setMuted] = useState(false);
  useEffect(() => { soundEngine.setRef(audioRef.current); }, []);

  const playback = useCuePlayback();
  const [channel, setChannel] = useState('fixed');
  const [mode, setModeState] = useState(() => {
    const m = getAdvisorState().mode;
    return MODES.some((x) => x.id === m) ? m : 'manual';
  });
  const [preset, setPresetState] = useState(() => getAdvisorState().preset ?? DEFAULT_PRESET);

  // Per-round state.
  const [round, setRound] = useState(1);
  const [decision, setDecision] = useState(null);         // bandit decision for this round
  const [played, setPlayed] = useState(false);
  const [stage, setStage] = useState('explore');           // explore | questions | confidence | summary
  const [qIndex, setQIndex] = useState(0);
  const [responses, setResponses] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [comment, setComment] = useState('');
  const [summary, setSummary] = useState(null);
  const [advice, setAdvice] = useState(null);
  const questionsStartRef = useRef(0);
  const familyAnsweredAtRef = useRef(0);

  const questions = useMemo(
    () => (graphData ? generateQuestions(graphData, { includeFamily: true, expression: equation }) : []),
    [graphData, equation],
  );
  const trueFamily = useMemo(() => classifyFamily(equation), [equation]);

  const activePreset = mode === 'bandit' && decision ? decision.arm : preset;

  const toggleMute = () => { const next = !muted; setMuted(next); soundEngine.setMuted(next); };

  const handleModeChange = (m) => {
    setModeState(m);
    setAdaptationMode(m);
    setAdvice(null);
  };

  const handlePresetChange = (p) => { setPresetState(p); setPreset(p); };

  const handlePlay = () => {
    let d = decision;
    if (mode === 'bandit' && !d) {
      d = getLearningBandit().selectArm();      // one decision per round
      setDecision(d);
    }
    const p = mode === 'bandit' ? d.arm : preset;
    const encoded = encodeGraph(graphData, { condition: channel, preset: p });
    if (playback.play(encoded, { landmarks: getLandmarkCues() })) setPlayed(true);
  };

  const startQuestions = () => {
    playback.stop();
    setStage('questions');
    setQIndex(0);
    setResponses([]);
    setFeedback(null);
    questionsStartRef.current = Date.now();
  };

  const answer = (optionId) => {
    const q = questions[qIndex];
    const correct = q.correctOptionId === optionId;
    if (q.id === 'family') familyAnsweredAtRef.current = Date.now();
    setResponses((r) => [...r, { questionId: q.id, optionId }]);
    const answerLabel = q.options.find((o) => o.id === q.correctOptionId).label;
    setFeedback({ correct, answerLabel });
    AccessibilityInfo.announceForAccessibility(correct ? 'Correct.' : `Not quite. The answer was ${answerLabel}.`);
  };

  const nextQuestion = () => {
    setFeedback(null);
    if (qIndex + 1 < questions.length) setQIndex(qIndex + 1);
    else setStage('confidence');
  };

  const finishRound = () => {
    const score = scoreResponses(questions, responses);
    const familyResp = responses.find((r) => r.questionId === 'family');
    const guessedFamily = familyResp?.optionId ?? 'other';
    const result = familyResult(trueFamily, guessedFamily);
    let banditUpdate = null;
    if (mode === 'bandit' && decision) banditUpdate = getLearningBandit().update(decision.id, score.proportion);

    interactionLogger.logInteraction({
      userGuess: FAMILY_LABELS[guessedFamily] ?? guessedFamily,
      trueFunction: equation,
      trueClass: trueFamily,
      guessClass: guessedFamily,
      responseTime: Math.max(0, (familyAnsweredAtRef.current || Date.now()) - questionsStartRef.current),
      confidence: Number(confidence ?? 0.5),
      reward: score.proportion,
      mode,
      preset: activePreset,
      landmarks: getLandmarkCues(),
      result,
      comment: comment.trim(),
      timestamp: Date.now(),
    });

    setSummary({ ...score, result, banditUpdate });
    setStage('summary');
    if (mode === 'claude') fetchAdvice();
  };

  const nextRound = () => {
    setRound((r) => r + 1);
    setDecision(null);
    setPlayed(false);
    setStage('explore');
    setSummary(null);
    setConfidence(null);
    setComment('');
    setAdvice(null);
  };

  const fetchAdvice = async () => {
    setAdvice({ status: 'loading' });
    try {
      const rec = await requestRecommendation();
      setAdvice({ status: 'ready', rec });
      AccessibilityInfo.announceForAccessibility(`${rec.changed ? `Claude suggests switching to ${HAPTIC_PRESETS[rec.preset].label}.` : `Claude suggests keeping ${HAPTIC_PRESETS[rec.preset].label}.`} ${rec.reason}`);
    } catch (err) {
      setAdvice({ status: 'error', error: err.message });
    }
  };

  const decideAdvice = (accepted) => {
    if (advice?.status !== 'ready') return;
    if (accepted && advice.rec.changed) handlePresetChange(advice.rec.preset);
    reportDecision(advice.rec, accepted);
    setAdvice(null);
  };

  const f = graphData?.features ?? { peaks: [], valleys: [], zeroCrossings: [], discontinuities: [] };
  const q = questions[qIndex];

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <View style={styles.hidden}><AudioEngine engineRef={audioRef} /></View>

      <View style={styles.headerRow}>
        <Button label="Back" tone="secondary" onPress={() => { playback.stop(); onBack(); }} />
        <Button label={muted ? 'Unmute sound' : 'Mute sound'} tone="secondary" onPress={toggleMute} />
      </View>
      <Heading>Learning mode</Heading>
      <Text style={styles.equation} accessibilityLabel={`Function: ${equation}`}>{equation}</Text>
      <Body muted>{`Round ${round}. ${f.peaks.length} peak(s), ${f.valleys.length} valley(s), ${f.zeroCrossings.length} axis crossing(s)${f.discontinuities.length ? `, ${f.discontinuities.length} break(s)` : ''}.`}</Body>

      <GraphVisualizer data={graphData} currentIndex={playback.currentIndex} width={windowWidth - 2 * SCREEN_PADDING} showFeatures showSlope={false} />

      <Panel>
        <Heading level={2}>Feedback</Heading>
        <Choice label="Feedback channels" options={CHANNELS} value={channel} onChange={setChannel} />
        <Choice label="How the vibration setting is chosen" options={MODES} value={mode} onChange={handleModeChange} />
        {mode === 'manual' ? (
          <Choice label="Vibration strength" options={PRESET_IDS.map((id) => ({ id, label: HAPTIC_PRESETS[id].label }))}
            value={preset} onChange={handlePresetChange} />
        ) : (
          <Body muted>{mode === 'bandit'
            ? (decision ? `This round uses ${HAPTIC_PRESETS[decision.arm].label}${decision.explored ? ' (exploring)' : ''}.` : 'The bandit picks a strength when you press Play.')
            : `Current strength: ${HAPTIC_PRESETS[preset].label}. Claude may suggest a change after each round.`}</Body>
        )}
      </Panel>

      <LandmarkCueSettings disabled={playback.isPlaying} />

      {stage === 'explore' ? (
        <Panel live>
          <Text style={styles.status}>{`Playback: ${playback.statusLabel}`}</Text>
          {!playback.isPlaying ? (
            <Button label={played ? 'Play again' : 'Play'} onPress={handlePlay} />
          ) : playback.isPaused ? (
            <Button label="Resume" onPress={playback.resume} />
          ) : (
            <Button label="Pause" onPress={playback.pause} />
          )}
          <Button label="Stop sound and vibration" tone="danger" onPress={playback.stop} disabled={!playback.isPlaying} />
          <Button label="Practice questions" tone="secondary" disabled={!played} onPress={startQuestions} />
        </Panel>
      ) : null}

      {stage === 'questions' && q ? (
        <Panel live>
          <Text style={styles.status}>{`Question ${qIndex + 1} of ${questions.length}`}</Text>
          <Heading level={2}>{q.prompt}</Heading>
          {feedback ? (
            <>
              <Body>{feedback.correct ? 'Correct.' : `Not quite. The answer was: ${feedback.answerLabel}.`}</Body>
              <Button label="Next" onPress={nextQuestion} />
            </>
          ) : q.options.map((o) => (
            <Button key={o.id} label={o.label} tone="secondary" onPress={() => answer(o.id)} />
          ))}
        </Panel>
      ) : null}

      {stage === 'confidence' ? (
        <Panel>
          <Heading level={2}>How sure were you about the kind of function?</Heading>
          <Choice label="Confidence" options={CONFIDENCE} value={confidence} onChange={setConfidence} />
          <TextInput
            value={comment}
            onChangeText={setComment}
            placeholder="Optional: how did the sound and vibration feel?"
            placeholderTextColor={COLORS.muted}
            accessibilityLabel="Optional comment about how the sound and vibration felt"
            multiline
            style={styles.input}
          />
          <Button label="Finish round" disabled={confidence === null} onPress={finishRound} />
        </Panel>
      ) : null}

      {stage === 'summary' && summary ? (
        <Panel live>
          <Heading level={2}>Round summary</Heading>
          <Body>{`Feature questions: ${summary.correct} of ${summary.total} correct.`}</Body>
          <Body>{`Kind of function: ${summary.result === 'correct' ? 'correct' : summary.result === 'partial' ? 'close' : 'not this time'} (it is ${FAMILY_LABELS[trueFamily]}).`}</Body>
          {summary.banditUpdate ? <Body muted>{`The bandit recorded this round for ${HAPTIC_PRESETS[summary.banditUpdate.arm].label}. Results from a few rounds are not evidence that a setting is better.`}</Body> : null}
          <Button label="New round with this function" onPress={nextRound} />
        </Panel>
      ) : null}

      {advice ? <AdvisorCard advice={advice} preset={preset} onDecision={decideAdvice} onRetry={fetchAdvice} /> : null}
    </ScrollView>
  );
}

function AdvisorCard({ advice, preset, onDecision, onRetry }) {
  const currentLabel = HAPTIC_PRESETS[preset].label;
  if (advice.status === 'loading') {
    return (
      <Panel live>
        <Badge label="Claude" />
        <View style={styles.loadingRow}>
          <ActivityIndicator color={COLORS.muted} />
          <Body muted>Reviewing your answers…</Body>
        </View>
      </Panel>
    );
  }
  if (advice.status === 'error') {
    return (
      <Panel>
        <Badge label="Claude" />
        <Heading level={2}>No suggestion this time</Heading>
        <Body muted>{advice.error}</Body>
        <Body muted>{`Your setting stays ${currentLabel}.`}</Body>
        <Button label="Try again" tone="secondary" onPress={onRetry} />
      </Panel>
    );
  }
  const { rec } = advice;
  const nextLabel = HAPTIC_PRESETS[rec.preset].label;
  return (
    <Panel>
      <Badge label="Claude" />
      <Heading level={2}>{rec.changed ? `Claude suggests ${nextLabel}` : `Claude suggests keeping ${currentLabel}`}</Heading>
      <Body muted>{rec.reason}</Body>
      {rec.changed ? (
        <>
          <Button label={`Switch to ${nextLabel}`} onPress={() => onDecision(true)} />
          <Button label={`Keep ${currentLabel}`} tone="secondary" onPress={() => onDecision(false)} />
        </>
      ) : (
        <Button label="OK" tone="secondary" onPress={() => onDecision(true)} />
      )}
    </Panel>
  );
}

const SCREEN_PADDING = 20;

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: SCREEN_PADDING, gap: 16 },
  hidden: { width: 0, height: 0, overflow: 'hidden' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  equation: { color: COLORS.text, fontSize: 18, fontFamily: 'Menlo' },
  status: { color: COLORS.muted, fontSize: 14 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: { minHeight: 80, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, color: COLORS.text, fontSize: 16, padding: 12, backgroundColor: 'rgba(39, 39, 42, 0.3)', textAlignVertical: 'top' },
});
