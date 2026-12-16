import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Circle } from 'react-native-svg';
import { FoodIcon } from './FoodIcon';
import { CrumbIcon } from './UI';
import { FOOD_BY_ID, FOODS } from '../game/data';
import type { FoodId } from '../game/types';
import { colors, fonts, radius, shadowSoft, shadowTiny, type } from '../theme';
import { localizeFood } from '../i18n';
import { useGameT } from '../useGameT';
import { HOT_MIX_BONUS } from '../game/prep';

export function PrepStation({
  unlockedFoodIds,
  selectedFoodId,
  readyFoodId,
  readyHotMix,
  tapsNeeded,
  hotMixWindow,
  disabled,
  onSelect,
  onLockedSelect,
  onTap,
  onComplete,
  onDiscard,
}: {
  unlockedFoodIds: FoodId[];
  selectedFoodId: FoodId;
  readyFoodId: FoodId | null;
  readyHotMix: boolean;
  tapsNeeded: number;
  hotMixWindow: number;
  disabled?: boolean;
  onSelect: (foodId: FoodId) => void;
  onLockedSelect: (foodId: FoodId) => void;
  onTap: () => void;
  onComplete: (hotMix: boolean) => void;
  onDiscard: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const completed = useRef(false);
  const firstTapAt = useRef<number | null>(null);
  const bounce = useRef(new Animated.Value(0)).current;
  const { language, t } = useGameT();

  const selectedFood = localizeFood(language, FOOD_BY_ID[selectedFoodId]);
  const readyFood = readyFoodId
    ? localizeFood(language, FOOD_BY_ID[readyFoodId])
    : null;

  useEffect(() => {
    completed.current = false;
    firstTapAt.current = null;
    progressRef.current = 0;
    bounce.stopAnimation();
    bounce.setValue(0);
    setProgress(0);
  }, [selectedFoodId, readyFoodId, tapsNeeded, bounce]);

  const tap = () => {
    if (disabled || readyFood || completed.current) return;
    const now = Date.now();
    if (firstTapAt.current === null) firstTapAt.current = now;

    const next = Math.min(1, progressRef.current + 1 / tapsNeeded);
    progressRef.current = next;
    setProgress(next);
    onTap();

    bounce.stopAnimation();
    bounce.setValue(0);
    Animated.sequence([
      Animated.timing(bounce, {
        toValue: 1,
        duration: 85,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.spring(bounce, {
        toValue: 0,
        damping: 6,
        stiffness: 320,
        mass: 0.55,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();

    if (next >= 1 && !completed.current) {
      completed.current = true;
      const hotMix = now - (firstTapAt.current ?? now) <= hotMixWindow;
      onComplete(hotMix);
    }
  };

  const remainingTaps = Math.max(1, tapsNeeded - Math.round(progress * tapsNeeded));
  const hotMixSeconds = (hotMixWindow / 1000)
    .toFixed(1)
    .replace('.', language === 'et' ? ',' : '.');

  const ring = 74;
  const stroke = 6;
  const radiusValue = (ring - stroke) / 2;
  const circumference = 2 * Math.PI * radiusValue;

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <View style={styles.spoon}>
            <Ionicons name="restaurant-outline" size={15} color={colors.cocoa} />
          </View>
          <View>
            <Text style={styles.kicker}>{t('PREP STATION')}</Text>
            <Text style={styles.title}>{t('What are we cooking?')}</Text>
          </View>
        </View>
        <View style={styles.timePill}>
          <Ionicons name="hand-left-outline" size={11} color={colors.cocoaSoft} />
          <Text style={styles.timeText}>{t('{n} taps', { n: tapsNeeded })}</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.recipeRow}
      >
        {FOODS.map((food) => {
          const unlocked = unlockedFoodIds.includes(food.id);
          const active = food.id === selectedFoodId;
          const localizedFood = localizeFood(language, food);
          return (
            <Pressable
              key={food.id}
              onPress={() => (unlocked ? onSelect(food.id) : onLockedSelect(food.id))}
              disabled={Boolean(readyFood) || disabled}
              accessibilityRole="button"
              accessibilityLabel={
                unlocked
                  ? t('Select {name}', { name: localizedFood.name })
                  : t('{name} locked until {n} serves', {
                      name: localizedFood.name,
                      n: food.unlockAtServes,
                    })
              }
              accessibilityState={{ selected: active, disabled: Boolean(readyFood) || disabled }}
              style={({ pressed }) => [
                styles.recipeChip,
                active && unlocked && styles.recipeChipActive,
                !unlocked && styles.recipeChipLocked,
                (readyFood || disabled) && styles.recipeChipDisabled,
                pressed && { opacity: 0.7 },
              ]}
            >
              <FoodIcon id={food.id} size={27} />
              <View style={styles.recipeCopy}>
                <Text
                  style={[
                    styles.recipeName,
                    active && unlocked && styles.recipeNameActive,
                    !unlocked && styles.recipeNameLocked,
                  ]}
                  numberOfLines={1}
                >
                  {localizedFood.shortName}
                </Text>
                <Text style={styles.recipeMeta} numberOfLines={1}>
                  {unlocked
                    ? t('{n} taps', { n: tapsNeeded })
                    : t('At {n}', { n: food.unlockAtServes })}
                </Text>
              </View>
              {!unlocked ? (
                <Ionicons name="lock-closed" size={10} color={colors.mutedLight} />
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>

      {readyFood ? (
        <View style={[styles.readyCard, readyHotMix && styles.readyCardHot]}>
          <View style={styles.readyArt}>
            <FoodIcon id={readyFood.id} size={62} />
          </View>
          <View style={styles.readyCopy}>
            <View style={styles.readyTag}>
              <Ionicons
                name={readyHotMix ? 'flame' : 'checkmark-circle'}
                size={13}
                color={readyHotMix ? colors.honeyDeep : colors.leafDeep}
              />
              <Text style={styles.readyTagText}>
                {t(readyHotMix ? 'HOT MIX · READY TO SERVE' : 'READY TO SERVE')}
              </Text>
            </View>
            <Text style={styles.readyTitle}>{readyFood.name}</Text>
            <Text style={styles.readyBody}>
              {readyHotMix
                ? t('Hot Mix! Serve it to a matching customer for +{n} bonus crumbs.', {
                    n: HOT_MIX_BONUS,
                  })
                : t('Tap a customer with a matching order bubble.')}
            </Text>
          </View>
          <Pressable
            onPress={onDiscard}
            accessibilityRole="button"
            accessibilityLabel={t('Toss this snack')}
            style={styles.discard}
          >
            <Ionicons name="trash-outline" size={16} color={colors.cocoaSoft} />
          </Pressable>
        </View>
      ) : (
        <Pressable
          onPress={tap}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={t('Tap to mix {name}', { name: selectedFood.name })}
          accessibilityHint={t('Tap {n} times to mix', { n: tapsNeeded })}
          style={({ pressed }) => [
            styles.holdArea,
            pressed && styles.holdAreaPressed,
            disabled && styles.holdAreaDisabled,
          ]}
        >
          <View style={styles.holdCopy}>
            <View style={styles.holdKickerRow}>
              <View style={styles.liveDot} />
              <Text style={styles.holdKicker}>{t('TAP TO MIX')}</Text>
            </View>
            <Text style={styles.holdTitle}>{selectedFood.name}</Text>
            <Text style={styles.holdBody}>{selectedFood.description}</Text>
            <View style={styles.progressRow}>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.max(2, progress * 100)}%` }]} />
              </View>
              <Text style={styles.progressPct}>{Math.round(progress * 100)}%</Text>
            </View>
            <View style={styles.holdHint}>
              <Ionicons name="hand-left-outline" size={12} color={colors.muted} />
              <Text style={styles.holdHintText}>
                {progress > 0
                  ? t('Keep tapping — {n} left', { n: remainingTaps })
                  : t('Tap {n} times to mix', { n: tapsNeeded })}
              </Text>
            </View>
            <View style={styles.hotHint}>
              <Ionicons name="flame-outline" size={11} color={colors.honeyDeep} />
              <Text style={styles.hotHintText}>
                {t('Hot Mix: +{n} crumbs in {s}s', {
                  n: HOT_MIX_BONUS,
                  s: hotMixSeconds,
                })}
              </Text>
            </View>
          </View>
          <View style={styles.ringWrap}>
            <Svg width={ring} height={ring} style={StyleSheet.absoluteFill}>
              <Circle
                cx={ring / 2}
                cy={ring / 2}
                r={radiusValue}
                fill="none"
                stroke={colors.creamDeep}
                strokeWidth={stroke}
              />
              <Circle
                cx={ring / 2}
                cy={ring / 2}
                r={radiusValue}
                fill="none"
                stroke={colors.honey}
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={`${circumference} ${circumference}`}
                strokeDashoffset={circumference * (1 - progress)}
                transform={`rotate(-90 ${ring / 2} ${ring / 2})`}
              />
            </Svg>
            <Animated.View
              style={{
                transform: [
                  {
                    scale: bounce.interpolate({
                      inputRange: [0, 0.5, 1],
                      outputRange: [1, 1.08, 1],
                    }),
                  },
                  {
                    rotate: bounce.interpolate({
                      inputRange: [0, 0.5, 1],
                      outputRange: ['0deg', '-7deg', '0deg'],
                    }),
                  },
                ],
              }}
            >
              <FoodIcon id={selectedFood.id} size={48} />
            </Animated.View>
          </View>
        </Pressable>
      )}

      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <CrumbIcon size={12} />
          <Text style={styles.footerText}>{t('Correct serve = crumbs + combo')}</Text>
        </View>
        <Text style={styles.footerFine}>{t('MVP · tap-to-mix')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.paper,
    borderRadius: radius.xl,
    borderWidth: 1.5,
    borderColor: colors.lineStrong,
    padding: 13,
    ...shadowSoft,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 9,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  spoon: {
    width: 31,
    height: 31,
    borderRadius: 16,
    backgroundColor: colors.honeyLight,
    borderWidth: 1.2,
    borderColor: colors.cocoa,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: {
    ...type.label,
    color: colors.honeyDeep,
    fontSize: 7,
    letterSpacing: 1.2,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 16,
    lineHeight: 18,
    color: colors.cocoa,
    marginTop: 1,
  },
  timePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.creamDeep,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  timeText: {
    fontFamily: fonts.semibold,
    fontSize: 9,
    color: colors.cocoaSoft,
  },
  recipeRow: {
    gap: 7,
    paddingBottom: 2,
    paddingRight: 8,
  },
  recipeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1.2,
    borderColor: colors.line,
    paddingHorizontal: 7,
    paddingVertical: 5,
    minWidth: 95,
  },
  recipeChipActive: {
    backgroundColor: colors.honeyLight,
    borderColor: colors.cocoa,
    ...shadowTiny,
  },
  recipeChipLocked: {
    backgroundColor: colors.creamDeep,
    opacity: 0.65,
  },
  recipeChipDisabled: {
    opacity: 0.55,
  },
  recipeCopy: {
    flexShrink: 1,
  },
  recipeName: {
    fontFamily: fonts.semibold,
    fontSize: 9.5,
    color: colors.cocoa,
  },
  recipeNameActive: {
    color: colors.cocoa,
  },
  recipeNameLocked: {
    color: colors.muted,
  },
  recipeMeta: {
    fontFamily: fonts.medium,
    fontSize: 7.2,
    color: colors.muted,
    marginTop: 1,
  },
  holdArea: {
    marginTop: 9,
    minHeight: 128,
    borderRadius: radius.lg,
    backgroundColor: colors.honeyLight,
    borderWidth: 1.5,
    borderColor: colors.cocoa,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    overflow: 'hidden',
    userSelect: 'none',
    cursor: 'pointer',
  },
  holdAreaPressed: {
    backgroundColor: '#FFCB5F',
  },
  holdAreaDisabled: {
    opacity: 0.6,
  },
  holdCopy: {
    flex: 1,
  },
  holdKickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  liveDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.coral,
  },
  holdKicker: {
    ...type.label,
    fontSize: 7,
    letterSpacing: 1.2,
    color: colors.cocoaSoft,
  },
  holdTitle: {
    fontFamily: fonts.display,
    fontSize: 19,
    lineHeight: 21,
    color: colors.cocoa,
    marginTop: 2,
  },
  holdBody: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    lineHeight: 13,
    color: colors.cocoaSoft,
    marginTop: 3,
    maxWidth: 220,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 9,
  },
  progressTrack: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255,252,244,.72)',
    borderWidth: 1,
    borderColor: 'rgba(58,43,31,.18)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: colors.honey,
  },
  progressPct: {
    fontFamily: fonts.displayBold,
    fontSize: 10,
    color: colors.cocoa,
    width: 30,
    textAlign: 'right',
  },
  holdHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  holdHintText: {
    fontFamily: fonts.medium,
    fontSize: 7.5,
    color: colors.cocoaSoft,
  },
  hotHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  hotHintText: {
    fontFamily: fonts.semibold,
    fontSize: 7.5,
    color: colors.honeyDeep,
  },
  ringWrap: {
    width: 74,
    height: 74,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readyCard: {
    marginTop: 9,
    minHeight: 128,
    borderRadius: radius.lg,
    backgroundColor: colors.leafSoft,
    borderWidth: 1.5,
    borderColor: colors.leaf,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  readyCardHot: {
    backgroundColor: '#FFE9B8',
    borderColor: colors.honeyDeep,
  },
  readyArt: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.cocoa,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readyCopy: {
    flex: 1,
  },
  readyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  readyTagText: {
    ...type.label,
    color: colors.leafDeep,
    fontSize: 7,
    letterSpacing: 1.1,
  },
  readyTitle: {
    fontFamily: fonts.display,
    fontSize: 20,
    lineHeight: 23,
    color: colors.cocoa,
    marginTop: 3,
  },
  readyBody: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    lineHeight: 13,
    color: colors.cocoaSoft,
    marginTop: 3,
    maxWidth: 220,
  },
  discard: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,252,244,.7)',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 2,
    gap: 8,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  footerText: {
    fontFamily: fonts.medium,
    fontSize: 8,
    color: colors.muted,
  },
  footerFine: {
    fontFamily: fonts.medium,
    fontSize: 7,
    color: colors.mutedLight,
  },
});
