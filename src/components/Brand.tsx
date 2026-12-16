import React from 'react';
import { Image, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, fonts } from '../theme';
import { useT } from '../i18n';

type MarkProps = {
  size?: number;
  variant?: 'forest' | 'red' | 'cream';
};

const MARK_SOURCES = {
  forest: require('../../assets/brand/logo-ink.png'),
  red: require('../../assets/brand/logo-red.png'),
  cream: require('../../assets/brand/logo-cream.png'),
};

export function BrandMark({ size = 38, variant = 'forest' }: MarkProps) {
  return (
    <View
      style={[styles.mark, { width: size, height: size }]}
      accessibilityRole="image"
      accessibilityLabel="Mummud logo"
    >
      <Image
        source={MARK_SOURCES[variant]}
        style={{ width: size, height: size }}
        resizeMode="contain"
        accessible={false}
      />
    </View>
  );
}

export function Wordmark({
  compact = false,
  inverse = false,
  style,
}: {
  compact?: boolean;
  inverse?: boolean;
  style?: ViewStyle;
}) {
  const t = useT();
  return (
    <View style={[styles.wordmark, style]}>
      <Text
        style={[
          styles.wordmarkTop,
          { color: inverse ? colors.card : colors.ink },
          compact && styles.wordmarkTopCompact,
        ]}
      >
        MUMMUD
      </Text>
      {!compact && (
        <Text style={[styles.wordmarkSub, { color: inverse ? colors.sage : colors.muted }]}>
          {t('KLEEPSUKOGU · EESTI')}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    justifyContent: 'center',
  },
  wordmarkTop: {
    fontFamily: fonts.bold,
    fontSize: 18,
    letterSpacing: 2.4,
    lineHeight: 21,
    color: colors.ink,
  },
  wordmarkTopCompact: {
    fontSize: 15,
    letterSpacing: 2,
    lineHeight: 18,
  },
  wordmarkSub: {
    fontFamily: fonts.medium,
    fontSize: 8,
    letterSpacing: 1.9,
    marginTop: 2,
  },
});
