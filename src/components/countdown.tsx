'use client';

import { useSyncExternalStore } from 'react';

const subscribe = (tick: () => void) => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
};
const getNow = () => Math.floor(Date.now() / 1000);
// On the server (and during hydration) render a stable placeholder.
const getServerNow = () => null;

const pad = (n: number) => String(n).padStart(2, '0');

export function Countdown({ target }: { target: string }) {
  const now = useSyncExternalStore(subscribe, getNow, getServerNow);
  const targetSec = Math.floor(new Date(target).getTime() / 1000);

  if (now === null) {
    return <span className="font-mono text-white/40 tabular-nums">T- --:--:--:--</span>;
  }

  const diff = targetSec - now;
  const sign = diff >= 0 ? 'T-' : 'T+';
  const abs = Math.abs(diff);
  const d = Math.floor(abs / 86400);
  const h = Math.floor((abs % 86400) / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = abs % 60;

  return (
    <span className="font-mono tabular-nums" role="timer" aria-live="off">
      {sign} {pad(d)}:{pad(h)}:{pad(m)}:{pad(s)}
    </span>
  );
}
