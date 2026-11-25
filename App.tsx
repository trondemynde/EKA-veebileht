import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useFonts } from 'expo-font';
import { Fredoka_500Medium } from '@expo-google-fonts/fredoka/500Medium';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { Fredoka_700Bold } from '@expo-google-fonts/fredoka/700Bold';
import { SpaceGrotesk_400Regular } from '@expo-google-fonts/space-grotesk/400Regular';
import { SpaceGrotesk_500Medium } from '@expo-google-fonts/space-grotesk/500Medium';
import { SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk/600SemiBold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';
import { LogoMark, Wordmark } from './src/components/Brand';
import { ToastHost } from './src/components/ToastHost';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useGameStore } from './src/game/store';
import { primeAudio, setSfxEnabled } from './src/game/sfx';
import { colors, layout, shadow } from './src/theme';

function BootScreen() {
  return (
    <View style={styles.boot}>
      <View style={styles.bootHalo} />
      <View style={styles.bootMark}>
        <LogoMark size={88} />
      </View>
      <Wordmark />
      <Text style={styles.bootText}>Warming up the honey…</Text>
      <ActivityIndicator color={colors.cocoa} style={styles.spinner} />
    </View>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Fredoka_500Medium,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });
  const hydrated = useGameStore((state) => state.hydrated);
  const soundOn = useGameStore((state) => state.soundOn);

  useEffect(() => {
    useGameStore.getState().hydrate();
    primeAudio();
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.title = 'Bug Snack Bar';
    }
  }, []);

  useEffect(() => {
    setSfxEnabled(soundOn);
  }, [soundOn]);

  const ready = (fontsLoaded || Boolean(fontError)) && hydrated;

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <View style={styles.outer}>
          <View style={styles.decorOne} pointerEvents="none" />
          <View style={styles.decorTwo} pointerEvents="none" />
          <View style={[styles.shell, Platform.OS === 'web' && styles.shellWeb]}>
            {ready ? <RootNavigator /> : <BootScreen />}
            <ToastHost />
          </View>
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  outer: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#315E3B' : colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  decorOne: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    borderWidth: 1.5,
    borderColor: 'rgba(255,244,220,.12)',
    left: -80,
    top: '12%',
  },
  decorTwo: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: 'rgba(245,184,65,.12)',
    right: -40,
    bottom: '10%',
  },
  shell: {
    flex: 1,
    width: '100%',
    backgroundColor: colors.cream,
    overflow: 'hidden',
  },
  shellWeb: {
    maxWidth: layout.maxWidth,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: 'rgba(24,41,27,.2)',
    ...shadow,
  },
  boot: {
    flex: 1,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  bootHalo: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    borderWidth: 1,
    borderColor: 'rgba(58,43,31,.1)',
  },
  bootMark: {
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: colors.paper,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  bootText: {
    marginTop: 14,
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 11,
    letterSpacing: 0.8,
    color: colors.muted,
  },
  spinner: {
    marginTop: 16,
  },
});
