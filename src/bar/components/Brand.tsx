import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, fonts } from '../theme';
import { useGameT } from '../useGameT';

const MUMMUD_LOGO = require('../../../assets/brand/logo-ink.png');

export function LogoMark({
  size = 44,
  style,
}: {
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        styles.logoBadge,
        { width: size, height: size, borderRadius: size / 2 },
        style,
      ]}
      accessibilityRole="image"
      accessibilityLabel="Mummud logo"
    >
      <Image
        source={MUMMUD_LOGO}
        style={{ width: size * 0.82, height: size * 0.66 }}
        resizeMode="contain"
        accessible={false}
      />
    </View>
  );
}

export function Wordmark({
  compact = false,
  light = false,
  style,
}: {
  compact?: boolean;
  light?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { t } = useGameT();
  return (
    <View style={[styles.wordmark, style]}>
      <Text
        style={[
          styles.name,
          compact && styles.nameCompact,
          { color: light ? colors.white : colors.cocoa },
        ]}
        numberOfLines={1}
      >
        BUG SNACK BAR
      </Text>
      {!compact ? (
        <View style={styles.subRow}>
          <View style={[styles.subDot, { backgroundColor: light ? colors.honey : colors.leaf }]} />
          <Text style={[styles.sub, { color: light ? colors.honeyLight : colors.muted }]}>
            {t('MUMMUD · MEADOW BRANCH')}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export function BrandLockup({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <View style={styles.lockup}>
      <LogoMark size={compact ? 40 : 48} />
      <Wordmark compact={compact} light={light} />
    </View>
  );
}

const styles = StyleSheet.create({
  logoBadge: {
    backgroundColor: colors.cream,
    borderWidth: 1.4,
    borderColor: colors.cocoa,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  lockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  wordmark: {
    justifyContent: 'center',
  },
  name: {
    fontFamily: fonts.displayBold,
    fontSize: 17,
    lineHeight: 19,
    letterSpacing: -0.25,
  },
  nameCompact: {
    fontSize: 14,
    lineHeight: 17,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  subDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  sub: {
    fontFamily: fonts.bold,
    fontSize: 6.7,
    letterSpacing: 1.2,
  },
});
