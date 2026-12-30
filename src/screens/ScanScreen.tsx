import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { ScanCamera } from '../components/ScanCamera';
import { RevealModal } from '../components/RevealModal';
import { Button, Field, PageHeader, Screen } from '../components/UI';
import type { Species } from '../data/species';
import { useLocalizedCatalog } from '../lib/useLocalizedSpecies';
import { useT } from '../i18n';
import { parseStickerCode } from '../lib/qr';
import { useCollectionStore } from '../lib/collectionStore';
import { useToastStore } from '../lib/toastStore';
import { useAuthStore } from '../lib/authStore';
import { canUseDemoCodes } from '../lib/demoAccess';
import { colors, fonts, radius, shadowSoft, type } from '../theme';
import type { TabScreenNavigation } from '../navigation/types';

type Reveal = {
  species: Species;
  duplicate: boolean;
};

export function ScanScreen() {
  const navigation = useNavigation<TabScreenNavigation>();
  const record = useCollectionStore((state) => state.record);
  const showToast = useToastStore((state) => state.show);
  const user = useAuthStore((state) => state.user);
  const showDemoCodes = canUseDemoCodes(user);
  const items = useLocalizedCatalog();
  const t = useT();
  const [manualCode, setManualCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reveal, setReveal] = useState<Reveal | null>(null);

  const processCode = useCallback(
    async (raw: string, source: 'qr' | 'manual' | 'demo') => {
      if (busy) return;
      setError(null);
      const parsed = parseStickerCode(raw, items);
      if (!parsed.ok) {
        setError(t('Tundmatu kood. Kontrolli, kas skaneerisid õige kleepsu või sisesta kood allpool.'));
        showToast(t('Tundmatu kood'), 'error');
        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
            () => undefined
          );
        }
        return;
      }
      setBusy(true);
      try {
        const outcome = await record(parsed.species.id, source);
        setReveal({ species: parsed.species, duplicate: outcome.duplicate });
        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(
            outcome.duplicate
              ? Haptics.NotificationFeedbackType.Warning
              : Haptics.NotificationFeedbackType.Success
          ).catch(() => undefined);
        }
      } catch {
        setError(t('Skaneerimine ebaõnnestus. Proovi hetke pärast uuesti.'));
        showToast(t('Skaneerimine ebaõnnestus'), 'error');
      } finally {
        setBusy(false);
      }
    },
    [busy, items, record, showToast, t]
  );

  const onCameraCode = useCallback(
    (value: string) => {
      processCode(value, 'qr');
    },
    [processCode]
  );

  const submitManual = () => {
    if (!manualCode.trim()) {
      setError(t('Sisesta kleepsu kood, näiteks MUMM-01.'));
      return;
    }
    processCode(manualCode, 'manual');
  };

  const paused = busy || Boolean(error) || Boolean(reveal);

  const viewSpecies = () => {
    if (!reveal) return;
    const id = reveal.species.id;
    setReveal(null);
    navigation.navigate('Species', { id });
  };

  const printLink = (
    <Pressable
      onPress={() => navigation.navigate('Stickers')}
      accessibilityRole="link"
      style={styles.printLink}
    >
      <Ionicons name="print-outline" size={14} color={colors.forest} />
      <Text style={styles.printLinkText}>{t('Ava prinditav kleepsuleht')}</Text>
      <Ionicons name="arrow-forward" size={12} color={colors.forest} />
    </Pressable>
  );

  return (
    <Screen>
      <PageHeader
        kicker={t('QR-SKANNER')}
        title={t('Skaneeri kleeps')}
        subtitle={t('Suuna kaamera kleepsul olevale QR-koodile. Uus liik lisatakse kohe sinu kogusse.')}
      />

      <View style={styles.cameraBox}>
        <ScanCamera onCode={onCameraCode} paused={paused} />
        {busy ? (
          <View style={styles.busyOverlay} pointerEvents="none">
            <ActivityIndicator color={colors.card} />
            <Text style={styles.busyText}>{t('Kontrollin koodi…')}</Text>
          </View>
        ) : null}
      </View>

      {error ? (
        <View style={styles.errorCard} accessibilityLiveRegion="polite">
          <View style={styles.errorIcon}>
            <Ionicons name="alert-circle-outline" size={20} color={colors.red} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.errorTitle}>{t('Koodiga läks midagi valesti')}</Text>
            <Text style={styles.errorBody}>{error}</Text>
            <Pressable
              onPress={() => {
                setError(null);
                setManualCode('');
              }}
              accessibilityRole="button"
              style={styles.errorRetry}
            >
              <Text style={styles.errorRetryText}>{t('Proovi uuesti')}</Text>
              <Ionicons name="refresh" size={13} color={colors.forest} />
            </Pressable>
          </View>
        </View>
      ) : null}

      <View style={styles.manualCard}>
        <View style={styles.manualHead}>
          <View style={styles.manualIcon}>
            <Ionicons name="keypad-outline" size={18} color={colors.forest} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.manualTitle}>{t('Sisesta kood käsitsi')}</Text>
            <Text style={styles.manualBody}>
              {t('Kleepsu allservas on kood, näiteks MUMM-01.')}
            </Text>
          </View>
        </View>
        <Field
          label={t('Kleebise kood')}
          value={manualCode}
          onChangeText={(value) => {
            setManualCode(value.toUpperCase());
            if (error) setError(null);
          }}
          placeholder="MUMM-01"
          icon="qr-code-outline"
          autoCapitalize="characters"
          returnKeyType="go"
          onSubmitEditing={submitManual}
          maxLength={20}
        />
        <Button
          label={t('Kontrolli koodi')}
          onPress={submitManual}
          icon="arrow-forward"
          loading={busy}
          variant="dark"
        />
      </View>

      {showDemoCodes ? (
        <View style={styles.testCard}>
          <View style={styles.testHead}>
            <View>
              <Text style={type.label}>{t('TESTKLEEPSUD')}</Text>
              <Text style={styles.testTitle}>{t('Proovi demokoode')}</Text>
            </View>
            <View style={styles.demoBadge}>
              <View style={styles.demoDot} />
              <Text style={styles.demoText}>DEMO</Text>
            </View>
          </View>
          <Text style={styles.testBody}>
            {t('Iga kood vastab ühele kleepsule. Võid need ekraanilt skaneerida või käsitsi sisestada.')}
          </Text>
          <View style={styles.codeGrid}>
            {items.map((item) => {
              const active = manualCode === item.code;
              return (
                <Pressable
                  key={item.code}
                  onPress={() => {
                    setManualCode(item.code);
                    setError(null);
                    processCode(item.code, 'demo');
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={t('Proovi koodi {code}, {name}', { code: item.code, name: item.name })}
                  style={({ pressed }) => [
                    styles.codeChip,
                    active && styles.codeChipActive,
                    pressed && { opacity: 0.7 },
                  ]}
                >
                  <Text style={[styles.codeText, active && styles.codeTextActive]}>
                    {item.code}
                  </Text>
                  <Text style={styles.codeName} numberOfLines={1}>
                    {item.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {printLink}
        </View>
      ) : (
        <View style={styles.testCard}>
          <Text style={type.label}>{t('KLEEPSULEHT')}</Text>
          <Text style={styles.testTitle}>{t('Prindi kleepsud')}</Text>
          <Text style={styles.testBody}>
            {t('Prindi kleepsuleht ja skaneeri selle koode.')}
          </Text>
          {printLink}
        </View>
      )}

      <View style={styles.tipRow}>
        <Ionicons name="shield-checkmark-outline" size={14} color={colors.muted} />
        <Text style={styles.tipText}>
          {t('Kaamera töötab ainult HTTPS-il või localhostil. Kui kaamera pole saadaval, kasuta käsitsi sisestamist.')}
        </Text>
      </View>

      <RevealModal
        species={reveal?.species ?? null}
        duplicate={reveal?.duplicate}
        visible={Boolean(reveal)}
        onClose={() => setReveal(null)}
        onView={viewSpecies}
        onScanAgain={() => setReveal(null)}
        onOpenBar={() => {
          setReveal(null);
          navigation.navigate('Bar');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  cameraBox: {
    height: 382,
    borderRadius: radius.lg,
    backgroundColor: colors.forest,
    overflow: 'hidden',
    ...shadowSoft,
  },
  busyOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10,17,12,.58)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  busyText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.card,
  },
  errorCard: {
    marginTop: 13,
    backgroundColor: colors.redSoft,
    borderRadius: radius.md,
    padding: 13,
    flexDirection: 'row',
    gap: 11,
    borderWidth: 1,
    borderColor: 'rgba(180,60,40,.18)',
  },
  errorIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,252,245,.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorTitle: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.redDeep,
  },
  errorBody: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: colors.redDeep,
    marginTop: 3,
  },
  errorRetry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  errorRetryText: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    color: colors.forest,
  },
  manualCard: {
    marginTop: 16,
    backgroundColor: colors.paperSoft,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 15,
  },
  manualHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  manualIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.sageLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  manualTitle: {
    fontFamily: fonts.display,
    fontSize: 20,
    lineHeight: 23,
    color: colors.ink,
  },
  manualBody: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: colors.muted,
    marginTop: 2,
  },
  testCard: {
    marginTop: 16,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
  },
  testHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  testTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 25,
    color: colors.ink,
    marginTop: 3,
  },
  demoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.paperDeep,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  demoDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.red,
  },
  demoText: {
    fontFamily: fonts.bold,
    fontSize: 7.5,
    letterSpacing: 1.1,
    color: colors.inkSoft,
  },
  testBody: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: colors.muted,
    marginTop: 5,
    maxWidth: 340,
  },
  codeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 7,
    marginTop: 12,
  },
  codeChip: {
    width: '48.5%',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paperSoft,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  codeChipActive: {
    borderColor: colors.forest,
    backgroundColor: colors.sageLight,
  },
  codeText: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
    letterSpacing: 0.7,
    color: colors.red,
  },
  codeTextActive: {
    color: colors.forest,
  },
  codeName: {
    fontFamily: fonts.body,
    fontSize: 8.5,
    color: colors.muted,
    marginTop: 1,
  },
  printLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  printLinkText: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    color: colors.forest,
  },
  tipRow: {
    flexDirection: 'row',
    gap: 7,
    paddingHorizontal: 4,
    marginTop: 15,
  },
  tipText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 9.5,
    lineHeight: 14,
    color: colors.muted,
  },
});
