'use client';

import { catchError, type ErrorInfo } from 'next/error';

/** Keeps a failing data section (e.g. API rate limit) from taking down the page. */
function SectionError({ label }: { label: string }, { retry }: ErrorInfo) {
  return (
    <div className="text-muted flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-6 text-sm">
      <p>
        Couldn’t load {label} right now — the launch data service may be busy. Please try again in a
        moment.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="rounded-full border border-white/20 px-4 py-2 font-medium text-white hover:border-white/50"
      >
        Retry
      </button>
    </div>
  );
}

export const SectionBoundary = catchError(SectionError);
