import Image from 'next/image';
import Link from 'next/link';

import { formatDate } from '@/lib/format';
import type { LaunchListItem } from '@/lib/ll2/types';

import { Skeleton, StatusBadge } from './ui';

export function LaunchCard({
  launch,
  priority = false,
}: {
  launch: LaunchListItem;
  priority?: boolean;
}) {
  const img = launch.image?.thumbnail_url ?? launch.image?.image_url;
  const missionName = launch.mission?.name ?? launch.name.split('|').pop()?.trim();

  return (
    <article className="group bg-space-900 relative flex flex-col overflow-hidden rounded-2xl border border-white/10 transition-colors hover:border-white/25">
      <div className="bg-space-800 relative aspect-[16/10] overflow-hidden">
        {img ? (
          <Image
            src={img}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="text-muted grid size-full place-items-center">No image</div>
        )}
        <div className="from-space-900 absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t to-transparent" />
        <div className="absolute top-3 left-3">
          <StatusBadge status={launch.status} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="text-muted font-mono text-xs">
          <time dateTime={launch.net}>{formatDate(launch.net)}</time>
          {' · '}
          {launch.rocket.configuration.full_name}
        </p>
        <h3 className="text-lg leading-snug font-semibold text-white">
          {/* Stretched link: the whole card is clickable. */}
          <Link
            href={`/launches/${launch.id}`}
            prefetch={true}
            className="after:absolute after:inset-0"
          >
            {missionName}
          </Link>
        </h3>
        <p className="text-muted mt-auto flex flex-wrap gap-x-3 gap-y-1 text-sm">
          {launch.mission?.orbit && <span>{launch.mission.orbit.name}</span>}
          {launch.pad && <span className="truncate">{launch.pad.location.name}</span>}
        </p>
      </div>
    </article>
  );
}

export function LaunchCardSkeleton() {
  return (
    <div className="bg-space-900 overflow-hidden rounded-2xl border border-white/10">
      <Skeleton className="aspect-[16/10] rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}

export function LaunchGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <LaunchCardSkeleton key={i} />
      ))}
    </div>
  );
}
