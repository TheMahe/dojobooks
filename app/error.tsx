"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <p className="font-heading text-sm uppercase tracking-[0.25em] text-red-400">
        Something went wrong
      </p>
      <h1 className="mt-4 font-display text-5xl uppercase tracking-tight text-white">
        We could not load this page
      </h1>
      <p className="mt-4 max-w-xl text-neutral-400">
        The problem may be temporary. Try the request again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 rounded-lg bg-accent px-5 py-3 font-heading text-sm font-semibold uppercase tracking-wide text-black hover:bg-accent-600"
      >
        Try again
      </button>
    </main>
  );
}
