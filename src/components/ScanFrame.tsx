import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { colors, fonts, radius } from '../theme';
import { useT } from '../i18n';

export function ScanFrame({
  paused = false,
  hint,
  topRight,
}: {
  paused?: boolean;
  hint?: string;
  topRight?: React.ReactNode;
}) {
  const t = useT();
  const [frameHeight, setFrameHeight] = useState(220);
  const line = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (paused) {
      line.stopAnimation();
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(line, {
          toValue: 1,
          duration: 1900,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(line, {
          toValue: 0,
          duration: 1900,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [paused, line]);

  const onLayout = (event: LayoutChangeEvent) => {
    const height = event.nativeEvent.layout.height;
    if (height > 40) setFrameHeight(height);
  };

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <View style={styles.dimTop} />
      <View style={styles.dimBottom} />
      <View style={styles.dimLeft} />
      <View style={styles.dimRight} />
      <View style={styles.frame} onLayout={onLayout}>
        <View style={[styles.corner, styles.tl]} />
        <View style={[styles.corner, styles.tr]} />
        <View style={[styles.corner, styles.bl]} />
        <View style={[styles.corner, styles.br]} />
        <Animated.View
          style={[
            styles.scanLine,
            {
              opacity: line.interpolate({
                inputRange: [0, 0.5, 1],
                outputRange: [0.4, 0.95, 0.4],
              }),
              transform: [
                {
                  translateY: line.interpolate({
                    inputRange: [0, 1],
                    outputRange: [8, Math.max(12, frameHeight - 12)],
                  }),
                },
              ],
            },
          ]}
        />
        {topRight ? <View style={styles.topRight}>{topRight}</View> : null}
      </View>
      <View style={styles.hintWrap} pointerEvents="none">
        <Text style={styles.hint}>{hint ?? t('Hoia kood raami sees')}</Text>
      </View>
    </View>
  );
}

const FRAME_TOP = '13%';
const FRAME_BOTTOM = '16%';

const styles = StyleSheet.create({
  dimTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: FRAME_TOP,
    backgroundColor: 'rgba(10,17,12,.48)',
  },
  dimBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: FRAME_BOTTOM,
    backgroundColor: 'rgba(10,17,12,.48)',
  },
  dimLeft: {
    position: 'absolute',
    top: FRAME_TOP,
    bottom: FRAME_BOTTOM,
    left: 0,
    width: '10%',
    backgroundColor: 'rgba(10,17,12,.48)',
  },
  dimRight: {
    position: 'absolute',
    top: FRAME_TOP,
    bottom: FRAME_BOTTOM,
    right: 0,
    width: '10%',
    backgroundColor: 'rgba(10,17,12,.48)',
  },
  frame: {
    position: 'absolute',
    top: FRAME_TOP,
    bottom: FRAME_BOTTOM,
    left: '10%',
    right: '10%',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: colors.card,
  },
  tl: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: radius.sm,
  },
  tr: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: radius.sm,
  },
  bl: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: radius.sm,
  },
  br: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: radius.sm,
  },
  scanLine: {
    position: 'absolute',
    left: 6,
    right: 6,
    top: 0,
    height: 2,
    backgroundColor: colors.gold,
    borderRadius: 2,
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  topRight: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 4,
  },
  hintWrap: {
    position: 'absolute',
    bottom: 18,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  hint: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.card,
    backgroundColor: 'rgba(10,17,12,.55)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
});
