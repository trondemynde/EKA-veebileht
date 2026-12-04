export const APP_SHARE_URL = 'https://eka-veebileht.vercel.app/';

export function bugShareUrl(code: string) {
  const digits = code.match(/\d+$/)?.[0];
  const value = digits ? digits.padStart(2, '0') : code;
  return `${APP_SHARE_URL}?bug=${encodeURIComponent(value)}`;
}
