"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

// Debounced URL-driven search input (?q=). Keeps every other search param
// intact, so it composes with pages that have their own filters.
export function SearchBox({
  q,
  placeholder,
  label,
}: {
  q?: string;
  placeholder: string;
  label: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const [query, setQuery] = useState(q ?? "");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  function apply(value: string) {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("q", value);
    else params.delete("q");
    params.delete("page");
    const qs = params.toString();
    startTransition(() => {
      router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    });
  }

  function onChange(value: string) {
    setQuery(value);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => apply(value.trim()), 250);
  }

  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500">
        ⌕
      </span>
      <input
        type="search"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-line bg-background py-3 pl-10 pr-10 text-base text-white placeholder:text-neutral-500 focus:border-accent"
        aria-label={label}
      />
      {query && (
        <button
          type="button"
          onClick={() => {
            setQuery("");
            if (timer.current) clearTimeout(timer.current);
            apply("");
          }}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-neutral-500 transition-colors hover:text-white"
        >
          ✕
        </button>
      )}
    </div>
  );
}
