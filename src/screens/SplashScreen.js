/**
 * SplashScreen.js
 *
 * Intro screen shown on app launch.
 * Auto-dismisses after ~2.6 s (fade-in → hold → fade-out).
 * Tap anywhere to skip.
 */

import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import { COLORS } from '../components/ui';

export default function SplashScreen({ onFinish }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(dismiss, 2600);
    return () => clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function dismiss() {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) onFinish?.();
    });
  }

  return (
    <Pressable style={styles.root} onPress={dismiss} accessible={false}>
      <Animated.View style={[styles.inner, { opacity: fadeAnim }]}>
        <Text style={styles.appName}>HaptiGraph</Text>
        <Text style={styles.tagline}>Explore graphs through sound and vibration</Text>
      </Animated.View>
      <Animated.Text style={[styles.hint, { opacity: fadeAnim }]}>Tap to continue</Animated.Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 8,
  },
  appName: {
    fontSize: 34,
    fontWeight: '600',
    letterSpacing: -0.8,
    color: COLORS.text,
  },
  tagline: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.muted,
    textAlign: 'center',
  },
  hint: {
    position: 'absolute',
    bottom: 56,
    fontSize: 13,
    color: COLORS.muted,
  },
});
