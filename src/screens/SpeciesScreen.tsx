import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Speech from 'expo-speech';
import { SpeciesVisual } from '../components/SpeciesVisual';
import { MapCanvas } from '../components/MapCanvas';
import {
  BackHeader,
  Badge,
  Button,
  Divider,
  Screen,
} from '../components/UI';
import { statusOrder } from '../data/species';
import { useLocalizedCatalog } from '../lib/useLocalizedSpecies';
import { useT } from '../i18n';
import { useLanguageStore } from '../lib/languageStore';
import { useCollectionSummary, formatDateOn } from '../lib/useCollectionSummary';
import { useToastStore } from '../lib/toastStore';
import {
  colors,
  fonts,
  radius,
  shadow,
  shadowSoft,
  statusColors,
  type,
} from '../theme';
import type { RootNavigation, RootStackParamList } from '../navigation/types';

export function SpeciesScreen() {
  const navigation = useNavigation<RootNavigation>();
  const route = useRoute<RouteProp<RootStackParamList, 'Species'>>();
  const items = useLocalizedCatalog();
  const t = useT();
  const language = useLanguageStore((state) => state.language);
  const species = items.find((item) => item.id === route.params?.id);
  const summary = useCollectionSummary();
  const showToast = useToastStore((state) => state.show);
  const [speaking, setSpeaking] = useState(false);

  const collected = species ? summary.collected.has(species.id) : false;
  const scan = species
    ? summary.scans.find((item) => item.insectId === species.id)
    : undefined;

  useEffect(() => () => {
    Speech.stop();
  }, []);

  const speechText = useMemo(() => {
    if (!species) return '';
    return `${species.name}. ${species.latin}. ${species.summary} ${species.about.join(' ')} ${species.fact}`;
  }, [species]);

  if (!species) {
    return (
      <Screen>
        <BackHeader onBack={() => navigation.goBack()} />
        <Text style={type.displayM}>{t('Liiki ei leitud.')}</Text>
      </Screen>
    );
  }

  const status = statusColors[species.status];

  const toggleSpeech = async () => {
    if (speaking) {
      await Speech.stop();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    Speech.speak(speechText, {
      language: language === 'en' ? 'en-GB' : 'et-EE',
      rate: 0.92,
      onDone: () => setSpeaking(false),
      onStopped: () => setSpeaking(false),
      onError: () => {
        setSpeaking(false);
        showToast(t('Seadmes ei ole eestikeelset häält'), 'error');
      },
    });
  };

  const facts = [
    { icon: 'resize-outline', label: t('Suurus'), value: species.size },
    { icon: 'analytics-outline', label: t('Tiibade siruulatus'), value: species.wingspan },
    { icon: 'sunny-outline', label: t('Aktiivne'), value: species.active },
    { icon: 'restaurant-outline', label: t('Toit'), value: species.food },
  ] as const;

  return (
    <Screen contentStyle={styles.content} padBottom>
      <BackHeader
        onBack={() => navigation.goBack()}
        title={species.name}
        right={
          <Pressable
            onPress={toggleSpeech}
            accessibilityRole="button"
            accessibilityLabel={t(speaking ? 'Peata lugemine' : 'Loe liigi kirjeldus ette')}
            style={[styles.speechButton, speaking && styles.speechButtonActive]}
          >
            <Ionicons
              name={speaking ? 'stop' : 'volume-medium-outline'}
              size={17}
              color={speaking ? colors.card : colors.ink}
            />
          </Pressable>
        }
      />

      <View style={[styles.hero, { backgroundColor: species.paper }]}>
        <View style={styles.heroCircleOne} />
        <View style={styles.heroCircleTwo} />
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroNo}>{t('KLEEPS NO. {n}', { n: species.number })}</Text>
            <Text style={styles.heroGroup}>{t(species.group)}</Text>
          </View>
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

        <View style={styles.heroCopy}>
          <Text style={styles.heroTitle}>{species.name}</Text>
          <Text style={styles.heroLatin}>{species.latin}</Text>
          <View style={styles.heroMeta}>
            <Badge
              label={t(collected ? 'Kogus' : 'Veel leidmata')}
              color={collected ? colors.forest : colors.muted}
              background={collected ? colors.sageLight : colors.paperSoft}
              dot
            />
            <View style={styles.heroLocation}>
              <Ionicons name="location-outline" size={12} color={colors.inkSoft} />
              <Text style={styles.heroLocationText}>{species.location.county}</Text>
            </View>
          </View>
        </View>
      </View>

      {!collected ? (
        <View style={styles.lockedBanner}>
          <View style={styles.lockedIcon}>
            <Ionicons name="lock-closed" size={15} color={colors.forest} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.lockedTitle}>{t('See liik on veel leidmata')}</Text>
            <Text style={styles.lockedBody}>
              {t('Skaneeri kleeps koodiga {code}, et liik oma kogusse lisada.', { code: species.code })}
            </Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('Tabs', { screen: 'Scan' })}
            accessibilityRole="button"
            accessibilityLabel={t('Ava skanner')}
            style={styles.lockedCta}
          >
            <Ionicons name="scan-outline" size={14} color={colors.card} />
          </Pressable>
        </View>
      ) : null}

      <Text style={styles.tagline}>{species.tagline}</Text>
      <Text style={styles.summary}>{species.summary}</Text>

      <View style={styles.actionRow}>
        <Button
          label={t(speaking ? 'Peata lugemine' : 'Loe ette')}
          onPress={toggleSpeech}
          variant="secondary"
          icon={speaking ? 'stop' : 'volume-medium-outline'}
          style={styles.actionButton}
        />
        <Button
          label={t('Vaata kaardil')}
          onPress={() =>
            navigation.navigate('Tabs', {
              screen: 'Map',
              params: { focusId: species.id },
            })
          }
          variant="dark"
          icon="map-outline"
          style={styles.actionButton}
        />
      </View>

      {collected && scan ? (
        <View style={styles.caughtInfo}>
          <Ionicons name="checkmark-circle" size={15} color={colors.forest} />
          <Text style={styles.caughtInfoText}>
            {t('Leitud {date}', { date: formatDateOn(scan.timestamp, language) })}
          </Text>
        </View>
      ) : null}

      <View style={styles.factGrid}>
        {facts.map((fact) => (
          <View key={fact.label} style={styles.factCell}>
            <View style={styles.factIcon}>
              <Ionicons name={fact.icon} size={15} color={colors.forest} />
            </View>
            <Text style={styles.factLabel}>{fact.label}</Text>
            <Text style={styles.factValue}>{fact.value}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={type.label}>{t('LUGU')}</Text>
        <Text style={styles.sectionTitle}>{t('Kes see mumm on?')}</Text>
        {species.about.map((paragraph) => (
          <Text key={paragraph.slice(0, 28)} style={styles.paragraph}>
            {paragraph}
          </Text>
        ))}
      </View>

      <View style={[styles.whyCard, { backgroundColor: status.soft }]}>
        <Text style={[styles.whyKicker, { color: status.color }]}>{t('MIKS TEDA VÄHE ON?')}</Text>
        <Text style={styles.whyText}>{species.why}</Text>
      </View>

      <View style={styles.section}>
        <Text style={type.label}>{t('AITA KAASA')}</Text>
        <Text style={styles.sectionTitle}>{t('Kuidas teda hoida?')}</Text>
        <View style={styles.helpList}>
          {species.help.map((item, index) => (
            <View key={item.slice(0, 22)} style={styles.helpRow}>
              <View style={styles.helpNumber}>
                <Text style={styles.helpNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.helpText}>{item}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.factCard}>
        <View style={styles.factCardTop}>
          <Ionicons name="sparkles" size={15} color={colors.gold} />
          <Text style={styles.factCardKicker}>{t('KAS TEADSID?')}</Text>
        </View>
        <Text style={styles.factCardText}>{species.fact}</Text>
        <View style={styles.factCardFoot}>
          <BrandStripe />
          <Text style={styles.factCardSpecies}>{species.latin}</Text>
        </View>
      </View>

      <View style={styles.locationCard}>
        <View style={styles.locationHead}>
          <View>
            <Text style={type.label}>{t('LEIUALA')}</Text>
            <Text style={styles.locationTitle}>{species.location.label}</Text>
            <Text style={styles.locationCounty}>
              {t('{county} · {r} km ümbrus', { county: species.location.county, r: species.location.radiusKm })}
            </Text>
          </View>
          <Ionicons name="location" size={19} color={colors.red} />
        </View>
        <View
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={styles.mapThumb}
          pointerEvents="none"
        >
          <MapCanvas
            species={[species]}
            collectedIds={collected ? [species.id] : []}
            selectedId={species.id}
            onSelect={() => undefined}
            userLocation={null}
          />
        </View>
        <Text style={styles.locationNote}>
          {t('Asukoht on üldistatud, et kaitsta liigi täpseid elupaiku. Täpseid leiukohti ei avalikustata.')}
        </Text>
      </View>

      <View style={styles.bottomNav}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          style={styles.backToList}
        >
          <Ionicons name="arrow-back" size={15} color={colors.forest} />
          <Text style={styles.backToListText}>{t('Tagasi kogusse')}</Text>
        </Pressable>
        <Text style={styles.redListNote}>
          {t('Eesti punase nimestiku staatus: {n}/4', { n: statusOrder.indexOf(species.status) + 1 })}
        </Text>
      </View>
    </Screen>
  );
}

function BrandStripe() {
  return (
    <View style={styles.brandStripe}>
      <View style={[styles.brandStripeBar, { backgroundColor: colors.gold }]} />
      <View style={[styles.brandStripeBar, { backgroundColor: colors.red }]} />
      <View style={[styles.brandStripeBar, { backgroundColor: colors.sage }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    paddingTop: 6,
  },
  speechButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speechButtonActive: {
    backgroundColor: colors.forest,
    borderColor: colors.forest,
  },
  hero: {
    borderRadius: radius.xl,
    padding: 17,
    overflow: 'hidden',
    ...shadow,
  },
  heroCircleOne: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 1,
    borderColor: 'rgba(23,39,29,.09)',
    top: 36,
    right: -80,
  },
  heroCircleTwo: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 1,
    borderColor: 'rgba(23,39,29,.07)',
    bottom: 26,
    left: -56,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroNo: {
    fontFamily: fonts.semibold,
    fontSize: 8,
    letterSpacing: 1.3,
    color: colors.inkSoft,
  },
  heroGroup: {
    fontFamily: fonts.medium,
    fontSize: 8.5,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.muted,
    marginTop: 3,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 5,
    maxWidth: '60%',
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  statusText: {
    fontFamily: fonts.bold,
    fontSize: 7.5,
    letterSpacing: 0.45,
    textTransform: 'uppercase',
    flexShrink: 1,
  },
  heroArt: {
    width: '100%',
    aspectRatio: 1.06,
    paddingHorizontal: 8,
  },
  heroCopy: {
    marginTop: -4,
  },
  heroTitle: {
    fontFamily: fonts.display,
    fontSize: 38,
    lineHeight: 40,
    letterSpacing: -1.4,
    color: colors.ink,
  },
  heroLatin: {
    fontFamily: fonts.displayItalic,
    fontSize: 16,
    color: colors.inkSoft,
    marginTop: 3,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 11,
  },
  heroLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heroLocationText: {
    fontFamily: fonts.medium,
    fontSize: 9.5,
    color: colors.inkSoft,
  },
  lockedBanner: {
    marginTop: 14,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  lockedIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.paperSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedTitle: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.ink,
  },
  lockedBody: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: colors.muted,
    marginTop: 2,
  },
  lockedCta: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagline: {
    fontFamily: fonts.displayItalic,
    fontSize: 22,
    lineHeight: 29,
    letterSpacing: -0.4,
    color: colors.ink,
    marginTop: 22,
  },
  summary: {
    ...type.body,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 11,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 18,
  },
  actionButton: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 10,
  },
  caughtInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 11,
  },
  caughtInfoText: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.forest,
  },
  factGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 9,
    marginTop: 21,
  },
  factCell: {
    width: '48.5%',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 12,
  },
  factIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.sageLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  factLabel: {
    fontFamily: fonts.medium,
    fontSize: 8,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: colors.muted,
    marginTop: 8,
  },
  factValue: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    lineHeight: 15,
    color: colors.ink,
    marginTop: 2,
  },
  section: {
    marginTop: 27,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 29,
    letterSpacing: -0.7,
    color: colors.ink,
    marginTop: 4,
    marginBottom: 11,
  },
  paragraph: {
    ...type.body,
    fontSize: 13.5,
    lineHeight: 21,
    marginBottom: 10,
  },
  whyCard: {
    marginTop: 18,
    borderRadius: radius.lg,
    padding: 18,
  },
  whyKicker: {
    fontFamily: fonts.bold,
    fontSize: 8.5,
    letterSpacing: 1.3,
  },
  whyText: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 20,
    color: colors.ink,
    marginTop: 7,
  },
  helpList: {
    gap: 10,
  },
  helpRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  helpNumber: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpNumberText: {
    fontFamily: fonts.bold,
    fontSize: 9,
    color: colors.card,
  },
  helpText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 18.5,
    color: colors.inkSoft,
    paddingTop: 2,
  },
  factCard: {
    marginTop: 24,
    borderRadius: radius.lg,
    backgroundColor: colors.forest,
    padding: 19,
    overflow: 'hidden',
  },
  factCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  factCardKicker: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 1.4,
    color: colors.sage,
  },
  factCardText: {
    fontFamily: fonts.displayItalic,
    fontSize: 20,
    lineHeight: 27,
    letterSpacing: -0.4,
    color: colors.card,
    marginTop: 10,
  },
  factCardFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  brandStripe: {
    flexDirection: 'row',
    gap: 3,
  },
  brandStripeBar: {
    width: 18,
    height: 3,
    borderRadius: 2,
  },
  factCardSpecies: {
    fontFamily: fonts.displayItalic,
    fontSize: 10,
    color: 'rgba(255,253,248,.55)',
  },
  locationCard: {
    marginTop: 24,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 15,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadowSoft,
  },
  locationHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  locationTitle: {
    fontFamily: fonts.display,
    fontSize: 21,
    lineHeight: 24,
    color: colors.ink,
    marginTop: 3,
  },
  locationCounty: {
    fontFamily: fonts.medium,
    fontSize: 9,
    color: colors.muted,
    marginTop: 3,
  },
  mapThumb: {
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  locationNote: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    lineHeight: 14,
    color: colors.muted,
    marginTop: 9,
  },
  bottomNav: {
    alignItems: 'center',
    marginTop: 27,
    gap: 8,
  },
  backToList: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 8,
  },
  backToListText: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.forest,
  },
  redListNote: {
    fontFamily: fonts.body,
    fontSize: 9,
    color: colors.mutedLight,
  },
});
