/**
 * Static catalogue of the rockets we showcase. Navigation and routes are built
 * from this list, so the site shell never waits on the API.
 *
 * `configId` is the primary Launch Library launcher configuration (used for
 * specs); launch stats are aggregated across every configuration sharing the
 * same family `name` (e.g. Falcon 9 v1.0 … Block 5).
 */
export interface RocketMeta {
  slug: string;
  name: string;
  configId: number;
  tagline: string;
  image: { src: string; width: number; height: number };
  /** Background loop in public/video: `<name>-720.mp4`, `<name>-540.mp4`, `<name>-poster.jpg`. */
  backdrop: BackdropName;
}

export type BackdropName = 'earth' | 'mars' | 'moon' | 'space';

export const ROCKETS = [
  {
    slug: 'falcon-1',
    name: 'Falcon 1',
    configId: 133,
    tagline: 'The first privately developed liquid-fuel rocket to reach orbit.',
    image: { src: '/rockets/falcon-1.png', width: 281, height: 2000 },
    backdrop: 'moon',
  },
  {
    slug: 'falcon-9',
    name: 'Falcon 9',
    configId: 164,
    tagline: 'The world’s first orbital-class reusable rocket.',
    image: { src: '/rockets/falcon-9.png', width: 153, height: 2000 },
    backdrop: 'earth',
  },
  {
    slug: 'falcon-heavy',
    name: 'Falcon Heavy',
    configId: 161,
    tagline: 'Three Falcon 9 cores, 27 engines, one of the most capable rockets flying.',
    image: { src: '/rockets/falcon-heavy.png', width: 338, height: 2000 },
    backdrop: 'mars',
  },
  {
    slug: 'starship',
    name: 'Starship',
    configId: 522,
    tagline: 'A fully reusable system built to carry crew and cargo to the Moon and Mars.',
    image: { src: '/rockets/starship.png', width: 329, height: 2000 },
    backdrop: 'space',
  },
] as const satisfies readonly RocketMeta[];

export type RocketSlug = (typeof ROCKETS)[number]['slug'];

export function getRocketMeta(slug: string): RocketMeta | undefined {
  return ROCKETS.find(r => r.slug === slug);
}
