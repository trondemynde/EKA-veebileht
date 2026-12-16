import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Location from 'expo-location';
import { MapCanvas } from '../components/MapCanvas';
import { SpeciesMiniArt } from '../components/SpeciesCard';
import {
  Badge,
  Button,
  Chip,
  PageHeader,
  Screen,
  SectionTitle,
} from '../components/UI';
import { isInsideEstonia } from '../data/estoniaMap';
import type { Species } from '../data/species';
import { useT } from '../i18n';
import { useCollectionSummary } from '../lib/useCollectionSummary';
import { useToastStore } from '../lib/toastStore';
import { colors, fonts, radius, shadowSoft, statusColors, type } from '../theme';
import type { TabParamList, TabScreenNavigation } from '../navigation/types';

type MapFilter = 'all' | 'collected' | 'missing';

export function MapScreen() {
  const navigation = useNavigation<TabScreenNavigation>();
  const route = useRoute<RouteProp<TabParamList, 'Map'>>();
  const summary = useCollectionSummary();
  const t = useT();
  const items = summary.items;
  const showToast = useToastStore((state) => state.show);
  const [filter, setFilter] = useState<MapFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(
    route.params?.focusId ?? null
  );
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    if (route.params?.focusId) {
      setSelectedId(route.params.focusId);
    }
  }, [route.params?.focusId]);

  const visible = useMemo(() => {
    return items.filter((item) => {
      if (filter === 'collected') return summary.collected.has(item.id);
      if (filter === 'missing') return !summary.collected.has(item.id);
      return true;
    });
  }, [filter, items, summary.collected]);

  useEffect(() => {
    if (selectedId && !visible.some((item) => item.id === selectedId)) {
      setSelectedId(null);
    }
  }, [selectedId, visible]);

  const selected = selectedId
    ? items.find((item) => item.id === selectedId) ?? null
    : null;
  const selectedCollected = selected ? summary.collected.has(selected.id) : false;
  const selectedStatus = selected ? statusColors[selected.status] : null;

  const findMe = async () => {
    setLocating(true);
    setLocationError(null);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        setLocationError(
          Platform.OS === 'web'
            ? t('Asukoha luba puudub. Luba see brauseri aadressiribal ja proovi uuesti.')
            : t('Asukoha luba puudub. Saad selle lubada seadme seadetes.')
        );
        showToast(t('Asukoha luba puudub'), 'error');
        return;
      }
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const next = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      setUserLocation(next);
      if (!isInsideEstonia(next.latitude, next.longitude)) {
        showToast(t('Asud Eestist väljas'), 'default');
      } else {
        showToast(t('Sinu asukoht on kaardil'), 'success');
      }
    } catch {
      setLocationError(t('Asukohta ei õnnestunud leida. Proovi uuesti.'));
      showToast(t('Asukoht ei ole saadaval'), 'error');
    } finally {
      setLocating(false);
    }
  };

  const openSettings = () => {
    if (Platform.OS === 'web') {
      setLocationError(
        t('Brauseri aadressiriba kaudu saab asukoha loa uuesti lubada. Seejärel proovi uuesti.')
      );
    } else {
      Linking.openSettings();
    }
  };

  return (
    <Screen>
      <PageHeader
        kicker={t('LEIUALADE KAART')}
        title={t('Kus mummud elavad?')}
        subtitle={t('Punktid tähistavad üldistatud leiualasid, mitte täpseid leiukohti. Vali punkt ja ava liigi lugu.')}
        right={
          <Pressable
            onPress={findMe}
            accessibilityRole="button"
            accessibilityLabel={t('Leia minu asukoht')}
            style={({ pressed }) => [
              styles.findMeTop,
              pressed && { opacity: 0.75 },
            ]}
          >
            {locating ? (
              <ActivityIndicator size="small" color={colors.forest} />
            ) : (
              <Ionicons name="locate-outline" size={20} color={colors.forest} />
            )}
          </Pressable>
        }
      />

      <View style={styles.filterRow}>
        <Chip
          label={t('Kõik liigid')}
          count={items.length}
          active={filter === 'all'}
          onPress={() => setFilter('all')}
        />
        <Chip
          label={t('Kogutud')}
          count={summary.count}
          active={filter === 'collected'}
          onPress={() => setFilter('collected')}
        />
        <Chip
          label={t('Kogumata')}
          count={summary.missing.length}
          active={filter === 'missing'}
          onPress={() => setFilter('missing')}
        />
      </View>

      <View style={styles.mapWrap}>
        <MapCanvas
          species={visible}
          collectedIds={summary.ids}
          selectedId={selectedId}
          onSelect={(item) => setSelectedId(item.id)}
          userLocation={userLocation}
        />
        <Pressable
          onPress={findMe}
          accessibilityRole="button"
          accessibilityLabel={t('Leia mind kaardil')}
          style={({ pressed }) => [styles.locateButton, pressed && { opacity: 0.75 }]}
        >
          {locating ? (
            <ActivityIndicator size="small" color={colors.forest} />
          ) : (
            <Ionicons name="locate" size={17} color={colors.forest} />
          )}
          <Text style={styles.locateText}>{t('Leia mind')}</Text>
        </Pressable>
      </View>

      {locationError ? (
        <View style={styles.locationError}>
          <Ionicons name="location-outline" size={18} color={colors.red} />
          <View style={styles.flex}>
            <Text style={styles.locationErrorText}>{locationError}</Text>
            <Pressable
              onPress={openSettings}
              accessibilityRole="button"
              style={styles.settingsLink}
            >
              <Text style={styles.settingsLinkText}>{t('Ava seaded')}</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {userLocation && !isInsideEstonia(userLocation.latitude, userLocation.longitude) ? (
        <View style={styles.outsideBanner}>
          <Ionicons name="navigate-outline" size={16} color={colors.water} />
          <Text style={styles.outsideText}>
            {t('Asud Eestist väljas, seega sinu asukoht jääb kaardil näidatud alast välja.')}
          </Text>
        </View>
      ) : null}

      {selected && selectedStatus ? (
        <View style={styles.previewCard}>
          <View style={styles.previewTop}>
            <SpeciesMiniArt species={selected} size={78} />
            <View style={styles.previewBody}>
              <Badge
                label={
                  selectedCollected
                    ? t('Kogus')
                    : `${selectedStatus.short} · ${t(selectedStatus.label)}`
                }
                color={selectedCollected ? colors.forest : selectedStatus.color}
                background={selectedCollected ? colors.sageLight : selectedStatus.soft}
                dot
              />
              <Text style={styles.previewName}>{selected.name}</Text>
              <Text style={styles.previewLatin}>{selected.latin}</Text>
            </View>
            <Pressable
              onPress={() => setSelectedId(null)}
              accessibilityRole="button"
              accessibilityLabel={t('Sulge leiuala kaart')}
              style={styles.previewClose}
              hitSlop={8}
            >
              <Ionicons name="close" size={17} color={colors.muted} />
            </Pressable>
          </View>
          <View style={styles.previewLocation}>
            <Ionicons name="location-outline" size={14} color={colors.red} />
            <View style={styles.flex}>
              <Text style={styles.previewLocationName}>{selected.location.label}</Text>
              <Text style={styles.previewLocationMeta}>
                {t('{county} · {r} km ümbrus', { county: selected.location.county, r: selected.location.radiusKm })}
              </Text>
            </View>
          </View>
          <Text style={styles.previewNote}>{selected.location.note}</Text>
          <View style={styles.previewActions}>
            <Button
              label={t('Ava liik')}
              onPress={() => navigation.navigate('Species', { id: selected.id })}
              iconRight="arrow-forward"
              style={styles.previewButton}
            />
            <Pressable
              onPress={() => navigation.navigate('Scan')}
              accessibilityRole="button"
              accessibilityLabel={t('Skaneeri kleeps')}
              style={styles.previewScan}
            >
              <Ionicons name="scan-outline" size={19} color={colors.forest} />
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.hintCard}>
          <View style={styles.hintIcon}>
            <Ionicons name="finger-print-outline" size={22} color={colors.forest} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.hintTitle}>{t('Puuduta punkti')}</Text>
            <Text style={styles.hintBody}>
              {t('Iga punkt tähistab üht liiki ja selle üldistatud leiuala. Valikust avaneb eelvaade.')}
            </Text>
          </View>
        </View>
      )}

      <SectionTitle kicker={t('KAARDI SELETUS')} title={t('Üks punkt, üks lugu')} />
      <View style={styles.legendCard}>
        <View style={styles.legendRow}>
          <View style={[styles.legendDot, { backgroundColor: colors.forest }]} />
          <Text style={styles.legendText}>{t('Kogutud liik')}</Text>
          <View style={styles.legendSpacer} />
          <View style={[styles.legendDot, { backgroundColor: colors.mutedLight }]} />
          <Text style={styles.legendText}>{t('Leidmata liik')}</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.legendDot, { backgroundColor: colors.water }]} />
          <Text style={styles.legendText}>{t('Sinu asukoht')}</Text>
          <View style={styles.legendSpacer} />
          <Ionicons name="lock-closed" size={10} color={colors.muted} />
          <Text style={styles.legendText}>{t('Täpseid leiukohti ei näidata')}</Text>
        </View>
        <View style={styles.legendDivider} />
        <View style={styles.statusLegend}>
          {(['CR', 'EN', 'VU', 'LC'] as const).map((status) => (
            <View key={status} style={styles.statusLegendItem}>
              <View
                style={[styles.statusLegendDot, { backgroundColor: statusColors[status].color }]}
              />
              <Text style={styles.statusLegendText}>
                {statusColors[status].short}
              </Text>
            </View>
          ))}
        </View>
        <Text style={styles.legendFine}>
          {t('CR kriitilises seisundis · EN väljasuremisohus · VU ohualtid')}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="information-circle-outline" size={16} color={colors.muted} />
        <Text style={styles.infoText}>
          {t('Leiualad põhinevad avalikel andmetel ja on meelega üldistatud. Rakendus ei salvesta sinu asukoha ajalugu.')}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  findMeTop: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 7,
    marginBottom: 13,
    flexWrap: 'wrap',
  },
  mapWrap: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadowSoft,
  },
  locateButton: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,252,245,.94)',
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadowSoft,
  },
  locateText: {
    fontFamily: fonts.semibold,
    fontSize: 9.5,
    color: colors.forest,
  },
  locationError: {
    flexDirection: 'row',
    gap: 9,
    alignItems: 'flex-start',
    backgroundColor: colors.redSoft,
    borderRadius: radius.md,
    padding: 12,
    marginTop: 11,
  },
  locationErrorText: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: colors.redDeep,
  },
  settingsLink: {
    marginTop: 5,
    alignSelf: 'flex-start',
  },
  settingsLinkText: {
    fontFamily: fonts.semibold,
    fontSize: 9.5,
    color: colors.forest,
    textDecorationLine: 'underline',
  },
  outsideBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.waterSoft,
    borderRadius: radius.md,
    padding: 11,
    marginTop: 11,
  },
  outsideText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 10,
    lineHeight: 14,
    color: colors.water,
  },
  previewCard: {
    marginTop: 13,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    ...shadowSoft,
  },
  previewTop: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  previewBody: {
    flex: 1,
    alignItems: 'flex-start',
  },
  previewName: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 24,
    letterSpacing: -0.5,
    color: colors.ink,
    marginTop: 5,
  },
  previewLatin: {
    fontFamily: fonts.displayItalic,
    fontSize: 11.5,
    color: colors.inkSoft,
    marginTop: 1,
  },
  previewClose: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.paperSoft,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  previewLocation: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    marginTop: 12,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  previewLocationName: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    color: colors.ink,
  },
  previewLocationMeta: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    color: colors.muted,
    marginTop: 1,
  },
  previewNote: {
    fontFamily: fonts.body,
    fontSize: 9,
    lineHeight: 13,
    color: colors.muted,
    marginTop: 7,
  },
  previewActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  previewButton: {
    flex: 1,
    minHeight: 44,
  },
  previewScan: {
    width: 46,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.sageLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: colors.paperSoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 13,
    marginTop: 13,
  },
  hintIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.sageLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintTitle: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.ink,
  },
  hintBody: {
    fontFamily: fonts.body,
    fontSize: 10,
    lineHeight: 14,
    color: colors.muted,
    marginTop: 2,
  },
  legendCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 15,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendText: {
    fontFamily: fonts.medium,
    fontSize: 9.5,
    color: colors.inkSoft,
  },
  legendSpacer: {
    flex: 1,
  },
  legendDivider: {
    height: 1,
    backgroundColor: colors.line,
    marginVertical: 5,
  },
  statusLegend: {
    flexDirection: 'row',
    gap: 13,
    marginTop: 4,
  },
  statusLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusLegendDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  statusLegendText: {
    fontFamily: fonts.semibold,
    fontSize: 8,
    letterSpacing: 0.4,
    color: colors.inkSoft,
  },
  legendFine: {
    fontFamily: fonts.body,
    fontSize: 8,
    color: colors.mutedLight,
    marginTop: 7,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    marginTop: 16,
    paddingHorizontal: 2,
  },
  infoText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 9,
    lineHeight: 13,
    color: colors.muted,
  },
});
