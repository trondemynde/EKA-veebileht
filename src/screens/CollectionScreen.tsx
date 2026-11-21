import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  Button,
  Chip,
  EmptyState,
  IconButton,
  ModalShell,
  PageHeader,
  ProgressBar,
  Screen,
  Skeleton,
} from '../components/UI';
import { SpeciesCard } from '../components/SpeciesCard';
import { species, type HabitatGroup } from '../data/species';
import { useCollectionSummary } from '../lib/useCollectionSummary';
import { colors, fonts, radius, shadowSoft, type } from '../theme';
import type { TabScreenNavigation } from '../navigation/types';

type CollectionFilter = 'all' | 'collected' | 'missing';
type SortMode = 'number' | 'status' | 'name';

const SORT_LABELS: Record<SortMode, string> = {
  number: 'Numbri järgi',
  status: 'Staatuse järgi',
  name: 'Nime järgi',
};

const HABITATS: { id: HabitatGroup | 'all'; label: string }[] = [
  { id: 'all', label: 'Kõik elupaigad' },
  { id: 'mets', label: 'Mets' },
  { id: 'nõmm', label: 'Nõmm' },
  { id: 'soo', label: 'Sood' },
  { id: 'niit', label: 'Niit' },
  { id: 'vesi', label: 'Vesi' },
  { id: 'park', label: 'Pargid' },
];

const STATUS_ORDER: Record<string, number> = { CR: 0, EN: 1, VU: 2 };

export function CollectionScreen() {
  const navigation = useNavigation<TabScreenNavigation>();
  const summary = useCollectionSummary();
  const [filter, setFilter] = useState<CollectionFilter>('all');
  const [habitat, setHabitat] = useState<HabitatGroup | 'all'>('all');
  const [sort, setSort] = useState<SortMode>('number');
  const [sortOpen, setSortOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const rows = species.filter((item) => {
      const collected = summary.collected.has(item.id);
      if (filter === 'collected' && !collected) return false;
      if (filter === 'missing' && collected) return false;
      if (habitat !== 'all' && item.habitatGroup !== habitat) return false;
      if (
        normalized &&
        !`${item.name} ${item.latin} ${item.location.label}`.toLowerCase().includes(normalized)
      ) {
        return false;
      }
      return true;
    });
    return rows.sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name, 'et');
      if (sort === 'status') {
        return (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9);
      }
      return a.number.localeCompare(b.number);
    });
  }, [filter, habitat, query, sort, summary.collected]);

  const loading = summary.status === 'loading' && summary.scans.length === 0;
  const groups = [
    { name: 'Mardikalised', count: 3 },
    { name: 'Liblikad', count: 4 },
    { name: 'Kiililised', count: 1 },
  ];

  return (
    <Screen>
      <PageHeader
        kicker="POKÉDEX · 8 LIIKI"
        title="Sinu kogu"
        subtitle="Iga kleeps avab ühe loo. Kogutud liigid on värvilised, leidmata veel varjus."
        right={
          <IconButton
            name="options-outline"
            onPress={() => setSortOpen(true)}
            label={`Järjesta: ${SORT_LABELS[sort]}`}
          />
        }
      />

      <View style={styles.progressPanel}>
        <View style={styles.progressTop}>
          <View>
            <Text style={type.label}>KOGUMISE EDENEMINE</Text>
            <View style={styles.progressValueRow}>
              <Text style={styles.progressValue}>{summary.count}</Text>
              <Text style={styles.progressTotal}>/ {summary.total}</Text>
            </View>
          </View>
          <View style={styles.categoryList}>
            {groups.map((group) => (
              <View key={group.name} style={styles.categoryRow}>
                <Text style={styles.categoryName}>{group.name}</Text>
                <Text style={styles.categoryCount}>
                  {summary.collectedSpecies.filter((item) => item.group === group.name).length}/
                  {group.count}
                </Text>
              </View>
            ))}
          </View>
        </View>
        <ProgressBar value={summary.count} total={summary.total} height={7} />
        <View style={styles.progressFoot}>
          <Text style={styles.progressFootText}>
            {summary.count === 0
              ? 'Alusta esimese kleepsu skaneerimisest.'
              : summary.count === summary.total
                ? 'Kõik liigid on koos. Tubli!' 
                : `Veel ${summary.missing.length} liiki ootab avastamist.`}
          </Text>
          <Pressable
            onPress={() => navigation.navigate('Game')}
            accessibilityRole="button"
            accessibilityLabel="Ava välitöö"
            style={styles.huntLink}
          >
            <Ionicons name="compass-outline" size={13} color={colors.forest} />
            <Text style={styles.huntLinkText}>Välitöö</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Scan')}
            accessibilityRole="button"
            accessibilityLabel="Skaneeri uus kleeps"
            style={styles.scanLink}
          >
            <Ionicons name="scan-outline" size={13} color={colors.red} />
            <Text style={styles.scanLinkText}>Skaneeri</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={17} color={colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Otsi liiki nime või leiuala järgi…"
          placeholderTextColor={colors.mutedLight}
          style={styles.searchInput}
          accessibilityLabel="Otsi liiki"
          returnKeyType="search"
          autoCorrect={false}
        />
        {query ? (
          <Pressable
            onPress={() => setQuery('')}
            accessibilityRole="button"
            accessibilityLabel="Tühjenda otsing"
            hitSlop={8}
          >
            <Ionicons name="close-circle" size={17} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.filterRow}>
        {(
          [
            ['all', 'Kõik', summary.total],
            ['collected', 'Kogutud', summary.count],
            ['missing', 'Kogumata', summary.missing.length],
          ] as [CollectionFilter, string, number][]
        ).map(([id, label, count]) => (
          <Chip
            key={id}
            label={label}
            count={count}
            active={filter === id}
            onPress={() => setFilter(id)}
          />
        ))}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.habitatRow}
      >
        {HABITATS.map((item) => (
          <Chip
            key={item.id}
            label={item.label}
            active={habitat === item.id}
            onPress={() => setHabitat(item.id)}
          />
        ))}
      </ScrollView>

      <View style={styles.resultsHead}>
        <Text style={styles.resultsText}>
          {filtered.length} {filtered.length === 1 ? 'liik' : 'liiki'}
        </Text>
        <Pressable
          onPress={() => setSortOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`Järjesta: ${SORT_LABELS[sort]}`}
          style={styles.sortButton}
        >
          <Ionicons name="swap-vertical" size={13} color={colors.inkSoft} />
          <Text style={styles.sortText}>{SORT_LABELS[sort]}</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.grid}>
          {[0, 1, 2, 3].map((index) => (
            <View key={index} style={styles.skeletonWrap}>
              <Skeleton height={220} />
            </View>
          ))}
        </View>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="leaf-outline"
          title="Siin on veel tühi"
          body="Muuda filtrit või otsi teist liiki. Iga kleeps toob sind ühe loo võrra lähemale."
          action={
            <Button
              label="Näita kõiki"
              onPress={() => {
                setFilter('all');
                setHabitat('all');
                setQuery('');
              }}
              variant="secondary"
            />
          }
        />
      ) : (
        <View style={styles.grid}>
          {filtered.map((item) => (
            <SpeciesCard
              key={item.id}
              species={item}
              locked={!summary.collected.has(item.id)}
              onPress={() => navigation.navigate('Species', { id: item.id })}
              style={styles.card}
            />
          ))}
        </View>
      )}

      <ModalShell visible={sortOpen} onClose={() => setSortOpen(false)}>
        <View style={styles.sortSheetHead}>
          <Text style={styles.sortSheetTitle}>Järjesta kogu</Text>
          <IconButton
            name="close"
            onPress={() => setSortOpen(false)}
            label="Sulge"
            variant="plain"
          />
        </View>
        {(Object.keys(SORT_LABELS) as SortMode[]).map((mode) => (
          <Pressable
            key={mode}
            onPress={() => {
              setSort(mode);
              setSortOpen(false);
            }}
            accessibilityRole="radio"
            accessibilityState={{ checked: sort === mode }}
            style={styles.sortOption}
          >
            <View style={[styles.radio, sort === mode && styles.radioOn]}>
              {sort === mode ? <View style={styles.radioDot} /> : null}
            </View>
            <Text style={styles.sortOptionText}>{SORT_LABELS[mode]}</Text>
          </Pressable>
        ))}
      </ModalShell>
    </Screen>
  );
}

const styles = StyleSheet.create({
  progressPanel: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 17,
    marginBottom: 16,
    ...shadowSoft,
  },
  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 13,
  },
  progressValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 2,
  },
  progressValue: {
    fontFamily: fonts.displayBold,
    fontSize: 39,
    lineHeight: 42,
    color: colors.ink,
    letterSpacing: -1.4,
  },
  progressTotal: {
    fontFamily: fonts.display,
    fontSize: 19,
    color: colors.muted,
    marginLeft: 4,
  },
  categoryList: {
    gap: 3,
    paddingTop: 2,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  categoryName: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    color: colors.muted,
  },
  categoryCount: {
    fontFamily: fonts.semibold,
    fontSize: 9.5,
    color: colors.inkSoft,
  },
  progressFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 9,
  },
  progressFootText: {
    fontFamily: fonts.medium,
    fontSize: 9.5,
    color: colors.muted,
    flex: 1,
  },
  huntLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: 10,
  },
  huntLinkText: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    color: colors.forest,
  },
  scanLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: 10,
  },
  scanLinkText: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    color: colors.red,
  },
  searchBox: {
    height: 48,
    borderRadius: radius.sm,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    gap: 9,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.ink,
    paddingVertical: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  habitatRow: {
    gap: 8,
    paddingTop: 9,
    paddingBottom: 3,
    paddingRight: 20,
  },
  resultsHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 13,
    marginBottom: 10,
  },
  resultsText: {
    fontFamily: fonts.medium,
    fontSize: 10,
    letterSpacing: 0.5,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  sortText: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.inkSoft,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 13,
  },
  card: {
    width: '48.3%',
  },
  skeletonWrap: {
    width: '48.3%',
  },
  sortSheetHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sortSheetTitle: {
    fontFamily: fonts.display,
    fontSize: 23,
    lineHeight: 26,
    color: colors.ink,
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  radio: {
    width: 19,
    height: 19,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: {
    borderColor: colors.forest,
  },
  radioDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.forest,
  },
  sortOptionText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.ink,
  },
});
