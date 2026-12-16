import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SpeciesVisual } from './SpeciesVisual';
import type { Species } from '../data/species';
import { colors, fonts, radius, shadowSoft, statusColors } from '../theme';
import { useT } from '../i18n';

export function SpeciesCard({
  species,
  locked,
  onPress,
  style,
}: {
  species: Species;
  locked: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const status = statusColors[species.status];
  const t = useT();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        locked
          ? t('Liik number {n}, veel leidmata. Ava kirjeldus.', { n: species.number })
          : t('{name}, {latin}. Kogutud. Ava liik.', { name: species.name, latin: species.latin })
      }
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: locked ? colors.paperDeep : species.paper },
        pressed && styles.cardPressed,
        style,
      ]}
    >
      <View style={styles.cardTop}>
        <Text style={[styles.number, locked && styles.numberLocked]}>NO. {species.number}</Text>
        {!locked ? (
          <View style={[styles.statusPill, { backgroundColor: status.soft }]}>
            <Text style={[styles.statusText, { color: status.color }]}>{species.status}</Text>
          </View>
        ) : (
          <Ionicons name="lock-closed" size={12} color={colors.muted} />
        )}
      </View>

      <View style={styles.art}>
        <View style={[styles.artInner, locked && styles.artLocked]}>
          <SpeciesVisual
            species={species}
            title={locked ? undefined : species.name}
          />
        </View>
        {locked ? (
          <View style={styles.lockedMark}>
            <Text style={styles.question}>?</Text>
          </View>
        ) : (
          <View style={styles.caughtMark}>
            <Ionicons name="checkmark" size={13} color={colors.card} />
          </View>
        )}
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.name} numberOfLines={1}>
          {locked ? t('Veel leidmata') : species.name}
        </Text>
        <Text style={styles.latin} numberOfLines={1}>
          {locked ? t(species.group) : species.latin}
        </Text>
      </View>
      <View style={styles.bottomLine}>
        <Text style={styles.code}>{locked ? 'MUMM-??' : species.code}</Text>
        <Ionicons
          name={locked ? 'help-circle-outline' : 'arrow-forward'}
          size={14}
          color={locked ? colors.muted : colors.forest}
        />
      </View>
    </Pressable>
  );
}

export function SpeciesMiniArt({
  species,
  size = 64,
  locked = false,
  background,
}: {
  species: Species;
  size?: number;
  locked?: boolean;
  background?: string;
}) {
  return (
    <View
      style={[
        styles.mini,
        {
          width: size,
          height: size,
          backgroundColor: background ?? species.paper,
        },
      ]}
    >
      <View style={[styles.miniInner, locked && styles.artLocked]}>
        <SpeciesVisual
          species={species}
          title={locked ? undefined : species.name}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(23,39,29,.08)',
    ...shadowSoft,
  },
  cardPressed: {
    transform: [{ scale: 0.985 }],
    opacity: 0.9,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 19,
  },
  number: {
    fontFamily: fonts.semibold,
    fontSize: 8.5,
    letterSpacing: 1.1,
    color: colors.inkSoft,
  },
  numberLocked: {
    color: colors.muted,
  },
  statusPill: {
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  statusText: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 0.5,
  },
  art: {
    aspectRatio: 1,
    marginTop: 2,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  artInner: {
    width: '100%',
    height: '100%',
  },
  artLocked: {
    opacity: 0.11,
  },
  lockedMark: {
    position: 'absolute',
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: 'rgba(23,39,29,.08)',
    borderWidth: 1,
    borderColor: 'rgba(23,39,29,.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  question: {
    fontFamily: fonts.display,
    fontSize: 23,
    color: colors.muted,
    marginTop: -2,
  },
  caughtMark: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.card,
  },
  cardBody: {
    marginTop: 3,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 16.5,
    lineHeight: 19,
    color: colors.ink,
    letterSpacing: -0.4,
  },
  latin: {
    fontFamily: fonts.displayItalic,
    fontSize: 11,
    lineHeight: 15,
    color: colors.inkSoft,
    marginTop: 2,
  },
  bottomLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(23,39,29,.1)',
    marginTop: 9,
    paddingTop: 7,
  },
  code: {
    fontFamily: fonts.semibold,
    fontSize: 8,
    letterSpacing: 0.8,
    color: colors.muted,
  },
  mini: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  miniInner: {
    width: '110%',
    height: '110%',
  },
});
