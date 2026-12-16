import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useT } from '../i18n';
import { useUIStore } from '../lib/uiStore';
import { colors, fonts, radius, shadow, shadowSoft } from '../theme';

const TAB_META: Record<
  string,
  {
    labelKey: string;
    icon: keyof typeof Ionicons.glyphMap;
    activeIcon: keyof typeof Ionicons.glyphMap;
  }
> = {
  Home: { labelKey: 'nav.home', icon: 'home-outline', activeIcon: 'home' },
  Collection: { labelKey: 'nav.collection', icon: 'grid-outline', activeIcon: 'grid' },
  Scan: { labelKey: 'nav.scan', icon: 'scan-outline', activeIcon: 'scan' },
  Map: { labelKey: 'nav.map', icon: 'map-outline', activeIcon: 'map' },
  Profile: { labelKey: 'nav.profile', icon: 'person-outline', activeIcon: 'person' },
};

export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 8);
  const translate = useT();
  const scanLabel = translate('nav.scan');
  const immersive = useUIStore((current) => current.immersive);

  if (immersive) return null;

  return (
    <View style={[styles.wrap, { bottom }]} pointerEvents="box-none">
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const meta = TAB_META[route.name];
          if (!meta) return null;
          const active = state.index === index;
          const isScan = route.name === 'Scan';

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!active && !event.defaultPrevented) {
              navigation.jumpTo(route.name, route.params);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          if (isScan) {
            return (
              <View key={route.key} style={styles.tab}>
                <Pressable
                  onPress={onPress}
                  onLongPress={onLongPress}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={translate('Skaneeri kleeps')}
                  style={({ pressed }) => [
                    styles.scanButton,
                    active && styles.scanButtonActive,
                    pressed && { transform: [{ scale: 0.95 }] },
                  ]}
                >
                  <Ionicons name="scan" size={25} color={colors.card} />
                </Pressable>
                <Text style={[styles.label, active && styles.labelActive, styles.scanLabel]}>
                  {scanLabel}
                </Text>
              </View>
            );
          }

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              onLongPress={onLongPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={translate(meta.labelKey)}
              style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
            >
              <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
                <Ionicons
                  name={active ? meta.activeIcon : meta.icon}
                  size={19}
                  color={active ? colors.card : colors.muted}
                />
              </View>
              <Text style={[styles.label, active && styles.labelActive]}>
                {translate(meta.labelKey)}
              </Text>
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
    zIndex: 20,
  },
  bar: {
    height: 68,
    borderRadius: 24,
    backgroundColor: 'rgba(255,252,245,.97)',
    borderWidth: 1,
    borderColor: 'rgba(23,39,29,.12)',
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
    gap: 2,
    minHeight: 58,
  },
  iconWrap: {
    width: 34,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: colors.forest,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 8,
    letterSpacing: 0.2,
    color: colors.muted,
  },
  labelActive: {
    fontFamily: fonts.semibold,
    color: colors.ink,
  },
  scanButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.red,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.card,
    marginTop: -22,
    ...shadow,
  },
  scanButtonActive: {
    backgroundColor: colors.redDeep,
    borderColor: colors.gold,
  },
  scanLabel: {
    marginTop: 1,
  },
});
