import { localBackend } from './localBackend';
import { apiBaseUrl, restBackend } from './restBackend';
import type { Backend } from './types';

export const backend: Backend = apiBaseUrl ? restBackend : localBackend;
export const hasRemoteBackend = Boolean(apiBaseUrl);

export function describeBackend() {
  return hasRemoteBackend
    ? 'REST-server'
    : 'Demorežiim — andmed salvestatakse sellesse seadmesse';
}
