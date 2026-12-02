import { notFound } from 'next/navigation';

import { LaunchCard } from '@/components/launch-card';
import { Pagination } from '@/components/pagination';
import { getLaunches, totalPages } from '@/lib/data';
import { formatNumber } from '@/lib/format';

export function LaunchesHeader() {
  return (
    <header className="container-page pt-32 pb-10">
      <p className="eyebrow">Mission archive</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-6xl">
        Launch history
      </h1>
    </header>
  );
}

export async function LaunchesGrid({ page }: { page: number }) {
  const data = await getLaunches(page);
  const total = totalPages(data.count);
  if (page > total || (page > 1 && data.results.length === 0)) notFound();

  return (
    <div className="container-page pb-24">
      <p className="text-muted mb-6 font-mono text-sm">
        {formatNumber(data.count)} launches · page {page} of {total}
      </p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.results.map((launch, i) => (
          <LaunchCard key={launch.id} launch={launch} priority={i < 3} />
        ))}
      </div>
      <Pagination page={page} total={total} />
    </div>
  );
}
