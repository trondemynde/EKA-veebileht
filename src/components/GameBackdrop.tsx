import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GAME_MODES, type GameBackgroundId } from '../data/game';

const TRUNKS = [
  { left: '-2%', width: '10%', opacity: 0.48 },
  { left: '16%', width: '5%', opacity: 0.32 },
  { left: '78%', width: '7%', opacity: 0.42 },
  { left: '91%', width: '12%', opacity: 0.5 },
];

const GRASS = [
  { left: '4%', height: 72, rotate: '-8deg' },
  { left: '11%', height: 104, rotate: '5deg' },
  { left: '18%', height: 64, rotate: '-3deg' },
  { left: '27%', height: 92, rotate: '9deg' },
  { left: '51%', height: 68, rotate: '-7deg' },
  { left: '63%', height: 110, rotate: '4deg' },
  { left: '72%', height: 80, rotate: '-2deg' },
  { left: '83%', height: 96, rotate: '8deg' },
  { left: '93%', height: 62, rotate: '-6deg' },
];

export function GameBackdrop({ mode }: { mode: GameBackgroundId }) {
  const config = GAME_MODES.find((item) => item.id === mode) ?? GAME_MODES[1];

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient colors={config.colors} style={StyleSheet.absoluteFill} />

      {mode === 'forest' ? (
        <>
          <View style={styles.forestGlow} />
          {TRUNKS.map((trunk, index) => (
            <View
              key={index}
              style={[
                styles.trunk,
                {
                  left: trunk.left,
                  width: trunk.width,
                  opacity: trunk.opacity,
                },
              ]}
            >
              <View style={styles.trunkHighlight} />
            </View>
          ))}
          <View style={styles.canopyOne} />
          <View style={styles.canopyTwo} />
          <View style={styles.forestFloor} />
          <View style={styles.beamOne} />
          <View style={styles.beamTwo} />
        </>
      ) : null}

      {mode === 'meadow' ? (
        <>
          <View style={styles.meadowSun} />
          <View style={styles.meadowGlow} />
          <View style={[styles.hill, styles.hillFar]} />
          <View style={[styles.hill, styles.hillNear]} />
          <View style={styles.grassRow}>
            {GRASS.map((blade, index) => (
              <View
                key={index}
                style={[
                  styles.grassBlade,
                  {
                    left: blade.left,
                    height: blade.height,
                    transform: [{ rotate: blade.rotate }],
                  },
                ]}
              />
            ))}
          </View>
        </>
      ) : null}

      {mode === 'desk' ? (
        <>
          <View style={styles.deskGlow} />
          <View style={styles.deskMargin} />
          {Array.from({ length: 16 }, (_, index) => (
            <View
              key={index}
              style={[styles.deskRule, { top: `${(index + 1) * 6}%` }]}
            />
          ))}
          <View style={styles.deskStamp}>
            <View style={styles.deskStampInner} />
          </View>
          <View style={styles.deskTape} />
          <View style={styles.deskCorner} />
        </>
      ) : null}

      <LinearGradient
        colors={['rgba(7,13,9,.58)', 'rgba(7,13,9,0)', 'rgba(7,13,9,.72)']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.vignetteLeft} />
      <View style={styles.vignetteRight} />
    </View>
  );
}

const styles = StyleSheet.create({
  forestGlow: {
    position: 'absolute',
    top: '-12%',
    right: '-18%',
    width: 330,
    height: 330,
    borderRadius: 165,
    backgroundColor: 'rgba(233,213,160,.22)',
  },
  trunk: {
    position: 'absolute',
    top: '-4%',
    bottom: '-4%',
    backgroundColor: 'rgba(9,18,12,.75)',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },
  trunkHighlight: {
    width: 2,
    height: '100%',
    marginLeft: '30%',
    backgroundColor: 'rgba(255,253,248,.09)',
  },
  canopyOne: {
    position: 'absolute',
    top: '-15%',
    left: '-16%',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(5,12,8,.5)',
  },
  canopyTwo: {
    position: 'absolute',
    top: '-11%',
    right: '-12%',
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: 'rgba(5,12,8,.38)',
  },
  forestFloor: {
    position: 'absolute',
    left: '-10%',
    right: '-10%',
    bottom: '-12%',
    height: '31%',
    borderTopLeftRadius: 300,
    borderTopRightRadius: 300,
    backgroundColor: 'rgba(12,25,16,.82)',
  },
  beamOne: {
    position: 'absolute',
    top: '-15%',
    left: '38%',
    width: 90,
    height: '75%',
    backgroundColor: 'rgba(235,219,167,.07)',
    transform: [{ rotate: '19deg' }],
  },
  beamTwo: {
    position: 'absolute',
    top: '-18%',
    left: '58%',
    width: 40,
    height: '72%',
    backgroundColor: 'rgba(235,219,167,.06)',
    transform: [{ rotate: '20deg' }],
  },
  meadowSun: {
    position: 'absolute',
    top: '8%',
    right: '12%',
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: 'rgba(255,246,209,.72)',
  },
  meadowGlow: {
    position: 'absolute',
    top: '-8%',
    right: '-15%',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(255,239,183,.23)',
  },
  hill: {
    position: 'absolute',
    left: '-25%',
    right: '-25%',
    borderRadius: 400,
  },
  hillFar: {
    bottom: '18%',
    height: '30%',
    backgroundColor: 'rgba(73,101,54,.45)',
    transform: [{ rotate: '-4deg' }],
  },
  hillNear: {
    bottom: '-12%',
    height: '38%',
    backgroundColor: 'rgba(39,71,40,.8)',
    transform: [{ rotate: '3deg' }],
  },
  grassRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 150,
  },
  grassBlade: {
    position: 'absolute',
    bottom: -10,
    width: 2,
    borderRadius: 2,
    backgroundColor: 'rgba(23,48,27,.7)',
  },
  deskGlow: {
    position: 'absolute',
    top: '-20%',
    left: '-20%',
    width: 480,
    height: 480,
    borderRadius: 240,
    backgroundColor: 'rgba(255,252,239,.5)',
  },
  deskMargin: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '13%',
    width: 1,
    backgroundColor: 'rgba(180,60,40,.28)',
  },
  deskRule: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(78,93,77,.12)',
  },
  deskStamp: {
    position: 'absolute',
    top: '20%',
    right: '10%',
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 1,
    borderColor: 'rgba(120,84,48,.24)',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '12deg' }],
  },
  deskStampInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1,
    borderColor: 'rgba(120,84,48,.18)',
  },
  deskTape: {
    position: 'absolute',
    left: '-4%',
    bottom: '18%',
    width: '34%',
    height: 22,
    backgroundColor: 'rgba(232,208,166,.55)',
    transform: [{ rotate: '-7deg' }],
  },
  deskCorner: {
    position: 'absolute',
    right: '-8%',
    bottom: '-8%',
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: 'rgba(196,176,143,.22)',
  },
  vignetteLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '18%',
    backgroundColor: 'rgba(4,9,6,.15)',
  },
  vignetteRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: '18%',
    backgroundColor: 'rgba(4,9,6,.15)',
  },
});
