import 'server-only';

/**
 * Launch Library 2 (https://thespacedevs.com/llapi) replaces the retired
 * r/SpaceX API (api.spacexdata.com), which no longer responds.
 *
 * The free tier allows ~15 requests/hour per IP, so every call goes through a
 * `'use cache'` function (see `src/lib/data.ts`) and pages are prerendered /
 * ISR-cached. In development we default to the `lldev` mirror, which has no
 * rate limit but slightly stale data.
 */
const PROD_URL = 'https://ll.thespacedevs.com/2.3.0';
const DEV_URL = 'https://lldev.thespacedevs.com/2.3.0';

const BASE_URL =
  process.env.LL2_BASE_URL ?? (process.env.NODE_ENV === 'production' ? PROD_URL : DEV_URL);

export const SPACEX_AGENCY_ID = 121;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type Query = Record<string, string | number | undefined>;

/** Returns `null` on 404, throws `ApiError` on any other failure. */
export async function ll2<T>(path: string, query: Query = {}): Promise<T | null> {
  const url = new URL(`${BASE_URL}/${path.replace(/^\/|\/$/g, '')}/`);
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }

  const headers: HeadersInit = { Accept: 'application/json' };
  if (process.env.LL2_API_TOKEN) {
    headers.Authorization = `Token ${process.env.LL2_API_TOKEN}`;
  }

  const res = await fetchWithRetry(url, headers);

  if (res.status === 404) return null;
  if (res.status === 429) {
    throw new ApiError('Launch Library rate limit reached', 429);
  }
  if (!res.ok) {
    throw new ApiError(`Launch Library request failed: ${res.status}`, res.status);
  }
  return (await res.json()) as T;
}

const TIMEOUT_MS = 30_000;

/**
 * The API is occasionally slow (5–20 s) or briefly unavailable. Retry once on
 * network errors, timeouts and 5xx — but never on 429, since a retry would only
 * burn more of the hourly quota.
 */
async function fetchWithRetry(url: URL, headers: HeadersInit, attempt = 1): Promise<Response> {
  const retryable = attempt < 2;
  try {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (res.status >= 500 && retryable) return fetchWithRetry(url, headers, attempt + 1);
    return res;
  } catch (error) {
    if (retryable) return fetchWithRetry(url, headers, attempt + 1);
    throw new ApiError(`Launch Library unreachable: ${(error as Error).message}`, 503);
  }
}
