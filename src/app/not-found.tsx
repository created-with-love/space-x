import { ButtonLink } from '@/components/ui';

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[70svh] flex-col items-start justify-center pt-24">
      <p className="eyebrow">404 · Lost in space</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-6xl">
        This page drifted out of orbit.
      </h1>
      <p className="mt-4 max-w-lg text-white/70">
        The rocket, launch or page you’re looking for doesn’t exist.
      </p>
      <div className="mt-8 flex gap-3">
        <ButtonLink href="/">Back to home</ButtonLink>
        <ButtonLink href="/launches" variant="ghost">
          Launch history
        </ButtonLink>
      </div>
    </section>
  );
}
