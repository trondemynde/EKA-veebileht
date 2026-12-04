import React from 'react';
import {
  Image,
  StyleSheet,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SpeciesArt } from './SpeciesArt';
import { isSeedSpeciesId, type Species } from '../data/species';
import { SPECIES_IMAGES } from '../data/speciesImages';

export function SpeciesVisual({
  species,
  size = '100%',
  title,
  style,
  imageStyle,
}: {
  species: Species;
  size?: number | string;
  title?: string;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
}) {
  return (
    <View
      style={[styles.wrap, { width: size, height: size }, style]}
      accessibilityRole="image"
      accessibilityLabel={title ?? species.name}
    >
      {species.imageUri ? (
        <Image
          source={{ uri: species.imageUri }}
          style={[{ width: size, height: size }, styles.image, imageStyle]}
          resizeMode="contain"
          accessible={false}
        />
      ) : SPECIES_IMAGES[species.id] ? (
        <Image
          source={SPECIES_IMAGES[species.id]}
          style={[{ width: size, height: size }, styles.image, imageStyle]}
          resizeMode="contain"
          accessible={false}
        />
      ) : isSeedSpeciesId(species.id) ? (
        <SpeciesArt id={species.id} title={title ?? species.name} size={size} />
      ) : (
        <View
          style={[
            styles.placeholder,
            { width: size, height: size, backgroundColor: species.paper },
          ]}
        >
          <Ionicons name="bug-outline" size={28} color={species.accentDeep} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    resizeMode: 'contain',
  },
  placeholder: {
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.56,
  },
});
