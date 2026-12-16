import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BugArt } from './BugArt';
import { FoodIcon } from './FoodIcon';
import { Button, CrumbIcon, ProgressBar, Tag } from './UI';
import { BUG_BY_ID, FOOD_BY_ID } from '../game/data';
import { rarityStyles, statusStyles } from '../theme';
import { colors, fonts, radius, shadow, shadowTiny } from '../theme';
import type { FoodId, Mystery } from '../game/types';
import { localizeBug, localizeFood } from '../i18n';
import { useGameT } from '../useGameT';

export function MysteryModal({
  mystery,
  pity,
  onChoose,
  onClose,
}: {
  mystery: Mystery;
  pity: number;
  onChoose: (foodId: FoodId) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { language, t } = useGameT();
  const bug = localizeBug(language, BUG_BY_ID[mystery.bugId]);
  const rarity = rarityStyles[mystery.rarity];
  const status = statusStyles[bug.status];
  const asking = mystery.stage === 'asking';
  const correct = mystery.stage === 'correct';
  const reward = correct ? mystery.reward : 5;
  const options = mystery.options.map((id) => localizeFood(language, FOOD_BY_ID[id]));
  const correctFood = localizeFood(language, FOOD_BY_ID[bug.preferredFoodId]);
  const rarityLabel = t(rarity.label);
  const pityRemaining = Math.max(0, 10 - pity);

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={() => undefined}>
      <View style={styles.root}>
        <View style={styles.overlay} />
        <View style={[styles.card, { marginBottom: Math.max(insets.bottom, 8) }]}>
          <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.topBar}>
              <View style={styles.topBadge}>
                <Ionicons name="sparkles" size={13} color={colors.plumDeep} />
                <Text style={styles.topBadgeText}>{t('MYSTERY CUSTOMER')}</Text>
              </View>
              <Tag
                label={bug.isVip ? `${rarityLabel} · VIP` : rarityLabel}
                color={rarity.color}
                background={rarity.soft}
                icon="star"
              />
            </View>

            {asking ? (
              <>
                <Text style={styles.title}>{t('Someone new is at the counter…')}</Text>
                <Text style={styles.subtitle}>
                  {t('Three clues. One favourite snack. Pick the right recipe for a reward.')}
                </Text>

                <View style={styles.silhouette}>
                  <View style={styles.silhouetteRing} />
                  <Ionicons name="bug-outline" size={72} color={colors.plumDeep} style={{ opacity: 0.18 }} />
                  <Text style={styles.questionMark}>?</Text>
                  <View style={styles.sparkleOne} />
                  <View style={styles.sparkleTwo} />
                </View>

                <View style={styles.clueList}>
                  {bug.clues.map((clue, index) => (
                    <View key={clue} style={styles.clue}>
                      <View style={styles.clueIcon}>
                        <Ionicons
                          name={
                            index === 0
                              ? 'restaurant-outline'
                              : index === 1
                                ? 'eye-outline'
                                : 'leaf-outline'
                          }
                          size={16}
                          color={colors.leafDeep}
                        />
                      </View>
                      <Text style={styles.clueText}>{clue}</Text>
                    </View>
                  ))}
                </View>

                <Text style={styles.chooseLabel}>{t('WHAT SHOULD I SERVE?')}</Text>
                <View style={styles.options}>
                  {options.map((food) => (
                    <Pressable
                      key={food.id}
                      onPress={() => onChoose(food.id)}
                      accessibilityRole="button"
                      accessibilityLabel={t('Serve {name}', { name: food.name })}
                      style={({ pressed }) => [
                        styles.option,
                        { backgroundColor: food.soft, borderColor: food.color },
                        pressed && styles.optionPressed,
                      ]}
                    >
                      <View style={styles.optionIcon}>
                        <FoodIcon id={food.id} size={33} />
                      </View>
                      <Text style={styles.optionName}>{food.name}</Text>
                      <Ionicons name="arrow-forward" size={16} color={colors.cocoa} />
                    </Pressable>
                  ))}
                </View>

                <View style={styles.pityRow}>
                  <View style={styles.pityCopy}>
                    <Text style={styles.pityLabel}>{t('RARE GUARANTEE')}</Text>
                    <Text style={styles.pityText}>
                      {pity >= 9
                        ? t('The next mystery is a guaranteed rare!')
                        : t('{n} more mysteries until a guaranteed rare.', { n: pityRemaining })}
                    </Text>
                  </View>
                  <View style={styles.pityBar}>
                    <ProgressBar
                      value={pity / 10}
                      height={6}
                      color={colors.plum}
                      track={colors.plumSoft}
                    />
                  </View>
                </View>
              </>
            ) : (
              <>
                <View style={[styles.resultBanner, { backgroundColor: correct ? colors.leafSoft : colors.coralSoft }]}>
                  <Ionicons
                    name={correct ? 'checkmark-circle' : 'close-circle'}
                    size={21}
                    color={correct ? colors.leafDeep : colors.coralDeep}
                  />
                  <View style={styles.resultBannerCopy}>
                    <Text
                      style={[
                        styles.resultBannerTitle,
                        { color: correct ? colors.leafDeep : colors.coralDeep },
                      ]}
                    >
                      {correct ? t('That is exactly right!') : t('Not quite…')}
                    </Text>
                    <Text
                      style={[
                        styles.resultBannerBody,
                        { color: correct ? colors.leafDeep : colors.coralDeep },
                      ]}
                    >
                      {correct
                        ? t('It was {bug}, and {food} hit the spot.', { bug: bug.name, food: correctFood.name })
                        : t('{bug} actually wanted {food}.', { bug: bug.name, food: correctFood.name })}
                    </Text>
                  </View>
                </View>

                <View style={[styles.resultCard, { backgroundColor: bug.paper }]}>
                  <View style={styles.resultCardTop}>
                    <View>
                      <Text style={styles.resultNo}>{t('MYSTERY FRIEND')}</Text>
                      <Text style={styles.resultName}>{bug.name}</Text>
                      <Text style={styles.resultLatin}>{bug.latin}</Text>
                    </View>
                    <Tag
                      label={status.short}
                      color={status.color}
                      background={status.soft}
                    />
                  </View>
                  <View style={styles.resultArt}>
                    <BugArt id={bug.id} size={156} title={bug.name} />
                  </View>
                  <View style={styles.resultReward}>
                    <CrumbIcon size={22} />
                    <Text style={styles.resultRewardValue}>+{reward}</Text>
                    <Text style={styles.resultRewardLabel}>
                      {correct ? t('crumbs earned') : t('consolation crumbs')}
                    </Text>
                  </View>
                  {correct && mystery.newRecipe ? (
                    <View style={styles.newRecipe}>
                      <Ionicons name="book" size={14} color={colors.plumDeep} />
                      <Text style={styles.newRecipeText}>{t('New recipe card added to your Journal')}</Text>
                    </View>
                  ) : correct ? (
                    <Text style={styles.knownRecipe}>
                      {t('Recipe card already in your Journal · +{n} crumbs', { n: reward })}
                    </Text>
                  ) : null}
                </View>

                <View style={styles.education}>
                  <Text style={styles.eduLabel}>{t('REAL DIET')}</Text>
                  <Text style={styles.eduText}>{bug.diet}</Text>
                  <Text style={[styles.eduLabel, { marginTop: 12 }]}>{t('FUN FACT')}</Text>
                  <Text style={styles.eduText}>{bug.funFact}</Text>
                </View>

                <View style={styles.pityRow}>
                  <View style={styles.pityCopy}>
                    <Text style={styles.pityLabel}>{t('RARE GUARANTEE')}</Text>
                    <Text style={styles.pityText}>
                      {pity >= 9
                        ? t('The next mystery is a guaranteed rare!')
                        : t('{n} more mysteries until a guaranteed rare.', { n: pityRemaining })}
                    </Text>
                  </View>
                  <View style={styles.pityBar}>
                    <ProgressBar
                      value={pity / 10}
                      height={6}
                      color={colors.plum}
                      track={colors.plumSoft}
                    />
                  </View>
                </View>

                <Button
                  label={t('Back to the bar')}
                  iconRight="arrow-forward"
                  onPress={onClose}
                  style={styles.continue}
                />
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay,
  },
  card: {
    width: '100%',
    maxWidth: 430,
    maxHeight: '94%',
    backgroundColor: colors.paper,
    borderRadius: radius.xl,
    borderWidth: 2,
    borderColor: colors.cocoa,
    overflow: 'hidden',
    ...shadow,
  },
  scroll: {
    padding: 18,
    paddingBottom: 22,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 9,
  },
  topBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.plumSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  topBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 7.5,
    letterSpacing: 1,
    color: colors.plumDeep,
  },
  title: {
    fontFamily: fonts.displayBold,
    fontSize: 28,
    lineHeight: 30,
    letterSpacing: -0.9,
    color: colors.cocoa,
    marginTop: 14,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 17,
    color: colors.cocoaSoft,
    marginTop: 5,
  },
  silhouette: {
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  silhouetteRing: {
    position: 'absolute',
    width: 144,
    height: 144,
    borderRadius: 72,
    backgroundColor: colors.plumSoft,
    borderWidth: 1,
    borderColor: 'rgba(90,62,119,.18)',
  },
  questionMark: {
    position: 'absolute',
    fontFamily: fonts.displayBold,
    fontSize: 76,
    lineHeight: 80,
    color: colors.plumDeep,
    marginTop: 2,
  },
  sparkleOne: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.honey,
    left: 44,
    top: 20,
  },
  sparkleTwo: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.coral,
    right: 52,
    bottom: 23,
  },
  clueList: {
    gap: 7,
    marginTop: 3,
  },
  clue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 9,
  },
  clueIcon: {
    width: 31,
    height: 31,
    borderRadius: 16,
    backgroundColor: colors.leafSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clueText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 15,
    color: colors.cocoa,
    flex: 1,
  },
  chooseLabel: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 1.3,
    color: colors.muted,
    marginTop: 16,
    marginBottom: 7,
  },
  options: {
    gap: 7,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderRadius: radius.md,
    borderWidth: 1.4,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  optionPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.99 }],
  },
  optionIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionName: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.cocoa,
  },
  pityRow: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 12,
  },
  pityCopy: {
    flex: 1,
  },
  pityLabel: {
    fontFamily: fonts.bold,
    fontSize: 7.5,
    letterSpacing: 1,
    color: colors.plumDeep,
  },
  pityText: {
    fontFamily: fonts.body,
    fontSize: 9,
    lineHeight: 13,
    color: colors.muted,
    marginTop: 2,
  },
  pityBar: {
    width: 86,
  },
  resultBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    borderRadius: radius.md,
    padding: 10,
    marginTop: 14,
  },
  resultBannerCopy: {
    flex: 1,
  },
  resultBannerTitle: {
    fontFamily: fonts.display,
    fontSize: 16,
    lineHeight: 18,
  },
  resultBannerBody: {
    fontFamily: fonts.body,
    fontSize: 10,
    lineHeight: 14,
    marginTop: 2,
  },
  resultCard: {
    marginTop: 12,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.line,
    padding: 13,
    overflow: 'hidden',
  },
  resultCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  resultNo: {
    fontFamily: fonts.bold,
    fontSize: 7,
    letterSpacing: 1.2,
    color: colors.muted,
  },
  resultName: {
    fontFamily: fonts.displayBold,
    fontSize: 27,
    lineHeight: 29,
    letterSpacing: -0.8,
    color: colors.cocoa,
    marginTop: 2,
  },
  resultLatin: {
    fontFamily: fonts.displayMedium,
    fontSize: 11,
    color: colors.cocoaSoft,
    marginTop: 1,
  },
  resultArt: {
    alignItems: 'center',
    marginVertical: 2,
  },
  resultReward: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 5,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    borderWidth: 1.3,
    borderColor: colors.honeyDeep,
    paddingHorizontal: 12,
    paddingVertical: 5,
    ...shadowTiny,
  },
  resultRewardValue: {
    fontFamily: fonts.displayBold,
    fontSize: 18,
    color: colors.cocoa,
  },
  resultRewardLabel: {
    fontFamily: fonts.medium,
    fontSize: 8.5,
    color: colors.muted,
  },
  newRecipe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 9,
    backgroundColor: colors.plumSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  newRecipeText: {
    fontFamily: fonts.semibold,
    fontSize: 8.5,
    color: colors.plumDeep,
  },
  knownRecipe: {
    fontFamily: fonts.medium,
    fontSize: 8.5,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 9,
  },
  education: {
    marginTop: 13,
  },
  eduLabel: {
    fontFamily: fonts.bold,
    fontSize: 7.5,
    letterSpacing: 1.2,
    color: colors.muted,
  },
  eduText: {
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 16,
    color: colors.cocoaSoft,
    marginTop: 2,
  },
  continue: {
    marginTop: 15,
  },
});
