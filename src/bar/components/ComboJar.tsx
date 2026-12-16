import React, { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius } from '../theme';
import { comboMultiplier, comboWindow } from '../game/logic';
import { useGameT } from '../useGameT';

export function ComboJar({
  combo,
  remaining,
  compact = false,
}: {
  combo: number;
  remaining: number;
  compact?: boolean;
}) {
  const bounce = useRef(new Animated.Value(1)).current;
  const previous = useRef(combo);
  const { t } = useGameT();
  const mult = comboMultiplier(combo);
  const fill = Math.max(0, Math.min(1, remaining / comboWindow()));

  useEffect(() => {
    if (combo > previous.current) {
      Animated.sequence([
        Animated.spring(bounce, {
          toValue: 1.12,
          damping: 7,
          stiffness: 320,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.spring(bounce, {
          toValue: 1,
          damping: 9,
          stiffness: 220,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]).start();
    }
    previous.current = combo;
  }, [combo, bounce]);

  const jarWidth = compact ? 28 : 34;
  const jarHeight = compact ? 34 : 40;

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <Animated.View style={{ transform: [{ scale: bounce }] }}>
        <View style={[styles.lid, { width: jarWidth * 0.72 }]} />
        <View style={[styles.jar, { width: jarWidth, height: jarHeight }]}>
          <View
            style={[
              styles.fill,
              {
                height: combo > 0 ? `${Math.max(6, fill * 100)}%` : '0%',
                backgroundColor: combo >= 20 ? colors.coral : combo >= 10 ? colors.honeyDeep : colors.honey,
              },
            ]}
          />
          <View style={styles.shine} />
          <Text style={[styles.mult, compact && styles.multCompact]}>x{mult}</Text>
        </View>
      </Animated.View>
      <View style={styles.copy}>
        <Text style={styles.comboLabel}>{t('COMBO')}</Text>
        <Text style={styles.comboValue}>
          {combo} <Text style={styles.comboSmall}>{combo > 0 ? t('in a row') : t('start one')}</Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  wrapCompact: {
    gap: 6,
  },
  lid: {
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.honeyDeep,
    borderWidth: 1,
    borderColor: colors.cocoa,
    alignSelf: 'center',
    marginBottom: -1,
    zIndex: 2,
  },
  jar: {
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors.cocoa,
    backgroundColor: colors.white,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      web: { boxShadow: 'inset 0 1px 0 rgba(255,255,255,.8)' },
      default: {},
    }),
  },
  fill: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.82,
  },
  shine: {
    position: 'absolute',
    left: 5,
    top: 5,
    width: 5,
    height: '58%',
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,.55)',
  },
  mult: {
    fontFamily: fonts.displayBold,
    fontSize: 13,
    color: colors.cocoa,
    letterSpacing: -0.4,
  },
  multCompact: {
    fontSize: 11,
  },
  copy: {
    justifyContent: 'center',
  },
  comboLabel: {
    fontFamily: fonts.bold,
    fontSize: 6.5,
    letterSpacing: 1,
    color: colors.muted,
  },
  comboValue: {
    fontFamily: fonts.display,
    fontSize: 12,
    color: colors.cocoa,
    lineHeight: 14,
  },
  comboSmall: {
    fontFamily: fonts.medium,
    fontSize: 8,
    color: colors.muted,
  },
});
