"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { normalize } from "@/lib/search";
import { useLibraryUrl, toggleValue } from "./useLibraryUrl";

// Debounced ?q= search box for /library with lightweight suggestions:
// matching books link to their page; matching authors/publishers/topics apply
// the corresponding facet filter.

export type LibrarySuggestions = {
  books: { label: string; sub: string; slug: string }[];
  authors: { label: string; slug: string }[];
  publishers: { label: string; slug: string }[];
  topics: { label: string; slug: string }[];
};

const DEBOUNCE_MS = 300;

function matches(query: string, label: string): boolean {
  return normalize(label).includes(query);
}

export function LibrarySearch({
  suggestions,
}: {
  suggestions: LibrarySuggestions;
}) {
  const router = useRouter();
  const { state, apply } = useLibraryUrl();
  const [value, setValue] = useState(state.q);
  const [open, setOpen] = useState(false);
  const lastApplied = useRef(state.q);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  // Keep the input in sync when the URL changes from elsewhere (Back/Forward,
  // chips, Clear all) without clobbering what the user is currently typing.
  useEffect(() => {
    if (state.q !== lastApplied.current) {
      lastApplied.current = state.q;
      setValue(state.q);
    }
  }, [state.q]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  // Close the suggestion popover on outside click.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function commit(next: string) {
    lastApplied.current = next;
    apply({ q: next }, { history: "replace" });
  }

  function onChange(next: string) {
    setValue(next);
    setOpen(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => commit(next.trim()), DEBOUNCE_MS);
  }

  function clear() {
    if (timer.current) clearTimeout(timer.current);
    setValue("");
    setOpen(false);
    commit("");
  }

  const q = normalize(value);
  const results = q
    ? {
        books: suggestions.books.filter((s) => matches(q, `${s.label} ${s.sub}`)).slice(0, 5),
        authors: suggestions.authors.filter((s) => matches(q, s.label)).slice(0, 4),
        publishers: suggestions.publishers.filter((s) => matches(q, s.label)).slice(0, 3),
        topics: suggestions.topics.filter((s) => matches(q, s.label)).slice(0, 4),
      }
    : null;
  const hasResults =
    results !== null &&
    (results.books.length > 0 ||
      results.authors.length > 0 ||
      results.publishers.length > 0 ||
      results.topics.length > 0);

  function pickFilter(partial: Parameters<typeof apply>[0]) {
    if (timer.current) clearTimeout(timer.current);
    setValue("");
    lastApplied.current = "";
    setOpen(false);
    apply({ ...partial, q: "" });
  }

  const groupHeading =
    "px-3 pb-1 pt-2 font-heading text-[10px] uppercase tracking-widest text-neutral-500";
  const itemClass =
    "flex w-full items-baseline justify-between gap-3 px-3 py-1.5 text-left text-sm text-neutral-200 hover:bg-surface-2 hover:text-white focus-visible:bg-surface-2";

  return (
    <div ref={rootRef} className="relative flex-1">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500">
        ⌕
      </span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
          if (e.key === "Enter") {
            if (timer.current) clearTimeout(timer.current);
            commit(value.trim());
            setOpen(false);
          }
        }}
        placeholder="Search title, author, publisher, topic…"
        className="w-full rounded-lg border border-line bg-background py-3 pl-10 pr-10 text-base text-white placeholder:text-neutral-500 focus:border-accent"
        aria-label="Search the library"
        aria-controls={listId}
        autoComplete="off"
      />
      {value && (
        <button
          type="button"
          onClick={clear}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-neutral-500 transition-colors hover:text-white"
        >
          ✕
        </button>
      )}

      {open && hasResults && (
        <div
          id={listId}
          className="absolute left-0 right-0 top-full z-30 mt-2 max-h-96 overflow-y-auto rounded-xl border border-line bg-surface py-1 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)]"
        >
          {results!.books.length > 0 && (
            <>
              <p className={groupHeading}>Books</p>
              {results!.books.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  className={itemClass}
                  onClick={() => {
                    setOpen(false);
                    router.push(`/books/${s.slug}`);
                  }}
                >
                  <span className="truncate">{s.label}</span>
                  <span className="shrink-0 text-xs text-neutral-500">{s.sub}</span>
                </button>
              ))}
            </>
          )}
          {results!.authors.length > 0 && (
            <>
              <p className={groupHeading}>Authors</p>
              {results!.authors.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  className={itemClass}
                  onClick={() =>
                    pickFilter({ authors: toggleValue(state.authors, s.slug) })
                  }
                >
                  <span className="truncate">{s.label}</span>
                  <span className="shrink-0 text-xs text-accent">Filter by author</span>
                </button>
              ))}
            </>
          )}
          {results!.publishers.length > 0 && (
            <>
              <p className={groupHeading}>Publishers</p>
              {results!.publishers.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  className={itemClass}
                  onClick={() =>
                    pickFilter({ publishers: toggleValue(state.publishers, s.slug) })
                  }
                >
                  <span className="truncate">{s.label}</span>
                  <span className="shrink-0 text-xs text-accent">Filter by publisher</span>
                </button>
              ))}
            </>
          )}
          {results!.topics.length > 0 && (
            <>
              <p className={groupHeading}>Topics</p>
              {results!.topics.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  className={itemClass}
                  onClick={() => pickFilter({ topics: toggleValue(state.topics, s.slug) })}
                >
                  <span className="truncate">{s.label}</span>
                  <span className="shrink-0 text-xs text-accent">Filter by topic</span>
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
