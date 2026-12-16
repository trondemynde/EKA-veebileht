import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { colors, fonts, radius, shadow } from '../theme';
import { useGameT } from '../useGameT';

const TABS = {
  Counter: {
    label: 'Counter',
    icon: 'storefront-outline' as const,
    activeIcon: 'storefront' as const,
  },
  Upgrades: {
    label: 'Upgrades',
    icon: 'trending-up-outline' as const,
    activeIcon: 'trending-up' as const,
  },
  Journal: {
    label: 'Journal',
    icon: 'book-outline' as const,
    activeIcon: 'book' as const,
  },
};

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 8);
  const { t } = useGameT();

  return (
    <View style={[styles.wrap, { bottom }]} pointerEvents="box-none">
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const meta = TABS[route.name as keyof typeof TABS];
          if (!meta) return null;
          const active = state.index === index;
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!active && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };
          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={t(meta.label)}
              style={({ pressed }) => [styles.tab, pressed && { opacity: 0.7 }]}
            >
              <View style={[styles.pill, active && styles.pillActive]}>
                <Ionicons
                  name={active ? meta.activeIcon : meta.icon}
                  size={19}
                  color={active ? colors.cocoa : colors.muted}
                />
                <Text style={[styles.label, active && styles.labelActive]}>{t(meta.label)}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 12,
    right: 12,
    zIndex: 30,
  },
  bar: {
    height: 62,
    borderRadius: 23,
    backgroundColor: 'rgba(255,249,236,.97)',
    borderWidth: 1.5,
    borderColor: colors.cocoa,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 5,
    ...shadow,
    ...(Platform.OS === 'web' ? { backdropFilter: 'blur(12px)' } : null),
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    height: 44,
    width: '96%',
  },
  pillActive: {
    backgroundColor: colors.honey,
    borderWidth: 1.2,
    borderColor: colors.cocoa,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    color: colors.muted,
  },
  labelActive: {
    fontFamily: fonts.display,
    fontSize: 11,
    color: colors.cocoa,
  },
});
