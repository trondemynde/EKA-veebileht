import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { colors, fonts } from '../theme';

export function LogoMark({
  size = 44,
  style,
}: {
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={style} accessibilityElementsHidden importantForAccessibility="no">
      <Svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        accessibilityRole="image"
        accessibilityLabel="Bug Snack Bar logo: a ladybug chef in a honey circle"
      >
        <Circle cx="32" cy="32" r="30" fill={colors.honey} stroke={colors.cocoa} strokeWidth="2.5" />
        <Circle cx="32" cy="32" r="25.5" fill="none" stroke={colors.cocoa} strokeWidth="0.8" opacity="0.28" />
        <G>
          <Ellipse cx="22" cy="20.5" rx="7" ry="5.4" fill={colors.white} stroke={colors.cocoa} strokeWidth="1.6" />
          <Ellipse cx="32" cy="18" rx="7.8" ry="6" fill={colors.white} stroke={colors.cocoa} strokeWidth="1.6" />
          <Ellipse cx="42" cy="20.5" rx="7" ry="5.4" fill={colors.white} stroke={colors.cocoa} strokeWidth="1.6" />
          <Rect x="21.5" y="22.5" width="21" height="7" rx="3.5" fill={colors.white} stroke={colors.cocoa} strokeWidth="1.6" />
          <Path d="M28 31 C24 31 21 34 21 38" stroke={colors.cocoa} strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <Path d="M36 31 C40 31 43 34 43 38" stroke={colors.cocoa} strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <Ellipse cx="32" cy="42" rx="14" ry="12" fill="#E2684D" stroke={colors.cocoa} strokeWidth="2" />
          <Path d="M32 30 L32 54" stroke={colors.cocoa} strokeWidth="1.8" />
          <Circle cx="25" cy="38" r="1.8" fill={colors.cocoa} />
          <Circle cx="31" cy="45" r="1.8" fill={colors.cocoa} />
          <Circle cx="39" cy="38" r="1.8" fill={colors.cocoa} />
          <Circle cx="24" cy="30" r="5.2" fill={colors.cocoa} />
          <Circle cx="40" cy="30" r="5.2" fill={colors.cocoa} />
          <Circle cx="22.6" cy="29" r="1.4" fill={colors.white} />
          <Circle cx="38.6" cy="29" r="1.4" fill={colors.white} />
          <Path d="M22 24 C18 20 16 18 13 17" stroke={colors.cocoa} strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <Path d="M42 24 C46 20 48 18 51 17" stroke={colors.cocoa} strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <Circle cx="13" cy="17" r="1.3" fill={colors.cocoa} />
          <Circle cx="51" cy="17" r="1.3" fill={colors.cocoa} />
        </G>
      </Svg>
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
            MEADOW BRANCH · OPEN
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export function BrandLockup({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <View style={styles.lockup}>
      <LogoMark size={compact ? 36 : 46} />
      <Wordmark compact={compact} light={light} />
    </View>
  );
}

const styles = StyleSheet.create({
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
