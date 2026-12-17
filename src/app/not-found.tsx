import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-6 text-center">
      <div className="aurora pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative">
        <p className="font-mono text-sm uppercase tracking-[0.3em] text-muted">404 · Lost in translation</p>
        <h1 className="mt-4 font-display text-6xl font-black sm:text-8xl">
          <span className="text-gradient">¿Dónde?</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-muted">
          This page does not exist in any of our 52 languages. Let&apos;s get you back to the fire.
        </p>
        <Link href="/" className="btn btn-primary mt-8 inline-flex px-6 py-3">Take me home</Link>
      </div>
    </main>
  );
}
