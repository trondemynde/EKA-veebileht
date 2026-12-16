import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BugArt } from './BugArt';
import { FoodIcon } from './FoodIcon';
import { CrumbIcon, ProgressBar, Tag } from './UI';
import { BUG_BY_ID, FOOD_BY_ID } from '../game/data';
import type { Customer } from '../game/types';
import { colors, fonts, radius, shadowSoft, shadowTiny } from '../theme';
import { localizeBug, localizeFood } from '../i18n';
import { useGameT } from '../useGameT';

export function CustomerCard({
  customer,
  matched,
  compact,
  onPress,
}: {
  customer: Customer;
  matched: boolean;
  compact?: boolean;
  onPress: () => void;
}) {
  const { language, t } = useGameT();
  const bug = localizeBug(language, BUG_BY_ID[customer.bugId]);
  const food = localizeFood(language, FOOD_BY_ID[customer.orderFoodId]);
  const bob = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (customer.state !== 'waiting') {
      bob.stopAnimation();
      bob.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, {
          toValue: 1,
          duration: 1300 + Math.random() * 300,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(bob, {
          toValue: 0,
          duration: 1300 + Math.random() * 300,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [customer.state, bob]);

  useEffect(() => {
    if (customer.state === 'happy') {
      Animated.sequence([
        Animated.spring(scale, {
          toValue: 1.12,
          damping: 6,
          stiffness: 260,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.spring(scale, {
          toValue: 1,
          damping: 10,
          stiffness: 180,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]).start();
    }
    if (customer.state === 'sad') {
      Animated.sequence([
        Animated.timing(shake, { toValue: -7, duration: 55, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(shake, { toValue: 7, duration: 55, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(shake, { toValue: -5, duration: 55, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(shake, { toValue: 0, duration: 55, useNativeDriver: Platform.OS !== 'web' }),
      ]).start();
    }
    if (customer.state === 'waiting') {
      scale.setValue(1);
      shake.setValue(0);
    }
  }, [customer.state, scale, shake]);

  const patienceRatio = customer.maxPatience
    ? customer.patience / customer.maxPatience
    : 0;
  const patienceColor =
    patienceRatio <= 0.25 ? colors.coral : patienceRatio <= 0.5 ? colors.honeyDeep : colors.leaf;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('{vip}{name} wants {food}. Tap to serve.', {
        vip: bug.isVip ? 'VIP ' : '',
        name: bug.name,
        food: food.name,
      })}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        bug.isVip && styles.cardVip,
        matched && customer.state === 'waiting' && styles.cardMatched,
        customer.state === 'happy' && styles.cardHappy,
        customer.state === 'sad' && styles.cardSad,
        customer.state === 'left' && styles.cardLeft,
        pressed && { opacity: 0.8 },
      ]}
    >
      <View style={[styles.orderBubble, compact && styles.orderBubbleCompact]}>
        <FoodIcon id={food.id} size={compact ? 16 : 19} />
        <Text style={[styles.orderText, compact && styles.orderTextCompact]} numberOfLines={1}>
          {food.shortName}
        </Text>
        <View style={styles.orderTail} />
      </View>

      <View style={styles.topMeta}>
        {customer.state === 'waiting' ? (
          <Tag
            label={t(patienceRatio <= 0.3 ? 'Hurry!' : 'Waiting')}
            color={patienceRatio <= 0.3 ? colors.coralDeep : colors.leafDeep}
            background={patienceRatio <= 0.3 ? colors.coralSoft : colors.leafSoft}
          />
        ) : (
          <Tag
            label={t(
              customer.state === 'happy'
                ? 'Yum!'
                : customer.state === 'sad'
                  ? 'Yuck!'
                  : 'Gone',
            )}
            color={
              customer.state === 'happy'
                ? colors.leafDeep
                : customer.state === 'sad'
                  ? colors.coralDeep
                  : colors.muted
            }
            background={
              customer.state === 'happy'
                ? colors.leafSoft
                : customer.state === 'sad'
                  ? colors.coralSoft
                  : colors.creamDeep
            }
          />
        )}
      </View>

      <Animated.View
        style={[
          styles.artWrap,
          {
            transform: [
              {
                translateY: bob.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -4],
                }),
              },
              { translateX: shake },
              { scale },
            ],
          },
        ]}
      >
        <View
          style={[
            styles.artPlate,
            compact && styles.artPlateCompact,
            bug.isVip && { backgroundColor: bug.paper },
          ]}
        >
          <BugArt id={bug.id} size={compact ? 68 : 82} />
          {bug.isVip ? (
            <View style={styles.vipBadge}>
              <Ionicons name="star" size={8} color={colors.honeyDeep} />
              <Text style={styles.vipText}>VIP</Text>
            </View>
          ) : null}
        </View>
        {customer.state === 'happy' ? (
          <View style={styles.rewardBubble}>
            <CrumbIcon size={13} />
            <Text style={styles.rewardText}>+{customer.reward}</Text>
          </View>
        ) : null}
        {customer.state === 'sad' ? (
          <View style={styles.sadBubble}>
            <Text style={styles.sadText}>{t('bleh')}</Text>
          </View>
        ) : null}
        {customer.state === 'left' ? (
          <View style={styles.leftBubble}>
            <Ionicons name="footsteps-outline" size={13} color={colors.muted} />
            <Text style={styles.leftText}>{t('too slow')}</Text>
          </View>
        ) : null}
        {matched && customer.state === 'waiting' ? (
          <View style={styles.serveBadge}>
            <Ionicons name="arrow-up" size={11} color={colors.white} />
            <Text style={styles.serveText}>{t('SERVE')}</Text>
          </View>
        ) : null}
      </Animated.View>

      <Text style={[styles.name, compact && styles.nameCompact]} numberOfLines={1}>
        {bug.name}
      </Text>
      <View style={styles.patienceTrack}>
        <ProgressBar
          value={patienceRatio}
          height={4}
          color={patienceColor}
          track="rgba(58,43,31,.1)"
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    minWidth: 0,
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.line,
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 9,
    alignItems: 'center',
    minHeight: 214,
    ...shadowSoft,
  },
  cardCompact: {
    paddingHorizontal: 5,
    paddingTop: 7,
    paddingBottom: 7,
    minHeight: 192,
  },
  cardMatched: {
    borderColor: colors.leaf,
    borderWidth: 2.5,
    backgroundColor: '#F7FBE9',
  },
  cardVip: {
    borderColor: 'rgba(217,143,25,.55)',
  },
  cardHappy: {
    backgroundColor: '#EDF5DB',
    borderColor: 'rgba(95,141,78,.4)',
  },
  cardSad: {
    backgroundColor: '#FBEDE7',
    borderColor: 'rgba(226,104,77,.4)',
  },
  cardLeft: {
    opacity: 0.6,
    backgroundColor: colors.creamDeep,
  },
  orderBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.white,
    borderWidth: 1.3,
    borderColor: colors.cocoa,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 3,
    maxWidth: '100%',
    zIndex: 2,
    ...shadowTiny,
  },
  orderBubbleCompact: {
    paddingHorizontal: 5,
    gap: 3,
  },
  orderText: {
    fontFamily: fonts.semibold,
    fontSize: 8.5,
    color: colors.cocoa,
    flexShrink: 1,
  },
  orderTextCompact: {
    fontSize: 7.2,
  },
  orderTail: {
    position: 'absolute',
    bottom: -5,
    left: '46%',
    width: 8,
    height: 8,
    backgroundColor: colors.white,
    borderRightWidth: 1.2,
    borderBottomWidth: 1.2,
    borderColor: colors.cocoa,
    transform: [{ rotate: '45deg' }],
  },
  topMeta: {
    marginTop: 6,
    alignSelf: 'stretch',
    alignItems: 'center',
    minHeight: 16,
  },
  artWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -2,
  },
  artPlate: {
    width: 94,
    height: 94,
    borderRadius: 47,
    backgroundColor: 'rgba(255,252,244,.62)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(58,43,31,.08)',
  },
  artPlateCompact: {
    width: 79,
    height: 79,
  },
  vipBadge: {
    position: 'absolute',
    top: 3,
    right: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    borderRadius: 6,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: 'rgba(217,143,25,.55)',
    paddingHorizontal: 4,
    paddingVertical: 1.5,
  },
  vipText: {
    fontFamily: fonts.bold,
    fontSize: 6.5,
    letterSpacing: 0.5,
    color: colors.honeyDeep,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 12.5,
    lineHeight: 15,
    color: colors.cocoa,
    textAlign: 'center',
    marginTop: 3,
    maxWidth: '100%',
  },
  nameCompact: {
    fontSize: 10.5,
    lineHeight: 13,
  },
  patienceTrack: {
    width: '92%',
    marginTop: 5,
  },
  rewardBubble: {
    position: 'absolute',
    top: 3,
    right: -2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: colors.honey,
    borderWidth: 1.3,
    borderColor: colors.cocoa,
    borderRadius: radius.pill,
    paddingHorizontal: 5,
    paddingVertical: 2,
    ...shadowTiny,
  },
  rewardText: {
    fontFamily: fonts.displayBold,
    fontSize: 10,
    color: colors.cocoa,
  },
  sadBubble: {
    position: 'absolute',
    top: 4,
    right: 0,
    backgroundColor: colors.coral,
    borderRadius: radius.pill,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  sadText: {
    fontFamily: fonts.display,
    fontSize: 9,
    color: colors.white,
  },
  leftBubble: {
    position: 'absolute',
    top: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.creamDeep,
    borderRadius: radius.pill,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  leftText: {
    fontFamily: fonts.medium,
    fontSize: 7.5,
    color: colors.muted,
  },
  serveBadge: {
    position: 'absolute',
    bottom: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: colors.leaf,
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderWidth: 1.3,
    borderColor: colors.leafDeep,
  },
  serveText: {
    fontFamily: fonts.bold,
    fontSize: 6.5,
    letterSpacing: 0.8,
    color: colors.white,
  },
});
