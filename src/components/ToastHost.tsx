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
      damping: 15,
      stiffness: 230,
      mass: 0.65,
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
    tone === 'success'
      ? 'checkmark-circle'
      : tone === 'error'
        ? 'alert-circle'
        : tone === 'honey'
          ? 'sparkles'
          : 'information-circle';
  const iconColor =
    tone === 'error' ? colors.coralSoft : tone === 'honey' ? colors.honeyLight : colors.leafLight;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.wrap,
        {
          bottom: Math.max(insets.bottom, 8) + 88,
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [15, 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={styles.toast}>
        <Ionicons name={icon} size={17} color={iconColor} />
        <Text style={styles.text} numberOfLines={3}>
          {message}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 18,
    right: 18,
    alignItems: 'center',
    zIndex: 999,
  },
  toast: {
    maxWidth: 420,
    minHeight: 46,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.cocoa,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,.12)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    ...shadowSoft,
  },
  text: {
    color: colors.white,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    flexShrink: 1,
  },
});
