import Link from 'next/link';

export const launchesPageHref = (page: number) =>
  page <= 1 ? '/launches' : `/launches/page/${page}`;

/** Page numbers to show, with `null` marking a gap: 1 … 4 5 6 … 63 */
function pageWindow(current: number, total: number): (number | null)[] {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter(p => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | null)[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push(null);
    out.push(p);
  });
  return out;
}

export function Pagination({ page, total }: { page: number; total: number }) {
  if (total <= 1) return null;

  const arrow =
    'grid h-10 min-w-10 place-items-center rounded-full border border-white/15 px-3 text-sm text-white/80 hover:border-white/40 hover:text-white';
  const disabled = 'pointer-events-none opacity-30';

  return (
    <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-2">
      <Link
        href={launchesPageHref(page - 1)}
        aria-label="Previous page"
        aria-disabled={page <= 1}
        tabIndex={page <= 1 ? -1 : undefined}
        className={`${arrow} ${page <= 1 ? disabled : ''}`}
      >
        ←
      </Link>

      <ol className="flex items-center gap-1">
        {pageWindow(page, total).map((p, i) =>
          p === null ? (
            <li key={`gap-${i}`} aria-hidden="true" className="text-muted px-1">
              …
            </li>
          ) : (
            <li
              key={p}
              className={Math.abs(p - page) > 1 && p !== 1 && p !== total ? 'hidden sm:block' : ''}
            >
              <Link
                href={launchesPageHref(p)}
                aria-current={p === page ? 'page' : undefined}
                className={`grid h-10 min-w-10 place-items-center rounded-full px-3 font-mono text-sm tabular-nums ${
                  p === page
                    ? 'text-space-950 bg-white'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                {p}
              </Link>
            </li>
          ),
        )}
      </ol>

      <Link
        href={launchesPageHref(page + 1)}
        aria-label="Next page"
        aria-disabled={page >= total}
        tabIndex={page >= total ? -1 : undefined}
        className={`${arrow} ${page >= total ? disabled : ''}`}
      >
        →
      </Link>
    </nav>
  );
}
