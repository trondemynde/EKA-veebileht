import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BrandMark, Wordmark } from '../components/Brand';
import { SpeciesVisual } from '../components/SpeciesVisual';
import { Button, Field, Icon } from '../components/UI';
import { AuthCaptcha } from '../components/AuthCaptcha';
import { LegalScreen } from './LegalScreen';
import type { LegalDocumentKind } from '../lib/legalContent';
import { speciesById } from '../data/species';
import { backend, backendBadge, hasRemoteBackend } from '../lib/backend';
import { useT } from '../i18n';
import { useLanguageStore } from '../lib/languageStore';
import { localizeSpecies } from '../data/speciesEn';
import { useAuthStore } from '../lib/authStore';
import { useSpeciesCatalog } from '../lib/speciesCatalog';
import { useToastStore } from '../lib/toastStore';
import { colors, fonts, radius, shadow, shadowSoft } from '../theme';
import { AUTH_ERROR_TEXT } from '../lib/authErrorText';

export function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = useState(0);
  const [legalDocument, setLegalDocument] = useState<LegalDocumentKind | null>(null);
  const resetCaptcha = () => {
    setCaptchaToken(null);
    setCaptchaKey((key) => key + 1);
  };
  const { signIn, signUp, requestPasswordReset, enterGuest, busy, errorCode, clearError } =
    useAuthStore();
  const showToast = useToastStore((state) => state.show);
  const t = useT();
  const language = useLanguageStore((state) => state.language);
  const catalogCount = useSpeciesCatalog((state) => state.items.length);
  const hero = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(hero, {
      toValue: 1,
      duration: 700,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [hero]);

  const submit = async () => {
    clearError();
    setConfirmationSent(false);
    setResetSent(false);
    if (mode === 'login') {
      const ok = await signIn(email, password, captchaToken ?? undefined);
      if (ok) showToast(t('Tere tulemast metsa!'), 'success');
      else resetCaptcha();
      return;
    }
    const result = await signUp(name, email, password, captchaToken ?? undefined);
    if (result === 'signed_in') {
      showToast(t('Tere tulemast metsa!'), 'success');
    } else if (result === 'confirm_email') {
      setConfirmationSent(true);
      resetCaptcha();
    } else {
      resetCaptcha();
    }
  };

  const demo = async () => {
    setMode('login');
    setEmail('demo@mummud.ee');
    setPassword('mummud123');
    clearError();
    const ok = await signIn('demo@mummud.ee', 'mummud123');
    if (ok) showToast(t('Demokonto on avatud'), 'success');
  };

  const forgotPassword = async () => {
    setConfirmationSent(false);
    setResetSent(false);
    clearError();
    const ok = await requestPasswordReset(email, captchaToken ?? undefined);
    if (ok) setResetSent(true);
    resetCaptcha();
  };

  const switchMode = () => {
    setMode((current) => (current === 'login' ? 'signup' : 'login'));
    setConfirmationSent(false);
    setResetSent(false);
    clearError();
    resetCaptcha();
  };

  const error = errorCode ? t(AUTH_ERROR_TEXT[errorCode] ?? AUTH_ERROR_TEXT.UNKNOWN) : null;
  const apollo = localizeSpecies(language, speciesById['mustlaik-apollo']);
  const vesihobu = localizeSpecies(language, speciesById['rohe-vesihobu']);
  const eremiit = localizeSpecies(language, speciesById['eremiitpornikas']);

  if (legalDocument) {
    return (
      <LegalScreen document={legalDocument} onBack={() => setLegalDocument(null)} />
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            style={{
              opacity: hero,
              transform: [
                {
                  translateY: hero.interpolate({
                    inputRange: [0, 1],
                    outputRange: [18, 0],
                  }),
                },
              ],
            }}
          >
            <LinearGradient
              colors={[colors.forest, '#284A33']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.hero}
            >
              <View style={styles.heroRingOne} />
              <View style={styles.heroRingTwo} />
              <View style={styles.heroTop}>
                <View style={styles.brandRow}>
                  <BrandMark size={38} variant="cream" />
                  <Wordmark inverse />
                </View>
                <View style={styles.modeBadge}>
                  <View style={styles.modeDot} />
                  <Text style={styles.modeText}>{backendBadge}</Text>
                </View>
              </View>

              <View style={styles.heroCopy}>
                <Text style={styles.heroKicker}>{t('EESTI PUTUKAD')}</Text>
                <Text style={styles.heroTitle}>
                  {t('Kuhu kadusid')}{'\n'}
                  <Text style={styles.heroItalic}>{t('mummud?')}</Text>
                </Text>
                <Text style={styles.heroSub}>
                  {t('Skaneeri kleepse, avasta {n} Eesti liiki ja pane kokku oma väike looduskogu.', { n: catalogCount })}
                </Text>
              </View>

              <View style={styles.cardFan}>
                {eremiit ? (
                  <View style={[styles.fanCard, styles.fanLeft, { backgroundColor: eremiit.paper }]}>
                    <Text style={styles.fanNo}>NO. 01</Text>
                    <View style={styles.fanArt}>
                      <SpeciesVisual species={eremiit} title={eremiit.name} />
                    </View>
                  </View>
                ) : null}
                {vesihobu ? (
                  <View
                    style={[styles.fanCard, styles.fanRight, { backgroundColor: vesihobu.paper }]}
                  >
                    <Text style={styles.fanNo}>NO. 07</Text>
                    <View style={styles.fanArt}>
                      <SpeciesVisual species={vesihobu} title={vesihobu.name} />
                    </View>
                  </View>
                ) : null}
                {apollo ? (
                  <View
                    style={[styles.fanCard, styles.fanCenter, { backgroundColor: apollo.paper }]}
                  >
                    <View style={styles.fanTopRow}>
                      <Text style={styles.fanNo}>NO. 06</Text>
                      <View style={styles.fanTag}>
                        <Text style={styles.fanTagText}>VU</Text>
                      </View>
                    </View>
                    <View style={styles.fanArtLarge}>
                      <SpeciesVisual species={apollo} title={apollo.name} />
                    </View>
                    <Text style={styles.fanName}>{apollo.name}</Text>
                    <Text style={styles.fanLatin}>{apollo.latin}</Text>
                  </View>
                ) : null}
                <View style={styles.fanBadge}>
                  <Ionicons name="sparkles" size={13} color={colors.card} />
                  <Text style={styles.fanBadgeText}>{t('{n} kleepsu', { n: catalogCount })}</Text>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>

          <View style={styles.formWrap}>
            <View style={styles.formHead}>
              <View>
                <Text style={styles.formKicker}>
                  {t(mode === 'login' ? 'TERE TAGASI' : 'ALUSTA SIIT')}
                </Text>
                <Text style={styles.formTitle}>
                  {t(mode === 'login' ? 'Logi sisse' : 'Loo konto')}
                </Text>
              </View>
              <BrandMark size={34} variant="red" />
            </View>

            <View style={styles.segment}>
              <Pressable
                onPress={() => {
                  setMode('login');
                  clearError();
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: mode === 'login' }}
                style={[styles.segmentItem, mode === 'login' && styles.segmentItemActive]}
              >
                <Text
                  style={[styles.segmentText, mode === 'login' && styles.segmentTextActive]}
                >
                  {t('Logi sisse')}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setMode('signup');
                  clearError();
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: mode === 'signup' }}
                style={[styles.segmentItem, mode === 'signup' && styles.segmentItemActive]}
              >
                <Text
                  style={[styles.segmentText, mode === 'signup' && styles.segmentTextActive]}
                >
                  {t('Loo konto')}
                </Text>
              </Pressable>
            </View>

            {mode === 'signup' ? (
              <Field
                label={t('Nimi')}
                value={name}
                onChangeText={(value) => {
                  setName(value);
                  if (errorCode) clearError();
                }}
                placeholder={t('Kuidas sind kutsuda?')}
                icon="person-outline"
                autoCapitalize="words"
                textContentType="name"
                returnKeyType="next"
              />
            ) : null}

            <Field
              label={t('E-post')}
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                if (errorCode) clearError();
              }}
              placeholder={t('sina@näide.ee')}
              icon="mail-outline"
              keyboardType="email-address"
              textContentType="emailAddress"
              autoComplete="email"
              returnKeyType="next"
            />
            <Field
              label={t('Parool')}
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                if (errorCode) clearError();
              }}
              placeholder={t('Vähemalt 6 tähemärki')}
              icon="lock-closed-outline"
              secure
              textContentType="password"
              autoComplete="password"
              returnKeyType="done"
              onSubmitEditing={submit}
            />

            {mode === 'login' && backend.requestPasswordReset ? (
              <Pressable
                onPress={forgotPassword}
                accessibilityRole="button"
                style={styles.forgotRow}
              >
                <Text style={styles.forgotLink}>{t('Unustasid parooli?')}</Text>
              </Pressable>
            ) : null}

            {confirmationSent ? (
              <View style={styles.infoBox} accessibilityLiveRegion="polite">
                <Ionicons name="mail-unread-outline" size={17} color={colors.forest} />
                <Text style={styles.infoText}>
                  {t('Check your email to confirm your account, then log in.')}
                </Text>
              </View>
            ) : null}

            {resetSent ? (
              <View style={styles.infoBox} accessibilityLiveRegion="polite">
                <Ionicons name="mail-unread-outline" size={17} color={colors.forest} />
                <Text style={styles.infoText}>
                  {t(
                    'Kui selle e-aadressiga konto on olemas, saatsime parooli lähtestamise lingi. Kontrolli oma postkasti.'
                  )}
                </Text>
              </View>
            ) : null}

            {error ? (
              <View style={styles.errorBox} accessibilityLiveRegion="polite">
                <Ionicons name="alert-circle-outline" size={17} color={colors.red} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {backend.mode === 'supabase' ? (
              <AuthCaptcha key={captchaKey} onToken={setCaptchaToken} />
            ) : null}

            <Button
              label={t(mode === 'login' ? 'Sisene kogusse' : 'Alusta kogumist')}
              onPress={submit}
              iconRight="arrow-forward"
              loading={busy}
              style={styles.submit}
            />

            {backend.mode !== 'supabase' ? (
              <>
                <View style={styles.orRow}>
                  <View style={styles.orLine} />
                  <Text style={styles.orText}>{t('või')}</Text>
                  <View style={styles.orLine} />
                </View>

                <Button
                  label={t('Proovi demokontoga')}
                  onPress={demo}
                  variant="secondary"
                  icon="flask-outline"
                  disabled={busy}
                />
                <Text style={styles.demoHint}>demo@mummud.ee · mummud123</Text>
              </>
            ) : null}

            <Pressable
              onPress={switchMode}
              accessibilityRole="button"
              style={styles.switchRow}
            >
              <Text style={styles.switchText}>
                {t(mode === 'login' ? 'Pole kontot? ' : 'On juba konto? ')}
                <Text style={styles.switchLink}>
                  {t(mode === 'login' ? 'Loo konto' : 'Logi sisse')}
                </Text>
              </Text>
            </Pressable>

            <View style={styles.guestBlock}>
              <Button
                label={t('Jätka ilma kontota')}
                onPress={enterGuest}
                variant="secondary"
                icon="compass-outline"
                disabled={busy}
              />
              <Text style={styles.guestHint}>
                {t('Tutvu rakendusega ilma kontot loomata. Edenemine ei salvestu.')}
              </Text>
            </View>

            <View style={styles.localNote}>
              <Icon name="shield-checkmark-outline" size={14} color={colors.muted} />
              <Text style={styles.localNoteText}>
                {t(
                  hasRemoteBackend
                    ? 'Sinu konto ja kogu salvestatakse andmebaasi ning on igal seadmel saadaval.'
                    : 'Demorežiim: konto ja kogu salvestatakse sellesse seadmesse.'
                )}
              </Text>
            </View>

            <View style={styles.legalLinks}>
              <Pressable
                onPress={() => setLegalDocument('privacy')}
                accessibilityRole="link"
                style={styles.legalLinkHit}
              >
                <Text style={styles.legalLink}>{t('Privaatsuspoliitika')}</Text>
              </Pressable>
              <Text style={styles.legalDot}>·</Text>
              <Pressable
                onPress={() => setLegalDocument('terms')}
                accessibilityRole="link"
                style={styles.legalLinkHit}
              >
                <Text style={styles.legalLink}>{t('Kasutustingimused')}</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  flex: { flex: 1 },
  scroll: {
    paddingBottom: 22,
  },
  hero: {
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: radius.xl,
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 18,
    overflow: 'hidden',
  },
  heroRingOne: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,.08)',
    top: -80,
    right: -90,
  },
  heroRingTwo: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,.09)',
    top: -30,
    right: -40,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,.13)',
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  modeDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.gold,
  },
  modeText: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 1.2,
    color: colors.sage,
  },
  heroCopy: {
    marginTop: 22,
  },
  heroKicker: {
    fontFamily: fonts.semibold,
    fontSize: 8.5,
    letterSpacing: 1.8,
    color: colors.sage,
  },
  heroTitle: {
    fontFamily: fonts.display,
    fontSize: 42,
    lineHeight: 41,
    letterSpacing: -1.8,
    color: colors.card,
    marginTop: 8,
  },
  heroItalic: {
    fontFamily: fonts.displayItalic,
    color: colors.gold,
  },
  heroSub: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    lineHeight: 20,
    color: 'rgba(255,253,248,.72)',
    maxWidth: 310,
    marginTop: 12,
  },
  cardFan: {
    height: 186,
    marginTop: 18,
    marginBottom: 1,
  },
  fanCard: {
    position: 'absolute',
    borderRadius: 13,
    padding: 8,
    ...shadow,
  },
  fanLeft: {
    width: 108,
    height: 145,
    left: 2,
    top: 20,
    transform: [{ rotate: '-9deg' }],
  },
  fanRight: {
    width: 108,
    height: 145,
    right: 2,
    top: 19,
    transform: [{ rotate: '9deg' }],
  },
  fanCenter: {
    width: 158,
    height: 178,
    left: '50%',
    marginLeft: -79,
    top: 2,
    zIndex: 3,
    borderWidth: 1,
    borderColor: 'rgba(23,39,29,.1)',
  },
  fanNo: {
    fontFamily: fonts.semibold,
    fontSize: 6.5,
    letterSpacing: 1,
    color: colors.inkSoft,
  },
  fanTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fanTag: {
    backgroundColor: '#EADFC8',
    borderRadius: 5,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  fanTagText: {
    fontFamily: fonts.bold,
    fontSize: 6,
    color: colors.amber,
  },
  fanArt: {
    flex: 1,
    marginTop: 4,
  },
  fanArtLarge: {
    flex: 1,
    marginTop: 2,
  },
  fanName: {
    fontFamily: fonts.display,
    fontSize: 15,
    lineHeight: 17,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  fanLatin: {
    fontFamily: fonts.displayItalic,
    fontSize: 8,
    color: colors.inkSoft,
    marginTop: 1,
  },
  fanBadge: {
    position: 'absolute',
    right: 32,
    bottom: 8,
    zIndex: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.red,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: '#284A33',
    ...shadowSoft,
  },
  fanBadgeText: {
    fontFamily: fonts.semibold,
    fontSize: 8.5,
    color: colors.card,
  },
  formWrap: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  formHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  formKicker: {
    fontFamily: fonts.semibold,
    fontSize: 8.5,
    letterSpacing: 1.7,
    color: colors.red,
  },
  formTitle: {
    fontFamily: fonts.display,
    fontSize: 29,
    lineHeight: 32,
    letterSpacing: -0.9,
    color: colors.ink,
    marginTop: 3,
  },
  segment: {
    flexDirection: 'row',
    borderRadius: radius.pill,
    backgroundColor: colors.paperDeep,
    padding: 4,
    marginBottom: 18,
  },
  segmentItem: {
    flex: 1,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  segmentItemActive: {
    backgroundColor: colors.card,
    ...shadowSoft,
  },
  segmentText: {
    fontFamily: fonts.medium,
    fontSize: 12.5,
    color: colors.muted,
  },
  segmentTextActive: {
    fontFamily: fonts.semibold,
    color: colors.ink,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    backgroundColor: colors.redSoft,
    borderRadius: radius.sm,
    padding: 11,
    marginBottom: 13,
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.redDeep,
  },
  forgotRow: {
    alignSelf: 'flex-end',
    paddingVertical: 7,
  },
  forgotLink: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    color: colors.forest,
    textDecorationLine: 'underline',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    backgroundColor: colors.sageLight,
    borderRadius: radius.sm,
    padding: 11,
    marginBottom: 13,
  },
  infoText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.forest,
  },
  submit: {
    marginTop: 2,
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 15,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.line,
  },
  orText: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.muted,
  },
  demoHint: {
    fontFamily: fonts.medium,
    fontSize: 9.5,
    letterSpacing: 0.4,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 8,
  },
  switchRow: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  switchText: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.muted,
  },
  switchLink: {
    fontFamily: fonts.semibold,
    color: colors.forest,
    textDecorationLine: 'underline',
  },
  guestBlock: {
    marginTop: 4,
    marginBottom: 14,
  },
  guestHint: {
    fontFamily: fonts.medium,
    fontSize: 9.5,
    lineHeight: 14,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 7,
  },
  localNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 6,
    paddingBottom: 8,
  },
  localNoteText: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    lineHeight: 14,
    color: colors.muted,
    maxWidth: 280,
    textAlign: 'center',
  },
  legalLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 13,
  },
  legalLinkHit: {
    paddingVertical: 6,
    paddingHorizontal: 2,
  },
  legalLink: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.forest,
    textDecorationLine: 'underline',
  },
  legalDot: {
    fontFamily: fonts.body,
    fontSize: 10,
    color: colors.muted,
  },
});
