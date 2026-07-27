import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <p className="font-heading text-sm uppercase tracking-[0.25em] text-accent">
        404
      </p>
      <h1 className="mt-4 font-display text-5xl uppercase tracking-tight text-white">
        Page not found
      </h1>
      <p className="mt-4 max-w-xl text-neutral-400">
        The page may have moved, or the address may be incorrect. The complete
        chess-book library is still available.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/library"
          className="rounded-lg bg-accent px-5 py-3 font-heading text-sm font-semibold uppercase tracking-wide text-black hover:bg-accent-600"
        >
          Browse books
        </Link>
        <Link
          href="/"
          className="rounded-lg border border-line px-5 py-3 font-heading text-sm font-semibold uppercase tracking-wide text-white hover:border-accent hover:text-accent"
        >
          Return home
        </Link>
      </div>
    </main>
  );
}
