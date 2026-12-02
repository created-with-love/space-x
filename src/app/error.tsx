'use client';

import Link from 'next/link';

export default function RouteError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <section className="container-page flex min-h-[70svh] flex-col items-start justify-center pt-24">
      <p className="eyebrow">Houston, we have a problem</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
        Launch data is temporarily unavailable.
      </h1>
      <p className="mt-4 max-w-lg text-white/70">
        Our data provider may be rate-limiting requests. Please try again in a few minutes.
      </p>
      <div className="mt-8 flex gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="text-space-950 hover:bg-accent rounded-full bg-white px-6 py-3 text-sm font-semibold"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white hover:border-white/60"
        >
          Home
        </Link>
      </div>
    </section>
  );
}
