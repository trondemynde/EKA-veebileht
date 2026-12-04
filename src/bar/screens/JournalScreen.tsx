import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BugArt } from '../components/BugArt';
import { FoodIcon } from '../components/FoodIcon';
import { GameHeader } from '../components/GameHeader';
import {
  Button,
  CrumbIcon,
  Divider,
  ModalShell,
  ProgressBar,
  ScrollPage,
  Tag,
} from '../components/UI';
import { BUGS, BUG_BY_ID, FOOD_BY_ID } from '../game/data';
import { useGameStore } from '../game/store';
import { playSfx } from '../game/sfx';
import { fieldBonusFor } from '../game/logic';
import { useToastStore } from '../lib/toastStore';
import { rarityStyles, statusStyles } from '../theme';
import { colors, fonts, radius, shadowSoft, shadowTiny, type } from '../theme';
import type { BugId } from '../game/types';
import { FIELD_BUG_IDS } from '../game/types';
import type { TabScreenNavigation } from '../navigation/types';

export function JournalScreen() {
  const navigation = useNavigation<TabScreenNavigation>();
  const game = useGameStore();
  const showToast = useToastStore((state) => state.show);
  const [selectedId, setSelectedId] = useState<BugId | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const unlocked = BUGS.filter((bug) => game.recipes[bug.id]?.unlocked);
  const selected = selectedId ? BUG_BY_ID[selectedId] : null;

  const openBug = (id: BugId) => {
    if (!game.recipes[id]?.unlocked) {
      showToast(
        BUG_BY_ID[id].requiresCollection
          ? `Find ${BUG_BY_ID[id].name} in the field journal to invite this VIP to the bar.`
          : `Serve ${BUG_BY_ID[id].name} at the counter to unlock this recipe card.`,
        'honey'
      );
      return;
    }
    setSelectedId(id);
    playSfx('tap');
  };

  const reset = async () => {
    setResetOpen(false);
    setSelectedId(null);
    await game.resetGame();
    showToast('Bar progress reset. Your field VIPs stay linked.', 'success');
    navigation.navigate('Counter');
  };

  return (
    <>
      <ScrollPage>
        <GameHeader
          crumbs={game.crumbs}
          soundOn={game.soundOn}
          onToggleSound={() => {
            game.toggleSound();
            playSfx('tap');
          }}

        />

        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.kicker}>THE RECIPE JOURNAL</Text>
              <Text style={styles.title}>Meet your customers.</Text>
            </View>
            <View style={styles.progressBadge}>
              <Text style={styles.progressValue}>
                {unlocked.length}
                <Text style={styles.progressTotal}>/11</Text>
              </Text>
              <Text style={styles.progressLabel}>cards</Text>
            </View>
          </View>
          <Text style={styles.lead}>
            Seven rare field species become VIP customers once you collect them in the Kogu.
            Four bar regulars unlock by serving. Every card carries a real diet, a fun fact
            and a reason to care.
          </Text>
          <ProgressBar value={unlocked.length / 11} height={9} color={colors.honey} track="rgba(255,255,255,.16)" />
          <View style={styles.heroMeta}>
            <Text style={styles.heroMetaText}>{game.serves} serves</Text>
            <Text style={styles.heroMetaText}>x{game.maxCombo} best combo</Text>
            <Text style={styles.heroMetaText}>
              {game.mysteriesSolved} {game.mysteriesSolved === 1 ? 'mystery' : 'mysteries'} solved
            </Text>
            <Text style={styles.heroMetaText}>
<<<<<<< HEAD
              {game.fieldCollected.length}/7 field VIPs · +{Math.round((fieldBonusFor(game.fieldCollected.length) - 1) * 100)}% tips
=======
              {game.fieldCollected.length}/{FIELD_BUG_IDS.length} field VIPs · +{Math.round((fieldBonusFor(game.fieldCollected.length) - 1) * 100)}% tips
>>>>>>> 376148a4361ec82a463c3c6539f336884ccba18a
            </Text>
          </View>
        </View>

        <View style={styles.sectionRow}>
          <View>
            <Text style={type.label}>ALL 12 SPECIES</Text>
            <Text style={styles.sectionTitle}>Recipe cards</Text>
          </View>
          <Tag
            label={`${unlocked.length} unlocked`}
            color={colors.leafDeep}
            background={colors.leafSoft}
            icon="checkmark-circle"
          />
        </View>

        <View style={styles.grid}>
          {BUGS.map((bug) => {
            const recipe = game.recipes[bug.id];
            const isUnlocked = Boolean(recipe?.unlocked);
            const status = statusStyles[bug.status];
            return (
              <Pressable
                key={bug.id}
                onPress={() => openBug(bug.id)}
                accessibilityRole="button"
                accessibilityLabel={
                  isUnlocked
                    ? `${bug.name} recipe card. ${bug.diet}.`
                    : bug.requiresCollection
                      ? `${bug.name} VIP recipe card locked. Find this species in the field journal.`
                      : `${bug.name} recipe card locked. Unlocks after ${bug.unlockAtServes} serves.`
                }
                style={({ pressed }) => [
                  styles.card,
                  { backgroundColor: isUnlocked ? bug.paper : colors.creamDeep },
                  pressed && { opacity: 0.78 },
                ]}
              >
                <View style={styles.cardTop}>
                  <Text style={styles.cardNo}>
                    CARD {String(BUGS.indexOf(bug) + 1).padStart(2, '0')}
                  </Text>
                  <View style={styles.cardTags}>
                    {bug.isVip ? (
                      <Tag
                        label="VIP"
                        color={colors.honeyDeep}
                        background={colors.creamDeep}
                      />
                    ) : null}
                    {isUnlocked ? (
                      <Tag
                        label={status.short}
                        color={status.color}
                        background={status.soft}
                      />
                    ) : (
                      <Ionicons name="lock-closed" size={12} color={colors.muted} />
                    )}
                  </View>
                </View>
                <View style={[styles.artWrap, !isUnlocked && styles.artWrapLocked]}>
                  <BugArt
                    id={bug.id}
                    size={104}
                    title={isUnlocked ? bug.name : 'Locked species silhouette'}
                  />
                  {!isUnlocked ? (
                    <View style={styles.lockOverlay}>
                      <Text style={styles.lockQuestion}>?</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.cardName} numberOfLines={1}>
                  {isUnlocked ? bug.name : '???'}
                </Text>
                <Text style={styles.cardLatin} numberOfLines={1}>
                  {isUnlocked
                    ? bug.latin
                    : bug.requiresCollection
                      ? 'Find in the field journal'
                      : bug.unlockAtServes === 0
                        ? 'Serve to discover'
                        : `Unlocks at ${bug.unlockAtServes} serves`}
                </Text>
                <View style={styles.cardFoot}>
                  <Text style={styles.cardFootText}>
                    {isUnlocked ? `${recipe.served} served` : 'Not discovered'}
                  </Text>
                  <Ionicons
                    name={isUnlocked ? 'arrow-forward' : 'lock-closed-outline'}
                    size={12}
                    color={colors.muted}
                  />
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.footerCard}>
          <View style={styles.footerIcon}>
            <CrumbIcon size={22} />
          </View>
          <View style={styles.footerCopy}>
            <Text style={styles.footerTitle}>A little education in every order.</Text>
            <Text style={styles.footerBody}>
            Seven rare species come straight from your Kogu. Four friendly regulars keep the
            bar busy while you are out looking for the others.
          </Text>
          </View>
        </View>

        <Pressable
          onPress={() => setResetOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Reset snack bar progress"
          style={styles.resetLink}
        >
          <Ionicons name="refresh-outline" size={13} color={colors.muted} />
          <Text style={styles.resetText}>Reset bar progress</Text>
        </Pressable>
        <Text style={styles.version}>BUG SNACK BAR · MVP · LOCAL SAVE</Text>
      </ScrollPage>

      {selected ? (
        <ModalShell
          visible
          onClose={() => setSelectedId(null)}
          cardStyle={styles.detailCard}
        >
          <View style={[styles.detailHero, { backgroundColor: selected.paper }]}>
            <View style={styles.detailTop}>
              <Text style={styles.detailKicker}>RECIPE CARD</Text>
              <Pressable
                onPress={() => setSelectedId(null)}
                accessibilityRole="button"
                accessibilityLabel="Close recipe card"
                style={styles.close}
              >
                <Ionicons name="close" size={18} color={colors.cocoa} />
              </Pressable>
            </View>
            <View style={styles.detailArt}>
              <BugArt id={selected.id} size={166} title={selected.name} />
            </View>
            <Text style={styles.detailName}>{selected.name}</Text>
            <Text style={styles.detailLatin}>{selected.latin}</Text>
            <View style={styles.detailTags}>
              <Tag
                label={statusStyles[selected.status].short}
                color={statusStyles[selected.status].color}
                background={statusStyles[selected.status].soft}
              />
              <Tag
                label={rarityStyles[selected.rarity].label}
                color={rarityStyles[selected.rarity].color}
                background={rarityStyles[selected.rarity].soft}
                icon="star"
              />
              <Tag
                label={`${game.recipes[selected.id]?.served ?? 0} served`}
                color={colors.cocoaSoft}
                background={colors.white}
                icon="checkmark-circle"
              />
            </View>
          </View>

          <ScrollView
            style={styles.detailScrollView}
            contentContainerStyle={styles.detailScroll}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.detailLabel}>FAVOURITE SNACK</Text>
            <View style={styles.foodRow}>
              <View
                style={[
                  styles.foodCircle,
                  { backgroundColor: FOOD_BY_ID[selected.preferredFoodId].soft },
                ]}
              >
                <FoodIcon id={selected.preferredFoodId} size={38} />
              </View>
              <View style={styles.foodCopy}>
                <Text style={styles.foodName}>
                  {FOOD_BY_ID[selected.preferredFoodId].name}
                </Text>
                <Text style={styles.foodDesc}>
                  {FOOD_BY_ID[selected.preferredFoodId].description}
                </Text>
              </View>
            </View>

            <View style={styles.detailBlock}>
              <Text style={styles.detailLabel}>REAL DIET</Text>
              <Text style={styles.detailText}>{selected.diet}</Text>
            </View>
            <View style={styles.detailBlock}>
              <Text style={styles.detailLabel}>FUN FACT</Text>
              <Text style={styles.detailQuote}>“{selected.funFact}”</Text>
            </View>
            <View style={styles.detailBlock}>
              <Text style={styles.detailLabel}>WHY IT MATTERS</Text>
              <Text style={styles.detailText}>{selected.whyItMatters}</Text>
            </View>

            <View style={styles.detailFooter}>
              <Text style={styles.detailFooterText}>
                {selected.unlockAtServes === 0
                  ? 'Meadow regular'
                  : `Unlocked at ${selected.unlockAtServes} serves`}
              </Text>
              <Text style={styles.detailFooterText}>CARD {BUGS.indexOf(selected) + 1}/11</Text>
            </View>

            <Button
              label="Back to journal"
              onPress={() => setSelectedId(null)}
              variant="secondary"
              style={styles.detailButton}
            />
          </ScrollView>
        </ModalShell>
      ) : null}

      <ModalShell
        visible={resetOpen}
        onClose={() => setResetOpen(false)}
        cardStyle={styles.confirmCard}
      >
        <View style={styles.confirmIcon}>
          <Ionicons name="refresh-outline" size={24} color={colors.coralDeep} />
        </View>
        <Text style={[type.displayM, styles.confirmTitle]}>Reset everything?</Text>
        <Text style={styles.confirmBody}>
          This clears your crumbs, upgrades, recipe cards, combo record and mystery progress.
          Your bar will open fresh.
        </Text>
        <View style={styles.confirmActions}>
          <Button
            label="Keep playing"
            onPress={() => setResetOpen(false)}
            variant="secondary"
            style={styles.confirmButton}
          />
          <Button
            label="Reset bar"
            onPress={reset}
            variant="danger"
            style={styles.confirmButton}
          />
        </View>
      </ModalShell>
    </>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.cocoa,
    borderRadius: radius.xl,
    padding: 18,
    ...shadowSoft,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  kicker: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 1.5,
    color: colors.honeyLight,
  },
  title: {
    fontFamily: fonts.displayBold,
    fontSize: 29,
    lineHeight: 31,
    letterSpacing: -1,
    color: colors.white,
    marginTop: 4,
  },
  lead: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 17,
    color: 'rgba(255,252,244,.7)',
    marginTop: 8,
    marginBottom: 13,
    maxWidth: 350,
  },
  progressBadge: {
    backgroundColor: colors.honey,
    borderRadius: 18,
    borderWidth: 1.3,
    borderColor: colors.cocoa,
    paddingHorizontal: 9,
    paddingVertical: 6,
    alignItems: 'center',
  },
  progressValue: {
    fontFamily: fonts.displayBold,
    fontSize: 19,
    lineHeight: 21,
    color: colors.cocoa,
  },
  progressTotal: {
    fontSize: 12,
    color: colors.cocoaSoft,
  },
  progressLabel: {
    fontFamily: fonts.medium,
    fontSize: 6.5,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: colors.cocoaSoft,
  },
  heroMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 9,
  },
  heroMetaText: {
    fontFamily: fonts.medium,
    fontSize: 7.5,
    letterSpacing: 0.3,
    color: 'rgba(255,252,244,.5)',
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 22,
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 25,
    lineHeight: 28,
    letterSpacing: -0.7,
    color: colors.cocoa,
    marginTop: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  card: {
    width: '48.4%',
    borderRadius: radius.lg,
    borderWidth: 1.2,
    borderColor: colors.line,
    padding: 9,
    ...shadowTiny,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 16,
  },
  cardTags: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  cardNo: {
    fontFamily: fonts.bold,
    fontSize: 6.5,
    letterSpacing: 1,
    color: colors.muted,
  },
  artWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 110,
  },
  artWrapLocked: {
    opacity: 0.13,
  },
  lockOverlay: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,252,244,.85)',
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockQuestion: {
    fontFamily: fonts.displayBold,
    fontSize: 22,
    color: colors.muted,
  },
  cardName: {
    fontFamily: fonts.display,
    fontSize: 14.5,
    lineHeight: 17,
    color: colors.cocoa,
  },
  cardLatin: {
    fontFamily: fonts.displayMedium,
    fontSize: 8.5,
    color: colors.cocoaSoft,
    marginTop: 1,
  },
  cardFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 5,
    marginTop: 6,
  },
  cardFootText: {
    fontFamily: fonts.medium,
    fontSize: 7.5,
    color: colors.muted,
  },
  footerCard: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 13,
    marginTop: 18,
  },
  footerIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.honeyLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerCopy: {
    flex: 1,
  },
  footerTitle: {
    fontFamily: fonts.display,
    fontSize: 15,
    lineHeight: 17,
    color: colors.cocoa,
  },
  footerBody: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    lineHeight: 14,
    color: colors.cocoaSoft,
    marginTop: 2,
  },
  resetLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 16,
    paddingVertical: 8,
  },
  resetText: {
    fontFamily: fonts.medium,
    fontSize: 9.5,
    color: colors.muted,
    textDecorationLine: 'underline',
  },
  version: {
    fontFamily: fonts.medium,
    fontSize: 7,
    letterSpacing: 1,
    color: colors.mutedLight,
    textAlign: 'center',
    marginTop: 2,
    paddingBottom: 8,
  },
  detailCard: {
    padding: 0,
    overflow: 'hidden',
    maxHeight: '92%',
  },
  detailHero: {
    padding: 14,
    paddingBottom: 12,
  },
  detailTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailKicker: {
    fontFamily: fonts.bold,
    fontSize: 7,
    letterSpacing: 1.3,
    color: colors.muted,
  },
  close: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,252,244,.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailArt: {
    alignItems: 'center',
    marginTop: -2,
  },
  detailName: {
    fontFamily: fonts.displayBold,
    fontSize: 29,
    lineHeight: 31,
    letterSpacing: -0.9,
    color: colors.cocoa,
  },
  detailLatin: {
    fontFamily: fonts.displayMedium,
    fontSize: 12,
    color: colors.cocoaSoft,
    marginTop: 1,
  },
  detailTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 8,
  },
  detailScroll: {
    padding: 16,
    paddingTop: 14,
  },
  detailScrollView: {
    flexShrink: 1,
  },
  detailLabel: {
    fontFamily: fonts.bold,
    fontSize: 7.5,
    letterSpacing: 1.2,
    color: colors.muted,
  },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.cream,
    borderRadius: radius.md,
    padding: 9,
    marginTop: 6,
  },
  foodCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  foodCopy: {
    flex: 1,
  },
  foodName: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.cocoa,
  },
  foodDesc: {
    fontFamily: fonts.body,
    fontSize: 9,
    lineHeight: 13,
    color: colors.cocoaSoft,
    marginTop: 1,
  },
  detailBlock: {
    marginTop: 13,
  },
  detailText: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 17,
    color: colors.cocoaSoft,
    marginTop: 3,
  },
  detailQuote: {
    fontFamily: fonts.displayMedium,
    fontSize: 15,
    lineHeight: 21,
    color: colors.cocoa,
    marginTop: 4,
  },
  detailFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.line,
    marginTop: 16,
    paddingTop: 10,
  },
  detailFooterText: {
    fontFamily: fonts.medium,
    fontSize: 8,
    letterSpacing: 0.4,
    color: colors.muted,
  },
  detailButton: {
    marginTop: 14,
  },
  confirmCard: {
    alignItems: 'center',
    maxWidth: 380,
  },
  confirmIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.coralSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  confirmTitle: {
    textAlign: 'center',
  },
  confirmBody: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 17,
    color: colors.cocoaSoft,
    textAlign: 'center',
    marginTop: 7,
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 8,
    alignSelf: 'stretch',
    marginTop: 17,
  },
  confirmButton: {
    flex: 1,
  },
});
