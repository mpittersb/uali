const CONSENT_COOKIE = 'consent';
const CONSENT_MAX_AGE_DAYS = 182;

export type ConsentValue = 'accepted' | 'rejected';

export function getStoredConsent(): ConsentValue | null {
  if (typeof document === 'undefined') return null;

  const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=(accepted|rejected)`));
  return (match?.[1] as ConsentValue) ?? null;
}

export function storeConsent(value: ConsentValue): void {
  if (typeof document === 'undefined') return;

  const maxAge = CONSENT_MAX_AGE_DAYS * 24 * 60 * 60;
  document.cookie = `${CONSENT_COOKIE}=${value}; path=/; max-age=${maxAge}; SameSite=Lax`;
}
