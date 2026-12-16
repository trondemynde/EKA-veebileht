/**
 * Tap-to-mix helpers. Every tap adds one share of the jar; a recipe is ready
 * after 3 taps, or 2 once Faster Prep reaches level 3. Finishing from the
 * first tap within the Hot Mix window pays a flat crumb bonus.
 */
export const HOT_MIX_BONUS = 4;
export const HOT_MIX_BASE_WINDOW_MS = 1600;
export const HOT_MIX_WINDOW_STEP_MS = 300;
export const SPEED_LEVEL_FOR_TWO_TAPS = 3;

function speedTier(speedLevel: number) {
  return Math.max(0, Math.min(5, Math.round(speedLevel)));
}

export function tapsForPrep(speedLevel: number) {
  return speedTier(speedLevel) >= SPEED_LEVEL_FOR_TWO_TAPS ? 2 : 3;
}

export function hotMixWindowMs(speedLevel: number) {
  return HOT_MIX_BASE_WINDOW_MS + speedTier(speedLevel) * HOT_MIX_WINDOW_STEP_MS;
}
