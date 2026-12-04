import { species as seedSpecies, type Species } from '../data/species';
import { bugShareUrl } from './share';

export { APP_SHARE_URL, bugShareUrl } from './share';

export type ParsedCode =
  | { ok: true; code: string; species: Species; raw: string }
  | { ok: false; reason: 'empty' | 'unknown'; raw: string };

const CODE_PATTERN = /(?:MUMM|KLEEPS)[\s_-]*(\d{1,4})\b/i;

/**
 * Accepts a raw sticker code, a URL, or a deep link.
 * Examples: "MUMM-03", "MUMMUD:MUMM-09", "mummud://scan?code=MUMM-03",
 * "https://example.ee/#/skaneeri?kood=mumm-3".
 */
export function parseStickerCode(
  input: string | null | undefined,
  items: Species[] = seedSpecies,
): ParsedCode {
  const raw = String(input ?? '').trim();
  if (!raw) return { ok: false, reason: 'empty', raw };

  const byCode = new Map(
    items.map((item) => [item.code.toUpperCase().replace(/\s+/g, ''), item]),
  );
  const direct = byCode.get(raw.toUpperCase().replace(/\s+/g, ''));
  if (direct) return { ok: true, code: direct.code, species: direct, raw };

  // Short public links use only the numeric part, e.g. ?bug=09.
  const numeric = raw.match(/^\d{1,4}$/);
  if (numeric) {
    const code = `MUMM-${numeric[0].padStart(2, '0')}`;
    const found = byCode.get(code);
    if (found) return { ok: true, code: found.code, species: found, raw };
  }

  const query = raw.match(/[?&](?:bug|code|kood)=([^&#]+)/i);
  if (query?.[1]) {
    const value = decodeURIComponent(query[1]).trim();
    const queryNumeric = value.match(/^\d{1,4}$/);
    const code = queryNumeric
      ? `MUMM-${queryNumeric[0].padStart(2, '0')}`
      : value.toUpperCase().replace(/\s+/g, '');
    const found = byCode.get(code);
    if (found) return { ok: true, code: found.code, species: found, raw };
  }

  const match = raw.match(CODE_PATTERN);
  if (match?.[1]) {
    const number = String(Number(match[1])).padStart(2, '0');
    const code = `MUMM-${number}`;
    const found = byCode.get(code);
    if (found) return { ok: true, code: found.code, species: found, raw };
  }

  const byId = items.find((item) => raw.toLowerCase().includes(item.id));
  if (byId) return { ok: true, code: byId.code, species: byId, raw };

  return { ok: false, reason: 'unknown', raw };
}

export function qrPayloadFor(code: string) {
  return bugShareUrl(code);
}

export function stickerCodes(items: Species[] = seedSpecies) {
  return items.map((item) => item.code);
}
