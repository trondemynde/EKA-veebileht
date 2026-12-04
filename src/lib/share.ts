export const APP_SHARE_URL = 'https://eka-veebileht.vercel.app/';

export function bugShareUrl(code: string) {
  return `${APP_SHARE_URL}?bug=${encodeURIComponent(code)}`;
}
