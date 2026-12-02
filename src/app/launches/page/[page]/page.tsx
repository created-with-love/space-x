import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { Suspense } from 'react';

import { LaunchGridSkeleton } from '@/components/launch-card';
import { LaunchesGrid, LaunchesHeader } from '@/components/launches-view';

// Pagination is a path segment (not ?page=) so every page can be
// prerendered/ISR-cached — important with the API's 15 req/hour limit.
// Only page 2 is built ahead of time; the rest are generated on first visit.
export function generateStaticParams() {
  return [{ page: '2' }];
}

function parsePage(raw: string): number | null {
  return /^[1-9]\d{0,4}$/.test(raw) ? Number(raw) : null;
}

export async function generateMetadata({
  params,
}: PageProps<'/launches/page/[page]'>): Promise<Metadata> {
  const page = parsePage((await params).page);
  return { title: page ? `Launch history — page ${page}` : 'Launch history' };
}

export default function LaunchesPagedPage({ params }: PageProps<'/launches/page/[page]'>) {
  return (
    <>
      <LaunchesHeader />
      <Suspense
        fallback={
          <div className="container-page pb-24">
            <LaunchGridSkeleton count={12} />
          </div>
        }
      >
        <PagedGrid params={params} />
      </Suspense>
    </>
  );
}

async function PagedGrid({ params }: Pick<PageProps<'/launches/page/[page]'>, 'params'>) {
  const page = parsePage((await params).page);
  if (!page) notFound();
  if (page === 1) permanentRedirect('/launches');
  return <LaunchesGrid page={page} />;
}
