import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation, useFocusEffect, useIsFocused } from '@react-navigation/native';
import { BrandMark } from '../components/Brand';
import { GameBackdrop } from '../components/GameBackdrop';
import { GameCamera } from '../components/GameCamera';
import type { GameCameraHandle } from '../components/GameCamera.types';
import { GameCritter } from '../components/GameCritter';
import { NetGraphic } from '../components/NetGraphic';
import { RevealModal } from '../components/RevealModal';
import {
  Badge,
  Button,
  IconButton,
  ModalShell,
  ProgressBar,
} from '../components/UI';
import {
  AMBIENT_CREATURES,
  AMBIENT_SLOT,
  GAME_BACKGROUNDS,
  GAME_MODES,
  SPAWN_SLOTS,
  getAmbient,
  getGameSpecies,
  sizeForDepth,
  type AmbientCreature,
  type GameMode,
  type GameModeId,
  type GameSpawn,
} from '../data/game';
import { species, type Species } from '../data/species';
import { useCollectionStore } from '../lib/collectionStore';
import { useToastStore } from '../lib/toastStore';
import { useUIStore } from '../lib/uiStore';
import { useCollectionSummary } from '../lib/useCollectionSummary';
import { colors, fonts, radius, shadow, shadowSoft } from '../theme';
import type { RootNavigation } from '../navigation/types';

type Result = { species: Species; duplicate: boolean };
type Slot = { x: number; y: number; depth: number; rotate: number };

export function GameScreen() {
  const navigation = useNavigation<RootNavigation>();
  const isFocused = useIsFocused();
  const summary = useCollectionSummary();
  const record = useCollectionStore((state) => state.record);
  const showToast = useToastStore((state) => state.show);
  const setImmersive = useUIStore((state) => state.setImmersive);

  const [mode, setMode] = useState<GameModeId>('forest');
  const [started, setStarted] = useState(false);
  const [setupOpen, setSetupOpen] = useState(true);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [cameraNote, setCameraNote] = useState<string | null>(null);
  const [spawns, setSpawns] = useState<GameSpawn[]>([]);
  const [catchingKey, setCatchingKey] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [ambientCard, setAmbientCard] = useState<AmbientCreature | null>(null);

  const cameraRef = useRef<GameCameraHandle | null>(null);
  const modeRef = useRef<GameModeId>('forest');
  const startedRef = useRef(false);
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const sceneWidth = useRef(360);
  const spawnSeq = useRef(0);
  const catchLock = useRef(false);
  const pendingSpawn = useRef<GameSpawn | null>(null);
  const timers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const schedule = useCallback((callback: () => void, ms: number) => {
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      callback();
    }, ms);
    timers.current.add(timer);
    return timer;
  }, []);

  useFocusEffect(
    useCallback(() => {
      setImmersive(true);
      if (startedRef.current && modeRef.current === 'camera') {
        cameraRef.current?.start().catch(() => undefined);
      }
      return () => {
        setImmersive(false);
        cameraRef.current?.stop();
      };
    }, [setImmersive])
  );

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    startedRef.current = started;
  }, [started]);

  useEffect(() => {
    return () => {
      timers.current.forEach((timer) => clearTimeout(timer));
      timers.current.clear();
      cameraRef.current?.stop();
    };
  }, []);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_event, gesture) =>
          Math.abs(gesture.dx) > 8 || Math.abs(gesture.dy) > 8,
        onPanResponderGrant: () => {
          pan.stopAnimation();
        },
        onPanResponderMove: (_event, gesture) => {
          const limit = Math.max(240, sceneWidth.current * 0.55);
          pan.setValue({
            x: Math.max(-1, Math.min(1, gesture.dx / limit)),
            y: Math.max(-1, Math.min(1, gesture.dy / limit)),
          });
        },
        onPanResponderRelease: () => {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            friction: 6,
            tension: 55,
            useNativeDriver: false,
          }).start();
        },
        onPanResponderTerminate: () => {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            friction: 6,
            tension: 55,
            useNativeDriver: false,
          }).start();
        },
      }),
    [pan]
  );

  const pickSpecies = useCallback(
    (exclude: string[]) => {
      const visible = new Set(exclude);
      const pool = species.filter((item) => !visible.has(item.id));
      const fresh = pool.filter((item) => !summary.collected.has(item.id));
      const candidates = fresh.length > 0 ? fresh : pool;
      return (
        candidates[Math.floor(Math.random() * candidates.length)] ?? species[0]
      );
    },
    [summary.collected]
  );

  const createSpeciesSpawn = useCallback(
    (item: Species, slot: Slot): GameSpawn => {
      const jitterX = (Math.random() - 0.5) * 5;
      const jitterY = (Math.random() - 0.5) * 5;
      return {
        key: `mumm-${spawnSeq.current++}`,
        kind: 'species',
        speciesId: item.id,
        x: Math.max(12, Math.min(84, slot.x + jitterX)),
        y: Math.max(19, Math.min(75, slot.y + jitterY)),
        depth: slot.depth,
        size: sizeForDepth(slot.depth),
        rotate: slot.rotate + jitterX,
      };
    },
    []
  );

  const createAmbientSpawn = useCallback((creature: AmbientCreature): GameSpawn => {
    return {
      key: `ambient-${spawnSeq.current++}`,
      kind: 'ambient',
      ambientId: creature.id,
      x: AMBIENT_SLOT.x,
      y: AMBIENT_SLOT.y,
      depth: AMBIENT_SLOT.depth,
      size: sizeForDepth(AMBIENT_SLOT.depth),
      rotate: AMBIENT_SLOT.rotate,
    };
  }, []);

  const buildInitialSpawns = useCallback(() => {
    const chosen: string[] = [];
    const next: GameSpawn[] = [];
    for (const slot of SPAWN_SLOTS) {
      const item = pickSpecies(chosen);
      chosen.push(item.id);
      next.push(createSpeciesSpawn(item, slot));
    }
    const ambient =
      AMBIENT_CREATURES[Math.floor(Math.random() * AMBIENT_CREATURES.length)];
    if (ambient) next.push(createAmbientSpawn(ambient));
    return next;
  }, [createAmbientSpawn, createSpeciesSpawn, pickSpecies]);

  const startGame = useCallback(
    async (nextMode: GameModeId) => {
      if (cameraBusy) return;
      if (nextMode === 'camera') {
        setCameraBusy(true);
        setCameraNote(null);
        const opened = await cameraRef.current?.start();
        setCameraBusy(false);
        if (!opened) {
          setCameraNote(
            'Kaamera ei avanenud. Luba kaamera või vali taustaks mets, niit või paber.'
          );
          showToast('Kaamera luba puudub', 'error');
          return;
        }
      } else {
        cameraRef.current?.stop();
      }

      const initial = started ? null : buildInitialSpawns();
      setMode(nextMode);
      setStarted(true);
      setSetupOpen(false);
      setPickerOpen(false);
      if (initial) setSpawns(initial);
    },
    [buildInitialSpawns, cameraBusy, showToast, started]
  );

  const goBack = useCallback(() => {
    cameraRef.current?.stop();
    if (navigation.canGoBack()) navigation.goBack();
  }, [navigation]);

  const catchTarget = useCallback(
    (spawn: GameSpawn) => {
      if (spawn.kind === 'ambient') {
        setAmbientCard(getAmbient(spawn.ambientId));
        if (Platform.OS !== 'web') {
          Haptics.selectionAsync().catch(() => undefined);
        }
        return;
      }
      if (catchLock.current) return;
      catchLock.current = true;
      setCatchingKey(spawn.key);
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(
          () => undefined
        );
      }

      schedule(async () => {
        try {
          const item = getGameSpecies(spawn.speciesId);
          if (!item) throw new Error('UNKNOWN_SPECIES');
          const outcome = await record(item.id, 'game');
          setSpawns((current) => current.filter((entry) => entry.key !== spawn.key));
          pendingSpawn.current = spawn;
          setResult({ species: item, duplicate: outcome.duplicate });
          if (modeRef.current === 'camera') cameraRef.current?.stop();
          if (Platform.OS !== 'web') {
            Haptics.notificationAsync(
              outcome.duplicate
                ? Haptics.NotificationFeedbackType.Warning
                : Haptics.NotificationFeedbackType.Success
            ).catch(() => undefined);
          }
        } catch {
          showToast('Püüdmine ebaõnnestus. Proovi uuesti.', 'error');
        } finally {
          catchLock.current = false;
          setCatchingKey(null);
        }
      }, 540);
    },
    [record, schedule, showToast]
  );

  const resumeGame = useCallback(() => {
    setResult(null);
    if (modeRef.current === 'camera') {
      cameraRef.current?.start().catch(() => undefined);
    }
    const caught = pendingSpawn.current;
    if (!caught) return;
    pendingSpawn.current = null;

    schedule(() => {
      setSpawns((current) => {
        const visible = current
          .filter((entry) => entry.kind === 'species')
          .map((entry) => entry.speciesId)
          .filter((id): id is NonNullable<typeof id> => Boolean(id));
        if (caught.speciesId) visible.push(caught.speciesId);
        const nextItem = pickSpecies(visible);
        return [
          ...current,
          createSpeciesSpawn(nextItem, {
            x: caught.x,
            y: caught.y,
            depth: caught.depth,
            rotate: caught.rotate,
          }),
        ];
      });
    }, 300);
  }, [createSpeciesSpawn, pickSpecies, schedule]);

  const viewResult = useCallback(() => {
    const id = result?.species.id;
    resumeGame();
    if (id) navigation.navigate('Species', { id });
  }, [navigation, resumeGame, result]);

  const setBackground = useCallback(
    (next: GameModeId) => {
      startGame(next).catch(() => {
        showToast('Tausta vahetamine ebaõnnestus.', 'error');
      });
    },
    [showToast, startGame]
  );

  const caughtCount = summary.count;

  return (
    <View
      style={styles.root}
      onLayout={(event) => {
        sceneWidth.current = event.nativeEvent.layout.width;
      }}
    >
      <GameBackdrop mode={mode === 'camera' ? 'forest' : mode} />
      <GameCamera ref={cameraRef} />
      {mode === 'camera' ? (
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(5,12,8,.22)', 'rgba(5,12,8,.02)', 'rgba(5,12,8,.56)']}
          style={StyleSheet.absoluteFill}
        />
      ) : null}

      <View
        style={StyleSheet.absoluteFill}
        {...panResponder.panHandlers}
        accessibilityLabel="Välitöö ala. Lohista, et vaadet liigutada."
      >
        {spawns.map((spawn) => (
          <GameCritter
            key={spawn.key}
            spawn={spawn}
            parallaxX={pan.x}
            parallaxY={pan.y}
            catching={catchingKey === spawn.key}
            onPress={catchTarget}
          />
        ))}
      </View>

      {started ? (
        <SafeAreaView
          style={styles.hudSafe}
          pointerEvents="box-none"
          edges={['top', 'bottom']}
        >
          <View style={styles.hudTop}>
            <IconButton
              name="arrow-back"
              variant="dark"
              onPress={goBack}
              label="Tagasi avalehele"
            />
            <View style={styles.hudCenter}>
              <Text style={styles.hudKicker}>
                {mode === 'camera' ? 'KAAMERA · VÄLITÖÖ' : 'VÄLITÖÖ'}
              </Text>
              <Text style={styles.hudCount}>
                {caughtCount === summary.total
                  ? 'Kogu täis!'
                  : `${caughtCount}/${summary.total} kogutud`}
              </Text>
            </View>
            <IconButton
              name="layers-outline"
              variant="dark"
              onPress={() => setPickerOpen(true)}
              label="Vaheta tausta"
            />
          </View>

          <View style={styles.hudProgress}>
            <ProgressBar
              value={caughtCount}
              total={summary.total}
              color={colors.gold}
              track="rgba(255,253,248,.22)"
              height={4}
            />
          </View>

          <View style={styles.hudSpacer} pointerEvents="none" />

          <View style={styles.hudBottom}>
            <View style={styles.netPill} pointerEvents="none">
              <NetGraphic size={31} color={colors.card} accent={colors.gold} />
              <View style={styles.netCopy}>
                <Text style={styles.netTitle}>Võrk valmis</Text>
                <Text style={styles.netHint}>Puuduta putukat</Text>
              </View>
            </View>
            <Pressable
              onPress={() => {
                cameraRef.current?.stop();
                navigation.navigate('Tabs', { screen: 'Collection' });
              }}
              accessibilityRole="button"
              accessibilityLabel="Ava kogu"
              style={({ pressed }) => [
                styles.koguButton,
                pressed && { opacity: 0.7 },
              ]}
            >
              <Ionicons name="grid-outline" size={16} color={colors.ink} />
              <Text style={styles.koguText}>Kogu</Text>
            </Pressable>
          </View>
          <Text style={styles.dragHint} pointerEvents="none">
            Lohista vaadet · kõik liigid on lähedal
          </Text>
        </SafeAreaView>
      ) : null}

      {setupOpen ? (
        <View style={styles.setupRoot}>
          <LinearGradient
            colors={['rgba(7,13,9,.82)', 'rgba(7,13,9,.96)', '#071009']}
            style={StyleSheet.absoluteFill}
          />
          <SafeAreaView style={styles.setupSafe} edges={['top', 'bottom']}>
            <ScrollView
              contentContainerStyle={styles.setupContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.setupTop}>
                <View style={styles.setupBrand}>
                  <BrandMark size={34} variant="cream" />
                  <Text style={styles.setupBrandText}>MUMMUD · VÄLITÖÖ</Text>
                </View>
                <IconButton
                  name="close"
                  variant="light"
                  onPress={goBack}
                  label="Sulge välitöö"
                />
              </View>

              <Text style={styles.setupKicker}>PÄRIS MAAILM · 3D</Text>
              <Text style={styles.setupTitle}>Püüa mumm võrku.</Text>
              <Text style={styles.setupBody}>
                Vali taust, lohista vaadet ja puuduta putukat. Pärast püüdmist
                vaatame teda lähemalt ja laseme ta elupaika tagasi.
              </Text>

              <Text style={styles.setupLabel}>VALI TAUST</Text>
              <ModeCard
                mode={GAME_MODES[0]}
                onPress={() => setBackground('camera')}
                busy={cameraBusy}
                wide
              />
              <View style={styles.modeRow}>
                {GAME_BACKGROUNDS.map((item) => (
                  <ModeCard
                    key={item.id}
                    mode={item}
                    onPress={() => setBackground(item.id)}
                  />
                ))}
              </View>
              {cameraNote ? (
                <View style={styles.cameraNote}>
                  <Ionicons name="videocam-off-outline" size={15} color={colors.redSoft} />
                  <Text style={styles.cameraNoteText}>{cameraNote}</Text>
                </View>
              ) : null}

              <View style={styles.howCard}>
                <Text style={styles.howTitle}>Kuidas mängida</Text>
                <HowRow icon="hand-left-outline" text="Lohista tausta, et vaadet liigutada." />
                <HowRow icon="scan-outline" text="Puuduta putukat — võrk käib välja." />
                <HowRow icon="book-outline" text="Loe liigi lugu ja lisa ta kogusse." />
              </View>

              <Text style={styles.setupFine}>
                Asukohta ega kaamerapilti ei salvestata. Kõik püütud liigid lähevad
                sinu olemasolevasse kogusse.
              </Text>

              <View style={styles.setupFooter} pointerEvents="none">
                <NetGraphic
                  size={122}
                  color={colors.sage}
                  accent={colors.gold}
                  opacity={0.34}
                />
                <Text style={styles.setupFooterText}>
                  Võrk on käes. Loodus teeb ülejäänu.
                </Text>
              </View>
            </ScrollView>
          </SafeAreaView>
        </View>
      ) : null}

      <ModalShell
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        style={styles.pickerCard}
      >
        <View style={styles.pickerHead}>
          <View>
            <Text style={styles.pickerKicker}>VÄLITÖÖ</Text>
            <Text style={styles.pickerTitle}>Vaheta tausta</Text>
          </View>
          <IconButton
            name="close"
            variant="plain"
            onPress={() => setPickerOpen(false)}
            label="Sulge taustavalik"
          />
        </View>
        <Text style={styles.pickerBody}>
          Päris kaamera või mõni rahulik taust. Putukad jäävad samad.
        </Text>
        {GAME_MODES.map((item) => (
          <ModeRow
            key={item.id}
            mode={item}
            busy={item.id === 'camera' && cameraBusy}
            onPress={() => setBackground(item.id)}
          />
        ))}
      </ModalShell>

      <ModalShell
        visible={Boolean(ambientCard)}
        onClose={() => setAmbientCard(null)}
        style={styles.ambientCard}
      >
        {ambientCard ? (
          <>
            <View style={styles.ambientTop}>
              <Badge
                label="BOONUSVAATLUS"
                color={colors.forestMuted}
                background={colors.sageLight}
                dot
              />
              <IconButton
                name="close"
                variant="plain"
                onPress={() => setAmbientCard(null)}
                label="Sulge vaatlus"
              />
            </View>
            <View style={styles.ambientArt}>
              <Image
                source={ambientCard.image}
                resizeMode="contain"
                style={styles.ambientImage}
              />
            </View>
            <Text style={styles.ambientName}>{ambientCard.name}</Text>
            <Text style={styles.ambientLatin}>{ambientCard.latin}</Text>
            <Text style={styles.ambientNote}>{ambientCard.note}</Text>
            <View style={styles.ambientFact}>
              <Ionicons name="leaf-outline" size={15} color={colors.forestMuted} />
              <Text style={styles.ambientFactText}>{ambientCard.fact}</Text>
            </View>
            <Button
              label="Jätka jahti"
              onPress={() => setAmbientCard(null)}
              variant="dark"
            />
          </>
        ) : null}
      </ModalShell>

      <RevealModal
        species={result?.species ?? null}
        duplicate={result?.duplicate}
        visible={Boolean(result)}
        context="game"
        onClose={resumeGame}
        onView={viewResult}
        onScanAgain={resumeGame}
      />
      <StatusBar style={isFocused ? 'light' : 'dark'} />
    </View>
  );
}

function ModeCard({
  mode,
  onPress,
  busy,
  wide = false,
}: {
  mode: GameMode;
  onPress: () => void;
  busy?: boolean;
  wide?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      accessibilityRole="button"
      accessibilityLabel={`Alusta taustaga ${mode.label}`}
      style={({ pressed }) => [
        styles.modeCard,
        wide && styles.modeCardWide,
        pressed && { opacity: 0.78, transform: [{ scale: 0.99 }] },
      ]}
    >
      <LinearGradient
        colors={mode.colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.modeIcon}>
        <Ionicons name={mode.icon} size={22} color={mode.ink} />
      </View>
      <View style={[styles.modeCardCopy, wide && styles.modeCardCopyWide]}>
        <Text style={[styles.modeCardTitle, { color: mode.ink }]}>{mode.label}</Text>
        <Text style={[styles.modeCardHint, { color: mode.ink }]}>{mode.hint}</Text>
      </View>
      {busy ? (
        <ActivityIndicator color={mode.ink} />
      ) : (
        <Ionicons name="arrow-forward" size={17} color={mode.ink} />
      )}
    </Pressable>
  );
}

function ModeRow({
  mode,
  onPress,
  busy,
}: {
  mode: GameMode;
  onPress: () => void;
  busy?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      accessibilityRole="button"
      accessibilityLabel={`Vali taust ${mode.label}`}
      style={({ pressed }) => [styles.modeRowItem, pressed && { opacity: 0.7 }]}
    >
      <View style={[styles.modeRowIcon, { backgroundColor: mode.colors[2] }]}>
        <Ionicons name={mode.icon} size={19} color={mode.ink} />
      </View>
      <View style={styles.modeRowCopy}>
        <Text style={styles.modeRowTitle}>{mode.label}</Text>
        <Text style={styles.modeRowHint}>{mode.hint}</Text>
      </View>
      {busy ? (
        <ActivityIndicator color={colors.forest} />
      ) : (
        <Ionicons name="chevron-forward" size={17} color={colors.muted} />
      )}
    </Pressable>
  );
}

function HowRow({
  icon,
  text,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  text: string;
}) {
  return (
    <View style={styles.howRow}>
      <Ionicons name={icon} size={15} color={colors.gold} />
      <Text style={styles.howText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.black,
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? { userSelect: 'none' as const } : null),
  },
  hudSafe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
  },
  hudTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
  },
  hudCenter: {
    alignItems: 'center',
  },
  hudKicker: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 1.5,
    color: colors.card,
  },
  hudCount: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: 'rgba(255,253,248,.7)',
    marginTop: 2,
  },
  hudProgress: {
    width: 128,
    alignSelf: 'center',
    marginTop: 8,
  },
  hudSpacer: {
    flex: 1,
  },
  hudBottom: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
  },
  netPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(13,24,17,.76)',
    borderWidth: 1,
    borderColor: 'rgba(255,253,248,.14)',
    borderRadius: radius.pill,
    paddingVertical: 5,
    paddingLeft: 3,
    paddingRight: 13,
    ...shadow,
  },
  netCopy: {
    gap: 1,
  },
  netTitle: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    color: colors.card,
  },
  netHint: {
    fontFamily: fonts.body,
    fontSize: 8.5,
    color: 'rgba(255,253,248,.55)',
  },
  koguButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    paddingHorizontal: 13,
    paddingVertical: 10,
    ...shadowSoft,
  },
  koguText: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.ink,
  },
  dragHint: {
    fontFamily: fonts.medium,
    fontSize: 8.5,
    letterSpacing: 0.4,
    color: 'rgba(255,253,248,.42)',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 3,
  },
  setupRoot: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 50,
  },
  setupSafe: {
    flex: 1,
  },
  setupContent: {
    paddingHorizontal: 22,
    paddingTop: 8,
    paddingBottom: 28,
  },
  setupTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  setupBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  setupBrandText: {
    fontFamily: fonts.bold,
    fontSize: 8.5,
    letterSpacing: 1.4,
    color: colors.sage,
  },
  setupKicker: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 1.6,
    color: colors.gold,
    marginTop: 25,
  },
  setupTitle: {
    fontFamily: fonts.display,
    fontSize: 42,
    lineHeight: 42,
    letterSpacing: -1.6,
    color: colors.card,
    marginTop: 7,
  },
  setupBody: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(255,253,248,.66)',
    maxWidth: 360,
    marginTop: 9,
  },
  setupLabel: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 1.5,
    color: colors.sage,
    marginTop: 22,
    marginBottom: 9,
  },
  modeCard: {
    flex: 1,
    minHeight: 106,
    borderRadius: radius.md,
    overflow: 'hidden',
    padding: 13,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(255,253,248,.14)',
  },
  modeCardWide: {
    minHeight: 100,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modeIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,253,248,.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeCardCopy: {
    marginTop: 8,
    alignItems: 'flex-start',
    gap: 1,
  },
  modeCardCopyWide: {
    flex: 1,
    marginTop: 0,
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 1,
  },
  modeCardTitle: {
    fontFamily: fonts.display,
    fontSize: 20,
    lineHeight: 22,
    letterSpacing: -0.4,
  },
  modeCardHint: {
    fontFamily: fonts.medium,
    fontSize: 8.5,
    opacity: 0.62,
    flexShrink: 1,
  },
  cameraNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    marginTop: 9,
    padding: 10,
    borderRadius: radius.sm,
    backgroundColor: 'rgba(180,60,40,.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,190,175,.18)',
  },
  cameraNoteText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: colors.redSoft,
  },
  howCard: {
    marginTop: 18,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,253,248,.12)',
    backgroundColor: 'rgba(255,253,248,.06)',
    padding: 15,
    gap: 10,
  },
  howTitle: {
    fontFamily: fonts.display,
    fontSize: 19,
    color: colors.card,
    marginBottom: 2,
  },
  howRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  howText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 16,
    color: 'rgba(255,253,248,.66)',
  },
  setupFine: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    lineHeight: 14,
    color: 'rgba(255,253,248,.38)',
    textAlign: 'center',
    marginTop: 17,
    paddingHorizontal: 8,
  },
  setupFooter: {
    alignItems: 'center',
    marginTop: 18,
    gap: 2,
  },
  setupFooterText: {
    fontFamily: fonts.displayItalic,
    fontSize: 15,
    color: 'rgba(255,253,248,.42)',
    textAlign: 'center',
  },
  pickerCard: {
    padding: 18,
  },
  pickerHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  pickerKicker: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 1.4,
    color: colors.muted,
  },
  pickerTitle: {
    fontFamily: fonts.display,
    fontSize: 27,
    lineHeight: 30,
    color: colors.ink,
    marginTop: 3,
  },
  pickerBody: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted,
    marginTop: 7,
    marginBottom: 8,
  },
  modeRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  modeRowIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeRowCopy: {
    flex: 1,
    gap: 1,
  },
  modeRowTitle: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.ink,
  },
  modeRowHint: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.muted,
  },
  ambientCard: {
    maxWidth: 360,
    alignItems: 'stretch',
  },
  ambientTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ambientArt: {
    height: 190,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
    borderRadius: radius.md,
    backgroundColor: colors.paperSoft,
    overflow: 'hidden',
  },
  ambientImage: {
    width: '78%',
    height: '86%',
  },
  ambientName: {
    fontFamily: fonts.display,
    fontSize: 27,
    lineHeight: 30,
    color: colors.ink,
  },
  ambientLatin: {
    fontFamily: fonts.displayItalic,
    fontSize: 13,
    color: colors.inkSoft,
    marginTop: 2,
    marginBottom: 9,
  },
  ambientNote: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.inkSoft,
  },
  ambientFact: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    marginTop: 12,
    marginBottom: 15,
    padding: 11,
    borderRadius: radius.sm,
    backgroundColor: colors.sageLight,
  },
  ambientFactText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: colors.forestMuted,
  },
});
