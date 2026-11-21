import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { StyleSheet, View } from 'react-native';
import type {
  GameCameraHandle,
  GameCameraProps,
} from './GameCamera.types';

/**
 * Web camera preview for the field game. The scanner keeps its own jsQR loop;
 * this one only needs a live image behind the sprites.
 */
export const GameCamera = forwardRef<GameCameraHandle, GameCameraProps>(
  function GameCamera({ onStateChange }, ref) {
    const [stream, setStream] = useState<MediaStream | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const stateRef = useRef(onStateChange);

    useEffect(() => {
      stateRef.current = onStateChange;
    }, [onStateChange]);

    useEffect(() => {
      const video = videoRef.current;
      if (!video || !stream) return;
      video.srcObject = stream;
      video.play().catch(() => undefined);
    }, [stream]);

    const stop = () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setStream(null);
      stateRef.current?.('idle');
    };

    useImperativeHandle(ref, () => ({
      async start() {
        if (streamRef.current) return true;
        if (
          typeof navigator === 'undefined' ||
          !navigator.mediaDevices?.getUserMedia ||
          (typeof window !== 'undefined' && !window.isSecureContext)
        ) {
          stateRef.current?.('unsupported');
          return false;
        }
        try {
          const next = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: 'environment' },
              width: { ideal: 1280 },
              height: { ideal: 1600 },
            },
            audio: false,
          });
          streamRef.current = next;
          setStream(next);
          stateRef.current?.('ready');
          return true;
        } catch {
          stateRef.current?.('denied');
          return false;
        }
      },
      stop,
    }));

    useEffect(() => {
      return () => {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      };
    }, []);

    if (!stream) return null;

    return (
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {React.createElement('video', {
          ref: (node: HTMLVideoElement | null) => {
            videoRef.current = node;
            if (node && stream) {
              node.srcObject = stream;
              node.play().catch(() => undefined);
            }
          },
          autoPlay: true,
          playsInline: true,
          muted: true,
          style: {
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          },
        })}
      </View>
    );
  }
);
