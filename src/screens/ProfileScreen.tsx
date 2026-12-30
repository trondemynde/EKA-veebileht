import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BrandMark, Wordmark } from '../components/Brand';
import {
  ConfirmDialog,
  Divider,
  PageHeader,
  Screen,
} from '../components/UI';
import { useAuthStore } from '../lib/authStore';
import { useCollectionStore } from '../lib/collectionStore';
import { useGameStore } from '../bar/game/store';
import { useT } from '../i18n';
import { useLanguageStore } from '../lib/languageStore';
import { backend, backendBadge, hasRemoteBackend } from '../lib/backend';
import { useToastStore } from '../lib/toastStore';
import {
  formatDateOn,
  initials,
  useCollectionSummary,
} from '../lib/useCollectionSummary';
import { colors, fonts, radius, shadow, shadowSoft } from '../theme';
import type { TabScreenNavigation } from '../navigation/types';

type RowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  danger?: boolean;
};

export function ProfileScreen() {
  const navigation = useNavigation<TabScreenNavigation>();
  const user = useAuthStore((state) => state.user);
  const authStatus = useAuthStore((state) => state.status);
  const isGuest = authStatus === 'guest';
  const isAdmin = user?.isAdmin === true;
  const isDemo = user?.isDemo === true;
  const signOut = useAuthStore((state) => state.signOut);
  const deleteAccount = useAuthStore((state) => state.deleteAccount);
  const resetDemo = useAuthStore((state) => state.resetDemo);
  const clearCollection = useCollectionStore((state) => state.clear);
  const summary = useCollectionSummary();
  const showToast = useToastStore((state) => state.show);
  const t = useT();
  const language = useLanguageStore((state) => state.language);
  const setLanguage = useLanguageStore((state) => state.setLanguage);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const percent = Math.round((summary.count / summary.total) * 100);

  const performLogout = async () => {
    setLogoutOpen(false);
    const leavingGuest = useAuthStore.getState().status === 'guest';
    await signOut();
    clearCollection();
    showToast(t(leavingGuest ? 'Külalisvaatest väljutud' : 'Oled välja loginud'), 'default');
  };

  const exitLabel = isGuest ? t('Välju külalisvaatest') : t('Logi välja');

  const changeLanguage = async (next: 'et' | 'en') => {
    if (next === language) return;
    await setLanguage(next);
    showToast(next === 'et' ? 'Keel: eesti' : 'Language: English', 'success');
  };

  const performReset = async () => {
    setResetOpen(false);
    await resetDemo();
    clearCollection();
    await useGameStore.getState().resetGame(true);
    showToast(t('Demoandmed lähtestatud'), 'success');
  };

  const performDeleteAccount = async () => {
    setDeleteOpen(false);
    const ok = await deleteAccount();
    if (!ok) {
      showToast(t('Konto kustutamine ebaõnnestus.'), 'error');
      return;
    }
    clearCollection();
    await useGameStore.getState().resetGame(true);
    showToast(t('Konto on kustutatud.'), 'success');
  };

  const Row = ({ icon, label, value, onPress, danger }: RowProps) => {
    const content = (
      <>
        <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>
          <Ionicons
            name={icon}
            size={16}
            color={danger ? colors.red : colors.forest}
          />
        </View>
        <Text style={[styles.rowLabel, danger && { color: colors.red }]}>{label}</Text>
        {value ? <Text style={styles.rowValue}>{value}</Text> : null}
        {onPress ? (
          <Ionicons
            name="chevron-forward"
            size={15}
            color={danger ? colors.red : colors.muted}
          />
        ) : null}
      </>
    );
    if (!onPress) {
      return <View style={styles.row}>{content}</View>;
    }
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [styles.row, pressed && { opacity: 0.65 }]}
      >
        {content}
      </Pressable>
    );
  };

  return (
    <Screen>
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <BrandMark size={34} />
          <Wordmark compact />
        </View>
        <View style={styles.topBadge}>
          <View style={[styles.topBadgeDot, { backgroundColor: hasRemoteBackend ? colors.water : colors.gold }]} />
          <Text style={styles.topBadgeText}>{backendBadge}</Text>
        </View>
      </View>

      <PageHeader
        kicker={t(isGuest ? 'KÜLALISVAADE' : 'SINU KONTO')}
        title={t('Profiil')}
        subtitle={t('Kogu, leiud ja sinu metsikud numbrid ühes kohas.')}
      />

      {isGuest ? (
        <View style={styles.guestCard}>
          <Text style={styles.guestCardKicker}>{t('TUTVUMISREŽIIM')}</Text>
          <Text style={styles.guestCardTitle}>{t('Proovid ilma kontota.')}</Text>
          <Text style={styles.guestCardBody}>
            {t('Sinu leiud ja mängu edenemine kaovad, kui lehe sulged. Loo konto, kui soovid neid hoida.')}
          </Text>
        </View>
      ) : null}

      <View style={styles.profileCard}>
        <View style={styles.profileCircle} />
        <View style={styles.profileTop}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials(user?.name ?? 'M M')}</Text>
          </View>
          <View style={styles.profileCopy}>
            <Text style={styles.profileName}>
              {user?.name ?? t(isGuest ? 'Külaline' : 'Mummude sõber')}
            </Text>
            <Text style={styles.profileEmail}>
              {isGuest ? t('Kontota') : user?.email ?? '—'}
            </Text>
            {!isGuest ? (
              <View style={styles.memberRow}>
                <Ionicons name="leaf-outline" size={10} color={colors.sage} />
                <Text style={styles.memberText}>
                  {t('Liitus {date}', { date: user ? formatDateOn(user.createdAt, language) : '—' })}
                </Text>
              </View>
            ) : null}
          </View>
          <BrandMark size={38} variant="cream" />
        </View>

        <View style={styles.profileStats}>
          <View style={styles.profileStat}>
            <Text style={styles.profileStatValue}>
              {summary.count}
              <Text style={styles.profileStatMuted}>/{summary.total}</Text>
            </Text>
            <Text style={styles.profileStatLabel}>{t('Liiki kogus')}</Text>
          </View>
          <View style={styles.profileStatDivider} />
          <View style={styles.profileStat}>
            <Text style={styles.profileStatValue}>{summary.scans.length}</Text>
            <Text style={styles.profileStatLabel}>{t('Leide')}</Text>
          </View>
          <View style={styles.profileStatDivider} />
          <View style={styles.profileStat}>
            <Text style={styles.profileStatValue}>{percent}%</Text>
            <Text style={styles.profileStatLabel}>{t('Kogu täidetud')}</Text>
          </View>
        </View>
      </View>

      <View style={styles.sectionHead}>
        <Text style={styles.sectionLabel}>{t('KOGU JA KLEEBISED')}</Text>
      </View>
      <View style={styles.listCard}>
        <Row
          icon="grid-outline"
          label={t('Sinu kogu')}
          value={`${summary.count}/${summary.total}`}
          onPress={() => navigation.navigate('Collection')}
        />
        <Divider />
        <Row
          icon="print-outline"
          label={t('Kleebised ja kleepsuleht')}
          onPress={() => navigation.navigate('Stickers')}
        />
        <Divider />
        <Row
          icon="map-outline"
          label={t('Leiualade kaart')}
          onPress={() => navigation.navigate('Map')}
        />
        <Divider />
        <Row
          icon="scan-outline"
          label={t('Skaneeri kleeps')}
          onPress={() => navigation.navigate('Scan')}
        />
      </View>

      {isAdmin ? (
        <>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionLabel}>{t('SISU')}</Text>
          </View>
          <View style={styles.listCard}>
            <Row
              icon="construct-outline"
              label={t('Mummude haldus')}
              value={t('Lisa · muuda · QR')}
              onPress={() => navigation.navigate('Admin')}
            />
          </View>
        </>
      ) : null}

      <View style={styles.sectionHead}>
        <Text style={styles.sectionLabel}>{t('KEELED')}</Text>
      </View>
      <View style={styles.listCard}>
        <Row
          icon="language-outline"
          label="Eesti"
          value={language === 'et' ? '✓' : undefined}
          onPress={() => changeLanguage('et')}
        />
        <Divider />
        <Row
          icon="language-outline"
          label="English"
          value={language === 'en' ? '✓' : undefined}
          onPress={() => changeLanguage('en')}
        />
      </View>
      <Text style={styles.langHint}>{t('Vali keel kogu rakendusele ja Bug Snack Barile.')}</Text>

      <View style={styles.sectionHead}>
        <Text style={styles.sectionLabel}>{t('RAKENDUS')}</Text>
      </View>
      <View style={styles.listCard}>
        <Row
          icon="shield-checkmark-outline"
          label={t('Privaatsus')}
          value={t(
            isGuest
              ? 'Ei salvestata'
              : hasRemoteBackend
                ? 'Salvestub kontole'
                : 'Lokaalne demo'
          )}
        />
        <Divider />
        <Row icon="information-circle-outline" label={t('Versioon')} value="1.0.0" />
      </View>

      <View style={styles.aboutCard}>
        <View style={styles.aboutTop}>
          <Ionicons name="sparkles-outline" size={16} color={colors.gold} />
          <Text style={styles.aboutKicker}>{t('PROJEKTIST')}</Text>
        </View>
        <Text style={styles.aboutTitle}>{t('Väike kogu suurest loodusest.')}</Text>
        <Text style={styles.aboutBody}>{t('„Kuhu kadusid mummud?“ on Eesti putukate kleepsukogu. {n} liiki, {n} kleepsu ja {n} lugu sellest, mida saame nende hoidmiseks teha.', { n: summary.total })}</Text>
        <Text style={styles.aboutFine}>{t('Asukohad on üldistatud. Täpseid leiukohti ei avalikustata ega salvestata.')}</Text>
      </View>

      <Pressable
        onPress={() => setLogoutOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={exitLabel}
        style={({ pressed }) => [styles.logout, pressed && { opacity: 0.75 }]}
      >
        <Ionicons name="log-out-outline" size={17} color={colors.red} />
        <Text style={styles.logoutText}>{exitLabel}</Text>
      </Pressable>

      {backend.deleteAccount && !isGuest && !isDemo ? (
        <Pressable
          onPress={() => setDeleteOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={t('Kustuta konto')}
          style={styles.resetLink}
        >
          <Text style={styles.deleteAccountText}>{t('Kustuta konto')}</Text>
        </Pressable>
      ) : null}

      {!hasRemoteBackend && !isGuest ? (
        <Pressable
          onPress={() => setResetOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={t('Lähtesta demoandmed')}
          style={styles.resetLink}
        >
          <Text style={styles.resetText}>{t('Lähtesta demoandmed')}</Text>
        </Pressable>
      ) : null}

      <Text style={styles.version}>{t('Kuhu kadusid mummud? · versioon 1.0.0')}</Text>

      <ConfirmDialog
        visible={logoutOpen}
        title={t(isGuest ? 'Välju külalisvaatest?' : 'Logi välja?')}
        body={t(
          isGuest
            ? 'Külalisvaate edenemine kustub. Kas soovid lahkuda?'
            : hasRemoteBackend
              ? 'Kogu jääb sinu kontole ja on igal seadmel uuesti avatav.'
              : 'Kogu jääb sellesse seadmesse alles ja on hiljem uuesti avatav.'
        )}
        confirmLabel={exitLabel}
        onCancel={() => setLogoutOpen(false)}
        onConfirm={performLogout}
        danger
      />
      <ConfirmDialog
        visible={deleteOpen}
        title={t('Kustuta konto?')}
        body={t('Konto, kogu ja mängu edenemine kustutatakse jäädavalt. Seda ei saa tagasi võtta.')}
        confirmLabel={t('Kustuta konto')}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={performDeleteAccount}
        danger
      />
      <ConfirmDialog
        visible={resetOpen}
        title={t('Lähtesta demoandmed?')}
        body={t('Kustutatakse kõik kohalikud kontod, kogud ja skaneerimised. Seda ei saa tagasi võtta.')}
        confirmLabel={t('Lähtesta')}
        onCancel={() => setResetOpen(false)}
        onConfirm={performReset}
        danger
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  guestCard: {
    backgroundColor: colors.sageLight,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(63,122,78,.2)',
    padding: 14,
    marginBottom: 14,
  },
  guestCardKicker: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 1.2,
    color: colors.forest,
  },
  guestCardTitle: {
    fontFamily: fonts.display,
    fontSize: 20,
    lineHeight: 23,
    color: colors.ink,
    marginTop: 4,
  },
  guestCardBody: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: colors.inkSoft,
    marginTop: 4,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  topBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  topBadgeDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  topBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 7.5,
    letterSpacing: 1,
    color: colors.inkSoft,
  },
  profileCard: {
    backgroundColor: colors.forest,
    borderRadius: radius.lg,
    padding: 17,
    overflow: 'hidden',
    ...shadow,
  },
  profileCircle: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,.08)',
    right: -80,
    top: -60,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,.25)',
  },
  avatarText: {
    fontFamily: fonts.displayBold,
    fontSize: 20,
    color: colors.forest,
  },
  profileCopy: {
    flex: 1,
  },
  profileName: {
    fontFamily: fonts.display,
    fontSize: 23,
    lineHeight: 25,
    letterSpacing: -0.5,
    color: colors.card,
  },
  profileEmail: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: 'rgba(255,253,248,.62)',
    marginTop: 2,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 5,
  },
  memberText: {
    fontFamily: fonts.medium,
    fontSize: 8.5,
    color: colors.sage,
  },
  profileStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,.12)',
  },
  profileStat: {
    flex: 1,
    alignItems: 'center',
  },
  profileStatValue: {
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 27,
    color: colors.card,
  },
  profileStatMuted: {
    fontSize: 14,
    color: 'rgba(255,253,248,.45)',
  },
  profileStatLabel: {
    fontFamily: fonts.medium,
    fontSize: 8,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: 'rgba(255,253,248,.48)',
    marginTop: 2,
    textAlign: 'center',
  },
  profileStatDivider: {
    width: 1,
    height: 26,
    backgroundColor: 'rgba(255,255,255,.12)',
  },
  sectionHead: {
    marginTop: 22,
    marginBottom: 7,
  },
  sectionLabel: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 1.3,
    color: colors.muted,
  },
  listCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
    ...shadowSoft,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    minHeight: 52,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.sageLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconDanger: {
    backgroundColor: colors.redSoft,
  },
  rowLabel: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12.5,
    color: colors.ink,
  },
  rowValue: {
    fontFamily: fonts.medium,
    fontSize: 10.5,
    color: colors.muted,
  },
  langHint: {
    fontFamily: fonts.body,
    fontSize: 10,
    lineHeight: 15,
    color: colors.muted,
    marginTop: 8,
    marginHorizontal: 4,
  },
  aboutCard: {
    marginTop: 22,
    backgroundColor: colors.forest,
    borderRadius: radius.lg,
    padding: 18,
  },
  aboutTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  aboutKicker: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 1.3,
    color: colors.sage,
  },
  aboutTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.5,
    color: colors.card,
    marginTop: 9,
  },
  aboutBody: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 17,
    color: 'rgba(255,253,248,.68)',
    marginTop: 8,
  },
  aboutFine: {
    fontFamily: fonts.medium,
    fontSize: 8.5,
    lineHeight: 13,
    color: 'rgba(255,253,248,.38)',
    marginTop: 10,
  },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 22,
    minHeight: 48,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(180,60,40,.25)',
    backgroundColor: colors.redSoft,
  },
  logoutText: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.red,
  },
  resetLink: {
    alignSelf: 'center',
    paddingVertical: 12,
  },
  resetText: {
    fontFamily: fonts.medium,
    fontSize: 9.5,
    color: colors.muted,
    textDecorationLine: 'underline',
  },
  deleteAccountText: {
    fontFamily: fonts.medium,
    fontSize: 9.5,
    color: colors.red,
    textDecorationLine: 'underline',
  },
  version: {
    fontFamily: fonts.body,
    fontSize: 8.5,
    color: colors.mutedLight,
    textAlign: 'center',
    marginTop: 4,
  },
});
