import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Circle, Path } from 'react-native-svg';
import { BrandMark, Wordmark } from '../components/Brand';
import { BugArt } from '../bar/components/BugArt';
import { SpeciesVisual } from '../components/SpeciesVisual';
import { SpeciesMiniArt } from '../components/SpeciesCard';
import {
  Badge,
  Button,
  FadeIn,
  ProgressBar,
  ProgressRing,
  Screen,
  SectionTitle,
} from '../components/UI';
import { ESTONIA_PATH, projectGeo } from '../data/estoniaMap';
import { useAuthStore } from '../lib/authStore';
import { useT } from '../i18n';
import { useLanguageStore } from '../lib/languageStore';
import { useGameStore } from '../bar/game/store';
import { FIELD_BUG_IDS } from '../bar/game/types';
import {
  factForToday,
  formatDate,
  greetingForHour,
  initials,
  useCollectionSummary,
} from '../lib/useCollectionSummary';
import { colors, fonts, radius, shadow, shadowSoft, statusColors, type } from '../theme';
import type { TabScreenNavigation } from '../navigation/types';

export function HomeScreen() {
  const navigation = useNavigation<TabScreenNavigation>();
  const user = useAuthStore((state) => state.user);
  const authStatus = useAuthStore((state) => state.status);
  const isGuest = authStatus === 'guest';
  const summary = useCollectionSummary();
  const t = useT();
  const language = useLanguageStore((state) => state.language);
  const items = summary.items;
  const vipsInBar = useGameStore((state) => state.fieldCollected.length);
  const todayFact = factForToday(summary.items);
  const factSpecies = todayFact.species;
  const fact = todayFact.fact;
  const firstName = user?.name?.split(' ')[0] ?? (isGuest ? t('külaline') : 'uurija');
  const status = factSpecies ? statusColors[factSpecies.status] : null;

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <BrandMark size={38} />
          <Wordmark />
        </View>
        <Pressable
          onPress={() => navigation.navigate('Profile')}
          accessibilityRole="button"
          accessibilityLabel={t('Ava profiil')}
          style={({ pressed }) => [styles.avatar, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.avatarText}>{initials(user?.name ?? 'M M')}</Text>
        </Pressable>
      </View>

      {isGuest ? (
        <View style={styles.guestNotice}>
          <Ionicons name="eye-outline" size={14} color={colors.forest} />
          <Text style={styles.guestNoticeText}>
            {t('Külalisvaade — edenemine ei salvestu.')}
          </Text>
        </View>
      ) : null}

      <FadeIn>
        <Text style={styles.greeting}>
          {greetingForHour(new Date().getHours(), language)}, {firstName}.
        </Text>
        <Text style={styles.headline}>
          {t('Kuhu kadusid')}{'\n'}
          <Text style={styles.headlineItalic}>{t('mummud?')}</Text>
        </Text>
        <Text style={styles.intro}>
          {t('Sinu taskusuurune looduskogu. Iga kleeps avab ühe loo ja viib sind Eesti putukate jälile.')}
        </Text>
      </FadeIn>

      <FadeIn delay={80}>
        <View style={styles.progressCard}>
          <View style={styles.progressRingWrap}>
            <View style={styles.decorRing} />
            <ProgressRing
              value={summary.count}
              total={summary.total}
              size={94}
              dark
              color={colors.gold}
              track="rgba(255,255,255,.15)"
              label={`${summary.count}/${summary.total}`}
              caption={t('kogutud')}
            />
          </View>
          <View style={styles.progressBody}>
            <Text style={styles.progressKicker}>{t('SINU KOGU')}</Text>
            <Text style={styles.progressTitle}>
              {summary.count === 0
                ? t('Esimene mumm ootab.')
                : summary.count === summary.total
                  ? t('Kõik liigid koos!')
                  : t('{n} leitud, {m} ootel.', { n: summary.count, m: summary.missing.length })}
            </Text>
            <ProgressBar
              value={summary.count}
              total={summary.total}
              color={colors.gold}
              track="rgba(255,255,255,.14)"
              height={5}
            />
            <View style={styles.progressMeta}>
              <Text style={styles.progressMetaText}>
                {t('{n} leidu', { n: summary.scans.length })}
              </Text>
              <Pressable
                onPress={() => navigation.navigate('Collection')}
                accessibilityRole="link"
                accessibilityLabel={t('Ava kogu')}
                style={styles.progressLink}
              >
                <Text style={styles.progressLinkText}>{t('Ava kogu')}</Text>
                <Ionicons name="arrow-forward" size={13} color={colors.gold} />
              </Pressable>
            </View>
          </View>
        </View>
        <Button
          label={t('Skaneeri kleeps')}
          icon="scan-outline"
          onPress={() => navigation.navigate('Scan')}
          style={styles.scanButton}
        />

        <Pressable
          onPress={() => navigation.navigate('Bar')}
          accessibilityRole="button"
          accessibilityLabel={t('Ava Bug Snack Bar')}
          style={({ pressed }) => [styles.barCard, pressed && styles.pressed]}
        >
          <View style={styles.barCopy}>
            <View style={styles.barTop}>
              <View style={styles.barBadge}>
                <Ionicons name="restaurant" size={10} color={colors.gold} />
                <Text style={styles.barBadgeText}>BUG SNACK BAR</Text>
              </View>
              <Ionicons name="arrow-forward" size={16} color={colors.forest} />
            </View>
            <Text style={styles.barTitle}>{t('Kogutud mummud on näljased.')}</Text>
            <Text style={styles.barBody}>
              {t('Serveeri oma leitud liikidele nende lemmiktoite. Iga kogutud liik tuleb baari VIP-kliendina, toob boonuspuru ja parandab müsteeriumikliendi võimalusi.')}
            </Text>
            <View style={styles.barLink}>
              <Text style={styles.barLinkText}>
                {vipsInBar > 0
                  ? `${
                      vipsInBar === 1 ? t('{n}/7 VIP-klient ootab', { n: vipsInBar }) : t('{n}/7 VIP-klienti ootavad', { n: vipsInBar })
                    }`
                  : t('Ava baar ja kohtu püsikliendiga')}
              </Text>
              <View style={styles.barLinkDot} />
            </View>
          </View>
          <View style={styles.barArt} pointerEvents="none">
            <View style={styles.barTokenBack}>
              <BugArt id="mustlaik-apollo" size={82} />
            </View>
            <View style={styles.barTokenFront}>
              <BugArt id="caterpillar" size={68} />
            </View>
            <View style={styles.barCrumb}>
              <Text style={styles.barCrumbText}>{t('PURU')}</Text>
              <Ionicons name="sparkles" size={13} color={colors.forest} />
            </View>
          </View>
        </Pressable>
      </FadeIn>

      {summary.next ? (
        <FadeIn delay={150}>
          <SectionTitle kicker={t('JÄRGMINE SIHT')} title={t('Üks mumm on veel kadunud')} />
          <Pressable
            onPress={() => navigation.navigate('Species', { id: summary.next!.id })}
            accessibilityRole="button"
            accessibilityLabel={t('Ava {name}', { name: summary.next.name })}
            style={({ pressed }) => [styles.nextCard, pressed && styles.pressed]}
          >
            <View
              style={[
                styles.nextArt,
                { backgroundColor: summary.next.paper },
              ]}
            >
              <View style={styles.nextArtInner}>
                <SpeciesVisual
                  species={summary.next}
                  title={summary.next.name}
                />
              </View>
              <View style={styles.nextArtBadge}>
                <Ionicons name="lock-closed" size={10} color={colors.card} />
              </View>
            </View>
            <View style={styles.nextBody}>
              <Badge
                label={`${statusColors[summary.next.status].short} · ${t(statusColors[summary.next.status].label)}`}
                color={statusColors[summary.next.status].color}
                background={statusColors[summary.next.status].soft}
                dot
              />
              <Text style={styles.nextName}>{summary.next.name}</Text>
              <Text style={styles.nextLatin}>{summary.next.latin}</Text>
              <Text style={styles.nextHint}>
                {t('Leia kleeps koodiga {code}', { code: summary.next.code })}
              </Text>
            </View>
            <View style={styles.nextArrow}>
              <Ionicons name="arrow-forward" size={17} color={colors.forest} />
            </View>
          </Pressable>
        </FadeIn>
      ) : (
        <FadeIn delay={150}>
          <View style={styles.completeCard}>
            <BrandMark size={44} variant="cream" />
            <Text style={styles.completeTitle}>{t('Kogu on täis!')}</Text>
            <Text style={styles.completeBody}>
              {t('Kõik {n} liiki on sinu kogus. Ava kaart ja vaata, kust neid otsida.', { n: items.length })}
            </Text>
          </View>
        </FadeIn>
      )}

      {summary.lastSpecies && summary.lastScan ? (
        <FadeIn delay={210}>
          <SectionTitle
            kicker={t('VIIMANE LEID')}
            title={t('Värskeim leid kogus')}
            action={
              <Pressable
                onPress={() => navigation.navigate('Collection')}
                accessibilityRole="link"
                style={styles.smallLink}
              >
                <Text style={styles.smallLinkText}>{t('Kogu')}</Text>
                <Ionicons name="arrow-forward" size={12} color={colors.forest} />
              </Pressable>
            }
          />
          <Pressable
            onPress={() =>
              navigation.navigate('Species', { id: summary.lastSpecies!.id })
            }
            accessibilityRole="button"
            accessibilityLabel={t('Ava {name}', { name: summary.lastSpecies.name })}
            style={({ pressed }) => [styles.lastCard, pressed && styles.pressed]}
          >
            <SpeciesMiniArt species={summary.lastSpecies} size={72} />
            <View style={styles.lastBody}>
              <Text style={styles.lastName}>{summary.lastSpecies.name}</Text>
              <Text style={styles.lastMeta}>
                {summary.lastSpecies.location.county} · {formatDate(summary.lastScan.timestamp, language)}
              </Text>
              <View style={styles.lastTag}>
                <View style={styles.lastTagDot} />
                <Text style={styles.lastTagText}>{t(summary.lastSpecies.group)}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
        </FadeIn>
      ) : null}

      {factSpecies && status ? (
        <FadeIn delay={260}>
          <SectionTitle kicker={t('PÄEVA FAKT')} title={t('Väike lugu loodusest')} />
          <View style={[styles.factCard, { backgroundColor: status.soft }]}>
            <Text style={[styles.quote, { color: status.color }]}>“</Text>
            <Text style={styles.factText}>{fact}</Text>
            <View style={styles.factByRow}>
              <View style={[styles.factDot, { backgroundColor: status.color }]} />
              <Text style={[styles.factBy, { color: status.color }]}>
                {factSpecies.name} · {factSpecies.latin}
              </Text>
            </View>
          </View>
        </FadeIn>
      ) : null}

      <FadeIn delay={310}>
        <SectionTitle kicker={t('LEIUALAD')} title={t('Kus neid veel kohtab?')} />
        <Pressable
          onPress={() => navigation.navigate('Map')}
          accessibilityRole="button"
          accessibilityLabel={t('Ava leiualade kaart')}
          style={({ pressed }) => [styles.mapCard, pressed && styles.pressed]}
        >
          <View style={styles.mapCopy}>
            <Text style={styles.mapTitle}>{t('{n} üldistatud leiuala üle Eesti.', { n: items.length })}</Text>
            <Text style={styles.mapBody}>
              {t('Saared, puisniidud, sood ja jõed — vaata, kuhu iga liik kuulub.')}
            </Text>
            <View style={styles.mapLink}>
              <Text style={styles.mapLinkText}>{t('Ava kaart')}</Text>
              <Ionicons name="arrow-forward" size={14} color={colors.forest} />
            </View>
          </View>
          <MiniMap />
        </Pressable>
      </FadeIn>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {t('{n} liiki · {m} kategooriat · Eesti punane nimestik', { n: items.length, m: new Set(items.map((item) => item.group)).size })}
        </Text>
        <Text style={styles.footerFine}>{t('Asukohad on üldistatud.')}</Text>
      </View>
    </Screen>
  );
}

function MiniMap() {
  const pins = [
    projectGeo(58.42, 22.55),
    projectGeo(58.44, 25.1),
    projectGeo(59.5, 25.9),
  ];
  return (
    <View style={styles.miniMap}>
      <Svg viewBox="0 0 400 300" width="100%" height="100%">
        <Path d={ESTONIA_PATH} fill={colors.sageLight} stroke={colors.forestMuted} strokeWidth={2} />
        {pins.map((pin, index) => (
          <Circle
            key={index}
            cx={pin.x}
            cy={pin.y}
            r={7}
            fill={index === 1 ? colors.red : colors.forest}
            stroke={colors.card}
            strokeWidth={3}
          />
        ))}
      </Svg>
      <View style={styles.miniMapCompass}>
        <Text style={styles.miniMapCompassText}>N</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 8,
  },
  guestNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 10,
    marginBottom: 4,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radius.md,
    backgroundColor: colors.sageLight,
    borderWidth: 1,
    borderColor: 'rgba(63,122,78,.2)',
  },
  guestNoticeText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 10.5,
    color: colors.forest,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 5,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.card,
    ...shadowSoft,
  },
  avatarText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.card,
    letterSpacing: 0.4,
  },
  greeting: {
    fontFamily: fonts.medium,
    fontSize: 11,
    letterSpacing: 0.9,
    color: colors.muted,
    textTransform: 'uppercase',
    marginTop: 24,
  },
  headline: {
    fontFamily: fonts.display,
    fontSize: 38,
    lineHeight: 38,
    letterSpacing: -1.5,
    color: colors.ink,
    marginTop: 7,
  },
  headlineItalic: {
    fontFamily: fonts.displayItalic,
    color: colors.red,
  },
  intro: {
    ...type.body,
    fontSize: 13.5,
    lineHeight: 20,
    maxWidth: 330,
    marginTop: 11,
  },
  progressCard: {
    marginTop: 22,
    backgroundColor: colors.forest,
    borderRadius: radius.lg,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    overflow: 'hidden',
    ...shadow,
  },
  progressRingWrap: {
    width: 108,
    alignItems: 'center',
    justifyContent: 'center',
  },
  decorRing: {
    position: 'absolute',
    width: 124,
    height: 124,
    borderRadius: 62,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,.1)',
  },
  progressBody: {
    flex: 1,
  },
  progressKicker: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 1.5,
    color: colors.sage,
  },
  progressTitle: {
    fontFamily: fonts.display,
    fontSize: 19,
    lineHeight: 22,
    letterSpacing: -0.5,
    color: colors.card,
    marginTop: 3,
  },
  progressMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  progressMetaText: {
    fontFamily: fonts.medium,
    fontSize: 9,
    color: 'rgba(255,253,248,.55)',
  },
  progressLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  progressLinkText: {
    fontFamily: fonts.semibold,
    fontSize: 9,
    color: colors.gold,
  },
  scanButton: {
    marginTop: 12,
  },
  barCard: {
    marginTop: 10,
    backgroundColor: colors.amberSoft,
    borderRadius: radius.lg,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'stretch',
    overflow: 'hidden',
    minHeight: 168,
    borderWidth: 1,
    borderColor: 'rgba(30, 58, 42, 0.12)',
    ...shadowSoft,
  },
  barCopy: {
    flex: 1,
    paddingRight: 6,
  },
  barTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  barBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.forest,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  barBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 7.5,
    letterSpacing: 0.9,
    color: colors.gold,
  },
  barTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 25,
    letterSpacing: -0.6,
    color: colors.forest,
    marginTop: 10,
    maxWidth: 245,
  },
  barBody: {
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 16,
    color: colors.inkSoft,
    marginTop: 6,
    maxWidth: 252,
  },
  barLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  barLinkText: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    color: colors.redDeep,
  },
  barLinkDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.redDeep,
  },
  barArt: {
    width: 108,
    minHeight: 136,
    alignSelf: 'stretch',
  },
  barTokenBack: {
    position: 'absolute',
    width: 76,
    height: 76,
    borderRadius: 38,
    right: 0,
    top: 2,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: 'rgba(30, 58, 42, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '8deg' }],
    ...shadowSoft,
  },
  barTokenFront: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderRadius: 35,
    left: 0,
    bottom: 2,
    backgroundColor: colors.paperSoft,
    borderWidth: 1,
    borderColor: 'rgba(30, 58, 42, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-7deg' }],
    ...shadowSoft,
  },
  barCrumb: {
    position: 'absolute',
    right: -4,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.forest,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  barCrumbText: {
    fontFamily: fonts.bold,
    fontSize: 7,
    letterSpacing: 1,
    color: colors.gold,
  },
  nextCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 13,
    ...shadowSoft,
  },
  nextArt: {
    width: 94,
    height: 112,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  nextArtInner: {
    width: '115%',
    height: '115%',
    opacity: 0.22,
  },
  nextArtBadge: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBody: {
    flex: 1,
    alignItems: 'flex-start',
  },
  nextName: {
    fontFamily: fonts.display,
    fontSize: 20,
    lineHeight: 22,
    letterSpacing: -0.5,
    color: colors.ink,
    marginTop: 7,
  },
  nextLatin: {
    fontFamily: fonts.displayItalic,
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 1,
  },
  nextHint: {
    fontFamily: fonts.medium,
    fontSize: 9,
    color: colors.muted,
    marginTop: 6,
  },
  nextArrow: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.paperSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeCard: {
    marginTop: 24,
    backgroundColor: colors.forest,
    borderRadius: radius.lg,
    padding: 22,
    alignItems: 'center',
  },
  completeTitle: {
    fontFamily: fonts.display,
    fontSize: 23,
    color: colors.card,
    marginTop: 10,
  },
  completeBody: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 18,
    color: 'rgba(255,253,248,.65)',
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 280,
  },
  lastCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadowSoft,
  },
  lastBody: {
    flex: 1,
  },
  lastName: {
    fontFamily: fonts.display,
    fontSize: 19,
    lineHeight: 21,
    color: colors.ink,
    letterSpacing: -0.4,
  },
  lastMeta: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.muted,
    marginTop: 3,
  },
  lastTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  lastTagDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.moss,
  },
  lastTagText: {
    fontFamily: fonts.medium,
    fontSize: 8.5,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.inkSoft,
  },
  factCard: {
    borderRadius: radius.lg,
    padding: 20,
    minHeight: 148,
    overflow: 'hidden',
  },
  quote: {
    fontFamily: fonts.display,
    fontSize: 50,
    lineHeight: 45,
    opacity: 0.55,
  },
  factText: {
    fontFamily: fonts.displayItalic,
    fontSize: 18,
    lineHeight: 25,
    letterSpacing: -0.3,
    color: colors.ink,
    marginTop: -4,
    maxWidth: 340,
  },
  factByRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 13,
  },
  factDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  factBy: {
    fontFamily: fonts.semibold,
    fontSize: 8.5,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  mapCard: {
    backgroundColor: colors.waterSoft,
    borderRadius: radius.lg,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(79,124,120,.14)',
  },
  mapCopy: {
    flex: 1,
    paddingRight: 4,
  },
  mapTitle: {
    fontFamily: fonts.display,
    fontSize: 19,
    lineHeight: 22,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  mapBody: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: colors.inkSoft,
    marginTop: 6,
  },
  mapLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 10,
  },
  mapLinkText: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    color: colors.forest,
  },
  miniMap: {
    width: 128,
    height: 128,
    borderRadius: 18,
    backgroundColor: 'rgba(255,252,245,.55)',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(79,124,120,.15)',
  },
  miniMapCompass: {
    position: 'absolute',
    top: 6,
    right: 8,
  },
  miniMapCompassText: {
    fontFamily: fonts.bold,
    fontSize: 7,
    color: colors.forestMuted,
  },
  smallLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingBottom: 4,
  },
  smallLinkText: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    color: colors.forest,
  },
  footer: {
    alignItems: 'center',
    paddingTop: 28,
    paddingBottom: 4,
  },
  footerText: {
    fontFamily: fonts.medium,
    fontSize: 8.5,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.muted,
    textAlign: 'center',
  },
  footerFine: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    color: colors.mutedLight,
    marginTop: 3,
  },
  pressed: {
    opacity: 0.8,
  },
});
