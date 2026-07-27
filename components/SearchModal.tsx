"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { matchesText, findMatchRange } from "@/lib/search";
import { CATEGORIES, STRENGTH_RANGES } from "@/lib/constants";
import type { SearchDoc } from "@/lib/searchIndex";

type LoadStatus = "idle" | "loading" | "ready" | "error";

const GROUPS: { type: SearchDoc["type"]; label: string; max: number }[] = [
  { type: "book", label: "Books", max: 8 },
  { type: "author", label: "Authors", max: 5 },
  { type: "publisher", label: "Publishers", max: 4 },
];

function normalized(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function relevance(doc: SearchDoc, query: string) {
  const q = normalized(query);
  const title = normalized(doc.title);
  const subtitle = normalized(doc.subtitle);
  if (title === q) return 0;
  if (title.startsWith(q)) return 1;
  if (title.includes(q)) return 2;
  if (subtitle.startsWith(q)) return 3;
  if (subtitle.includes(q)) return 4;
  return 5;
}

function Highlight({ text, query }: { text: string; query: string }) {
  const range = findMatchRange(text, query);
  if (!range) return <>{text}</>;
  const [start, end] = range;
  return (
    <>
      {text.slice(0, start)}
      <span className="text-accent">{text.slice(start, end)}</span>
      {text.slice(end)}
    </>
  );
}

export function SearchModal() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [docs, setDocs] = useState<SearchDoc[]>([]);
  const [loadStatus, setLoadStatus] = useState<LoadStatus>("idle");
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const docsRef = useRef<SearchDoc[] | null>(null);
  const loadPromiseRef = useRef<Promise<void> | null>(null);

  const loadDocs = useCallback(() => {
    if (docsRef.current) return Promise.resolve();
    if (loadPromiseRef.current) return loadPromiseRef.current;

    setLoadStatus("loading");
    loadPromiseRef.current = (async () => {
      try {
        const response = await fetch("/api/search-index");
        if (!response.ok) throw new Error(`Search index: ${response.status}`);
        const index = (await response.json()) as SearchDoc[];
        docsRef.current = index;
        setDocs(index);
        setLoadStatus("ready");
      } catch {
        setLoadStatus("error");
      } finally {
        loadPromiseRef.current = null;
      }
    })();

    return loadPromiseRef.current;
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    requestAnimationFrame(() => lastFocusedRef.current?.focus());
  }, []);

  const openSearch = useCallback(() => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setOpen(true);
    void loadDocs();
  }, [loadDocs]);

  // `/` (outside inputs) opens the search; Escape closes it.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target.isContentEditable;
      if (e.key === "/" && !typing && !open) {
        e.preventDefault();
        openSearch();
      } else if (e.key === "Escape" && open) {
        close();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close, openSearch]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();

    function trapFocus(event: KeyboardEvent) {
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", trapFocus);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", trapFocus);
    };
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return null;
    return GROUPS.map((group) => ({
      ...group,
      items: docs
        .filter((d) => d.type === group.type && matchesText(q, d.text))
        .sort(
          (a, b) =>
            relevance(a, q) - relevance(b, q) ||
            a.title.localeCompare(b.title)
        )
        .slice(0, group.max),
    })).filter((g) => g.items.length > 0);
  }, [docs, query]);

  const topAuthors = useMemo(
    () => docs.filter((d) => d.type === "author").slice(0, 5),
    [docs]
  );

  const suggestionChip =
    "rounded-full border border-line bg-surface-2 px-3 py-1.5 font-heading text-xs uppercase tracking-wide text-neutral-300 transition-colors hover:border-accent hover:text-accent";

  return (
    <>
      <button
        type="button"
        onClick={openSearch}
        onPointerEnter={() => void loadDocs()}
        onFocus={() => void loadDocs()}
        aria-label="Search DojoBooks (press /)"
        title="Search (press /)"
        className="flex h-10 items-center gap-2 rounded-md border border-line px-3 text-neutral-300 transition-colors hover:border-accent hover:text-accent"
      >
        <span aria-hidden="true">⌕</span>
        <span className="hidden font-heading text-xs uppercase tracking-wide xl:inline">
          Search
        </span>
        <kbd className="hidden rounded border border-line bg-surface-2 px-1.5 font-heading text-[10px] text-neutral-500 xl:inline">
          /
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-black/70 backdrop-blur-sm animate-overlay-in"
          onClick={close}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Search DojoBooks"
            aria-busy={loadStatus === "loading"}
            className="mx-auto mt-[10vh] w-[min(42rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] animate-panel-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative border-b border-line">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500">
                ⌕
              </span>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search books, authors, publishers…"
                className="w-full bg-transparent py-4 pl-11 pr-20 text-base text-white placeholder:text-neutral-500 focus:outline-none"
                aria-label="Search books, authors, and publishers"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute right-12 top-1/2 -translate-y-1/2 rounded p-1 text-neutral-500 transition-colors hover:text-white"
                >
                  ✕
                </button>
              )}
              <button
                type="button"
                onClick={close}
                aria-label="Close search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-line px-1.5 py-0.5 font-heading text-[10px] uppercase text-neutral-500 transition-colors hover:text-white"
              >
                Esc
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              {loadStatus === "error" && (
                <div className="px-3 py-8 text-center">
                  <p className="text-neutral-300">
                    Search could not load. Please try again.
                  </p>
                  <button
                    type="button"
                    onClick={() => void loadDocs()}
                    className="mt-3 rounded-lg bg-accent px-4 py-2 font-heading text-xs font-semibold uppercase tracking-wide text-black"
                  >
                    Retry
                  </button>
                </div>
              )}

              {!query.trim() && loadStatus !== "error" && (
                <div className="p-2">
                  <p className="font-heading text-xs uppercase tracking-widest text-neutral-500">
                    Popular authors
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {loadStatus === "ready" ? (
                      topAuthors.map((a) => (
                        <Link key={a.href} href={a.href} onClick={close} className={suggestionChip}>
                          {a.title}
                        </Link>
                      ))
                    ) : (
                      <span className="text-sm text-neutral-400">Loading authors…</span>
                    )}
                  </div>
                  <p className="mt-4 font-heading text-xs uppercase tracking-widest text-neutral-500">
                    Training areas
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {CATEGORIES.map((c) => (
                      <Link
                        key={c}
                        href={`/library?category=${encodeURIComponent(c)}`}
                        onClick={close}
                        className={suggestionChip}
                      >
                        {c}
                      </Link>
                    ))}
                  </div>
                  <p className="mt-4 font-heading text-xs uppercase tracking-widest text-neutral-500">
                    Rating ranges
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {STRENGTH_RANGES.map((s) => (
                      <Link
                        key={s}
                        href={`/library?strength=${encodeURIComponent(s)}`}
                        onClick={close}
                        className={suggestionChip}
                      >
                        {s}
                      </Link>
                    ))}
                  </div>
                  <p className="mt-4 font-heading text-xs uppercase tracking-widest text-neutral-500">
                    Quick links
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Link href="/program-books" onClick={close} className={suggestionChip}>
                      ChessDojo Program Books
                    </Link>
                    <Link href="/videos" onClick={close} className={suggestionChip}>
                      ▶ ChessDojo Reviews
                    </Link>
                  </div>
                </div>
              )}

              {query.trim() && loadStatus === "loading" && (
                <p className="px-2 py-10 text-center text-neutral-400">
                  Loading search…
                </p>
              )}

              {query.trim() && loadStatus === "ready" && results && results.length === 0 && (
                <p className="px-2 py-10 text-center text-neutral-400">
                  No results found. Try a different title, author, topic, or
                  rating range.
                </p>
              )}

              {results?.map((group) => (
                <div key={group.type} className="mb-2">
                  <p className="px-2 pb-1 pt-2 font-heading text-xs uppercase tracking-widest text-neutral-500">
                    {group.label}
                  </p>
                  <ul>
                    {group.items.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={close}
                          className="flex items-baseline justify-between gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-surface-2"
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-heading text-sm uppercase tracking-wide text-white">
                              <Highlight text={item.title} query={query} />
                            </span>
                            <span className="block truncate text-xs text-neutral-500">
                              {item.subtitle}
                            </span>
                          </span>
                          <span className="flex shrink-0 gap-1">
                            {item.video && (
                              <span className="rounded bg-accent px-1.5 py-0.5 font-heading text-[9px] font-semibold uppercase text-black">
                                ▶ Review
                              </span>
                            )}
                            {item.program && (
                              <span className="rounded border border-accent px-1.5 py-0.5 font-heading text-[9px] font-semibold uppercase text-accent">
                                Program
                              </span>
                            )}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
