import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SpeciesArt } from './SpeciesArt';
import { NetGraphic } from './NetGraphic';
import {
  GAME_SPRITE_IMAGES,
  getAmbient,
  type GameSpawn,
} from '../data/game';
import { speciesById } from '../data/species';
import { colors, fonts, shadowSoft, statusColors } from '../theme';

export function GameCritter({
  spawn,
  parallaxX,
  parallaxY,
  catching,
  onPress,
}: {
  spawn: GameSpawn;
  parallaxX: Animated.Value;
  parallaxY: Animated.Value;
  catching: boolean;
  onPress: (spawn: GameSpawn) => void;
}) {
  const species = spawn.speciesId ? speciesById[spawn.speciesId] : null;
  const ambient = spawn.ambientId ? getAmbient(spawn.ambientId) : null;
  const title = species?.name ?? ambient?.name ?? 'Metsaelanik';
  const paper = species?.paper ?? colors.paperSoft;
  const accent = species?.accentDeep ?? colors.forest;
  const statusColor = species ? statusColors[species.status].color : colors.moss;
  const image = species ? GAME_SPRITE_IMAGES[species.id] : ambient?.image;
  const size = spawn.size;

  const idle = useRef(new Animated.Value(0)).current;
  const catchProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay((spawn.key.length * 97) % 1200),
        Animated.timing(idle, {
          toValue: 1,
          duration: 2300 + (spawn.size % 7) * 130,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
        Animated.timing(idle, {
          toValue: 0,
          duration: 2300 + (spawn.size % 7) * 130,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [idle, spawn.key, spawn.size]);

  useEffect(() => {
    if (catching) {
      Animated.timing(catchProgress, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    } else {
      catchProgress.setValue(0);
    }
  }, [catching, catchProgress]);

  const translateX = Animated.multiply(parallaxX, 50 * spawn.depth);
  const translateY = Animated.add(
    Animated.multiply(parallaxY, 34 * spawn.depth),
    idle.interpolate({ inputRange: [0, 1], outputRange: [0, -7] })
  );
  const rotateY = parallaxX.interpolate({
    inputRange: [-1, 1],
    outputRange: [`${9 * spawn.depth}deg`, `${-9 * spawn.depth}deg`],
  });
  const rotateX = parallaxY.interpolate({
    inputRange: [-1, 1],
    outputRange: [`${-6 * spawn.depth}deg`, `${6 * spawn.depth}deg`],
  });
  const shrink = catchProgress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0.88, 0.18],
  });
  const opacity = catchProgress.interpolate({
    inputRange: [0, 0.6, 1],
    outputRange: [1, 0.9, 0],
  });

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          left: `${spawn.x}%`,
          top: `${spawn.y}%`,
          width: size,
          height: size,
          marginLeft: -size / 2,
          marginTop: -size / 2,
          zIndex: Math.round(spawn.depth * 10) + 4,
          transform: [
            { perspective: 900 },
            { translateX },
            { translateY },
            { rotateZ: `${spawn.rotate}deg` },
            { rotateY },
            { rotateX },
          ],
        },
      ]}
    >
      <Animated.View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          opacity,
          transform: [{ scale: shrink }],
        }}
      >
        <View
          pointerEvents="none"
          style={[
            styles.shadow,
            {
              width: size * 0.56,
              height: size * 0.11,
              bottom: -size * 0.03,
              opacity: 0.28 * spawn.depth,
            },
          ]}
        />

        <Pressable
          onPress={() => onPress(spawn)}
          disabled={catching}
          accessibilityRole="button"
          accessibilityLabel={
            species ? `Püüa võrku: ${species.name}` : `Vaatle: ${title}`
          }
          style={({ pressed }) => [
            styles.pressable,
            { width: size, height: size },
            pressed && !catching && { transform: [{ scale: 0.97 }] },
          ]}
        >
          <View
            style={[
              styles.token,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: paper,
                borderColor: accent,
              },
            ]}
          >
            <View
              style={[
                styles.tokenRing,
                { borderRadius: (size - 12) / 2, borderColor: `${accent}2E` },
              ]}
            />
            {image ? (
              <Image
                source={image}
                resizeMode="contain"
                style={{ width: size * 0.84, height: size * 0.84 }}
              />
            ) : species ? (
              <View style={{ width: size * 0.9, height: size * 0.9 }}>
                <SpeciesArt id={species.id} title={species.name} />
              </View>
            ) : null}
            {species ? (
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: statusColor, borderColor: colors.card },
                ]}
              />
            ) : (
              <View style={[styles.ambientBadge, { borderColor: accent }]}>
                <Text style={[styles.ambientBadgeText, { color: accent }]}>?</Text>
              </View>
            )}
          </View>

          <View
            style={[
              styles.nameTag,
              { borderColor: `${accent}33`, backgroundColor: `${colors.card}F2` },
            ]}
          >
            <Text style={[styles.nameText, { color: accent }]} numberOfLines={1}>
              {title}
            </Text>
          </View>
        </Pressable>
      </Animated.View>

      {catching ? <CatchNet size={size} /> : null}
    </Animated.View>
  );
}

function CatchNet({ size }: { size: number }) {
  const swing = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(swing, {
      toValue: 1,
      duration: 560,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [swing]);

  const netSize = size * 1.65;
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.net,
        {
          width: netSize,
          height: netSize,
          left: (size - netSize) / 2,
          top: (size - netSize) / 2,
          opacity: swing.interpolate({
            inputRange: [0, 0.15, 0.8, 1],
            outputRange: [0, 1, 1, 0],
          }),
          transform: [
            {
              rotate: swing.interpolate({
                inputRange: [0, 0.6, 1],
                outputRange: ['-28deg', '13deg', '18deg'],
              }),
            },
            {
              scale: swing.interpolate({
                inputRange: [0, 0.55, 1],
                outputRange: [0.62, 1.08, 1],
              }),
            },
          ],
        },
      ]}
    >
      <NetGraphic size={netSize} color={colors.card} accent={colors.gold} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? { userSelect: 'none' as const } : null),
  },
  shadow: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: '#07110A',
  },
  pressable: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  token: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.4,
    ...shadowSoft,
  },
  tokenRing: {
    position: 'absolute',
    top: 6,
    left: 6,
    right: 6,
    bottom: 6,
    borderWidth: 1,
  },
  statusDot: {
    position: 'absolute',
    top: 9,
    right: 11,
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
  },
  ambientBadge: {
    position: 'absolute',
    top: 8,
    right: 10,
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,252,245,.78)',
  },
  ambientBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    lineHeight: 12,
  },
  nameTag: {
    position: 'absolute',
    bottom: -25,
    maxWidth: '92%',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  nameText: {
    fontFamily: fonts.semibold,
    fontSize: 9,
    letterSpacing: 0.2,
    textAlign: 'center',
    ...(Platform.OS === 'web' ? { userSelect: 'none' as const } : null),
  },
  net: {
    position: 'absolute',
  },
});
