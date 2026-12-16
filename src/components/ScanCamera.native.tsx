import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  CameraView,
  useCameraPermissions,
  type BarcodeScanningResult,
} from 'expo-camera';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ScanFrame } from './ScanFrame';
import { Button } from './UI';
import { colors, fonts, radius } from '../theme';
import { useT } from '../i18n';

export type ScanCameraProps = {
  onCode: (value: string) => void;
  paused: boolean;
};

export function ScanCamera({ onCode, paused }: ScanCameraProps) {
  const t = useT();
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const lock = useRef(false);

  useEffect(() => {
    if (paused) lock.current = false;
  }, [paused]);

  if (!permission) {
    return (
      <View style={styles.stateCard}>
        <ActivityIndicator color={colors.forest} />
        <Text style={styles.stateBody}>{t('Kontrollin kaamera luba…')}</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.stateCard}>
        <View style={styles.stateIcon}>
          <Ionicons name="camera-outline" size={26} color={colors.forest} />
        </View>
        <Text style={styles.stateTitle}>
          {permission.canAskAgain ? t('Kaamera vajab luba') : t('Kaamera on välja lülitatud')}
        </Text>
        <Text style={styles.stateBody}>
          {permission.canAskAgain
            ? t('Luba kaamera kasutamine, et skaneerida kleepsul olevat QR-koodi.')
            : t('Saad kaamera seadetes uuesti lubada või kasutada käsitsi sisestamist.')}
        </Text>
        <Button
          label={t(permission.canAskAgain ? 'Luba kaamera' : 'Ava seaded')}
          icon="camera-outline"
          variant="primary"
          onPress={() => {
            if (permission.canAskAgain) {
              requestPermission().catch(() => undefined);
            } else {
              Linking.openSettings();
            }
          }}
          style={styles.stateButton}
        />
      </View>
    );
  }

  const handleScan = (result: BarcodeScanningResult) => {
    if (paused || lock.current) return;
    lock.current = true;
    onCode(result.data);
  };

  return (
    <View style={styles.cameraWrap}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={torch}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={paused ? undefined : handleScan}
      />
      <ScanFrame
        paused={paused}
        topRight={
          <Pressable
            onPress={() => setTorch((value) => !value)}
            accessibilityRole="button"
            accessibilityLabel={t(torch ? 'Lülita taskulamp välja' : 'Lülita taskulamp sisse')}
            style={[styles.torch, torch && styles.torchOn]}
          >
            <Ionicons
              name={torch ? 'flashlight' : 'flashlight-outline'}
              size={18}
              color={torch ? colors.forest : colors.card}
            />
          </Pressable>
        }
      />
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
  stateCard: {
    flex: 1,
    borderRadius: radius.lg,
    backgroundColor: colors.paperSoft,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    minHeight: 320,
  },
  stateIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.sageLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  stateTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 25,
    color: colors.ink,
    textAlign: 'center',
  },
  stateBody: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkSoft,
    textAlign: 'center',
    maxWidth: 280,
    marginTop: 8,
  },
  stateButton: {
    marginTop: 18,
    minHeight: 46,
  },
  torch: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(10,17,12,.5)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,.25)',
  },
  torchOn: {
    backgroundColor: colors.card,
  },
});
