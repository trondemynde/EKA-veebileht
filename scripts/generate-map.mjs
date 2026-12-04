#!/usr/bin/env node
/**
 * Rebuilds the branded, offline Estonia map from a public-domain geodata file.
 * Source: georgique/world-geojson (ISC), simplified country outline with islands.
 *
 * Run with: npm run map
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const geojson = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data/estonia.geojson'), 'utf8')
);

const BOUNDS = {
  minLng: 21.55,
  maxLng: 28.35,
  minLat: 57.45,
  maxLat: 59.85,
};
const WIDTH = 400;
const HEIGHT = 300;

const projectX = (lng) =>
  ((lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * WIDTH;
const projectY = (lat) =>
  ((BOUNDS.maxLat - lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * HEIGHT;

const rings = [];
for (const feature of geojson.features) {
  if (feature.geometry.type !== 'Polygon') continue;
  const ring = feature.geometry.coordinates[0];
  if (ring.length < 4) continue;
  const step = ring.length > 250 ? 3 : ring.length > 80 ? 2 : 1;
  const sampled = ring.filter(
    (_, index) => index % step === 0 || index === ring.length - 1
  );
  rings.push(
    `M${sampled
      .map(([lng, lat]) => `${projectX(lng).toFixed(1)} ${projectY(lat).toFixed(1)}`)
      .join('L')}Z`
  );
}

const labels = [
  ['TALLINN', 59.437, 24.753],
  ['TARTU', 58.378, 26.729],
  ['PÄRNU', 58.386, 24.497],
  ['NARVA', 59.379, 28.179],
  ['SAAREMAA', 58.42, 22.55],
  ['HIIUMAA', 58.9, 22.4],
  ['SOOMAA', 58.44, 25.1],
  ['LAHEMAA', 59.5, 25.9],
  ['VÕRUMAA', 57.85, 27.0],
].map(([name, lat, lng]) => ({
  name,
  lat,
  lng,
  small: ['SOOMAA', 'LAHEMAA', 'VÕRUMAA'].includes(name),
}));

const output = `// Generated from scripts/data/estonia.geojson (ISC). Do not edit by hand.
// Regenerate with: npm run map
export const MAP_VIEWBOX = { width: ${WIDTH}, height: ${HEIGHT} } as const;
export const ESTONIA_BOUNDS = ${JSON.stringify(BOUNDS)} as const;
export const ESTONIA_PATH =
  ${JSON.stringify(rings.join(''))};

export type MapLabel = { name: string; lat: number; lng: number; small?: boolean };
export const MAP_LABELS: MapLabel[] = ${JSON.stringify(labels)};

export function projectGeo(lat: number, lng: number) {
  return {
    x: ((lng - ESTONIA_BOUNDS.minLng) / (ESTONIA_BOUNDS.maxLng - ESTONIA_BOUNDS.minLng)) * MAP_VIEWBOX.width,
    y: ((ESTONIA_BOUNDS.maxLat - lat) / (ESTONIA_BOUNDS.maxLat - ESTONIA_BOUNDS.minLat)) * MAP_VIEWBOX.height,
  };
}

export function isInsideEstonia(lat: number, lng: number) {
  return (
    lat >= ESTONIA_BOUNDS.minLat &&
    lat <= ESTONIA_BOUNDS.maxLat &&
    lng >= ESTONIA_BOUNDS.minLng &&
    lng <= ESTONIA_BOUNDS.maxLng
  );
}
`;

fs.writeFileSync(path.join(root, 'src/data/estoniaMap.ts'), output, 'utf8');
console.log(`Wrote src/data/estoniaMap.ts (${rings.length} polygon rings).`);
