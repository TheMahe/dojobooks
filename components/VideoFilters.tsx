"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CATEGORIES, STRENGTH_RANGES } from "@/lib/constants";

type Props = {
  q?: string;
  category?: string;
  strength?: string;
};

export function VideoFilters({ q, category, strength }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [query, setQuery] = useState(q ?? "");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  function apply(overrides: { q?: string; category?: string; strength?: string }) {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    const state = {
      q: overrides.q ?? query.trim(),
      category: overrides.category ?? category ?? "",
      strength: overrides.strength ?? strength ?? "",
    };
    const params = new URLSearchParams();
    if (state.q) params.set("q", state.q);
    if (state.category) params.set("category", state.category);
    if (state.strength) params.set("strength", state.strength);
    const qs = params.toString();
    startTransition(() => {
      router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    });
  }

  function onQueryChange(value: string) {
    setQuery(value);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => apply({ q: value.trim() }), 250);
  }

  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1.5 font-heading text-xs uppercase tracking-wide transition-colors ${
      active
        ? "border-accent bg-accent text-black"
        : "border-line bg-surface-2 text-neutral-300 hover:border-neutral-500 hover:text-white"
    }`;

  const hasFilters = Boolean(query || category || strength);

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500">
          ⌕
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search reviews by book, author, or video title…"
          className="w-full rounded-lg border border-line bg-background py-3 pl-10 pr-4 text-base text-white placeholder:text-neutral-500 focus:border-accent"
          aria-label="Search book reviews"
        />
      </div>

      <div className="mt-5">
        <p className="mb-2 font-heading text-xs uppercase tracking-widest text-neutral-500">
          Category
        </p>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => apply({ category: category === c ? "" : c })}
              aria-pressed={category === c}
              className={chip(category === c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-2 font-heading text-xs uppercase tracking-widest text-neutral-500">
            Rating range
          </p>
          <div className="flex flex-wrap gap-2">
            {STRENGTH_RANGES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => apply({ strength: strength === s ? "" : s })}
                aria-pressed={strength === s}
                className={chip(strength === s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              apply({ q: "", category: "", strength: "" });
            }}
            className="font-heading text-xs uppercase tracking-wide text-accent hover:underline"
          >
            Clear filters ✕
          </button>
        )}
      </div>
    </div>
  );
}
