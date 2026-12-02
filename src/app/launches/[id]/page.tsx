import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense, type ReactNode } from 'react';

import { Skeleton, StatusBadge } from '@/components/ui';
import { YouTubeEmbed } from '@/components/youtube-embed';
import { getLaunch, getLaunches } from '@/lib/data';
import { formatDateTime, youtubeId } from '@/lib/format';
import type { LaunchDetail } from '@/lib/ll2/types';

const PLACEHOLDER_ID = '00000000-0000-0000-0000-000000000000';

// Prerender only the most recent launch (its data is already cached by the
// launches list); every other launch is generated on first visit (ISR).
export async function generateStaticParams() {
  try {
    const { results } = await getLaunches(1);
    return [{ id: results[0]?.id ?? PLACEHOLDER_ID }];
  } catch {
    // A flaky API must not fail the build: fall back to on-demand ISR only.
    return [{ id: PLACEHOLDER_ID }];
  }
}

/** The build-time placeholder id never reaches the (rate-limited) API. */
const loadLaunch = (id: string) => (id === PLACEHOLDER_ID ? null : getLaunch(id));

export async function generateMetadata({ params }: PageProps<'/launches/[id]'>): Promise<Metadata> {
  const launch = await loadLaunch((await params).id);
  if (!launch) return { title: 'Launch not found' };
  return {
    title: launch.mission?.name ?? launch.name,
    description: launch.mission?.description ?? undefined,
    openGraph: launch.image ? { images: [launch.image.image_url] } : undefined,
  };
}

export default function LaunchPage({ params }: PageProps<'/launches/[id]'>) {
  return (
    <Suspense fallback={<LaunchSkeleton />}>
      <LaunchContent params={params} />
    </Suspense>
  );
}

async function LaunchContent({ params }: Pick<PageProps<'/launches/[id]'>, 'params'>) {
  const launch = await loadLaunch((await params).id);
  if (!launch) notFound();

  const title = launch.mission?.name ?? launch.name;
  const video = launch.vid_urls
    .toSorted((a, b) => b.priority - a.priority)
    .map(v => ({ id: youtubeId(v.url), title: v.title ?? title }))
    .find(v => v.id !== null);
  const patch = launch.mission_patches[0];

  return (
    <article>
      <header className="relative isolate overflow-hidden pt-32 pb-12">
        {launch.image && (
          <div aria-hidden="true" className="absolute inset-0 -z-10">
            <Image
              src={launch.image.image_url}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-40"
            />
            <div className="from-space-950/50 via-space-950/70 to-space-950 absolute inset-0 bg-gradient-to-b" />
          </div>
        )}
        <div className="container-page flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="animate-fade-up max-w-3xl">
            <Link href="/launches" className="text-sm text-white/70 hover:text-white">
              ← All launches
            </Link>
            <p className="eyebrow mt-6 text-white/70">{launch.rocket.configuration.full_name}</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-6xl">
              {title}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-white/75">
              <StatusBadge status={launch.status} />
              <time dateTime={launch.net}>{formatDateTime(launch.net)}</time>
            </div>
          </div>
          {patch && (
            <Image
              src={patch.image_url}
              alt={`${patch.name} mission patch`}
              width={140}
              height={140}
              className="size-28 object-contain sm:size-36"
            />
          )}
        </div>
      </header>

      <div className="container-page grid gap-12 pb-24 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-10">
          {launch.mission?.description && (
            <section>
              <h2 className="eyebrow mb-4">Mission</h2>
              <p className="text-lg leading-relaxed text-white/85">{launch.mission.description}</p>
            </section>
          )}

          {launch.failreason && (
            <section className="border-danger/30 bg-danger/5 rounded-2xl border p-5">
              <h2 className="eyebrow text-danger mb-2">What went wrong</h2>
              <p className="text-white/85">{launch.failreason}</p>
            </section>
          )}

          {video?.id && (
            <section>
              <h2 className="eyebrow mb-4">Webcast</h2>
              <YouTubeEmbed id={video.id} title={video.title} />
            </section>
          )}

          {launch.info_urls.length > 0 && (
            <section>
              <h2 className="eyebrow mb-4">Links</h2>
              <ul className="flex flex-wrap gap-2">
                {launch.info_urls.map(link => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block rounded-full border border-white/15 px-4 py-2 text-sm text-white/80 hover:border-white/40 hover:text-white"
                    >
                      {link.title ?? link.source ?? 'More info'} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside>
          <FactSheet launch={launch} />
        </aside>
      </div>
    </article>
  );
}

function FactSheet({ launch }: { launch: LaunchDetail }) {
  const core = launch.rocket.launcher_stage?.[0];
  const landing = core?.landing;
  const customers = launch.mission?.agencies?.map(a => a.name).join(', ');

  const facts: [string, ReactNode][] = [
    ['Rocket', launch.rocket.configuration.full_name],
    [
      'Booster',
      core?.launcher &&
        `${core.launcher.serial_number}${core.launcher_flight_number ? ` · flight ${core.launcher_flight_number}` : ''}`,
    ],
    [
      'Landing',
      landing?.attempt &&
        `${landing.success === null ? 'Pending' : landing.success ? 'Success' : 'Failed'}${
          landing.location ? ` · ${landing.location.abbrev || landing.location.name}` : ''
        }`,
    ],
    ['Mission type', launch.mission?.type],
    ['Orbit', launch.mission?.orbit?.name],
    ['Customer', customers],
    ['Launch pad', launch.pad?.name],
    ['Location', launch.pad?.location.name],
  ];

  return (
    <dl className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.02] px-5">
      {facts
        .filter(([, value]) => Boolean(value))
        .map(([label, value]) => (
          <div key={label} className="py-4">
            <dt className="eyebrow">{label}</dt>
            <dd className="mt-1 text-white">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

function LaunchSkeleton() {
  return (
    <div className="container-page space-y-6 pt-32 pb-24">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-14 w-2/3" />
      <Skeleton className="h-5 w-64" />
      <div className="grid gap-12 pt-10 lg:grid-cols-[1fr_20rem]">
        <Skeleton className="h-72" />
        <Skeleton className="h-96" />
      </div>
    </div>
  );
}
