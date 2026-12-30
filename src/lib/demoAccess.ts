import type { AppUser } from './types';

/** Clickable test codes are for admins and the shared demo account only. */
export function canUseDemoCodes(user: AppUser | null | undefined) {
  return user?.isAdmin === true || user?.isDemo === true;
}
