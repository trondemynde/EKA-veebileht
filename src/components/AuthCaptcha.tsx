import React from 'react';

// CAPTCHA is currently wired on web only. If Supabase CAPTCHA protection is
// enabled, native builds need a native-supported CAPTCHA integration too.
export function AuthCaptcha(_props: { onToken: (token: string | null) => void }) {
  return null;
}
