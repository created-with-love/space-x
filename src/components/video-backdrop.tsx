'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import type { BackdropName } from '@/lib/rockets';

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function subscribeMotion(cb: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

/** Video only for clients that want motion and aren't on a constrained connection. */
function canPlayVideo() {
  if (window.matchMedia(REDUCED_MOTION).matches) return false;
  const conn = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  return !(conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? ''));
}

/**
 * Full-bleed looping background video.
 *
 * - The poster (the exact first frame) is an optimized, high-priority image, so
 *   the hero paints instantly and is the LCP element.
 * - The video is mounted on the client and cross-fades in only once frames are
 *   actually playing, so there's no flash/stutter while it buffers.
 * - Phones get a lighter 540p encode; reduced-motion / Save-Data users get the
 *   poster only; playback pauses while the hero is off-screen.
 */
export function VideoBackdrop({
  name,
  priority = false,
}: {
  name: BackdropName;
  priority?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const enabled = useSyncExternalStore(subscribeMotion, canPlayVideo, () => false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    io.observe(video);
    return () => io.disconnect();
  }, [enabled]);

  return (
    <div aria-hidden="true" className="bg-space-950 absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 opacity-60">
        <Image
          src={`/video/${name}-poster.jpg`}
          alt=""
          fill
          priority={priority}
          sizes="100vw"
          className="object-cover"
        />
        {enabled && (
          <video
            ref={ref}
            className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ease-out ${
              playing ? 'opacity-100' : 'opacity-0'
            }`}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            disablePictureInPicture
            onPlaying={() => setPlaying(true)}
          >
            <source src={`/video/${name}-540.mp4`} type="video/mp4" media="(max-width: 767px)" />
            <source src={`/video/${name}-720.mp4`} type="video/mp4" />
          </video>
        )}
      </div>
      <div className="from-space-950/40 via-space-950/30 to-space-950 absolute inset-0 bg-gradient-to-b" />
    </div>
  );
}
