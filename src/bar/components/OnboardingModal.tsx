import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BugArt } from './BugArt';
import { Button } from './UI';
import { LogoMark, Wordmark } from './Brand';
import { colors, fonts, radius, shadowSoft } from '../theme';
import { useGameT } from '../useGameT';
import { useAuthStore } from '../../lib/authStore';
import { backend } from '../../lib/backend';

const STEPS = [
  {
    icon: 'restaurant-outline' as const,
    title: 'Pick a recipe',
    body: 'Your recipe tray holds every snack you have unlocked. Each bug has one favourite.',
  },
  {
    icon: 'hand-left-outline' as const,
    title: 'Tap to mix',
    body: 'Tap the jar three times to fill it. Finish within the Hot Mix window for bonus crumbs; slow taps never fail.',
  },
  {
    icon: 'paw-outline' as const,
    title: 'Serve the right bug',
    body: 'Tap a customer whose order bubble matches your snack. A wrong serve breaks your combo.',
  },
  {
    icon: 'leaf-outline' as const,
    title: 'Link your field journal',
    body: 'Rare species you collect in the Kogu become VIP customers. Each one boosts Mystery odds and adds +5% to every tip.',
  },
];

export function OnboardingModal({
  visible,
  onStart,
}: {
  visible: boolean;
  onStart: () => void;
}) {
  const { t } = useGameT();
  const authStatus = useAuthStore((state) => state.status);
  const saveNote =
    authStatus === 'guest'
      ? t('Your bar progress will not be saved in guest view.')
      : backend.mode === 'supabase'
        ? t('Your bar saves automatically to your account.')
        : t('Your bar saves automatically on this device.');
  return (
    <Modal visible={visible} animationType="fade" statusBarTranslucent>
      <LinearGradient colors={['#FFF4DC', '#F8E7BE']} style={styles.root}>
        <SafeAreaView style={styles.safe}>
          <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.brandRow}>
              <LogoMark size={56} />
              <Wordmark />
            </View>

            <View style={styles.heroArt}>
              <View style={styles.artHalo} />
              <View style={styles.heroLadybug}>
                <BugArt id="mustlaik-apollo" size={132} />
              </View>
              <View style={styles.heroBee}>
                <BugArt id="caterpillar" size={92} />
              </View>
              <View style={styles.heroTicket}>
                <Ionicons name="sparkles" size={13} color={colors.plumDeep} />
                <Text style={styles.heroTicketText}>{t('11 bug customers')}</Text>
              </View>
            </View>

            <Text style={styles.kicker}>{t('WELCOME TO THE MEADOW BRANCH')}</Text>
            <Text style={styles.title}>
              {t('A tiny snack bar.')}{'\n'}
              <Text style={styles.titleAccent}>{t('Very hungry bugs.')}</Text>
            </Text>
            <Text style={styles.lead}>
              {t(
                'Take orders, prep real bug snacks and keep the honey combo alive. Seven rare field species visit as VIPs; four friendly regulars keep the counter busy.',
              )}
            </Text>

            <View style={styles.steps}>
              {STEPS.map((step, index) => (
                <View key={step.title} style={styles.step}>
                  <View style={styles.stepIcon}>
                    <Ionicons name={step.icon} size={19} color={colors.leafDeep} />
                  </View>
                  <View style={styles.stepCopy}>
                    <Text style={styles.stepTitle}>
                      {index + 1}. {t(step.title)}
                    </Text>
                    <Text style={styles.stepBody}>{t(step.body)}</Text>
                  </View>
                </View>
              ))}
            </View>

            <Button
              label={t('Open the snack bar')}
              iconRight="arrow-forward"
              onPress={onStart}
              style={styles.cta}
            />
            <Text style={styles.fine}>{saveNote}</Text>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 26,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  heroArt: {
    height: 172,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artHalo: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(245,184,65,.16)',
    borderWidth: 1,
    borderColor: 'rgba(58,43,31,.08)',
  },
  heroLadybug: {
    position: 'absolute',
    left: '50%',
    marginLeft: -75,
    bottom: 0,
  },
  heroBee: {
    position: 'absolute',
    right: 9,
    bottom: 26,
    transform: [{ rotate: '10deg' }],
  },
  heroTicket: {
    position: 'absolute',
    left: 5,
    top: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.plumSoft,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(90,62,119,.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    ...shadowSoft,
  },
  heroTicketText: {
    fontFamily: fonts.semibold,
    fontSize: 9,
    color: colors.plumDeep,
  },
  kicker: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 1.6,
    color: colors.coralDeep,
    marginTop: 2,
  },
  title: {
    fontFamily: fonts.displayBold,
    fontSize: 38,
    lineHeight: 39,
    letterSpacing: -1.5,
    color: colors.cocoa,
    marginTop: 7,
  },
  titleAccent: {
    fontFamily: fonts.displayMedium,
    color: colors.leafDeep,
  },
  lead: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.cocoaSoft,
    marginTop: 11,
    maxWidth: 340,
  },
  steps: {
    gap: 8,
    marginTop: 18,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: 'rgba(255,252,244,.75)',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 11,
  },
  stepIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.leafSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCopy: {
    flex: 1,
  },
  stepTitle: {
    fontFamily: fonts.display,
    fontSize: 16,
    lineHeight: 18,
    color: colors.cocoa,
  },
  stepBody: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: colors.cocoaSoft,
    marginTop: 2,
  },
  cta: {
    marginTop: 18,
    minHeight: 54,
  },
  fine: {
    fontFamily: fonts.medium,
    fontSize: 9.5,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 10,
  },
});
