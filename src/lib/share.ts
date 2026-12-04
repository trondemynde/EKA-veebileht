export const APP_SHARE_URL = 'https://eka-veebileht.vercel.app/';

export function bugShareUrl(code: string) {
<<<<<<< HEAD
  const digits = code.match(/\d+$/)?.[0];
  const value = digits ? digits.padStart(2, '0') : code;
  return `${APP_SHARE_URL}?bug=${encodeURIComponent(value)}`;
=======
  return `${APP_SHARE_URL}?bug=${encodeURIComponent(code)}`;
>>>>>>> 376148a4361ec82a463c3c6539f336884ccba18a
}
