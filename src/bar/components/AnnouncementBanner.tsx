import React, { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { Announcement } from '../game/types';
import { colors, fonts, radius, shadowSoft } from '../theme';
import { useGameT } from '../useGameT';

const TONES = {
  honey: { bg: '#FFF0C3', border: '#E2AF3E', icon: '#A97014' },
  leaf: { bg: '#E8F2D8', border: '#8DB46A', icon: '#3C6134' },
  plum: { bg: '#EFE4F6', border: '#B79ACB', icon: '#5A3E77' },
} as const;

export function AnnouncementBanner({
  announcement,
  onDismiss,
}: {
  announcement: Announcement;
  onDismiss: () => void;
}) {
  const slide = useRef(new Animated.Value(0)).current;
  const { t } = useGameT();

  useEffect(() => {
    slide.setValue(0);
    Animated.spring(slide, {
      toValue: 1,
      damping: 14,
      stiffness: 200,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
    const timer = setTimeout(onDismiss, 6200);
    return () => clearTimeout(timer);
  }, [announcement.id, slide, onDismiss]);

  const tone = TONES[announcement.tone];
  const icon =
    announcement.icon === 'book'
      ? 'book'
      : announcement.icon === 'star'
        ? 'star'
        : 'sparkles';

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          backgroundColor: tone.bg,
          borderColor: tone.border,
          opacity: slide,
          transform: [
            {
              translateY: slide.interpolate({
                inputRange: [0, 1],
                outputRange: [-12, 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={[styles.icon, { backgroundColor: colors.white }]}>
        <Ionicons name={icon} size={17} color={tone.icon} />
      </View>
      <View style={styles.copy}>
        <Text style={[styles.title, { color: tone.icon }]}>{announcement.title}</Text>
        <Text style={styles.body} numberOfLines={3}>
          {announcement.body}
        </Text>
      </View>
      <Pressable
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityLabel={t('Dismiss announcement')}
        style={styles.close}
        hitSlop={8}
      >
        <Ionicons name="close" size={15} color={tone.icon} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    borderWidth: 1.3,
    borderRadius: radius.md,
    padding: 10,
    ...shadowSoft,
  },
  icon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 14,
    lineHeight: 16,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    lineHeight: 13,
    color: colors.cocoaSoft,
    marginTop: 2,
  },
  close: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
