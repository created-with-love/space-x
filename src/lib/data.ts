import 'server-only';

import { cacheLife } from 'next/cache';

import { ll2, SPACEX_AGENCY_ID } from './ll2/client';
import type { Agency, LauncherConfig, LaunchDetail, LaunchListItem, Paginated } from './ll2/types';
import { getRocketMeta, type RocketMeta } from './rockets';

export const LAUNCHES_PER_PAGE = 12;

/** Launch statuses that will not change any more. */
const FINAL_STATUS_IDS = new Set([3, 4, 7]); // Success, Failure, Partial Failure

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** SpaceX company profile, stats and full launcher list — one request. */
export async function getAgency(): Promise<Agency> {
  'use cache';
  cacheLife('hours');

  const agency = await ll2<Agency>(`agencies/${SPACEX_AGENCY_ID}`);
  if (!agency) throw new Error('SpaceX agency not found in Launch Library');
  return agency;
}

export interface RocketStats {
  launches: number;
  successes: number;
  failures: number;
  landingAttempts: number;
  landings: number;
  /** Earliest maiden flight across all variants (ISO date). */
  firstFlight: string | null;
}

export interface Rocket {
  meta: RocketMeta;
  config: LauncherConfig;
  /** Aggregated across every variant of the family (e.g. all Falcon 9 blocks). */
  stats: RocketStats;
}

/** Derived from `getAgency()`, so it costs no extra API request. */
export async function getRocket(slug: string): Promise<Rocket | null> {
  const meta = getRocketMeta(slug);
  if (!meta) return null;

  const { launcher_list: configs } = await getAgency();
  const config =
    configs.find(c => c.id === meta.configId) ??
    configs.find(c => c.name === meta.name && c.active);
  if (!config) return null;

  const family = configs.filter(c => c.name === meta.name);
  const sum = (key: keyof LauncherConfig) =>
    family.reduce((acc, c) => acc + (Number(c[key]) || 0), 0);

  return {
    meta,
    config,
    stats: {
      launches: sum('total_launch_count'),
      successes: sum('successful_launches'),
      failures: sum('failed_launches'),
      landingAttempts: sum('attempted_landings'),
      landings: sum('successful_landings'),
      firstFlight:
        family
          .map(c => c.maiden_flight)
          .filter((d): d is string => Boolean(d))
          .sort()[0] ?? null,
    },
  };
}

/** Past SpaceX launches, newest first. */
export async function getLaunches(page: number): Promise<Paginated<LaunchListItem>> {
  'use cache';
  // The first page changes with every launch; older pages barely move.
  if (page === 1) cacheLife('hours');
  else cacheLife('days');

  const data = await ll2<Paginated<LaunchListItem>>('launches/previous', {
    lsp__id: SPACEX_AGENCY_ID,
    limit: LAUNCHES_PER_PAGE,
    offset: (page - 1) * LAUNCHES_PER_PAGE,
    mode: 'normal',
  });
  return data ?? { count: 0, next: null, previous: null, results: [] };
}

export async function getNextLaunch(): Promise<LaunchListItem | null> {
  'use cache';
  cacheLife('hours');

  const data = await ll2<Paginated<LaunchListItem>>('launches/upcoming', {
    lsp__id: SPACEX_AGENCY_ID,
    limit: 1,
    mode: 'normal',
  });
  return data?.results[0] ?? null;
}

export async function getLaunch(id: string): Promise<LaunchDetail | null> {
  'use cache';
  // Don't spend rate-limited requests on ids that can't exist.
  if (!UUID_RE.test(id)) {
    cacheLife('max');
    return null;
  }

  const launch = await ll2<LaunchDetail>(`launches/${id}`, { mode: 'detailed' });
  if (launch && FINAL_STATUS_IDS.has(launch.status.id)) cacheLife('days');
  else cacheLife('hours');
  return launch;
}

export function totalPages(count: number): number {
  return Math.max(1, Math.ceil(count / LAUNCHES_PER_PAGE));
}
