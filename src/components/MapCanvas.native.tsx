import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import MapView, { Circle, Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SpeciesVisual } from './SpeciesVisual';
import type { MapCanvasProps } from './MapCanvas';
import { colors, radius, shadowSoft } from '../theme';

const ESTONIA_REGION = {
  latitude: 58.65,
  longitude: 25.5,
  latitudeDelta: 2.5,
  longitudeDelta: 2.5,
};

const MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#EEF0E4' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#53614F' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#F4F0E4' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#CFE2DD' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#FBF7EC' }] },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#D8D0BE' }],
  },
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];

export function MapCanvas({
  species,
  collectedIds,
  selectedId,
  onSelect,
  userLocation,
  style,
}: MapCanvasProps) {
  const collected = new Set(collectedIds);
  const mapRef = useRef<MapView | null>(null);
  const selected = species.find((item) => item.id === selectedId) ?? null;

  useEffect(() => {
    if (!selected || !mapRef.current) return;
    mapRef.current.animateToRegion(
      {
        latitude: selected.location.lat,
        longitude: selected.location.lng,
        latitudeDelta: 1.35,
        longitudeDelta: 1.35,
      },
      450
    );
  }, [selected]);

  return (
    <View style={[styles.wrap, style]}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_DEFAULT}
        style={StyleSheet.absoluteFill}
        initialRegion={ESTONIA_REGION}
        customMapStyle={MAP_STYLE}
        showsUserLocation={Boolean(userLocation)}
        showsMyLocationButton={false}
        showsCompass
        toolbarEnabled={false}
        loadingEnabled
        loadingBackgroundColor={colors.paper}
        loadingIndicatorColor={colors.forest}
      >
        {selected ? (
          <Circle
            center={{ latitude: selected.location.lat, longitude: selected.location.lng }}
            radius={selected.location.radiusKm * 1000}
            strokeColor="rgba(180,60,40,.55)"
            fillColor="rgba(180,60,40,.09)"
            strokeWidth={1.5}
          />
        ) : null}
        {species.map((item) => {
          const isCollected = collected.has(item.id);
          const active = item.id === selectedId;
          return (
            <Marker
              key={item.id}
              coordinate={{ latitude: item.location.lat, longitude: item.location.lng }}
              onPress={() => onSelect(item)}
              accessibilityLabel={`${isCollected ? item.name : 'Leidmata liik'}, ${item.location.label}`}
              tracksViewChanges
            >
              <View
                style={[
                  styles.marker,
                  !isCollected && styles.markerLocked,
                  active && styles.markerSelected,
                ]}
              >
                {isCollected ? (
                  <SpeciesVisual species={item} title={item.name} size={28} />
                ) : (
                  <Ionicons name="lock-closed" size={12} color={colors.muted} />
                )}
              </View>
            </Marker>
          );
        })}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    aspectRatio: 400 / 300,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#D9E5E0',
    borderWidth: 1,
    borderColor: 'rgba(23,39,29,.12)',
  },
  marker: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...shadowSoft,
  },
  markerLocked: {
    backgroundColor: '#E6E7DD',
    borderColor: '#E6E7DD',
  },
  markerSelected: {
    borderColor: colors.red,
    transform: [{ scale: 1.12 }],
  },
});
