"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LibraryFacets } from "@/lib/libraryFilter";
import { countActiveFilters } from "@/lib/libraryParams";
import { LibraryFilters } from "./LibraryFilters";
import { useLibraryUrl } from "./useLibraryUrl";

// Mobile slide-over for the filter panel (< lg the sidebar is hidden).
// Filters apply to the URL immediately; "Show N books" confirms and closes.
// The dialog traps focus, closes on Esc/overlay click, and locks body scroll.

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function FilterDrawer({
  facets,
  resultCount,
}: {
  facets: LibraryFacets;
  resultCount: number;
}) {
  const { state, clearAll } = useLibraryUrl();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const activeCount = countActiveFilters(state);

  const close = useCallback(() => {
    setOpen(false);
    openerRef.current?.focus();
  }, []);

  // Body scroll lock + focus trap while open.
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const panel = panelRef.current;
    const first = panel?.querySelector<HTMLElement>(FOCUSABLE);
    first?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const focusables = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => el.offsetParent !== null
      );
      if (focusables.length === 0) return;
      const firstEl = focusables[0];
      const lastEl = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  return (
    <>
      <button
        ref={openerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 font-heading text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:border-accent lg:hidden"
        aria-haspopup="dialog"
      >
        <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true" fill="currentColor">
          <path d="M1 3h14v1.5H1zM3.5 7.25h9v1.5h-9zM6 11.5h4V13H6z" />
        </svg>
        Filters
        {activeCount > 0 && (
          <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-black">
            {activeCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Overlay */}
          <button
            type="button"
            aria-label="Close filters"
            onClick={close}
            className="animate-overlay-in absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          {/* Panel */}
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="animate-panel-in absolute bottom-0 right-0 top-0 flex w-[min(90vw,22rem)] flex-col border-l border-line bg-surface shadow-[0_0_80px_rgba(0,0,0,0.9)]"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="font-heading text-sm font-semibold uppercase tracking-widest text-white">
                Filters
                {activeCount > 0 && (
                  <span className="ml-2 rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-black">
                    {activeCount}
                  </span>
                )}
              </h2>
              <button
                type="button"
                onClick={close}
                aria-label="Close filters"
                className="rounded p-1.5 text-neutral-400 transition-colors hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-4">
              <LibraryFilters facets={facets} />
            </div>

            <div className="flex gap-2 border-t border-line p-4">
              <button
                type="button"
                onClick={() => clearAll()}
                className="flex-1 rounded-lg border border-line px-4 py-2.5 font-heading text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:border-accent hover:text-accent"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={close}
                className="flex-1 rounded-lg bg-accent px-4 py-2.5 font-heading text-xs font-semibold uppercase tracking-wide text-black transition-colors hover:bg-accent-600"
              >
                Show {resultCount} {resultCount === 1 ? "book" : "books"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
