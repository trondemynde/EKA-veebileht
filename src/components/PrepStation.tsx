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

export function PrepStation({
  unlockedFoodIds,
  selectedFoodId,
  readyFoodId,
  prepTime,
  disabled,
  onSelect,
  onLockedSelect,
  onComplete,
  onDiscard,
}: {
  unlockedFoodIds: FoodId[];
  selectedFoodId: FoodId;
  readyFoodId: FoodId | null;
  prepTime: number;
  disabled?: boolean;
  onSelect: (foodId: FoodId) => void;
  onLockedSelect: (foodId: FoodId) => void;
  onComplete: () => void;
  onDiscard: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const holdStart = useRef(0);
  const holdBase = useRef(0);
  const completed = useRef(false);
  const pulse = useRef(new Animated.Value(0)).current;

  const selectedFood = FOOD_BY_ID[selectedFoodId];
  const readyFood = readyFoodId ? FOOD_BY_ID[readyFoodId] : null;

  const stop = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    stop();
    completed.current = false;
    progressRef.current = 0;
    setProgress(0);
  }, [selectedFoodId, readyFoodId]);

  useEffect(() => {
    if (!disabled) return;
    stop();
  }, [disabled]);

  useEffect(() => () => stop(), []);

  useEffect(() => {
    if (progress <= 0) {
      pulse.stopAnimation();
      pulse.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 520,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 520,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [progress > 0, pulse]);

  const startHold = () => {
    if (disabled || readyFood) return;
    stop();
    holdStart.current = Date.now();
    holdBase.current = progressRef.current;
    intervalRef.current = setInterval(() => {
      if (disabled) {
        stop();
        return;
      }
      const elapsed = (Date.now() - holdStart.current) / 1000;
      const next = Math.min(1, holdBase.current + elapsed / Math.max(0.45, prepTime));
      progressRef.current = next;
      setProgress(next);
      if (next >= 1 && !completed.current) {
        completed.current = true;
        stop();
        onComplete();
      }
    }, 45);
  };

  const endHold = () => {
    stop();
  };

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
            <Text style={styles.kicker}>PREP STATION</Text>
            <Text style={styles.title}>What are we cooking?</Text>
          </View>
        </View>
        <View style={styles.timePill}>
          <Ionicons name="time-outline" size={11} color={colors.cocoaSoft} />
          <Text style={styles.timeText}>{prepTime.toFixed(1)}s</Text>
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
          return (
            <Pressable
              key={food.id}
              onPress={() => (unlocked ? onSelect(food.id) : onLockedSelect(food.id))}
              disabled={Boolean(readyFood) || disabled}
              accessibilityRole="button"
              accessibilityLabel={
                unlocked ? `Select ${food.name}` : `${food.name} locked until ${food.unlockAtServes} serves`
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
                  {food.shortName}
                </Text>
                <Text style={styles.recipeMeta} numberOfLines={1}>
                  {unlocked ? `${food.basePrepTime.toFixed(1)}s` : `At ${food.unlockAtServes}`}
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
        <View style={styles.readyCard}>
          <View style={styles.readyArt}>
            <FoodIcon id={readyFood.id} size={62} />
          </View>
          <View style={styles.readyCopy}>
            <View style={styles.readyTag}>
              <Ionicons name="checkmark-circle" size={13} color={colors.leafDeep} />
              <Text style={styles.readyTagText}>READY TO SERVE</Text>
            </View>
            <Text style={styles.readyTitle}>{readyFood.name}</Text>
            <Text style={styles.readyBody}>Tap a customer with a matching order bubble.</Text>
          </View>
          <Pressable
            onPress={onDiscard}
            accessibilityRole="button"
            accessibilityLabel="Toss this snack"
            style={styles.discard}
          >
            <Ionicons name="trash-outline" size={16} color={colors.cocoaSoft} />
          </Pressable>
        </View>
      ) : (
        <Pressable
          onPressIn={startHold}
          onPressOut={endHold}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={`Hold to prep ${selectedFood.name}`}
          style={({ pressed }) => [
            styles.holdArea,
            pressed && styles.holdAreaPressed,
            disabled && styles.holdAreaDisabled,
          ]}
        >
          <View style={styles.holdCopy}>
            <View style={styles.holdKickerRow}>
              <View style={styles.liveDot} />
              <Text style={styles.holdKicker}>HOLD TO PREP</Text>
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
                {progress > 0 ? 'Keep holding…' : 'Press and hold to fill the jar'}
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
            <Animated.View style={{ transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }] }}>
              <FoodIcon id={selectedFood.id} size={48} />
            </Animated.View>
          </View>
        </Pressable>
      )}

      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <CrumbIcon size={12} />
          <Text style={styles.footerText}>Correct serve = crumbs + combo</Text>
        </View>
        <Text style={styles.footerFine}>MVP · tap-hold prep</Text>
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
