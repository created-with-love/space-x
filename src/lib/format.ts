// Formatting helpers. All dates are rendered in UTC so server and client
// output always match (no hydration mismatches across time zones).

const number = new Intl.NumberFormat('en-US');
const compactUsd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});
const dateFmt = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});
const dateTimeFmt = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
  timeZoneName: 'short',
});

export const formatNumber = (n: number) => number.format(Math.round(n));
export const formatUsd = (n: number) => compactUsd.format(n);
export const formatDate = (iso: string) => dateFmt.format(new Date(iso));
export const formatDateTime = (iso: string) => dateTimeFmt.format(new Date(iso));

export const metersToFeet = (m: number) => m * 3.28084;
export const kgToLb = (kg: number) => kg * 2.20462;

export function percent(part: number, total: number): string {
  if (!total) return '—';
  return `${((part / total) * 100).toFixed(1)}%`;
}

/** Extracts a YouTube video id from the URL shapes Launch Library returns. */
export function youtubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname === 'youtu.be') return u.pathname.slice(1) || null;
    if (!u.hostname.endsWith('youtube.com')) return null;
    if (u.searchParams.get('v')) return u.searchParams.get('v');
    const m = u.pathname.match(/^\/(?:live|embed|shorts)\/([\w-]{11})/);
    return m?.[1] ?? null;
  } catch {
    return null;
  }
}
