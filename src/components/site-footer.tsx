import Image from 'next/image';
import Link from 'next/link';

import { ROCKETS } from '@/lib/rockets';

const SOCIAL = [
  { href: 'https://www.spacex.com/', label: 'spacex.com' },
  { href: 'https://x.com/SpaceX', label: 'X' },
  { href: 'https://www.youtube.com/@SpaceX', label: 'YouTube' },
  { href: 'https://www.flickr.com/photos/spacex/', label: 'Flickr' },
];

export function SiteFooter() {
  return (
    <footer className="bg-space-950 mt-auto border-t border-white/10">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4 lg:col-span-2">
          <Image src="/logo.svg" alt="SpaceX" width={139} height={17} />
          <p className="text-muted max-w-sm text-sm leading-relaxed">
            An unofficial fan project exploring SpaceX rockets and launch history. Not affiliated
            with Space Exploration Technologies Corp.
          </p>
        </div>

        <nav aria-label="Rockets">
          <p className="eyebrow mb-4">Explore</p>
          <ul className="space-y-2.5 text-sm">
            {ROCKETS.map(r => (
              <li key={r.slug}>
                <Link href={`/rockets/${r.slug}`} className="text-white/75 hover:text-white">
                  {r.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/launches" className="text-white/75 hover:text-white">
                Launch history
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="SpaceX elsewhere">
          <p className="eyebrow mb-4">Follow</p>
          <ul className="space-y-2.5 text-sm">
            {SOCIAL.map(s => (
              <li key={s.href}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/75 hover:text-white"
                >
                  {s.label} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/5">
        <p className="container-page text-muted py-5 text-xs">
          Launch data by{' '}
          <a
            href="https://thespacedevs.com/llapi"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-white/30 underline-offset-2 hover:text-white"
          >
            The Space Devs · Launch Library 2
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
