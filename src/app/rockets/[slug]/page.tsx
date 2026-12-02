import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense, type ReactNode } from 'react';

import { SectionBoundary } from '@/components/section-boundary';
import { RocketLiftoff, type LiftoffCallout } from '@/components/rocket-liftoff';
import { Skeleton, Stat } from '@/components/ui';
import { VideoBackdrop } from '@/components/video-backdrop';
import { getRocket, type Rocket } from '@/lib/data';
import { formatDate, formatNumber, formatUsd, kgToLb, metersToFeet, percent } from '@/lib/format';
import { getRocketMeta, ROCKETS } from '@/lib/rockets';

export function generateStaticParams() {
  return ROCKETS.map(r => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<'/rockets/[slug]'>): Promise<Metadata> {
  const meta = getRocketMeta((await params).slug);
  if (!meta) return {};
  return { title: meta.name, description: meta.tagline };
}

// `params` is awaited inside <Suspense> so the route keeps an instant static
// shell for client navigations (Cache Components requirement).
export default function RocketPage({ params }: PageProps<'/rockets/[slug]'>) {
  return (
    <Suspense
      fallback={
        <>
          <div className="min-h-[70svh]" />
          <RocketSkeleton />
        </>
      }
    >
      <RocketView params={params} />
    </Suspense>
  );
}

async function RocketView({ params }: Pick<PageProps<'/rockets/[slug]'>, 'params'>) {
  const { slug } = await params;
  const meta = getRocketMeta(slug);
  if (!meta) notFound();

  const index = ROCKETS.findIndex(r => r.slug === slug);
  const prev = ROCKETS[(index - 1 + ROCKETS.length) % ROCKETS.length];
  const next = ROCKETS[(index + 1) % ROCKETS.length];

  return (
    <>
      <section className="relative isolate flex min-h-[70svh] items-end pt-24 pb-14">
        <VideoBackdrop name={meta.backdrop} priority />
        <div className="container-page animate-fade-up">
          <p className="eyebrow text-white/70">Rocket</p>
          <h1 className="mt-3 text-5xl font-semibold tracking-tight text-white sm:text-7xl">
            {meta.name}
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/75">{meta.tagline}</p>
        </div>
      </section>

      <SectionBoundary label="rocket details">
        <Suspense fallback={<RocketSkeleton />}>
          <RocketDetails slug={slug} />
        </Suspense>
      </SectionBoundary>

      <nav aria-label="Other rockets" className="container-page grid gap-4 pb-20 sm:grid-cols-2">
        {[
          { r: prev, dir: 'Previous' },
          { r: next, dir: 'Next' },
        ].map(({ r, dir }) => (
          <Link
            key={dir}
            href={`/rockets/${r.slug}`}
            prefetch={true}
            className={`group rounded-2xl border border-white/10 p-6 transition-colors hover:border-white/30 ${
              dir === 'Next' ? 'sm:text-right' : ''
            }`}
          >
            <span className="eyebrow">{dir}</span>
            <span className="group-hover:text-accent mt-2 block text-xl font-semibold text-white">
              {dir === 'Previous' && '← '}
              {r.name}
              {dir === 'Next' && ' →'}
            </span>
          </Link>
        ))}
      </nav>
    </>
  );
}

async function RocketDetails({ slug }: { slug: string }) {
  const rocket = await getRocket(slug);
  if (!rocket) notFound();
  const { config, stats, meta } = rocket;

  return (
    <>
      <RocketLiftoff name={meta.name} image={meta.image} callouts={liftoffCallouts(rocket)} />
      <div className="container-page grid gap-12 py-20 lg:grid-cols-2 lg:gap-20">
        <div className="space-y-12">
          <section>
            <h2 className="eyebrow">Overview</h2>
            <p className="mt-4 text-lg leading-relaxed text-white/80">{config.description}</p>
            <div className="mt-6 flex flex-wrap gap-2 text-sm">
              <Pill>{config.active ? 'Active' : 'Retired'}</Pill>
              {config.reusable && <Pill>Reusable</Pill>}
              {config.full_name !== meta.name && <Pill>{config.full_name}</Pill>}
            </div>
            {config.wiki_url && (
              <a
                href={config.wiki_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent mt-6 inline-block text-sm font-medium hover:text-white"
              >
                Read more on Wikipedia ↗
              </a>
            )}
          </section>

          <section>
            <h2 className="eyebrow mb-4">Flight record</h2>
            <dl className="grid grid-cols-2 gap-4">
              <Stat label="Launches" value={formatNumber(stats.launches)} />
              <Stat
                label="Success rate"
                value={percent(stats.successes, stats.launches)}
                hint={`${stats.failures} failed`}
              />
              {stats.landingAttempts > 0 && (
                <Stat
                  label="Landings"
                  value={formatNumber(stats.landings)}
                  hint={`of ${formatNumber(stats.landingAttempts)} attempts`}
                />
              )}
              {stats.firstFlight && (
                <Stat
                  label="First flight"
                  value={stats.firstFlight.slice(0, 4)}
                  hint={formatDate(stats.firstFlight)}
                />
              )}
            </dl>
          </section>
        </div>

        <section>
          <h2 className="eyebrow mb-4">Specifications</h2>
          <SpecTable rocket={rocket} />
        </section>
      </div>
    </>
  );
}

/** The headline numbers that fade in during the liftoff scene. */
function liftoffCallouts({ config: c, stats }: Rocket): LiftoffCallout[] {
  const items: (LiftoffCallout | null)[] = [
    c.length
      ? {
          label: 'Height',
          value: `${c.length} m`,
          detail: `${metersToFeet(c.length).toFixed(0)} ft tall`,
        }
      : null,
    c.to_thrust
      ? {
          label: 'Thrust at liftoff',
          value: `${formatNumber(c.to_thrust)} kN`,
          detail: `${formatNumber(c.to_thrust * 224.809)} lbf`,
        }
      : null,
    c.leo_capacity
      ? {
          label: 'Payload to LEO',
          value: `${formatNumber(c.leo_capacity)} kg`,
          detail: `${formatNumber(kgToLb(c.leo_capacity))} lb`,
        }
      : null,
    stats.launches
      ? {
          label: 'Launches',
          value: formatNumber(stats.launches),
          detail: `${percent(stats.successes, stats.launches)} success rate`,
        }
      : null,
  ];
  return items.filter((x): x is LiftoffCallout => x !== null);
}

function SpecTable({ rocket: { config } }: { rocket: Rocket }) {
  const c = config;
  const rows: [string, string | null][] = [
    ['Height', when(c.length, m => `${m} m / ${metersToFeet(m).toFixed(1)} ft`)],
    ['Diameter', when(c.diameter, m => `${m} m / ${metersToFeet(m).toFixed(1)} ft`)],
    ['Mass', when(c.launch_mass, t => payload(t * 1000))],
    ['Thrust at liftoff', when(c.to_thrust, kn => `${formatNumber(kn)} kN`)],
    ['Stages', when(c.max_stage, String)],
    ['Payload to LEO', when(c.leo_capacity, payload)],
    ['Payload to GTO', when(c.gto_capacity, payload)],
    ['Payload to SSO', when(c.sso_capacity, payload)],
    ['Cost per launch', when(c.launch_cost, formatUsd)],
  ];

  return (
    <table className="w-full text-sm">
      <tbody>
        {rows
          .filter((row): row is [string, string] => Boolean(row[1]))
          .map(([label, value]) => (
            <tr key={label} className="border-b border-white/10 last:border-0">
              <th
                scope="row"
                className="text-muted py-4 pr-4 text-left font-mono text-xs font-normal tracking-wider uppercase"
              >
                {label}
              </th>
              <td className="py-4 text-right font-medium text-white tabular-nums">{value}</td>
            </tr>
          ))}
      </tbody>
    </table>
  );
}

/** Formats a value only when the API provided one (null/0 → hidden row). */
const when = (v: number | null, fmt: (n: number) => string) => (v ? fmt(v) : null);

const payload = (kg: number) => `${formatNumber(kg)} kg / ${formatNumber(kgToLb(kg))} lb`;

function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-white/15 px-3 py-1 text-white/80">{children}</span>
  );
}

function RocketSkeleton() {
  return (
    <div className="container-page grid gap-12 py-20 lg:grid-cols-2">
      <div className="space-y-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-28" />
        <Skeleton className="h-48" />
      </div>
      <Skeleton className="h-96" />
    </div>
  );
}
