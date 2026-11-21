import React, { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useToastStore } from '../lib/toastStore';
import { colors, fonts, radius, shadowSoft } from '../theme';

export function ToastHost() {
  const { message, tone, nonce } = useToastStore();
  const hide = useToastStore((state) => state.hide);
  const insets = useSafeAreaInsets();
  const progress = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!message) return;
    progress.setValue(0);
    Animated.spring(progress, {
      toValue: 1,
      damping: 16,
      stiffness: 220,
      mass: 0.7,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      Animated.timing(progress, {
        toValue: 0,
        duration: 220,
        useNativeDriver: Platform.OS !== 'web',
      }).start(({ finished }) => {
        if (finished) hide();
      });
    }, 2600);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [message, nonce, progress, hide]);

  if (!message) return null;

  const icon =
    tone === 'success' ? 'checkmark-circle' : tone === 'error' ? 'alert-circle' : 'leaf';
  const tint =
    tone === 'success' ? colors.sage : tone === 'error' ? colors.redSoft : colors.card;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.wrap,
        {
          bottom: Math.max(insets.bottom, 10) + 88,
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [18, 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={styles.toast}>
        <Ionicons name={icon} size={17} color={tint} />
        <Text style={styles.text} numberOfLines={2}>
          {message}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 20,
    right: 20,
    zIndex: 999,
    alignItems: 'center',
  },
  toast: {
    maxWidth: 420,
    minHeight: 46,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: radius.pill,
    backgroundColor: colors.forest,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    ...shadowSoft,
  },
  text: {
    color: colors.card,
    fontFamily: fonts.medium,
    fontSize: 13,
    flexShrink: 1,
  },
});
