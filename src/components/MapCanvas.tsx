import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SpeciesVisual } from './SpeciesVisual';
import {
  ESTONIA_PATH,
  MAP_LABELS,
  MAP_VIEWBOX,
  isInsideEstonia,
  projectGeo,
} from '../data/estoniaMap';
import type { Species } from '../data/species';
import { colors, fonts, radius, shadow, shadowSoft } from '../theme';
import { useT } from '../i18n';

export type MapCanvasProps = {
  species: Species[];
  collectedIds: string[];
  selectedId: string | null;
  onSelect: (species: Species) => void;
  userLocation: { latitude: number; longitude: number } | null;
  style?: StyleProp<ViewStyle>;
};

export function MapCanvas({
  species,
  collectedIds,
  selectedId,
  onSelect,
  userLocation,
  style,
}: MapCanvasProps) {
  const t = useT();
  const collected = new Set(collectedIds);
  const userPoint =
    userLocation && isInsideEstonia(userLocation.latitude, userLocation.longitude)
      ? projectGeo(userLocation.latitude, userLocation.longitude)
      : null;

  return (
    <View style={[styles.wrap, style]}>
      <Svg
        viewBox={`0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
      >
        <Defs>
          <LinearGradient id="sea" x1="0" y1="0" x2="0.7" y2="1">
            <Stop offset="0" stopColor="#DCE8E3" />
            <Stop offset="1" stopColor="#C9DCD5" />
          </LinearGradient>
          <LinearGradient id="land" x1="0" y1="0" x2="0.5" y2="1">
            <Stop offset="0" stopColor="#E7EADB" />
            <Stop offset="1" stopColor="#D7DECB" />
          </LinearGradient>
        </Defs>

        <Rect width={MAP_VIEWBOX.width} height={MAP_VIEWBOX.height} fill="url(#sea)" />

        <G opacity={0.45}>
          {[40, 80, 120, 160, 200, 240].map((y) => (
            <Line
              key={y}
              x1={0}
              y1={y}
              x2={MAP_VIEWBOX.width}
              y2={y}
              stroke="#AFCFC7"
              strokeWidth={0.7}
              strokeDasharray="2 7"
            />
          ))}
          {[60, 130, 200, 270, 340].map((x) => (
            <Line
              key={`v${x}`}
              x1={x}
              y1={0}
              x2={x}
              y2={MAP_VIEWBOX.height}
              stroke="#AFCFC7"
              strokeWidth={0.6}
              strokeDasharray="2 9"
            />
          ))}
        </G>

        <Path
          d={ESTONIA_PATH}
          fill="url(#land)"
          stroke="#80957A"
          strokeWidth={1.1}
          strokeLinejoin="round"
        />

        <G opacity={0.5}>
          <Path
            d="M280 158 C292 169 299 185 318 196"
            fill="none"
            stroke="#8FB9B4"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <Path
            d="M194 221 C207 207 216 206 231 198"
            fill="none"
            stroke="#8FB9B4"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <Path
            d="M181 104 C192 112 204 116 220 123"
            fill="none"
            stroke="#8FB9B4"
            strokeWidth={1.4}
            strokeLinecap="round"
          />
        </G>

        <SvgText
          x={48}
          y={66}
          fill="#6E9C96"
          fontSize={9}
          fontFamily={fonts.semibold}
          letterSpacing={2.2}
          opacity={0.75}
          transform="rotate(-90 48 66)"
        >
          {t('LÄÄNEMERI')}
        </SvgText>

        {MAP_LABELS.map((label) => {
          const point = projectGeo(label.lat, label.lng);
          return (
            <G key={label.name} opacity={0.65}>
              <Circle cx={point.x} cy={point.y} r={1.5} fill="#546653" />
              <SvgText
                x={point.x + 4}
                y={point.y + 3}
                fill="#4F614E"
                fontSize={label.small ? 5.7 : 6.5}
                fontFamily={fonts.semibold}
                letterSpacing={0.9}
              >
                {label.name}
              </SvgText>
            </G>
          );
        })}

        <SvgText
          x={318}
          y={282}
          fill="#5E7A72"
          fontSize={6.2}
          fontFamily={fonts.medium}
          letterSpacing={1.1}
          opacity={0.7}
        >
          EESTI · 1:2 000 000
        </SvgText>
      </Svg>

      <View style={styles.compass} pointerEvents="none">
        <Text style={styles.compassN}>N</Text>
        <Ionicons name="navigate" size={13} color={colors.forest} />
      </View>

      {species.map((item) => {
        const point = projectGeo(item.location.lat, item.location.lng);
        const left = (point.x / MAP_VIEWBOX.width) * 100;
        const top = (point.y / MAP_VIEWBOX.height) * 100;
        const isCollected = collected.has(item.id);
        const selected = selectedId === item.id;
        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={`${isCollected ? item.name : 'Leidmata liik'}, ${item.location.label}`}
            accessibilityState={{ selected }}
            onPress={() => onSelect(item)}
            style={[
              styles.markerHit,
              { left: `${left}%` as unknown as number, top: `${top}%` as unknown as number },
            ]}
          >
            <View
              style={[
                styles.marker,
                !isCollected && styles.markerLocked,
                selected && styles.markerSelected,
              ]}
            >
              {isCollected ? (
                <SpeciesVisual species={item} title={item.name} size={30} />
              ) : (
                <Ionicons name="lock-closed" size={12} color={colors.muted} />
              )}
            </View>
            <View
              style={[
                styles.pointer,
                selected && styles.pointerSelected,
                !isCollected && styles.pointerLocked,
              ]}
            />
          </Pressable>
        );
      })}

      {userPoint ? <UserDot left={(userPoint.x / MAP_VIEWBOX.width) * 100} top={(userPoint.y / MAP_VIEWBOX.height) * 100} /> : null}
    </View>
  );
}

function UserDot({ left, top }: { left: number; top: number }) {
  const pulse = useRef(new Animated.Value(0)).current;
  const t = useT();
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(pulse, {
        toValue: 1,
        duration: 2200,
        useNativeDriver: Platform.OS !== 'web',
      })
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View
      pointerEvents="none"
      style={[
        styles.userWrap,
        { left: `${left}%` as unknown as number, top: `${top}%` as unknown as number },
      ]}
    >
      <Animated.View
        style={[
          styles.userPulse,
          {
            opacity: pulse.interpolate({
              inputRange: [0, 0.7, 1],
              outputRange: [0.55, 0.1, 0],
            }),
            transform: [
              {
                scale: pulse.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.5, 2.1],
                }),
              },
            ],
          },
        ]}
      />
      <View style={styles.userDot}>
        <View style={styles.userDotInner} />
      </View>
      <Text style={styles.userLabel}>{t('Sina')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    aspectRatio: MAP_VIEWBOX.width / MAP_VIEWBOX.height,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#D9E5E0',
    borderWidth: 1,
    borderColor: 'rgba(23,39,29,.12)',
  },
  compass: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,252,245,.88)',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadowSoft,
  },
  compassN: {
    fontFamily: fonts.bold,
    fontSize: 4.5,
    color: colors.inkSoft,
    lineHeight: 6,
  },
  markerHit: {
    position: 'absolute',
    width: 50,
    height: 50,
    marginLeft: -25,
    marginTop: -40,
    alignItems: 'center',
    justifyContent: 'flex-start',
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
    ...shadow,
  },
  markerLocked: {
    backgroundColor: '#E6E7DD',
    borderColor: '#E6E7DD',
  },
  markerSelected: {
    borderColor: colors.red,
    transform: [{ scale: 1.12 }],
  },
  pointer: {
    width: 0,
    height: 0,
    marginTop: -3,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.card,
  },
  pointerSelected: {
    borderTopColor: colors.red,
  },
  pointerLocked: {
    borderTopColor: '#E6E7DD',
  },
  userWrap: {
    position: 'absolute',
    width: 46,
    height: 46,
    marginLeft: -23,
    marginTop: -23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userPulse: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.water,
  },
  userDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadowSoft,
  },
  userDotInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.water,
  },
  userLabel: {
    position: 'absolute',
    top: 35,
    fontFamily: fonts.semibold,
    fontSize: 8,
    color: colors.forest,
    backgroundColor: 'rgba(255,252,245,.9)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
});
