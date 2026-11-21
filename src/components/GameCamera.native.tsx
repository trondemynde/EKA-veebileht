import React, {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { StyleSheet } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import type {
  GameCameraHandle,
  GameCameraProps,
} from './GameCamera.types';

/**
 * Native camera preview. Permission is requested only when the user starts the
 * field game, so opening the screen never surprises them with a prompt.
 */
export const GameCamera = forwardRef<GameCameraHandle, GameCameraProps>(
  function GameCamera({ onStateChange }, ref) {
    const [permission, requestPermission] = useCameraPermissions();
    const [active, setActive] = useState(false);
    const stateRef = useRef(onStateChange);
    stateRef.current = onStateChange;

    useImperativeHandle(ref, () => ({
      async start() {
        try {
          const current = permission?.granted
            ? permission
            : await requestPermission();
          if (!current.granted) {
            stateRef.current?.('denied');
            return false;
          }
          setActive(true);
          stateRef.current?.('ready');
          return true;
        } catch {
          stateRef.current?.('denied');
          return false;
        }
      },
      stop() {
        setActive(false);
        stateRef.current?.('idle');
      },
    }));

    if (!active || !permission?.granted) return null;

    return (
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        pointerEvents="none"
      />
    );
  }
);
