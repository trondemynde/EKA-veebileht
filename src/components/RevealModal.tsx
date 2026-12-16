import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SpeciesVisual } from './SpeciesVisual';
import { Button } from './UI';
import type { Species } from '../data/species';
import { colors, fonts, radius, statusColors } from '../theme';
import { useT } from '../i18n';

const CONFETTI_COLORS = [colors.gold, colors.red, colors.sage, colors.card];

export function Confetti({ count = 22 }: { count?: number }) {
  const { width, height } = useWindowDimensions();
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => ({
        id: index,
        left: 8 + ((index * 47) % 84),
        delay: (index * 83) % 900,
        size: 5 + (index % 4) * 2,
        color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
        rotate: (index * 37) % 180,
      })),
    [count]
  );

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((piece) => (
        <ConfettiPiece
          key={piece.id}
          left={(piece.left / 100) * width}
          height={height}
          delay={piece.delay}
          size={piece.size}
          color={piece.color}
          rotate={piece.rotate}
        />
      ))}
    </View>
  );
}

function ConfettiPiece({
  left,
  height,
  delay,
  size,
  color,
  rotate,
}: {
  left: number;
  height: number;
  delay: number;
  size: number;
  color: string;
  rotate: number;
}) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 2600 + delay,
      delay,
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [delay, progress]);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left,
        top: -24,
        width: size,
        height: size * 1.6,
        borderRadius: 2,
        backgroundColor: color,
        opacity: progress.interpolate({
          inputRange: [0, 0.12, 0.8, 1],
          outputRange: [0, 1, 1, 0],
        }),
        transform: [
          {
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0, height * 0.95],
            }),
          },
          {
            rotate: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [`${rotate}deg`, `${rotate + 360}deg`],
            }),
          },
        ],
      }}
    />
  );
}

export function RevealModal({
  species,
  duplicate,
  visible,
  onClose,
  onView,
  onScanAgain,
  onOpenBar,
}: {
  species: Species | null;
  duplicate?: boolean;
  visible: boolean;
  onClose: () => void;
  onView: () => void;
  onScanAgain: () => void;
  onOpenBar?: () => void;
}) {
  const scale = useRef(new Animated.Value(0.82)).current;
  const copy = useRef(new Animated.Value(0)).current;
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const compact = windowWidth < 600 && windowHeight < 960;
  const t = useT();

  useEffect(() => {
    if (!visible) return;
    scale.setValue(0.82);
    copy.setValue(0);
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        damping: 12,
        stiffness: 160,
        mass: 0.7,
        delay: 160,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(copy, {
        toValue: 1,
        duration: 360,
        delay: 160,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  }, [visible, scale, copy]);

  if (!species) return null;
  const status = statusColors[species.status];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <LinearGradient
        colors={[colors.forest, colors.black]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={styles.root}
      >
        {!duplicate ? <Confetti /> : null}
        <SafeAreaView style={styles.safe}>
          <View style={styles.topBar}>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={t('Sulge')}
              style={styles.close}
              hitSlop={8}
            >
              <Ionicons name="close" size={22} color={colors.card} />
            </Pressable>
            <View style={styles.topKicker}>
              <View style={[styles.liveDot, duplicate && { backgroundColor: colors.amber }]} />
              <Text style={styles.topKickerText}>
                {t(duplicate ? 'JUBA KOGUS' : 'UUS LEID')}
              </Text>
            </View>
            <View style={styles.close} />
          </View>

          <View style={styles.content}>
            <Text style={styles.kicker}>
              {t(duplicate ? 'See mumm on juba sinu kogus' : 'Üks mumm vähem kadunud')}
            </Text>
            <Text style={[styles.title, compact && styles.titleCompact]}>
              {t(duplicate ? 'Juba kogus!' : 'Leidsid uue liigi!')}
            </Text>

            <Animated.View
              style={[
                styles.artCard,
                { backgroundColor: species.paper, transform: [{ scale }] },
                compact && styles.artCardCompact,
              ]}
            >
              <View style={styles.artTop}>
                <Text style={styles.artNumber}>NO. {species.number}</Text>
                <View style={[styles.status, { backgroundColor: status.soft }]}>
                  <Text style={[styles.statusText, { color: status.color }]}>
                    {species.status} · {t(status.label)}
                  </Text>
                </View>
              </View>
              <View style={styles.art}>
                <SpeciesVisual species={species} title={species.name} />
              </View>
              <View style={styles.artCaption}>
                <Text style={styles.artName}>{species.name}</Text>
                <Text style={styles.artLatin}>{species.latin}</Text>
              </View>
            </Animated.View>

            <Animated.View style={{ opacity: copy, alignItems: 'center' }}>
              <Text style={[styles.summary, compact && styles.summaryCompact]} numberOfLines={3}>
                {species.summary}
              </Text>
              <View style={[styles.caughtPill, compact && styles.caughtPillCompact]}>
                <Ionicons
                  name={duplicate ? 'checkmark-circle-outline' : 'sparkles'}
                  size={14}
                  color={colors.sage}
                />
                <Text style={styles.caughtText}>
                  {duplicate
                    ? t('Lugu on sinu kogus alles')
                    : `${t(species.group)} · ${species.code}`}
                </Text>
              </View>
              {onOpenBar ? (
                <Pressable
                  onPress={onOpenBar}
                  accessibilityRole="button"
                  accessibilityLabel={t('Ava Bug Snack Bar ja vaata liiki {name}', { name: species.name })}
                  style={({ pressed }) => [
                    styles.barLink,
                    pressed && { opacity: 0.7 },
                  ]}
                >
                  <Ionicons name="restaurant-outline" size={14} color={colors.gold} />
                  <Text style={styles.barLinkText}>
                    {t('See liik ootab sind baaris · Ava baar')}
                  </Text>
                  <Ionicons name="arrow-forward" size={13} color={colors.gold} />
                </Pressable>
              ) : null}
            </Animated.View>
          </View>

          <Animated.View
            style={[styles.actions, { opacity: copy }, compact && styles.actionsCompact]}
          >
            <Button
              label={t('Vaata liiki')}
              onPress={onView}
              variant="secondary"
              style={styles.actionButton}
            />
            <Button
              label={t('Skaneeri veel')}
              onPress={onScanAgain}
              variant="primary"
              icon="scan-outline"
              style={styles.actionButton}
            />
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safe: {
    flex: 1,
    paddingHorizontal: 22,
    paddingBottom: 14,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
  },
  close: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topKicker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,.09)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,.12)',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.gold,
  },
  topKickerText: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 1.4,
    color: colors.card,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  kicker: {
    fontFamily: fonts.medium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.sage,
    textAlign: 'center',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 38,
    letterSpacing: -1.2,
    color: colors.card,
    textAlign: 'center',
    marginTop: 7,
  },
  titleCompact: {
    fontSize: 31,
    lineHeight: 33,
  },
  artCard: {
    width: '100%',
    maxWidth: 320,
    borderRadius: radius.lg,
    padding: 15,
    marginTop: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 22 },
    shadowOpacity: 0.38,
    shadowRadius: 36,
    elevation: 14,
  },
  artCardCompact: {
    maxWidth: 280,
    marginTop: 14,
    padding: 12,
  },
  artTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  artNumber: {
    fontFamily: fonts.semibold,
    fontSize: 8.5,
    letterSpacing: 1.2,
    color: colors.inkSoft,
  },
  status: {
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    fontFamily: fonts.bold,
    fontSize: 7.5,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  art: {
    width: '100%',
    aspectRatio: 1,
  },
  artCaption: {
    marginTop: 2,
  },
  artName: {
    fontFamily: fonts.display,
    fontSize: 27,
    lineHeight: 29,
    letterSpacing: -0.7,
    color: colors.ink,
  },
  artLatin: {
    fontFamily: fonts.displayItalic,
    fontSize: 13,
    color: colors.inkSoft,
    marginTop: 2,
  },
  summary: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(255,253,248,.78)',
    textAlign: 'center',
    maxWidth: 320,
    marginTop: 18,
  },
  summaryCompact: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 12,
  },
  caughtPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  caughtPillCompact: {
    marginTop: 8,
  },
  caughtText: {
    fontFamily: fonts.medium,
    fontSize: 10.5,
    letterSpacing: 0.5,
    color: colors.sage,
  },
  barLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(214,162,73,.45)',
    backgroundColor: 'rgba(214,162,73,.10)',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  barLinkText: {
    fontFamily: fonts.semibold,
    fontSize: 9.5,
    letterSpacing: 0.2,
    color: colors.gold,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 8,
  },
  actionsCompact: {
    paddingTop: 2,
    paddingBottom: 2,
  },
  actionButton: {
    flex: 1,
    minHeight: 50,
  },
});
