import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BrandMark, Wordmark } from '../components/Brand';
import { Button, Field, Screen } from '../components/UI';
import { useT } from '../i18n';
import { AUTH_ERROR_TEXT } from '../lib/authErrorText';
import { useAuthStore } from '../lib/authStore';
import { useToastStore } from '../lib/toastStore';
import { colors, fonts, radius, shadowSoft, type } from '../theme';

/** Shown after a Supabase recovery link has authenticated a short-lived session. */
export function PasswordResetScreen() {
  const t = useT();
  const showToast = useToastStore((state) => state.show);
  const { updatePassword, exitPasswordRecovery, busy, errorCode, clearError, user } =
    useAuthStore();
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const submit = async () => {
    setLocalError(null);
    clearError();
    if (password.length < 6) {
      setLocalError(t('Parool peab olema vähemalt 6 tähemärki.'));
      return;
    }
    if (password !== repeat) {
      setLocalError(t('Paroolid ei klapi.'));
      return;
    }
    const ok = await updatePassword(password);
    if (ok) showToast(t('Parool on uuendatud.'), 'success');
  };

  const message =
    localError ??
    (errorCode ? t(AUTH_ERROR_TEXT[errorCode] ?? AUTH_ERROR_TEXT.UNKNOWN) : null);

  return (
    <Screen padBottom={false} contentStyle={styles.content}>
      <View style={styles.brandRow}>
        <BrandMark size={36} />
        <Wordmark compact />
      </View>

      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons name="key-outline" size={22} color={colors.forest} />
        </View>
        <Text style={type.label}>{t('PAROOLI LÄHTESTAMINE')}</Text>
        <Text style={styles.title}>{t('Vali uus parool')}</Text>
        <Text style={styles.body}>
          {t('Sisesta oma kontole uus parool. Pärast salvestamist saad sellega sisse logida.')}
        </Text>
        {user?.email ? <Text style={styles.email}>{user.email}</Text> : null}

        <Field
          label={t('Uus parool')}
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            if (localError) setLocalError(null);
            if (errorCode) clearError();
          }}
          placeholder={t('Vähemalt 6 tähemärki')}
          icon="lock-closed-outline"
          secure
          textContentType="newPassword"
          autoComplete="new-password"
          returnKeyType="next"
        />
        <Field
          label={t('Korda uus parool')}
          value={repeat}
          onChangeText={(value) => {
            setRepeat(value);
            if (localError) setLocalError(null);
            if (errorCode) clearError();
          }}
          placeholder={t('Sisesta parool veel kord.')}
          icon="lock-closed-outline"
          secure
          textContentType="newPassword"
          autoComplete="new-password"
          returnKeyType="done"
          onSubmitEditing={submit}
        />

        {message ? (
          <View style={styles.errorBox} accessibilityLiveRegion="polite">
            <Ionicons name="alert-circle-outline" size={17} color={colors.red} />
            <Text style={styles.errorText}>{message}</Text>
          </View>
        ) : null}

        <Button
          label={t('Salvesta uus parool')}
          onPress={submit}
          iconRight="arrow-forward"
          loading={busy}
        />

        <Pressable
          onPress={() => void exitPasswordRecovery()}
          accessibilityRole="button"
          style={styles.backRow}
        >
          <Text style={styles.backLink}>{t('Tagasi sisselogimisele')}</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 28,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 26,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 20,
    ...shadowSoft,
  },
  iconCircle: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: colors.sageLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 31,
    lineHeight: 35,
    color: colors.ink,
    marginTop: 4,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted,
    marginTop: 7,
    marginBottom: 8,
  },
  email: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    color: colors.forest,
    marginBottom: 8,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    backgroundColor: colors.redSoft,
    borderRadius: radius.sm,
    padding: 11,
    marginBottom: 13,
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.redDeep,
  },
  backRow: {
    alignSelf: 'center',
    paddingVertical: 13,
    paddingHorizontal: 8,
  },
  backLink: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    color: colors.forest,
    textDecorationLine: 'underline',
  },
});
