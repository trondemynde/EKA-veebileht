import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { speciesById, type SpeciesId } from '../data/species';

const BASE_KEY = 'kleeps.v1.publicBase';

export function normalizeBase(input: string): string {
  let value = input.trim();
  if (!value) return '';
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;
  return value.replace(/[?#].*$/, '').replace(/\/+$/, '');
}

export function defaultBase(): string {
  const fromEnv = import.meta.env.VITE_PUBLIC_URL as string | undefined;
  if (fromEnv) return normalizeBase(fromEnv);
  if (typeof window === 'undefined') return '';
  return normalizeBase(`${window.location.origin}${window.location.pathname}`);
}

export function loadPublicBase(): string {
  try {
    const stored = window.localStorage.getItem(BASE_KEY);
    if (stored) return stored;
  } catch {
    // Ignore storage errors.
  }
  return defaultBase();
}

export function savePublicBase(value: string): void {
  try {
    window.localStorage.setItem(BASE_KEY, value);
  } catch {
    // Ignore storage errors.
  }
}

export function speciesUrl(id: SpeciesId, base: string, scan = true): string {
  const clean = normalizeBase(base);
  return `${clean}/#/liik/${id}${scan ? '?scan=1' : ''}`;
}

export function parseSpeciesCode(raw: string): SpeciesId | null {
  if (!raw) return null;
  let value = raw.trim();
  try {
    value = decodeURIComponent(value);
  } catch {
    // Keep the original if it is not valid percent-encoding.
  }

  const routeMatch = value.match(/#?\/liik\/([a-z0-9-]+)/i);
  if (routeMatch) {
    const id = routeMatch[1] as SpeciesId;
    return speciesById[id] ? id : null;
  }

  const codeMatch = value.match(/KLEEPS[-_ ]?0?(\d{1,2})/i);
  if (codeMatch) {
    const number = codeMatch[1].padStart(2, '0');
    const found = Object.values(speciesById).find((item) => item.number === number);
    return found ? found.id : null;
  }

  const plain = value.toLowerCase().replace(/[?#].*$/, '').replace(/\/+$/, '');
  if (speciesById[plain as SpeciesId]) return plain as SpeciesId;
  const byName = Object.values(speciesById).find(
    (item) =>
      item.name.toLowerCase() === plain ||
      item.latin.toLowerCase() === plain ||
      item.code.toLowerCase() === plain,
  );
  if (byName) return byName.id;
  return null;
}

export function useQrDataUrl(value: string, size = 512): string | null {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setSrc(null);
    QRCode.toDataURL(value, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: size,
      color: {
        dark: '#1b281f',
        light: '#fffdf6',
      },
    })
      .then((url) => {
        if (active) setSrc(url);
      })
      .catch(() => {
        if (active) setSrc(null);
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  return src;
}
