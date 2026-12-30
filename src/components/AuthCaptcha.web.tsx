import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Turnstile } from '@marsidev/react-turnstile';

const siteKey = (process.env.EXPO_PUBLIC_TURNSTILE_SITE_KEY ?? '').trim();

export function AuthCaptcha({ onToken }: { onToken: (token: string | null) => void }) {
  if (!siteKey) return null;

  return (
    <View style={styles.wrap}>
      <Turnstile
        siteKey={siteKey}
        onSuccess={(token) => onToken(token)}
        onExpire={() => onToken(null)}
        onError={() => onToken(null)}
        options={{ theme: 'light', language: 'auto', size: 'flexible' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    marginTop: 12,
    minHeight: 65,
  },
});
