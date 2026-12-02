import Link from 'next/link';
import type { ReactNode } from 'react';

import type { LaunchStatus } from '@/lib/ll2/types';

/** Full-bleed looping background video with a poster for instant paint. */
export function VideoBackdrop({ src, poster }: { src: string; poster: string }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
      <video
        className="size-full object-cover opacity-60"
        src={src}
        poster={poster}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
      />
      <div className="from-space-950/40 via-space-950/30 to-space-950 absolute inset-0 bg-gradient-to-b" />
    </div>
  );
}

const STATUS_STYLES: Record<string, string> = {
  Success: 'bg-success/10 text-success ring-success/30',
  Failure: 'bg-danger/10 text-danger ring-danger/30',
  'Partial Failure': 'bg-warning/10 text-warning ring-warning/30',
};

export function StatusBadge({ status }: { status: LaunchStatus }) {
  const style =
    STATUS_STYLES[status.abbrev] ??
    STATUS_STYLES[status.name] ??
    'bg-accent/10 text-accent ring-accent/30';
  return (
    <span
      title={status.description}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[0.7rem] font-medium tracking-wider uppercase ring-1 ring-inset ${style}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {status.abbrev === 'TBD' || status.abbrev === 'TBC' ? status.name : status.abbrev}
    </span>
  );
}

export function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <dt className="eyebrow">{label}</dt>
      <dd className="mt-2 font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">
        {value}
      </dd>
      {hint && <dd className="text-muted mt-1 text-sm">{hint}</dd>}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow: string;
  title: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {title}
        </h2>
      </div>
      {action && (
        <Link href={action.href} className="group text-accent text-sm font-medium hover:text-white">
          {action.label}{' '}
          <span
            aria-hidden="true"
            className="inline-block transition-transform group-hover:translate-x-0.5"
          >
            →
          </span>
        </Link>
      )}
    </div>
  );
}

export function ButtonLink({
  href,
  children,
  variant = 'primary',
}: {
  href: string;
  children: ReactNode;
  variant?: 'primary' | 'ghost';
}) {
  const base =
    'inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold tracking-wide transition-colors';
  const styles =
    variant === 'primary'
      ? 'bg-white text-space-950 hover:bg-accent'
      : 'border border-white/25 text-white hover:border-white/60 hover:bg-white/5';
  return (
    <Link href={href} className={`${base} ${styles}`}>
      {children}
    </Link>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-white/[0.06] ${className}`} />;
}
