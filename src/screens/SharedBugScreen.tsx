import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BrandMark, Wordmark } from '../components/Brand';
import { SpeciesVisual } from '../components/SpeciesVisual';
import { Badge, Button, Divider, Screen } from '../components/UI';
import type { Species } from '../data/species';
import { colors, fonts, radius, shadowSoft, statusColors, type } from '../theme';
import { useT } from '../i18n';
import { useLanguageStore } from '../lib/languageStore';
import { localizeSpecies } from '../data/speciesEn';

/**
 * Public landing page used by QR links. It deliberately does not require an
 * account so a normal phone camera can open it straight from a sticker.
 */
export function SharedBugScreen({
  species,
  code,
  onOpenApp,
}: {
  species: Species | null;
  code: string;
  onOpenApp: () => void;
}) {
  const t = useT();
  const language = useLanguageStore((state) => state.language);
  const localized = species ? localizeSpecies(language, species) : null;

  if (!localized) {
    return (
      <Screen padBottom={false} contentStyle={styles.page}>
        <View style={styles.brandRow}>
          <BrandMark size={36} />
          <Wordmark compact />
        </View>
        <View style={styles.notFound}>
          <View style={styles.notFoundIcon}>
            <Ionicons name="leaf-outline" size={30} color={colors.muted} />
          </View>
          <Text style={type.label}>{t('JAGATUD LEID')}</Text>
          <Text style={styles.notFoundTitle}>{t('Seda liiki ei leitud')}</Text>
          <Text style={styles.notFoundBody}>
            {t('Koodiga „{code}” liiki praeguses kogus ei ole. Võib-olla on see kleeps vana või on liik kataloogist eemaldatud.', { code })}
          </Text>
          <Button label={t('Ava Mummud')} onPress={onOpenApp} iconRight="arrow-forward" />
        </View>
      </Screen>
    );
  }

  species = localized;
  const status = statusColors[species.status];

  return (
    <Screen padBottom={false} contentStyle={styles.page}>
      <View style={styles.brandRow}>
        <BrandMark size={36} />
        <Wordmark compact />
      </View>

      <Text style={type.label}>{t('JAGATUD LEID · {code}', { code: species.code })}</Text>

      <View style={[styles.hero, { backgroundColor: species.paper }]}>
        <View style={styles.heroGlow} />
        <View style={styles.heroTop}>
          <Text style={styles.heroNumber}>{t('KLEEPS NO. {n}', { n: species.number })}</Text>
          <View style={[styles.statusPill, { backgroundColor: status.soft }]}>
            <View style={[styles.statusDot, { backgroundColor: status.color }]} />
            <Text style={[styles.statusText, { color: status.color }]}>
              {status.short} · {t(status.label)}
            </Text>
          </View>
        </View>

        <View style={styles.heroArt}>
          <SpeciesVisual species={species} title={species.name} />
        </View>

        <Text style={styles.heroTitle}>{species.name}</Text>
        <Text style={styles.heroLatin}>{species.latin}</Text>
        <View style={styles.heroMeta}>
          <Badge label={t(species.group)} color={colors.forest} background={colors.sageLight} dot />
          <View style={styles.heroLocation}>
            <Ionicons name="location-outline" size={13} color={colors.inkSoft} />
            <Text style={styles.heroLocationText}>{species.location.county}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.tagline}>{species.tagline}</Text>
      <Text style={styles.summary}>{species.summary}</Text>

      <View style={styles.section}>
        <Text style={type.label}>{t('LUGU')}</Text>
        {species.about.map((paragraph) => (
          <Text key={paragraph} style={styles.body}>
            {paragraph}
          </Text>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={type.label}>{t('MIKS TEDA VÄHE ON?')}</Text>
        <Text style={styles.body}>{species.why}</Text>
      </View>

      <View style={[styles.factCard, { backgroundColor: status.soft }]}>
        <View style={styles.factIcon}>
          <Ionicons name="sparkles-outline" size={17} color={status.color} />
        </View>
        <View style={styles.flex}>
          <Text style={[styles.factKicker, { color: status.color }]}>{t('TEAD, ET…')}</Text>
          <Text style={styles.factText}>{species.fact}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={type.label}>{t('KUIDAS AIDATA')}</Text>
        {species.help.map((item) => (
          <View key={item} style={styles.helpRow}>
            <Ionicons name="checkmark-circle-outline" size={17} color={colors.forest} />
            <Text style={styles.helpText}>{item}</Text>
          </View>
        ))}
      </View>

      <Divider style={styles.divider} />

      <Text style={styles.openHint}>
        {t('See on jagatud liigikaart. Ava Mummud, et oma kogu näha ja see liik skaneerida.')}
      </Text>
      <Button label={t('Ava Mummud')} onPress={onOpenApp} iconRight="arrow-forward" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 36,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 28,
  },
  hero: {
    borderRadius: radius.lg,
    padding: 18,
    marginTop: 12,
    overflow: 'hidden',
    ...shadowSoft,
  },
  heroGlow: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(255,255,255,0.24)',
    top: -80,
    right: -80,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  heroNumber: {
    fontFamily: fonts.medium,
    fontSize: 9,
    letterSpacing: 1.5,
    color: colors.inkSoft,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  statusText: {
    fontFamily: fonts.semibold,
    fontSize: 9,
    letterSpacing: 0.5,
  },
  heroArt: {
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  heroTitle: {
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 38,
    color: colors.ink,
  },
  heroLatin: {
    fontFamily: fonts.displayItalic,
    fontSize: 17,
    color: colors.inkSoft,
    marginTop: 2,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
  },
  heroLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heroLocationText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.inkSoft,
  },
  tagline: {
    fontFamily: fonts.displayItalic,
    fontSize: 24,
    lineHeight: 31,
    color: colors.ink,
    marginTop: 26,
  },
  summary: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 25,
    color: colors.inkSoft,
    marginTop: 12,
  },
  section: {
    marginTop: 28,
    gap: 11,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 24,
    color: colors.inkSoft,
  },
  factCard: {
    flexDirection: 'row',
    gap: 12,
    borderRadius: radius.md,
    padding: 16,
    marginTop: 24,
  },
  factIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  factKicker: {
    fontFamily: fonts.semibold,
    fontSize: 9,
    letterSpacing: 1.4,
    marginBottom: 5,
  },
  factText: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: colors.ink,
  },
  helpRow: {
    flexDirection: 'row',
    gap: 9,
    alignItems: 'flex-start',
  },
  helpText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: colors.inkSoft,
  },
  divider: {
    marginVertical: 28,
  },
  openHint: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 20,
    color: colors.muted,
    marginBottom: 14,
  },
  notFound: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 80,
  },
  notFoundIcon: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.paperSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  notFoundTitle: {
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 40,
    color: colors.ink,
    marginTop: 8,
  },
  notFoundBody: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 23,
    color: colors.inkSoft,
    marginTop: 12,
    marginBottom: 22,
  },
});
