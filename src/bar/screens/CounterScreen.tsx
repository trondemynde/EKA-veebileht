import React, { useEffect, useRef } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { CustomerCard } from '../components/CustomerCard';
import { GameHeader } from '../components/GameHeader';
import { MeadowBackdrop } from '../components/MeadowBackdrop';
import { PrepStation } from '../components/PrepStation';
import { OnboardingModal } from '../components/OnboardingModal';
import { MysteryModal } from '../components/MysteryModal';
import { AnnouncementBanner } from '../components/AnnouncementBanner';
import { ScrollPage, Tag } from '../components/UI';
import { BUG_BY_ID, FOOD_BY_ID } from '../game/data';
import { comboMultiplier, unlockedFoods } from '../game/logic';
import { HOT_MIX_BONUS, tapsForPrep, hotMixWindowMs } from '../game/prep';
import { useGameStore } from '../game/store';
import { playSfx, primeAudio, setSfxEnabled } from '../game/sfx';
import { useToastStore } from '../lib/toastStore';
import { colors, fonts, radius, shadow, shadowSoft } from '../theme';
import type { FoodId } from '../game/types';
import type { TabScreenNavigation } from '../navigation/types';
import { localizeBug, localizeFood } from '../i18n';
import { useGameT } from '../useGameT';

function haptic(kind: 'light' | 'success' | 'error') {
  if (Platform.OS === 'web') return;
  if (kind === 'light') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
  } else {
    Haptics.notificationAsync(
      kind === 'success'
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error
    ).catch(() => undefined);
  }
}

export function CounterScreen() {
  const navigation = useNavigation<TabScreenNavigation>();
  const isFocused = useIsFocused();
  const game = useGameStore();
  const showToast = useToastStore((state) => state.show);
  const { language, t } = useGameT();
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isFocused || !game.tutorialSeen || game.mystery) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      const delta = (now - last) / 1000;
      last = now;
      useGameStore.getState().tick(delta);
    }, 250);
    return () => clearInterval(timer);
  }, [isFocused, game.tutorialSeen, game.mystery]);

  const foods = unlockedFoods(game.serves);
  const foodIds = foods.map((food) => food.id);
  const selectedFood = FOOD_BY_ID[game.selectedFoodId];
  const tapsNeeded = tapsForPrep(game.upgrades.speed);
  const hotMixWindow = hotMixWindowMs(game.upgrades.speed);
  const readyFood = game.readyFoodId ? FOOD_BY_ID[game.readyFoodId] : null;
  const matchingCustomer = readyFood
    ? game.customers.find(
        (customer) =>
          customer.state === 'waiting' && customer.orderFoodId === readyFood.id
      )
    : undefined;
  const count = game.customers.length;
  const compact = count >= 3;

  const startGame = () => {
    primeAudio();
    game.dismissTutorial();
    playSfx('tap');
    haptic('light');
  };

  const toggleSound = () => {
    const next = !game.soundOn;
    game.toggleSound();
    setSfxEnabled(next);
    if (next) playSfx('tap');
  };



  const mysteryInfo = () => {
    showToast(
      t('Mystery Customers arrive every 10–15 serves. Every 10th at worst is a guaranteed rare.'),
      'default'
    );
  };

  const chooseFood = (foodId: FoodId) => {
    game.selectFood(foodId);
    playSfx('tap');
    haptic('light');
  };

  const lockedFood = (foodId: FoodId) => {
    const food = localizeFood(language, FOOD_BY_ID[foodId]);
    showToast(t('{name} unlocks at {n} correct serves.', { name: food.name, n: food.unlockAtServes }), 'honey');
  };

  const completePrep = (hotMix: boolean) => {
    game.completePrep(hotMix);
    if (hotMix) {
      playSfx('combo');
      haptic('success');
    }
  };

  const tapJar = () => {
    playSfx('tap');
    haptic('light');
  };

  const serve = (customerId: string) => {
    if (!game.readyFoodId) {
      showToast(t('Prep a snack first — tap the jar to mix it.'), 'default');
      return;
    }
    const beforeMultiplier = comboMultiplier(game.combo);
    const result = game.serveCustomer(customerId);
    if (result.type === 'no_food') {
      showToast(t('Prep a snack first — tap the jar to mix it.'), 'default');
      return;
    }
    if (result.type === 'wrong') {
      playSfx('wrong');
      haptic('error');
      showToast(
        t('Yuck! {name} wanted {food}. Combo lost.', {
          name: localizeBug(language, result.bug).name,
          food: localizeFood(language, FOOD_BY_ID[result.bug.preferredFoodId]).name,
        }),
        'error'
      );
      return;
    }
    if (result.type === 'correct') {
      playSfx('correct');
      haptic('success');
      if (result.hotMix) {
        showToast(t('Hot Mix! +{n} bonus crumbs.', { n: HOT_MIX_BONUS }), 'success');
      }
      if (comboMultiplier(result.combo) > beforeMultiplier) {
        setTimeout(() => {
          if (mounted.current) playSfx('combo');
        }, 140);
      }
      if (result.mysteryTriggered) {
        setTimeout(() => {
          if (mounted.current) playSfx('mystery');
        }, 320);
      }
    }
  };

  const resolveMystery = (foodId: FoodId) => {
    const result = game.resolveMystery(foodId);
    if (!result) return;
    if (result.correct) {
      playSfx('correct');
      haptic('success');
    } else {
      playSfx('wrong');
      haptic('error');
    }
  };

  const closeMystery = () => {
    game.closeMystery();
    playSfx('tap');
    haptic('light');
  };

  const tutorialHint =
    game.serves === 0
      ? game.readyFoodId
        ? t('Tap a customer whose order bubble matches your snack.')
        : t('Pick a recipe, then tap the jar to mix.')
      : game.serves < 3
        ? t(
            game.serves === 2
              ? '{n} more correct serve and you’re a regular.'
              : '{n} more correct serves and you’re a regular.',
            { n: 3 - game.serves },
          )
        : null;

  return (
    <>
      <ScrollPage contentStyle={styles.content}>
        <GameHeader
          crumbs={game.crumbs}
          soundOn={game.soundOn}
          onToggleSound={toggleSound}
          combo={game.combo}
          comboRemaining={game.comboRemaining}
          servesUntilMystery={game.servesUntilMystery}
          onMysteryPress={mysteryInfo}
          showStats
        />

        <View style={styles.stage}>
          <MeadowBackdrop />
          <View style={styles.stageTop}>
            <View style={styles.stageLabel}>
              <View style={styles.liveDot} />
              <Text style={styles.stageLabelText}>{t('TODAY AT THE BAR')}</Text>
            </View>
            <Tag
              label={t('{n} waiting', {
                n: game.customers.filter((customer) => customer.state === 'waiting').length,
              })}
              color={colors.cocoa}
              background="rgba(255,252,244,.8)"
              icon="leaf"
            />
          </View>

          <View style={styles.customerRow}>
            {game.customers.map((customer) => (
              <View
                key={customer.id}
                style={[
                  styles.customerSlot,
                  count === 1 && styles.slotSingle,
                  count === 2 && styles.slotDouble,
                ]}
              >
                <CustomerCard
                  customer={customer}
                  matched={matchingCustomer?.id === customer.id}
                  compact={compact}
                  onPress={() => serve(customer.id)}
                />
              </View>
            ))}
            {game.customers.length === 0 ? (
              <View style={styles.emptySeat}>
                <View style={styles.emptySeatIcon}>
                  <Ionicons name="bug-outline" size={28} color={colors.leafDeep} />
                </View>
                <Text style={styles.emptySeatTitle}>{t('Next bug is hopping over…')}</Text>
                <Text style={styles.emptySeatBody}>{t('The meadow is never quiet for long.')}</Text>
              </View>
            ) : null}
          </View>

          {game.announcement ? (
            <View style={styles.announcement}>
              <AnnouncementBanner
                announcement={game.announcement}
                onDismiss={game.dismissAnnouncement}
              />
            </View>
          ) : null}

          <View style={styles.stageFooter}>
            <View style={styles.stageFooterLine} />
            <Text style={styles.stageFooterText}>{t('MEADOW BRANCH · OPEN ALL DAY')}</Text>
            <View style={styles.stageFooterLine} />
          </View>
        </View>

        {tutorialHint ? (
          <View style={styles.hint}>
            <View style={styles.hintIcon}>
              <Ionicons name="bulb-outline" size={14} color={colors.honeyDeep} />
            </View>
            <Text style={styles.hintText}>{tutorialHint}</Text>
          </View>
        ) : null}

        <View style={styles.prepWrap}>
          <PrepStation
            unlockedFoodIds={foodIds}
            selectedFoodId={game.selectedFoodId}
            readyFoodId={game.readyFoodId}
            readyHotMix={game.readyHotMix}
            tapsNeeded={tapsNeeded}
            hotMixWindow={hotMixWindow}
            disabled={!game.tutorialSeen || Boolean(game.mystery)}
            onSelect={chooseFood}
            onLockedSelect={lockedFood}
            onTap={tapJar}
            onComplete={completePrep}
            onDiscard={() => {
              game.discardReady();
              playSfx('tap');
            }}
          />
        </View>

        <View style={styles.bottomNote}>
          <Ionicons name="book-outline" size={13} color={colors.muted} />
          <Text style={styles.bottomNoteText}>
            {t('Every correct serve adds a real bug recipe card to your Journal.')}
          </Text>
        </View>
      </ScrollPage>

      <OnboardingModal
        visible={!game.tutorialSeen}
        onStart={startGame}
      />

      {game.mystery ? (
        <MysteryModal
          mystery={game.mystery}
          pity={game.pity}
          onChoose={resolveMystery}
          onClose={closeMystery}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 112,
  },
  stage: {
    marginHorizontal: 12,
    marginTop: 2,
    borderRadius: radius.xl,
    borderWidth: 1.5,
    borderColor: colors.lineStrong,
    overflow: 'hidden',
    paddingTop: 9,
    paddingBottom: 7,
    ...shadow,
  },
  stageTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 11,
  },
  stageLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,252,244,.78)',
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  liveDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.coral,
  },
  stageLabelText: {
    fontFamily: fonts.bold,
    fontSize: 6.8,
    letterSpacing: 1.05,
    color: colors.cocoaSoft,
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingTop: 9,
    minHeight: 192,
  },
  customerSlot: {
    flex: 1,
    maxWidth: 210,
  },
  slotSingle: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    width: '58%',
  },
  slotDouble: {
    flex: 1,
    maxWidth: 170,
  },
  emptySeat: {
    flex: 1,
    minHeight: 172,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(58,43,31,.22)',
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,252,244,.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  emptySeatIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.leafSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptySeatTitle: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.cocoa,
  },
  emptySeatBody: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    color: colors.muted,
    marginTop: 2,
    textAlign: 'center',
  },
  announcement: {
    paddingHorizontal: 10,
    paddingTop: 7,
  },
  stageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    marginTop: 9,
  },
  stageFooterLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(58,43,31,.18)',
  },
  stageFooterText: {
    fontFamily: fonts.bold,
    fontSize: 6,
    letterSpacing: 1.1,
    color: 'rgba(58,43,31,.46)',
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginHorizontal: 18,
    marginTop: 8,
    backgroundColor: '#FFF2C9',
    borderWidth: 1,
    borderColor: 'rgba(217,143,25,.3)',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  hintIcon: {
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 9.5,
    lineHeight: 13,
    color: colors.cocoaSoft,
  },
  prepWrap: {
    marginHorizontal: 12,
    marginTop: 8,
  },
  bottomNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    justifyContent: 'center',
    marginTop: 11,
    paddingHorizontal: 20,
  },
  bottomNoteText: {
    fontFamily: fonts.body,
    fontSize: 8.5,
    color: colors.muted,
    textAlign: 'center',
    flexShrink: 1,
  },
});
