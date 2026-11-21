import { species, speciesByCode, type Species } from '../data/species';

export type ParsedCode =
  | { ok: true; code: string; species: Species; raw: string }
  | { ok: false; reason: 'empty' | 'unknown'; raw: string };

const CODE_PATTERN = /(?:MUMM|KLEEPS)[\s_-]*0?([1-8])\b/i;

/**
 * Accepts a raw sticker code, a URL, or a deep link.
 * Examples: "MUMM-03", "mummud://scan?code=MUMM-03",
 * "https://example.ee/#/skaneeri?kood=mumm-3".
 */
export function parseStickerCode(input: string | null | undefined): ParsedCode {
  const raw = String(input ?? '').trim();
  if (!raw) return { ok: false, reason: 'empty', raw };

  const direct = speciesByCode[raw.toUpperCase().replace(/\s+/g, '')];
  if (direct) return { ok: true, code: direct.code, species: direct, raw };

  const match = raw.match(CODE_PATTERN);
  if (match?.[1]) {
    const number = String(Number(match[1])).padStart(2, '0');
    const code = `MUMM-${number}`;
    const found = speciesByCode[code];
    if (found) return { ok: true, code: found.code, species: found, raw };
  }

  const byId = species.find((item) => raw.toLowerCase().includes(item.id));
  if (byId) return { ok: true, code: byId.code, species: byId, raw };

  return { ok: false, reason: 'unknown', raw };
}

export function qrPayloadFor(code: string) {
  return `MUMMUD:${code}`;
}

export const stickerCodes = species.map((item) => item.code);
