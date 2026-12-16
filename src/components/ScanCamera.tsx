import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import jsQR from 'jsqr';
import { ScanFrame } from './ScanFrame';
import { Button } from './UI';
import { colors, fonts, radius } from '../theme';
import { useT } from '../i18n';

export type ScanCameraProps = {
  onCode: (value: string) => void;
  paused: boolean;
};

type CameraState = 'idle' | 'requesting' | 'ready' | 'denied' | 'unsupported';

export function ScanCamera({ onCode, paused }: { onCode: (value: string) => void; paused: boolean }) {
  const t = useT();
  const [state, setState] = useState<CameraState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const onCodeRef = useRef(onCode);
  const pausedRef = useRef(paused);
  const lockRef = useRef(false);

  useEffect(() => {
    onCodeRef.current = onCode;
  }, [onCode]);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) lockRef.current = false;
  }, [paused]);

  const stopCamera = useCallback(() => {
    setStream((current) => {
      current?.getTracks().forEach((track) => track.stop());
      return null;
    });
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  useEffect(() => {
    if (!stream || !videoRef.current) return;
    const video = videoRef.current;
    video.srcObject = stream;
    video.play().catch(() => undefined);
  }, [stream, state]);

  useEffect(() => {
    if (state !== 'ready' || !stream) return;
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: true });
    let animation = 0;
    let lastScan = 0;

    const tick = (time: number) => {
      if (pausedRef.current) {
        animation = requestAnimationFrame(tick);
        return;
      }
      if (!lockRef.current && context && time - lastScan > 220 && video.readyState >= 2) {
        lastScan = time;
        const width = video.videoWidth;
        const height = video.videoHeight;
        if (width && height) {
          canvas.width = width;
          canvas.height = height;
          context.drawImage(video, 0, 0, width, height);
          try {
            const frame = context.getImageData(0, 0, width, height);
            const found = jsQR(frame.data, width, height, {
              inversionAttempts: 'attemptBoth',
            });
            if (found?.data) {
              lockRef.current = true;
              onCodeRef.current(found.data);
            }
          } catch {
            // A paused or not-yet-ready video can throw for one frame.
          }
        }
      }
      animation = requestAnimationFrame(tick);
    };

    animation = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animation);
  }, [state, stream]);

  const startCamera = async () => {
    if (
      Platform.OS === 'web' &&
      (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia)
    ) {
      setState('unsupported');
      setError(t('Selles brauseris ei ole kaamera kasutamine võimalik.'));
      return;
    }
    setState('requesting');
    setError(null);
    try {
      const next = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
        audio: false,
      });
      setStream(next);
      setState('ready');
    } catch {
      setState('denied');
      setError(
        t('Kaamera luba puudub või kaamerat ei leitud. Lubage aadressiriba kaameraikooni kaudu juurdepääs või sisestage kood allpool.')
      );
    }
  };

  if (state === 'ready') {
    return (
      <View style={styles.cameraWrap}>
        <View style={styles.videoStage}>
          {React.createElement('video', {
            ref: (node: HTMLVideoElement | null) => {
              videoRef.current = node;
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
        <ScanFrame paused={paused} />
        <Pressable
          onPress={() => {
            stopCamera();
            setState('idle');
          }}
          accessibilityRole="button"
          accessibilityLabel={t('Peata kaamera')}
          style={styles.stop}
        >
          <Ionicons name="close" size={17} color={colors.card} />
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.stateCard}>
      <View style={styles.cornerTopLeft} />
      <View style={styles.cornerTopRight} />
      <View style={styles.cornerBottomLeft} />
      <View style={styles.cornerBottomRight} />
      <View style={styles.stateIcon}>
        {state === 'requesting' ? (
          <ActivityIndicator color={colors.card} />
        ) : (
          <Ionicons
            name={state === 'denied' || state === 'unsupported' ? 'videocam-off-outline' : 'scan-outline'}
            size={28}
            color={colors.card}
          />
        )}
      </View>
      <Text style={styles.stateTitle}>
        {state === 'requesting'
          ? t('Avan kaamerat…')
          : state === 'denied'
            ? t('Kaamera on kinni')
            : state === 'unsupported'
              ? t('Kaamera pole saadaval')
              : t('Kaamera valmis')}
      </Text>
      <Text style={styles.stateBody}>
        {error ??
          t('Luba kaamera kasutamine, et skaneerida kleepsul olevat QR-koodi. Koodi saab alati ka käsitsi sisestada.')}
      </Text>
      <Button
        label={state === 'requesting' ? t('Palun oota…') : t('Luba kaamera')}
        icon="camera-outline"
        variant="secondary"
        onPress={startCamera}
        loading={state === 'requesting'}
        style={styles.stateButton}
      />
      <Text style={styles.secureHint}>{t('Kaamera töötab ainult HTTPS-il või localhostil.')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cameraWrap: {
    flex: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.forest,
  },
  videoStage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.forest,
  },
  stateCard: {
    flex: 1,
    minHeight: 340,
    borderRadius: radius.lg,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    overflow: 'hidden',
  },
  stateIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,.09)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  stateTitle: {
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 27,
    color: colors.card,
    textAlign: 'center',
  },
  stateBody: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(255,253,248,.7)',
    textAlign: 'center',
    maxWidth: 300,
    marginTop: 9,
  },
  stateButton: {
    marginTop: 18,
    minHeight: 47,
  },
  secureHint: {
    fontFamily: fonts.medium,
    fontSize: 9.5,
    letterSpacing: 0.3,
    color: 'rgba(255,253,248,.4)',
    marginTop: 12,
  },
  stop: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(10,17,12,.58)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,.2)',
  },
  cornerTopLeft: {
    position: 'absolute',
    top: 18,
    left: 18,
    width: 28,
    height: 28,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: 'rgba(255,255,255,.22)',
  },
  cornerTopRight: {
    position: 'absolute',
    top: 18,
    right: 18,
    width: 28,
    height: 28,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: 'rgba(255,255,255,.22)',
  },
  cornerBottomLeft: {
    position: 'absolute',
    bottom: 18,
    left: 18,
    width: 28,
    height: 28,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderColor: 'rgba(255,255,255,.22)',
  },
  cornerBottomRight: {
    position: 'absolute',
    bottom: 18,
    right: 18,
    width: 28,
    height: 28,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: 'rgba(255,255,255,.22)',
  },
});
