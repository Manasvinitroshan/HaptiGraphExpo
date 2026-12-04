import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import DrawScreen from './src/screens/DrawScreen';
import HomeScreen from './src/screens/HomeScreen';
import LearningScreen from './src/screens/LearningScreen';
import ResearchDataScreen from './src/screens/ResearchDataScreen';
import StudySessionScreen from './src/screens/StudySessionScreen';
import StudySetupScreen from './src/screens/StudySetupScreen';
import SplashScreen from './src/screens/SplashScreen';
import useGraphLearning from './src/hooks/useGraphLearning';

export default function App() {
  const [screen, setScreen] = useState('splash');
  const [studyConfig, setStudyConfig] = useState(null);
  const graphLearning = useGraphLearning();

  const handleStart = () => {
    const ready = graphLearning.generateGraphSession();
    if (ready) setScreen('learning');
  };

  if (screen === 'splash') {
    return (
      <SafeAreaProvider>
        <StatusBar style="light" />
        <SplashScreen onFinish={() => setScreen('home')} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" />

        {screen === 'home' && (
          <HomeScreen
            equation={graphLearning.equation}
            setEquation={graphLearning.setEquation}
            onStart={handleStart}
            isLoading={graphLearning.isLoading}
            onDrawMode={() => setScreen('draw')}
            onStudyMode={() => setScreen('studySetup')}
          />
        )}
        {screen === 'learning' && (
          <LearningScreen
            equation={graphLearning.equation}
            graphData={graphLearning.graphData}
            onBack={() => setScreen('home')}
          />
        )}
        {screen === 'draw' && (
          <DrawScreen onBack={() => setScreen('home')} />
        )}
        {/* Experimental mode: separate from learning mode; no equation entry,
            hidden stimuli, persistent local log, advisor blocked. */}
        {screen === 'studySetup' && (
          <StudySetupScreen
            onBack={() => setScreen('home')}
            onOpenData={() => setScreen('researchData')}
            onStart={(config) => { setStudyConfig(config); setScreen('studySession'); }}
          />
        )}
        {screen === 'studySession' && studyConfig && (
          <StudySessionScreen
            config={studyConfig}
            onExit={() => { setStudyConfig(null); setScreen('studySetup'); }}
          />
        )}
        {screen === 'researchData' && (
          <ResearchDataScreen onBack={() => setScreen('studySetup')} />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f1117',
  },
});
