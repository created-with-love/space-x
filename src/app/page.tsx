import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';

import { Countdown } from '@/components/countdown';
import { LaunchCard, LaunchGridSkeleton } from '@/components/launch-card';
import { SectionBoundary } from '@/components/section-boundary';
import { ButtonLink, SectionHeading, Skeleton, Stat, StatusBadge } from '@/components/ui';
import { VideoBackdrop } from '@/components/video-backdrop';
import { getAgency, getLaunches, getNextLaunch } from '@/lib/data';
import { formatDateTime, formatNumber, percent } from '@/lib/format';
import { ROCKETS } from '@/lib/rockets';

export default function HomePage() {
  return (
    <>
      <section className="relative isolate flex min-h-[92svh] items-end pt-24 pb-16 sm:pb-24">
        <VideoBackdrop name="space" priority />
        <div className="container-page animate-fade-up">
          <p className="eyebrow text-white/70">Rockets · Launches · Missions</p>
          <h1 className="mt-4 max-w-3xl text-5xl leading-[1.05] font-semibold tracking-tight text-white sm:text-7xl">
            From Falcon&nbsp;1 to Starship.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/75">
            Specs, launch records and mission archives for every SpaceX rocket — updated from live
            launch data.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="#rockets">Explore rockets</ButtonLink>
            <ButtonLink href="/launches" variant="ghost">
              Launch history
            </ButtonLink>
          </div>
        </div>
      </section>

      <div className="container-page space-y-24 py-20 sm:space-y-32">
        <SectionBoundary label="the next launch">
          <Suspense fallback={<Skeleton className="h-40" />}>
            <NextLaunch />
          </Suspense>
        </SectionBoundary>

        <section aria-labelledby="stats-heading">
          <h2 id="stats-heading" className="sr-only">
            SpaceX in numbers
          </h2>
          <SectionBoundary label="company stats">
            <Suspense fallback={<Skeleton className="h-64" />}>
              <CompanyStats />
            </Suspense>
          </SectionBoundary>
        </section>

        <section id="rockets" className="scroll-mt-24">
          <SectionHeading eyebrow="The fleet" title="Rockets" />
          <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {ROCKETS.map(rocket => (
              <li key={rocket.slug}>
                <Link
                  href={`/rockets/${rocket.slug}`}
                  prefetch={true}
                  className="group from-space-800 to-space-900 relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b p-4 transition-colors hover:border-white/30 sm:p-6"
                >
                  <div className="relative mx-auto mb-4 h-44 w-full sm:mb-6 sm:h-72">
                    <Image
                      src={rocket.image.src}
                      alt=""
                      fill
                      sizes="160px"
                      className="object-contain transition-transform duration-500 group-hover:-translate-y-2"
                    />
                  </div>
                  <h3 className="text-lg font-semibold text-white sm:text-xl">{rocket.name}</h3>
                  <p className="text-muted mt-2 hidden text-sm leading-relaxed sm:block">
                    {rocket.tagline}
                  </p>
                  <span className="text-accent mt-4 text-sm font-medium">
                    View specs <span aria-hidden="true">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <SectionHeading
            eyebrow="Mission archive"
            title="Latest launches"
            action={{ href: '/launches', label: 'All launches' }}
          />
          <SectionBoundary label="recent launches">
            <Suspense fallback={<LaunchGridSkeleton count={3} />}>
              <LatestLaunches />
            </Suspense>
          </SectionBoundary>
        </section>
      </div>
    </>
  );
}

async function NextLaunch() {
  const launch = await getNextLaunch();
  if (!launch) return null;

  return (
    <section
      aria-labelledby="next-launch"
      className="from-space-800 via-space-900 to-space-950 relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br p-6 sm:p-10"
    >
      <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <p className="eyebrow">Next launch</p>
            <StatusBadge status={launch.status} />
          </div>
          <h2 id="next-launch" className="mt-3 text-2xl font-semibold text-white sm:text-3xl">
            <Link href={`/launches/${launch.id}`} prefetch={true} className="hover:text-accent">
              {launch.mission?.name ?? launch.name}
            </Link>
          </h2>
          <p className="text-muted mt-2 text-sm">
            {launch.rocket.configuration.full_name}
            {launch.pad && ` · ${launch.pad.location.name}`}
            {' · '}
            <time dateTime={launch.net}>{formatDateTime(launch.net)}</time>
          </p>
        </div>
        <p className="text-3xl font-semibold text-white sm:text-5xl">
          <Countdown target={launch.net} />
        </p>
      </div>
    </section>
  );
}

async function CompanyStats() {
  const agency = await getAgency();

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
      <div>
        <p className="eyebrow">Company</p>
        <p className="mt-4 text-lg leading-relaxed text-white/80">{agency.description}</p>
        <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm">
          {agency.founding_year && (
            <div>
              <dt className="text-muted">Founded</dt>
              <dd className="font-medium text-white">{agency.founding_year}</dd>
            </div>
          )}
          {agency.administrator && (
            <div>
              <dt className="text-muted">Leadership</dt>
              <dd className="font-medium text-white">{agency.administrator}</dd>
            </div>
          )}
        </dl>
      </div>

      <dl className="grid grid-cols-2 gap-4 self-start">
        <Stat label="Total launches" value={formatNumber(agency.total_launch_count)} />
        <Stat
          label="Success rate"
          value={percent(agency.successful_launches, agency.total_launch_count)}
          hint={`${formatNumber(agency.successful_launches)} successful`}
        />
        <Stat
          label="Booster landings"
          value={formatNumber(agency.successful_landings)}
          hint={`${percent(agency.successful_landings, agency.attempted_landings)} of attempts`}
        />
        <Stat
          label="Success streak"
          value={formatNumber(agency.consecutive_successful_launches)}
          hint="consecutive launches"
        />
      </dl>
    </div>
  );
}

async function LatestLaunches() {
  const { results } = await getLaunches(1);
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {results.slice(0, 3).map(launch => (
        <LaunchCard key={launch.id} launch={launch} />
      ))}
    </div>
  );
}
