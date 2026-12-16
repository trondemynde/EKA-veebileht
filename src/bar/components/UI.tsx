import React, { ReactNode, useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors, fonts, layout, radius, shadow, shadowSoft, shadowTiny, type } from '../theme';
import { useGameT } from '../useGameT';

type IconName = keyof typeof Ionicons.glyphMap;

export function Page({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <SafeAreaView style={[styles.page, style]} edges={['top']}>
      {children}
    </SafeAreaView>
  );
}

export function ScrollPage({
  children,
  contentStyle,
  style,
}: {
  children: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Page style={style}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, contentStyle]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </Page>
  );
}

export function Button({
  label,
  onPress,
  icon,
  iconRight,
  variant = 'primary',
  disabled,
  style,
  compact,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  iconRight?: IconName;
  variant?: 'primary' | 'secondary' | 'dark' | 'ghost' | 'danger';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}) {
  const textColor =
    variant === 'primary' || variant === 'dark'
      ? variant === 'dark'
        ? colors.white
        : colors.cocoa
      : variant === 'danger'
        ? colors.coralDeep
        : colors.cocoa;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      style={({ pressed }) => [
        styles.button,
        compact && styles.buttonCompact,
        variant === 'primary' && styles.buttonPrimary,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'dark' && styles.buttonDark,
        variant === 'ghost' && styles.buttonGhost,
        variant === 'danger' && styles.buttonDanger,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={18} color={textColor} /> : null}
      <Text style={[type.button, styles.buttonText, { color: textColor }]}>{label}</Text>
      {iconRight ? <Ionicons name={iconRight} size={17} color={textColor} /> : null}
    </Pressable>
  );
}

export function IconButton({
  icon,
  onPress,
  label,
  active,
  size = 19,
  style,
}: {
  icon: IconName;
  onPress: () => void;
  label: string;
  active?: boolean;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        styles.iconButton,
        active && styles.iconButtonActive,
        pressed && styles.pressed,
        style,
      ]}
      hitSlop={5}
    >
      <Ionicons name={icon} size={size} color={active ? colors.white : colors.cocoa} />
    </Pressable>
  );
}

export function Tag({
  label,
  color = colors.cocoaSoft,
  background = colors.creamDeep,
  icon,
  style,
}: {
  label: string;
  color?: string;
  background?: string;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.tag, { backgroundColor: background }, style]}>
      {icon ? <Ionicons name={icon} size={10} color={color} /> : null}
      <Text style={[styles.tagText, { color }]}>{label}</Text>
    </View>
  );
}

export function ProgressBar({
  value,
  height = 8,
  color = colors.honey,
  track = colors.creamDeep,
  style,
}: {
  value: number;
  height?: number;
  color?: string;
  track?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View
      style={[{ height, backgroundColor: track, borderRadius: height, overflow: 'hidden' }, style]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}
    >
      <View style={{ width: `${pct * 100}%`, height, backgroundColor: color, borderRadius: height }} />
    </View>
  );
}

export function CrumbIcon({ size = 18 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 2.8c5.4 0 9.5 4.1 9.5 9.2 0 5.3-4.2 9.2-9.7 9.2-5.5 0-9.3-3.7-9.3-9.1C2.5 6.8 6.7 2.8 12 2.8Z"
        fill={colors.gold}
        stroke={colors.cocoa}
        strokeWidth="1.7"
      />
      <Circle cx="8.3" cy="9" r="1.25" fill={colors.cocoa} />
      <Circle cx="14.8" cy="7.5" r="1.05" fill={colors.cocoa} />
      <Circle cx="16.2" cy="14.5" r="1.25" fill={colors.cocoa} />
      <Circle cx="9.7" cy="16.1" r="1.05" fill={colors.cocoa} />
      <Circle cx="12.3" cy="11.8" r="0.8" fill={colors.cocoa} opacity="0.55" />
    </Svg>
  );
}

export function CrumbPill({
  value,
  small = false,
  style,
}: {
  value: string;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.crumbPill, small && styles.crumbPillSmall, style]}>
      <CrumbIcon size={small ? 15 : 18} />
      <Text style={[styles.crumbText, small && styles.crumbTextSmall]}>{value}</Text>
    </View>
  );
}

export function SectionTitle({
  kicker,
  title,
  right,
}: {
  kicker?: string;
  title: string;
  right?: ReactNode;
}) {
  return (
    <View style={styles.sectionTitleRow}>
      <View style={styles.flex}>
        {kicker ? <Text style={type.label}>{kicker}</Text> : null}
        <Text style={[type.displayM, styles.sectionTitle]}>{title}</Text>
      </View>
      {right}
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.divider, style]} />;
}

export function ModalShell({
  visible,
  onClose,
  children,
  dismissable = true,
  cardStyle,
  align = 'center',
}: {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  dismissable?: boolean;
  cardStyle?: StyleProp<ViewStyle>;
  align?: 'center' | 'bottom';
}) {
  const { t } = useGameT();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={[styles.modalRoot, align === 'bottom' && styles.modalRootBottom]}>
        <Pressable
          style={styles.modalOverlay}
          onPress={dismissable ? onClose : undefined}
          accessibilityRole="button"
          accessibilityLabel={t('Close dialog')}
        />
        <View style={[styles.modalCard, cardStyle]}>{children}</View>
      </View>
    </Modal>
  );
}

export function FadeIn({
  children,
  delay = 0,
  distance = 10,
  style,
}: {
  children: ReactNode;
  delay?: number;
  distance?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 420,
      delay,
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [delay, progress]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [distance, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export function EmptyState({
  icon = 'leaf-outline',
  title,
  body,
}: {
  icon?: IconName;
  title: string;
  body: string;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={25} color={colors.leafDeep} />
      </View>
      <Text style={[type.displayS, styles.emptyTitle]}>{title}</Text>
      <Text style={[type.bodySmall, styles.emptyBody]}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  scrollContent: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: 10,
    paddingBottom: layout.tabBarHeight + 40,
  },
  button: {
    minHeight: 50,
    paddingHorizontal: 20,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.cocoa,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...shadowTiny,
  },
  buttonCompact: {
    minHeight: 42,
    paddingHorizontal: 15,
  },
  buttonPrimary: {
    backgroundColor: colors.honey,
  },
  buttonSecondary: {
    backgroundColor: colors.paper,
    borderColor: colors.lineStrong,
  },
  buttonDark: {
    backgroundColor: colors.leafDeep,
    borderColor: colors.cocoa,
  },
  buttonGhost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonDanger: {
    backgroundColor: colors.coralSoft,
    borderColor: colors.coral,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonText: {
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.985 }],
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.paper,
    borderWidth: 1.5,
    borderColor: colors.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadowTiny,
  },
  iconButtonActive: {
    backgroundColor: colors.leafDeep,
    borderColor: colors.leafDeep,
  },
  tag: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  tagText: {
    fontFamily: fonts.bold,
    fontSize: 8,
    lineHeight: 10,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  crumbPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.cocoa,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    ...shadowTiny,
  },
  crumbPillSmall: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  crumbText: {
    fontFamily: fonts.displayBold,
    fontSize: 18,
    lineHeight: 21,
    color: colors.cocoa,
    letterSpacing: -0.4,
  },
  crumbTextSmall: {
    fontSize: 14,
    lineHeight: 17,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    marginTop: 22,
    marginBottom: 12,
  },
  sectionTitle: {
    marginTop: 3,
  },
  divider: {
    height: 1,
    backgroundColor: colors.line,
  },
  modalRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalRootBottom: {
    justifyContent: 'flex-end',
    padding: 0,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: colors.paper,
    borderRadius: radius.xl,
    borderWidth: 2,
    borderColor: colors.cocoa,
    padding: 20,
    ...shadow,
  },
  empty: {
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.line,
    padding: 25,
    alignItems: 'center',
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.leafSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emptyTitle: {
    textAlign: 'center',
  },
  emptyBody: {
    textAlign: 'center',
    marginTop: 5,
    maxWidth: 290,
  },
});
