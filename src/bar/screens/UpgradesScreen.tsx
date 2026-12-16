import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { GameHeader } from '../components/GameHeader';
import { Button, CrumbIcon, FadeIn, ScrollPage, SectionTitle, Tag } from '../components/UI';
import { UPGRADES, UPGRADE_IDS } from '../game/data';
import {
  capacityFor,
  effectForLevel,
  fieldBonusFor,
  isUpgradeMaxed,
  upgradeCost,
} from '../game/logic';
import { useGameStore } from '../game/store';
import { FIELD_BUG_IDS } from '../game/types';
import { playSfx } from '../game/sfx';
import { useToastStore } from '../lib/toastStore';
import { colors, fonts, radius, shadowSoft, shadowTiny, type } from '../theme';
import { Platform } from 'react-native';
import { localizeUpgrade } from '../i18n';
import { useGameT } from '../useGameT';

const ICONS = {
  speed: 'flash' as const,
  tips: 'cash' as const,
  capacity: 'people' as const,
};

export function UpgradesScreen() {
  const game = useGameStore();
  const showToast = useToastStore((state) => state.show);
  const { language, t } = useGameT();
  const fieldPercent = Math.round(
    (fieldBonusFor(game.fieldCollected.length) - 1) * 100
  );

  const toggleSound = () => {
    const next = !game.soundOn;
    game.toggleSound();
    playSfx('tap');
  };



  const buy = (track: (typeof UPGRADE_IDS)[number]) => {
    const upgrade = localizeUpgrade(language, UPGRADES[track]);
    const result = game.buyUpgrade(track);
    if (!result.ok) {
      if (result.reason === 'max') {
        showToast(t('{name} is already maxed out.', { name: upgrade.name }), 'default');
      } else {
        const cost = upgradeCost(track, game.upgrades[track]) ?? 0;
        showToast(t('You need {n} more crumbs.', { n: Math.max(0, cost - game.crumbs) }), 'error');
      }
      return;
    }
    playSfx('upgrade');
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    }
    showToast(t('{name} upgraded to level {n}.', { name: upgrade.name, n: result.level }), 'success');
  };

  return (
    <ScrollPage>
      <GameHeader
        crumbs={game.crumbs}
        soundOn={game.soundOn}
        onToggleSound={toggleSound}
      />

      <View style={styles.hero}>
        <Text style={styles.kicker}>{t('THE BACK OFFICE')}</Text>
        <Text style={styles.title}>{t('Make the bar better.')}</Text>
        <Text style={styles.lead}>
          {t('Spend crumbs on the three things that matter: faster hands, happier tips and more seats at the counter.')}
        </Text>
        <View style={styles.heroStats}>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatValue}>{game.serves}</Text>
            <Text style={styles.heroStatLabel}>{t('Correct serves')}</Text>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatValue}>x{game.maxCombo}</Text>
            <Text style={styles.heroStatLabel}>{t('Best combo')}</Text>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatValue}>{game.mysteriesSolved}</Text>
            <Text style={styles.heroStatLabel}>{t('Mysteries solved')}</Text>
          </View>
        </View>

        <View style={styles.fieldBonus}>
          <View style={styles.fieldBonusIcon}>
            <Ionicons name="leaf" size={18} color={colors.leafDeep} />
          </View>
          <View style={styles.fieldBonusCopy}>
            <Text style={styles.fieldBonusKicker}>{t('FIELD JOURNAL BONUS')}</Text>
            <Text style={styles.fieldBonusText}>
              {t('{n}/7 VIPs linked · +{p}% on every serve', {
                n: game.fieldCollected.length,
                p: fieldPercent,
              })}
            </Text>
          </View>
          <Text style={styles.fieldBonusValue}>+{fieldPercent}%</Text>
        </View>
      </View>

      <SectionTitle
        kicker={t('THREE TRACKS')}
        title={t('Invest in your snack bar')}
        right={<Tag label={t(capacityFor(game.upgrades.capacity) === 1 ? '{n} seat' : '{n} seats', { n: capacityFor(game.upgrades.capacity) })} color={colors.leafDeep} background={colors.leafSoft} icon="people" />}
      />

      <View style={styles.list}>
        {UPGRADE_IDS.map((track, index) => {
          const localizedUpgrade = localizeUpgrade(language, UPGRADES[track]);
          const level = game.upgrades[track];
          const maxed = isUpgradeMaxed(track, level);
          const cost = upgradeCost(track, level);
          const canAfford = cost !== null && game.crumbs >= cost;
          return (
            <FadeIn key={track} delay={index * 70}>
              <View style={[styles.card, { borderColor: localizedUpgrade.color }]}>
                <View style={[styles.cardGlow, { backgroundColor: localizedUpgrade.soft }]} />
                <View style={styles.cardTop}>
                  <View style={[styles.icon, { backgroundColor: localizedUpgrade.color }]}>
                    <Ionicons name={ICONS[track]} size={21} color={colors.white} />
                  </View>
                  <View style={styles.cardCopy}>
                    <Text style={styles.cardTitle}>{localizedUpgrade.name}</Text>
                    <Text style={styles.cardDesc}>{localizedUpgrade.description}</Text>
                  </View>
                  <View style={styles.levelBadge}>
                    <Text style={styles.levelBadgeText}>
                      {level}/{localizedUpgrade.maxLevel}
                    </Text>
                  </View>
                </View>

                <View style={styles.pips}>
                  {Array.from({ length: localizedUpgrade.maxLevel }).map((_, pipIndex) => (
                    <View
                      key={pipIndex}
                      style={[
                        styles.pip,
                        pipIndex < level && { backgroundColor: localizedUpgrade.color },
                      ]}
                    />
                  ))}
                </View>

                <View style={styles.effectRow}>
                  <View style={styles.effectItem}>
                    <Text style={styles.effectLabel}>{t('NOW')}</Text>
                    <Text style={styles.effectValue}>{effectForLevel(track, level, language)}</Text>
                  </View>
                  <Ionicons name="arrow-forward" size={14} color={colors.mutedLight} />
                  <View style={styles.effectItem}>
                    <Text style={styles.effectLabel}>{t('NEXT')}</Text>
                    <Text style={styles.effectValue}>
                      {maxed ? t('All done') : effectForLevel(track, level + 1, language)}
                    </Text>
                  </View>
                </View>

                {maxed ? (
                  <View style={styles.maxed}>
                    <Ionicons name="checkmark-circle" size={15} color={colors.leafDeep} />
                    <Text style={styles.maxedText}>{t('MAXED OUT')}</Text>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => buy(track)}
                    accessibilityRole="button"
                    accessibilityLabel={t('Upgrade {name} for {cost} crumbs', { name: localizedUpgrade.name, cost: cost ?? 0 })}
                    style={({ pressed }) => [
                      styles.buy,
                      !canAfford && styles.buyDisabled,
                      pressed && { opacity: 0.78 },
                    ]}
                  >
                    <View style={styles.buyLeft}>
                      <CrumbIcon size={18} />
                      <Text style={styles.buyCost}>{cost}</Text>
                    </View>
                    <Text style={styles.buyText}>{t('Upgrade')}</Text>
                    <Ionicons name="arrow-up-circle" size={17} color={colors.cocoa} />
                  </Pressable>
                )}
              </View>
            </FadeIn>
          );
        })}
      </View>

      <View style={styles.earnCard}>
        <View style={styles.earnIcon}>
          <Ionicons name="bulb-outline" size={19} color={colors.honeyDeep} />
        </View>
        <View style={styles.earnCopy}>
          <Text style={styles.earnTitle}>{t('How to earn more crumbs')}</Text>
          <Text style={styles.earnBody}>{t('Keep the honey combo alive for multipliers. A correct serve pays a base tip plus the combo bonus, multiplied by the bug’s own tip rate. Mystery Customers pay 25–100. Fast taps also earn a Hot Mix bonus.')}</Text>
        </View>
      </View>

      <Text style={type.label}>{t('YOUR BANK')}</Text>
      <View style={styles.bank}>
        <CrumbIcon size={24} />
        <Text style={styles.bankValue}>{game.crumbs}</Text>
        <Text style={styles.bankLabel}>{t('crumbs ready to spend')}</Text>
      </View>
    </ScrollPage>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.leafDeep,
    borderRadius: radius.xl,
    padding: 18,
    overflow: 'hidden',
    ...shadowSoft,
  },
  kicker: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 1.5,
    color: colors.honeyLight,
  },
  title: {
    fontFamily: fonts.displayBold,
    fontSize: 31,
    lineHeight: 33,
    letterSpacing: -1.1,
    color: colors.white,
    marginTop: 5,
  },
  lead: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 17,
    color: 'rgba(255,252,244,.7)',
    marginTop: 7,
    maxWidth: 340,
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,.14)',
    marginTop: 15,
    paddingTop: 12,
  },
  heroStat: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatValue: {
    fontFamily: fonts.displayBold,
    fontSize: 21,
    lineHeight: 24,
    color: colors.white,
  },
  heroStatLabel: {
    fontFamily: fonts.medium,
    fontSize: 7.3,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: 'rgba(255,252,244,.52)',
    textAlign: 'center',
    marginTop: 2,
  },
  heroDivider: {
    width: 1,
    height: 25,
    backgroundColor: 'rgba(255,255,255,.14)',
  },
  fieldBonus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 13,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,252,244,.09)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,.14)',
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  fieldBonusIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.leafSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldBonusCopy: {
    flex: 1,
  },
  fieldBonusKicker: {
    fontFamily: fonts.bold,
    fontSize: 6.5,
    letterSpacing: 0.9,
    color: colors.honey,
  },
  fieldBonusText: {
    fontFamily: fonts.medium,
    fontSize: 9,
    lineHeight: 12,
    color: 'rgba(255,252,244,.78)',
    marginTop: 1,
  },
  fieldBonusValue: {
    fontFamily: fonts.displayBold,
    fontSize: 17,
    color: colors.honey,
  },
  list: {
    gap: 10,
  },
  card: {
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    borderWidth: 1.4,
    padding: 13,
    overflow: 'hidden',
  },
  cardGlow: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    right: -44,
    top: -46,
    opacity: 0.7,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.3,
    borderColor: colors.cocoa,
  },
  cardCopy: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: fonts.display,
    fontSize: 19,
    lineHeight: 21,
    color: colors.cocoa,
  },
  cardDesc: {
    fontFamily: fonts.body,
    fontSize: 10,
    lineHeight: 14,
    color: colors.cocoaSoft,
    marginTop: 2,
  },
  levelBadge: {
    backgroundColor: colors.creamDeep,
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  levelBadgeText: {
    fontFamily: fonts.displayBold,
    fontSize: 10,
    color: colors.cocoaSoft,
  },
  pips: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 11,
  },
  pip: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.creamDeep,
  },
  effectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    backgroundColor: colors.cream,
    borderRadius: radius.sm,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  effectItem: {
    flex: 1,
  },
  effectLabel: {
    fontFamily: fonts.bold,
    fontSize: 6.5,
    letterSpacing: 0.9,
    color: colors.muted,
  },
  effectValue: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    color: colors.cocoa,
    marginTop: 1,
  },
  buy: {
    minHeight: 41,
    marginTop: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.honey,
    borderWidth: 1.4,
    borderColor: colors.cocoa,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    ...shadowTiny,
  },
  buyDisabled: {
    opacity: 0.48,
  },
  buyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  buyCost: {
    fontFamily: fonts.displayBold,
    fontSize: 14,
    color: colors.cocoa,
  },
  buyText: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 13,
    color: colors.cocoa,
  },
  maxed: {
    minHeight: 38,
    marginTop: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.leafSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: 'rgba(95,141,78,.3)',
  },
  maxedText: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 1.1,
    color: colors.leafDeep,
  },
  earnCard: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: colors.honeyLight,
    borderRadius: radius.lg,
    borderWidth: 1.3,
    borderColor: 'rgba(217,143,25,.35)',
    padding: 13,
    marginTop: 20,
  },
  earnIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  earnCopy: {
    flex: 1,
  },
  earnTitle: {
    fontFamily: fonts.display,
    fontSize: 16,
    lineHeight: 18,
    color: colors.cocoa,
  },
  earnBody: {
    fontFamily: fonts.body,
    fontSize: 10,
    lineHeight: 14,
    color: colors.cocoaSoft,
    marginTop: 3,
  },
  bank: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 8,
  },
  bankValue: {
    fontFamily: fonts.displayBold,
    fontSize: 24,
    color: colors.cocoa,
  },
  bankLabel: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    color: colors.muted,
  },
});
