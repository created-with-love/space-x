'use client';

import Image from 'next/image';
import { useEffect, useRef, type CSSProperties } from 'react';

export interface LiftoffCallout {
  label: string;
  value: string;
  detail?: string;
}

interface Props {
  name: string;
  image: { src: string; width: number; height: number };
  callouts: LiftoffCallout[];
}

/**
 * Scroll-driven "liftoff" scene: a full-size rocket rises through a pinned
 * viewport faster than the page scrolls, engines blazing, while key specs fade
 * in one after another.
 *
 * Motion runs on CSS scroll-driven animations (compositor thread) where
 * supported; elsewhere a tiny rAF loop feeds `--p` (0…1) and the same scene is
 * computed with calc(). Reduced-motion users get a static layout instead.
 */
export function RocketLiftoff({ name, image, callouts }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || CSS.supports('animation-timeline: view()')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const p = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0;
      el.style.setProperty('--p', p.toFixed(4));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  // Each callout owns an equal slice of the scroll, starting once the rocket is moving.
  const slice = 0.8 / callouts.length;
  const ranges = callouts.map((_, i) => [0.12 + i * slice, 0.12 + (i + 1) * slice] as const);

  return (
    <>
      <section
        ref={ref}
        aria-label={`${name} liftoff`}
        className="liftoff relative h-[300svh] motion-reduce:hidden"
      >
        <div className="liftoff-stars sticky top-0 h-svh overflow-hidden">
          {/* Launch-pad glow, fades as the rocket clears the tower */}
          <div className="liftoff-pad pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(ellipse_at_bottom,rgba(255,138,61,0.35),rgba(255,90,30,0.08)_45%,transparent_70%)]" />

          <div className="liftoff-rocket absolute inset-x-0 top-full flex h-[min(220svh,2000px)] justify-center">
            <div className="relative h-full">
              <Image
                src={image.src}
                alt={`${name} rocket`}
                width={image.width}
                height={image.height}
                unoptimized
                className="relative z-10 h-full w-auto max-w-none drop-shadow-[0_0_30px_rgba(124,196,255,0.12)]"
              />
              {/* Exhaust plume */}
              <div className="pointer-events-none absolute top-[99%] left-1/2 h-[55svh] w-[300%] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(255,140,60,0.45),rgba(255,90,30,0.12)_40%,transparent_70%)] blur-xl" />
              <div className="liftoff-flame pointer-events-none absolute top-[98%] left-1/2 h-[32svh] w-[70%] -translate-x-1/2 bg-[radial-gradient(ellipse_50%_100%_at_top,#fffbe8,#ffd27a_18%,#ff8a3d_42%,rgba(255,80,20,0.35)_65%,transparent_80%)] mix-blend-screen blur-[3px]" />
            </div>
          </div>

          <p className="liftoff-hint eyebrow pointer-events-none absolute inset-x-0 top-24 text-center text-white/60">
            Scroll to launch ↓
          </p>

          {callouts.map((c, i) => {
            const [from, to] = ranges[i];
            const side = i % 2 === 0 ? 'md:left-[6%]' : 'md:right-[6%] md:text-right';
            return (
              <div
                key={c.label}
                className={`liftoff-callout pointer-events-none absolute inset-x-4 bottom-10 text-center md:inset-x-auto md:top-1/2 md:bottom-auto md:max-w-xs md:-translate-y-1/2 md:text-left ${side}`}
                style={
                  {
                    '--from': from,
                    '--to': to,
                    '--from-pct': `${from * 100}%`,
                    '--to-pct': `${to * 100}%`,
                  } as CSSProperties
                }
              >
                <div className="bg-space-950/60 inline-block rounded-2xl px-5 py-4 backdrop-blur-md md:bg-transparent md:p-0 md:backdrop-blur-none">
                  <p className="eyebrow">{c.label}</p>
                  <p className="mt-2 font-mono text-4xl font-semibold tracking-tight whitespace-nowrap text-white tabular-nums sm:text-6xl">
                    {c.value}
                  </p>
                  {c.detail && <p className="mt-1 text-sm text-white/60">{c.detail}</p>}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Reduced motion: same content, no movement. */}
      <section
        aria-label={`${name} at a glance`}
        className="container-page hidden items-center gap-12 py-16 motion-reduce:grid md:grid-cols-[auto_1fr]"
      >
        <Image
          src={image.src}
          alt={`${name} rocket`}
          width={image.width}
          height={image.height}
          unoptimized
          className="mx-auto h-[70svh] w-auto"
        />
        <dl className="grid gap-8 sm:grid-cols-2">
          {callouts.map(c => (
            <div key={c.label}>
              <dt className="eyebrow">{c.label}</dt>
              <dd className="mt-2 font-mono text-4xl font-semibold text-white">{c.value}</dd>
              {c.detail && <dd className="mt-1 text-sm text-white/60">{c.detail}</dd>}
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
