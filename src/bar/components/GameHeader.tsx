import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BrandLockup, LogoMark } from './Brand';
import { ComboJar } from './ComboJar';
import { CrumbPill } from './UI';
import { useGameT } from '../useGameT';
import { useBarExit } from '../navigation/BarExitContext';
import { colors, fonts, radius, shadowTiny, type } from '../theme';

function HeaderIcon({
  icon,
  onPress,
  label,
  active,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  label: string;
  active?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.iconButton,
        active && styles.iconButtonActive,
        pressed && { opacity: 0.65 },
      ]}
      hitSlop={4}
    >
      <Ionicons name={icon} size={17} color={active ? colors.white : colors.cocoa} />
    </Pressable>
  );
}

export function GameHeader({
  crumbs,
  soundOn,
  onToggleSound,
  combo,
  comboRemaining,
  servesUntilMystery,
  onMysteryPress,
  showStats = false,
}: {
  crumbs: number;
  soundOn: boolean;
  onToggleSound: () => void;
  combo?: number;
  comboRemaining?: number;
  servesUntilMystery?: number;
  onMysteryPress?: () => void;
  showStats?: boolean;
}) {
  const exitBar = useBarExit();
  const { language, t } = useGameT();
  const { width } = useWindowDimensions();
  const showBrandName = width >= 430;
  return (
    <View style={styles.header}>
      <View style={styles.topRow}>
        {showBrandName ? <BrandLockup compact /> : <LogoMark size={40} />}
        <View style={styles.actions}>
          <CrumbPill
            value={Intl.NumberFormat(language === 'et' ? 'et-EE' : 'en-US').format(
              Math.round(crumbs),
            )}
            small
          />
          <HeaderIcon
            icon={soundOn ? 'volume-high' : 'volume-mute'}
            onPress={onToggleSound}
            label={t(soundOn ? 'Mute sound' : 'Turn on sound')}
            active={!soundOn}
          />
          <HeaderIcon
            icon="arrow-back"
            onPress={exitBar}
            label={t('Back to the field journal')}
          />
        </View>
      </View>

      {showStats ? (
        <View style={styles.statsRow}>
          <View style={styles.comboBox}>
            <ComboJar combo={combo ?? 0} remaining={comboRemaining ?? 0} compact />
          </View>
          <Pressable
            onPress={onMysteryPress}
            accessibilityRole="button"
            accessibilityLabel={t('Mystery customer in {n} serves', {
              n: servesUntilMystery ?? 0,
            })}
            style={({ pressed }) => [styles.mysteryBox, pressed && { opacity: 0.7 }]}
          >
            <View style={styles.mysteryIcon}>
              <Ionicons name="sparkles" size={14} color={colors.plumDeep} />
            </View>
            <View>
              <Text style={styles.mysteryLabel}>{t('MYSTERY')}</Text>
              <Text style={styles.mysteryValue}>
                {servesUntilMystery && servesUntilMystery <= 3
                  ? t('almost here!')
                  : t('in {n} serves', { n: servesUntilMystery ?? 0 })}
              </Text>
            </View>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 18,
    paddingTop: 4,
    paddingBottom: 7,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.paper,
    borderWidth: 1.3,
    borderColor: colors.lineStrong,
    ...shadowTiny,
  },
  iconButtonActive: {
    backgroundColor: colors.leafDeep,
    borderColor: colors.leafDeep,
  },
  statsRow: {
    marginTop: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  comboBox: {
    backgroundColor: 'rgba(255,252,244,.7)',
    borderRadius: radius.pill,
    borderWidth: 1.2,
    borderColor: colors.line,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  mysteryBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: colors.plumSoft,
    borderRadius: radius.pill,
    borderWidth: 1.2,
    borderColor: 'rgba(90,62,119,.2)',
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  mysteryIcon: {
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mysteryLabel: {
    ...type.label,
    fontSize: 6.5,
    letterSpacing: 1,
    color: colors.plumDeep,
    lineHeight: 8,
  },
  mysteryValue: {
    fontFamily: fonts.medium,
    fontSize: 8.5,
    color: colors.plumDeep,
    lineHeight: 11,
  },
});
