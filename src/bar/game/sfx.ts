import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

type SfxName = 'tap' | 'correct' | 'wrong' | 'combo' | 'mystery' | 'upgrade';

const sources = {
  tap: require('../../../assets/sfx/tap.wav'),
  correct: require('../../../assets/sfx/correct.wav'),
  wrong: require('../../../assets/sfx/wrong.wav'),
  combo: require('../../../assets/sfx/combo.wav'),
  mystery: require('../../../assets/sfx/mystery.wav'),
  upgrade: require('../../../assets/sfx/upgrade.wav'),
};

let enabled = true;
let primed = false;

const players: Partial<Record<SfxName, ReturnType<typeof createAudioPlayer>>> = {};

function playerFor(name: SfxName) {
  if (!players[name]) {
    const player = createAudioPlayer(sources[name]);
    player.volume = 0.7;
    players[name] = player;
  }
  return players[name]!;
}

export function setSfxEnabled(value: boolean) {
  enabled = value;
}

export async function primeAudio() {
  if (primed) return;
  primed = true;
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers',
    });
  } catch {
    // Playback still works on platforms that do not expose this mode.
  }
}

export function playSfx(name: SfxName) {
  if (!enabled) return;
  try {
    const player = playerFor(name);
    player.seekTo(0);
    player.play();
  } catch {
    // Sound is polish; never let it break a serve.
  }
}

export function playComboTier(tier: number) {
  if (tier >= 2) playSfx('combo');
}
