import 'react-native-gesture-handler';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useFonts } from 'expo-font';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Fraunces_700Bold } from '@expo-google-fonts/fraunces/700Bold';
import { Fraunces_600SemiBold_Italic } from '@expo-google-fonts/fraunces/600SemiBold_Italic';
import { Fredoka_500Medium } from '@expo-google-fonts/fredoka/500Medium';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { Fredoka_700Bold } from '@expo-google-fonts/fredoka/700Bold';
import { SpaceGrotesk_400Regular } from '@expo-google-fonts/space-grotesk/400Regular';
import { SpaceGrotesk_500Medium } from '@expo-google-fonts/space-grotesk/500Medium';
import { SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk/600SemiBold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';
import { BrandMark } from './src/components/Brand';
import { ToastHost } from './src/components/ToastHost';
import { RootNavigator } from './src/navigation/RootNavigator';
import { AuthScreen } from './src/screens/AuthScreen';
import { PasswordResetScreen } from './src/screens/PasswordResetScreen';
import { SharedBugScreen } from './src/screens/SharedBugScreen';
import { useAuthStore } from './src/lib/authStore';
import { useCollectionStore, uniqueInsectIds } from './src/lib/collectionStore';
import { useSpeciesCatalog } from './src/lib/speciesCatalog';
import { useLanguageStore } from './src/lib/languageStore';
import { useT } from './src/i18n';
import { parseStickerCode } from './src/lib/qr';
import { useGameStore } from './src/bar/game/store';
import { backend } from './src/lib/backend';
import { colors, fonts, radius, shadow } from './src/theme';

function BootScreen() {
  const t = useT();
  return (
    <View style={styles.boot}>
      <View style={styles.bootMark}>
        <BrandMark size={78} />
      </View>
      <Text style={styles.bootTitle}>{t('Kuhu kadusid mummud?')}</Text>
      <Text style={styles.bootBody}>{t('Laen metsa ja kleepse…')}</Text>
      <ActivityIndicator color={colors.red} style={styles.bootSpinner} />
    </View>
  );
}

function readSharedBugCode() {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const value = (params.get('bug') ?? params.get('code'))?.trim();
  if (!value) return null;
  if (/^\d{1,4}$/.test(value)) {
    return `MUMM-${value.padStart(2, '0')}`;
  }
  return value;
}

function clearSharedBugParam() {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  url.searchParams.delete('bug');
  url.searchParams.delete('code');
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
}

function AppContent() {
  const [sharedCode, setSharedCode] = useState<string | null>(() => readSharedBugCode());
  const authStatus = useAuthStore((state) => state.status);
  const token = useAuthStore((state) => state.token);
  const loadCollection = useCollectionStore((state) => state.load);
  const clearCollection = useCollectionStore((state) => state.clear);
  const collectionStatus = useCollectionStore((state) => state.status);
  const scans = useCollectionStore((state) => state.scans);
  const gameHydrated = useGameStore((state) => state.hydrated);
  const catalogItems = useSpeciesCatalog((state) => state.items);
  const catalogStatus = useSpeciesCatalog((state) => state.status);
  const languageHydrated = useLanguageStore((state) => state.hydrated);
  const recoveryMode = useAuthStore((state) => state.recoveryMode);
  const previousAuthStatus = useRef<string | null>(null);

  const shared = sharedCode ? parseStickerCode(sharedCode, catalogItems) : null;
  const closeShared = () => {
    clearSharedBugParam();
    setSharedCode(null);
  };

  useEffect(() => {
    useAuthStore.getState().hydrate();
    useGameStore.getState().hydrate();
    useSpeciesCatalog.getState().hydrate();
    useLanguageStore.getState().hydrate();
  }, []);

  useEffect(() => {
    if ((authStatus === 'authenticated' && token) || authStatus === 'guest') {
      loadCollection();
    } else if (authStatus === 'anonymous') {
      clearCollection();
    }
  }, [authStatus, token, loadCollection, clearCollection]);

  useEffect(() => {
    if (backend.mode === 'supabase') {
      if (authStatus === 'guest') {
        useGameStore.getState().startGuestSession();
      } else if (authStatus === 'authenticated') {
        void useGameStore.getState().hydrate();
      } else if (authStatus === 'anonymous') {
        useGameStore.getState().resetForAuthChange();
      }
      previousAuthStatus.current = authStatus;
      return;
    }

    const wasGuest = previousAuthStatus.current === 'guest';
    if (authStatus === 'guest' && !wasGuest) {
      useGameStore.getState().startGuestSession();
    } else if (wasGuest && authStatus !== 'guest') {
      void useGameStore.getState().endGuestSession();
    }
    previousAuthStatus.current = authStatus;
  }, [authStatus]);

  useEffect(() => {
    if (!gameHydrated) return;
    if (authStatus === 'anonymous') {
      useGameStore.getState().syncFieldCollection([]);
      return;
    }
    if (
      (authStatus === 'authenticated' || authStatus === 'guest') &&
      collectionStatus === 'ready'
    ) {
      const activeIds = new Set(catalogItems.map((item) => item.id));
      useGameStore
        .getState()
        .syncFieldCollection(uniqueInsectIds(scans).filter((id) => activeIds.has(id)));
    }
  }, [authStatus, catalogItems, collectionStatus, gameHydrated, scans]);

  if (!languageHydrated) return <BootScreen />;
  if (recoveryMode) return <PasswordResetScreen />;

  if (sharedCode) {
    if (catalogStatus !== 'ready') return <BootScreen />;
    return (
      <SharedBugScreen
        species={shared?.ok ? shared.species : null}
        code={sharedCode}
        onOpenApp={closeShared}
      />
    );
  }

  if (authStatus === 'booting') return <BootScreen />;
  if (authStatus === 'anonymous') return <AuthScreen />;
  return <RootNavigator />;
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Fraunces_600SemiBold,
    Fraunces_700Bold,
    Fraunces_600SemiBold_Italic,
    Fredoka_500Medium,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });

  const ready = fontsLoaded || Boolean(fontError);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <View style={styles.outer}>
          <View style={styles.sideDecorLeft} pointerEvents="none" />
          <View style={styles.sideDecorRight} pointerEvents="none" />
          <View style={[styles.shell, Platform.OS === 'web' && styles.shellWeb]}>
            {ready ? <AppContent /> : <BootScreen />}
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
    backgroundColor: colors.paperDeep,
    overflow: 'hidden',
  },
  outer: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#DED2BE' : colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  sideDecorLeft: {
    position: 'absolute',
    left: -80,
    top: '18%',
    width: 260,
    height: 260,
    borderRadius: 130,
    borderWidth: 1,
    borderColor: 'rgba(30,58,42,.08)',
  },
  sideDecorRight: {
    position: 'absolute',
    right: -50,
    bottom: '12%',
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(30,58,42,.08)',
  },
  shell: {
    flex: 1,
    width: '100%',
    backgroundColor: colors.paper,
    overflow: 'hidden',
  },
  shellWeb: {
    maxWidth: 560,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(23,39,29,.15)',
    ...shadow,
  },
  boot: {
    flex: 1,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  bootMark: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    ...shadow,
  },
  bootTitle: {
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 31,
    letterSpacing: -0.8,
    color: colors.ink,
    textAlign: 'center',
    marginTop: 22,
  },
  bootBody: {
    fontFamily: fonts.medium,
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors.muted,
    marginTop: 7,
  },
  bootSpinner: {
    marginTop: 18,
  },
});
