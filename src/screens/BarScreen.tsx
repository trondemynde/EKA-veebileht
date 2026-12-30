import React, { useCallback, useEffect } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { LogoMark } from '../bar/components/Brand';
import { ToastHost } from '../bar/components/ToastHost';
import { primeAudio, setSfxEnabled } from '../bar/game/sfx';
import { useGameStore } from '../bar/game/store';
import { colors, fonts } from '../bar/theme';
import { BarExitContext } from '../bar/navigation/BarExitContext';
import { BarTabs } from '../bar/navigation/BarTabs';
import { useCollectionStore, uniqueInsectIds } from '../lib/collectionStore';
import { useUIStore } from '../lib/uiStore';
import { useLanguageStore } from '../lib/languageStore';
import { tr } from '../bar/i18n';
import type { RootNavigation } from '../navigation/types';

export function BarScreen() {
  const navigation = useNavigation<RootNavigation>();
  const setImmersive = useUIStore((state) => state.setImmersive);
  const hydrated = useGameStore((state) => state.hydrated);
  const loadError = useGameStore((state) => state.loadError);
  const soundOn = useGameStore((state) => state.soundOn);
  const scans = useCollectionStore((state) => state.scans);
  const collectionStatus = useCollectionStore((state) => state.status);
  const language = useLanguageStore((state) => state.language);

  useEffect(() => {
    useGameStore.getState().hydrate();
    primeAudio();
  }, []);

  useFocusEffect(
    useCallback(() => {
      setImmersive(true);
      return () => setImmersive(false);
    }, [setImmersive])
  );

  useEffect(() => {
    setSfxEnabled(soundOn);
  }, [soundOn]);

  useEffect(() => {
    if (!hydrated || collectionStatus !== 'ready') return;
    useGameStore.getState().syncFieldCollection(uniqueInsectIds(scans));
  }, [hydrated, collectionStatus, scans]);

  if (!hydrated) {
    return (
      <View style={styles.boot}>
        <View style={styles.bootMark}>
          <LogoMark size={62} />
        </View>
        <Text style={styles.bootTitle}>
          {tr(
            language,
            loadError ? 'Could not load the snack bar progress.' : 'Opening the snack bar…'
          )}
        </Text>
        {loadError ? (
          <Pressable
            onPress={() => useGameStore.getState().hydrate()}
            accessibilityRole="button"
            style={styles.retry}
          >
            <Text style={styles.retryText}>{tr(language, 'Try again')}</Text>
          </Pressable>
        ) : (
          <ActivityIndicator color={colors.honeyDeep} style={styles.spinner} />
        )}
      </View>
    );
  }

  return (
    <BarExitContext.Provider value={() => navigation.goBack()}>
      <View style={styles.root}>
        <BarTabs />
        <ToastHost />
      </View>
    </BarExitContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.cream,
    userSelect: 'none',
  },
  boot: {
    flex: 1,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  bootMark: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
  },
  bootTitle: {
    marginTop: 18,
    fontFamily: fonts.display,
    fontSize: 19,
    color: colors.cocoa,
  },
  spinner: {
    marginTop: 14,
  },
  retry: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.cocoa,
  },
  retryText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.cream,
  },
});
