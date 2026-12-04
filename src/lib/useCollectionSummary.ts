import { useMemo } from 'react';
import type { Species } from '../data/species';
import { useCollectionStore, uniqueInsectIds } from './collectionStore';
import { useSpeciesCatalog } from './speciesCatalog';

export function useCollectionSummary() {
  const scans = useCollectionStore((state) => state.scans);
  const status = useCollectionStore((state) => state.status);
  const items = useSpeciesCatalog((state) => state.items);
  return useMemo(() => {
    const ids = uniqueInsectIds(scans);
    const collected = new Set(ids);
    const collectedSpecies = items.filter((item) => collected.has(item.id));
    const missing = items.filter((item) => !collected.has(item.id));
    const lastScan = scans[0] ?? null;
    const lastSpecies = lastScan
      ? items.find((item) => item.id === lastScan.insectId) ?? null
      : null;
    return {
      status,
      scans,
      ids,
      collected,
      collectedSpecies,
      missing,
      count: collectedSpecies.length,
      total: items.length,
      lastScan,
      lastSpecies,
      next: missing[0] ?? null,
    };
  }, [scans, status, items]);
}

export function factForToday(items: Species[], day = new Date()) {
  if (!items.length) return { species: null, fact: '' };
  const key = Math.floor(
    Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86_400_000
  );
  const item = items[Math.abs(key) % items.length];
  return { species: item, fact: item.fact };
}

export function greetingForHour(hour = new Date().getHours()) {
  if (hour < 11) return 'Tere hommikust';
  if (hour < 18) return 'Tere päevast';
  return 'Tere õhtust';
}

export function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat('et-EE', {
      day: 'numeric',
      month: 'long',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function formatFullDate(iso: string) {
  try {
    return new Intl.DateTimeFormat('et-EE', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

const MONTHS_LOCATIVE = [
  'jaanuaril',
  'veebruaril',
  'märtsil',
  'aprillil',
  'mail',
  'juunil',
  'juulil',
  'augustil',
  'septembril',
  'oktoobril',
  'novembril',
  'detsembril',
];

export function formatDateOn(iso: string) {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return `${date.getDate()}. ${MONTHS_LOCATIVE[date.getMonth()]} ${date.getFullYear()}`;
  } catch {
    return '';
  }
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function speciesLocationLine(item: Species) {
  return item.location.label;
}
