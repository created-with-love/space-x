import type { Metadata } from 'next';
import { Suspense } from 'react';

import { LaunchGridSkeleton } from '@/components/launch-card';
import { LaunchesGrid, LaunchesHeader } from '@/components/launches-view';

export const metadata: Metadata = {
  title: 'Launch history',
  description: 'Every past SpaceX launch, newest first.',
};

export default function LaunchesPage() {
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
        <LaunchesGrid page={1} />
      </Suspense>
    </>
  );
}
