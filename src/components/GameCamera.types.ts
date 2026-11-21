export type GameCameraState = 'idle' | 'ready' | 'denied' | 'unsupported';

export type GameCameraHandle = {
  start: () => Promise<boolean>;
  stop: () => void;
};

export type GameCameraProps = {
  onStateChange?: (state: GameCameraState) => void;
};
