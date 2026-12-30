import React from 'react';
import { StyleSheet, View } from 'react-native';
import HCaptcha from '@hcaptcha/react-hcaptcha';

// The TURNSTILE fallback keeps previously configured Vercel projects working
// while they migrate their env variable name to the hCaptcha site key.
const siteKey = (
  process.env.EXPO_PUBLIC_HCAPTCHA_SITE_KEY ??
  process.env.EXPO_PUBLIC_TURNSTILE_SITE_KEY ??
  ''
).trim();

export function AuthCaptcha({ onToken }: { onToken: (token: string | null) => void }) {
  if (!siteKey) return null;

  return (
    <View style={styles.wrap}>
      <HCaptcha
        sitekey={siteKey}
        theme="light"
        reCaptchaCompat={false}
        onVerify={(token) => onToken(token)}
        onExpire={() => onToken(null)}
        onError={() => onToken(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    marginTop: 12,
    minHeight: 78,
  },
});
