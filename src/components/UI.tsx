import React, { ReactNode, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Circle } from 'react-native-svg';
import {
  colors,
  fonts,
  layout,
  radius,
  shadow,
  shadowSoft,
  type,
} from '../theme';
import { useT } from '../i18n';

type IconName = keyof typeof Ionicons.glyphMap;

export function Icon({
  name,
  size = 20,
  color = colors.ink,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return <Ionicons name={name} size={size} color={color} />;
}

export function Screen({
  children,
  scroll = true,
  contentStyle,
  style,
  padBottom = true,
}: {
  children: ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  padBottom?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const paddingBottom = padBottom ? layout.tabBarHeight + insets.bottom + 28 : insets.bottom;
  return (
    <SafeAreaView style={[styles.screen, style]} edges={['top']}>
      {scroll ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom },
            contentStyle,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function PageHeader({
  kicker,
  title,
  subtitle,
  right,
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <View style={styles.pageHeader}>
      <View style={styles.flex}>
        {kicker ? <Text style={type.label}>{kicker}</Text> : null}
        <Text style={[type.displayL, styles.pageTitle]}>{title}</Text>
        {subtitle ? <Text style={[type.body, styles.pageSubtitle]}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function BackHeader({
  onBack,
  title,
  right,
}: {
  onBack: () => void;
  title?: string;
  right?: ReactNode;
}) {
  const t = useT();
  return (
    <View style={styles.backHeader}>
      <IconButton name="arrow-back" onPress={onBack} label={t('Tagasi')} />
      <Text style={styles.backTitle} numberOfLines={1}>
        {title ?? ''}
      </Text>
      <View style={styles.backRight}>{right}</View>
    </View>
  );
}

export function IconButton({
  name,
  onPress,
  label,
  variant = 'light',
  size = 20,
  style,
}: {
  name: IconName;
  onPress: () => void;
  label: string;
  variant?: 'light' | 'dark' | 'plain';
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        variant === 'dark' && styles.iconButtonDark,
        variant === 'plain' && styles.iconButtonPlain,
        pressed && styles.pressed,
        style,
      ]}
      hitSlop={6}
    >
      <Ionicons
        name={name}
        size={size}
        color={variant === 'dark' ? colors.card : colors.ink}
      />
    </Pressable>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  iconRight,
  loading,
  disabled,
  style,
  fullWidth = true,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'dark' | 'ghost' | 'danger';
  icon?: IconName;
  iconRight?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  fullWidth?: boolean;
}) {
  const isDarkText = variant === 'secondary';
  const foreground =
    variant === 'primary'
      ? colors.card
      : variant === 'danger'
        ? colors.redDeep
        : variant === 'dark'
          ? colors.card
          : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled || loading), busy: Boolean(loading) }}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        fullWidth && styles.buttonFull,
        variant === 'primary' && styles.buttonPrimary,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'dark' && styles.buttonDark,
        variant === 'ghost' && styles.buttonGhost,
        variant === 'danger' && styles.buttonDanger,
        pressed && styles.buttonPressed,
        (disabled || loading) && styles.buttonDisabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={foreground} />
      ) : icon ? (
        <Ionicons name={icon} size={18} color={foreground} />
      ) : null}
      <Text style={[type.button, { color: foreground }, isDarkText && styles.buttonBold]}>
        {label}
      </Text>
      {iconRight ? <Ionicons name={iconRight} size={17} color={foreground} /> : null}
    </Pressable>
  );
}

export function Chip({
  label,
  active,
  onPress,
  count,
  icon,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
  count?: number;
  icon?: IconName;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: Boolean(active) }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        active && styles.chipActive,
        pressed && styles.pressed,
      ]}
    >
      {icon ? (
        <Ionicons name={icon} size={14} color={active ? colors.card : colors.inkSoft} />
      ) : null}
      <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>{label}</Text>
      {typeof count === 'number' ? (
        <Text style={[styles.chipCount, active && styles.chipCountActive]}>{count}</Text>
      ) : null}
    </Pressable>
  );
}

export function Badge({
  label,
  color = colors.forest,
  background = colors.sageLight,
  dot = false,
}: {
  label: string;
  color?: string;
  background?: string;
  dot?: boolean;
}) {
  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      {dot ? <View style={[styles.badgeDot, { backgroundColor: color }]} /> : null}
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

export function ProgressBar({
  value,
  total,
  color = colors.forest,
  track = colors.paperDeep,
  height = 8,
}: {
  value: number;
  total: number;
  color?: string;
  track?: string;
  height?: number;
}) {
  const pct = total ? Math.max(0, Math.min(1, value / total)) : 0;
  return (
    <View
      style={[styles.progressTrack, { backgroundColor: track, height }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: total, now: value }}
    >
      <View
        style={[
          styles.progressFill,
          { backgroundColor: color, width: `${pct * 100}%` as unknown as number, height },
        ]}
      />
    </View>
  );
}

export function ProgressRing({
  value,
  total,
  size = 94,
  stroke = 7,
  color = colors.forest,
  track = colors.paperDeep,
  label,
  caption,
  dark = false,
}: {
  value: number;
  total: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  label?: string;
  caption?: string;
  dark?: boolean;
}) {
  const radiusValue = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radiusValue;
  const pct = total ? Math.max(0, Math.min(1, value / total)) : 0;
  return (
    <View
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: total, now: value }}
    >
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radiusValue}
          fill="none"
          stroke={track}
          strokeWidth={stroke}
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radiusValue}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - pct)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text style={[styles.ringValue, dark && { color: colors.card }]}>
        {label ?? `${value}`}
      </Text>
      {caption ? (
        <Text style={[styles.ringCaption, dark && { color: colors.sage }]}>{caption}</Text>
      ) : null}
    </View>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  secure,
  error,
  icon,
  keyboardType,
  autoCapitalize = 'none',
  ...rest
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secure?: boolean;
  error?: string | null;
  icon?: IconName;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps['autoCapitalize'];
} & Omit<TextInputProps, 'value' | 'onChangeText' | 'placeholder'>) {
  const [visible, setVisible] = useState(false);
  const t = useT();
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.fieldBox, error && styles.fieldBoxError]}>
        {icon ? <Ionicons name={icon} size={18} color={colors.muted} /> : null}
        <TextInput
          {...rest}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedLight}
          secureTextEntry={secure && !visible}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          style={styles.input}
          accessibilityLabel={label}
          selectionColor={colors.red}
          autoCorrect={false}
        />
        {secure ? (
          <Pressable
            onPress={() => setVisible((current) => !current)}
            accessibilityRole="button"
            accessibilityLabel={t(visible ? 'Peida parool' : 'Näita parooli')}
            hitSlop={10}
          >
            <Ionicons
              name={visible ? 'eye-off-outline' : 'eye-outline'}
              size={19}
              color={colors.muted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function EmptyState({
  icon = 'leaf-outline',
  title,
  body,
  action,
}: {
  icon?: IconName;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={28} color={colors.forest} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      {action ? <View style={styles.emptyAction}>{action}</View> : null}
    </View>
  );
}

export function SectionTitle({
  kicker,
  title,
  action,
}: {
  kicker?: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.sectionTitle}>
      <View style={styles.flex}>
        {kicker ? <Text style={type.label}>{kicker}</Text> : null}
        <Text style={[type.displayS, styles.sectionTitleText]}>{title}</Text>
      </View>
      {action}
    </View>
  );
}

export function LinkButton({
  label,
  onPress,
  icon = 'arrow-forward',
  color = colors.forest,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  color?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}
    >
      <Text style={[styles.linkLabel, { color }]}>{label}</Text>
      <Ionicons name={icon} size={15} color={color} />
    </Pressable>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.divider, style]} />;
}

export function FadeIn({
  children,
  delay = 0,
  distance = 12,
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
      duration: 460,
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

export function ModalShell({
  visible,
  onClose,
  children,
  dismissable = true,
  style,
}: {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  dismissable?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useT();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalRoot}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={dismissable ? onClose : undefined}
          accessibilityLabel={t('Sulge')}
          accessibilityRole="button"
        />
        <View style={[styles.modalCard, style]}>{children}</View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function ConfirmDialog({
  visible,
  title,
  body,
  confirmLabel,
  cancelLabel,
  danger = false,
  onCancel,
  onConfirm,
}: {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const t = useT();
  return (
    <ModalShell visible={visible} onClose={onCancel} style={styles.confirmCard}>
      <View style={styles.confirmMark}>
        <Ionicons
          name={danger ? 'warning-outline' : 'help-circle-outline'}
          size={24}
          color={danger ? colors.red : colors.forest}
        />
      </View>
      <Text style={[type.displayS, styles.confirmTitle]}>{title}</Text>
      <Text style={[type.body, styles.confirmBody]}>{body}</Text>
      <View style={styles.confirmActions}>
        <Button
          label={cancelLabel ?? t('Tühista')}
          onPress={onCancel}
          variant="secondary"
          style={styles.confirmButton}
        />
        <Button
          label={confirmLabel}
          onPress={onConfirm}
          variant={danger ? 'danger' : 'primary'}
          style={styles.confirmButton}
        />
      </View>
    </ModalShell>
  );
}

export function Skeleton({
  width,
  height,
  style,
}: {
  width?: number | `${number}%`;
  height: number;
  style?: StyleProp<ViewStyle>;
}) {
  const opacity = useRef(new Animated.Value(0.55)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 720,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(opacity, {
          toValue: 0.55,
          duration: 720,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return (
    <Animated.View
      style={[
        styles.skeleton,
        { width: width ?? '100%', height, opacity },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  scrollContent: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: 10,
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    paddingTop: 12,
    paddingBottom: 18,
  },
  pageTitle: {
    marginTop: 5,
  },
  pageSubtitle: {
    marginTop: 10,
    maxWidth: 360,
  },
  backHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 10,
  },
  backTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.inkSoft,
  },
  backRight: {
    minWidth: 42,
    alignItems: 'flex-end',
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  iconButtonDark: {
    backgroundColor: colors.forest,
    borderColor: colors.forest,
  },
  iconButtonPlain: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  pressed: {
    opacity: 0.65,
  },
  button: {
    minHeight: 52,
    borderRadius: radius.pill,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  buttonFull: {
    alignSelf: 'stretch',
  },
  buttonPrimary: {
    backgroundColor: colors.red,
    borderColor: colors.red,
  },
  buttonSecondary: {
    backgroundColor: colors.card,
    borderColor: colors.lineStrong,
  },
  buttonDark: {
    backgroundColor: colors.forest,
    borderColor: colors.forest,
  },
  buttonGhost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  buttonDanger: {
    backgroundColor: colors.redSoft,
    borderColor: 'rgba(180,60,40,.22)',
  },
  buttonPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.99 }],
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonBold: {
    fontFamily: fonts.bold,
  },
  chip: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chipActive: {
    backgroundColor: colors.forest,
    borderColor: colors.forest,
  },
  chipLabel: {
    fontFamily: fonts.medium,
    fontSize: 12.5,
    color: colors.inkSoft,
  },
  chipLabelActive: {
    color: colors.card,
  },
  chipCount: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    color: colors.muted,
    backgroundColor: colors.paperDeep,
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 1,
    overflow: 'hidden',
  },
  chipCountActive: {
    backgroundColor: 'rgba(255,255,255,.16)',
    color: colors.card,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontFamily: fonts.semibold,
    fontSize: 9.5,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  progressTrack: {
    width: '100%',
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    borderRadius: radius.pill,
  },
  ringValue: {
    fontFamily: fonts.displayBold,
    fontSize: 27,
    lineHeight: 30,
    color: colors.ink,
  },
  ringCaption: {
    fontFamily: fonts.semibold,
    fontSize: 8,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.muted,
    marginTop: 1,
  },
  field: {
    marginBottom: 14,
  },
  fieldLabel: {
    ...type.label,
    color: colors.inkSoft,
    marginBottom: 7,
    fontSize: 10,
  },
  fieldBox: {
    minHeight: 52,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 10,
  },
  fieldBoxError: {
    borderColor: colors.red,
  },
  input: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.ink,
    paddingVertical: 14,
  },
  fieldError: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.red,
    marginTop: 6,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 34,
    paddingHorizontal: 24,
    borderRadius: radius.lg,
    backgroundColor: colors.paperSoft,
    borderWidth: 1,
    borderColor: colors.line,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.sageLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontFamily: fonts.display,
    fontSize: 21,
    color: colors.ink,
    textAlign: 'center',
  },
  emptyBody: {
    ...type.bodySmall,
    textAlign: 'center',
    marginTop: 7,
    maxWidth: 280,
  },
  emptyAction: {
    marginTop: 18,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 14,
    marginTop: 26,
    marginBottom: 14,
  },
  sectionTitleText: {
    marginTop: 4,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
  },
  linkLabel: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
  },
  divider: {
    height: 1,
    backgroundColor: colors.line,
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 22,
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
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    padding: 24,
    ...shadow,
  },
  confirmCard: {
    maxWidth: 380,
    alignItems: 'center',
  },
  confirmMark: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.paperSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  confirmTitle: {
    textAlign: 'center',
  },
  confirmBody: {
    textAlign: 'center',
    marginTop: 9,
    fontSize: 13.5,
    lineHeight: 20,
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
    alignSelf: 'stretch',
  },
  confirmButton: {
    flex: 1,
  },
  skeleton: {
    borderRadius: radius.sm,
    backgroundColor: colors.paperDeep,
  },
});
