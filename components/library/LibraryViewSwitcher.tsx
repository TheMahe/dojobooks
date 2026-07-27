"use client";

import {
  LIBRARY_VIEW_MODES,
  type LibraryViewMode,
} from "@/lib/libraryParams";
import { useLibraryUrl } from "./useLibraryUrl";

const ICONS: Record<LibraryViewMode, React.ReactNode> = {
  grid: (
    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true" fill="currentColor">
      <rect x="1" y="1" width="6" height="6" rx="1" />
      <rect x="9" y="1" width="6" height="6" rx="1" />
      <rect x="1" y="9" width="6" height="6" rx="1" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
    </svg>
  ),
  list: (
    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true" fill="currentColor">
      <rect x="1" y="2" width="14" height="3" rx="1" />
      <rect x="1" y="7" width="14" height="3" rx="1" />
      <rect x="1" y="12" width="14" height="3" rx="1" />
    </svg>
  ),
  table: (
    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true" fill="currentColor">
      <rect x="1" y="1" width="14" height="3" rx="1" />
      <rect x="1" y="6" width="4" height="3" rx="0.5" />
      <rect x="6" y="6" width="4" height="3" rx="0.5" />
      <rect x="11" y="6" width="4" height="3" rx="0.5" />
      <rect x="1" y="11" width="4" height="3" rx="0.5" />
      <rect x="6" y="11" width="4" height="3" rx="0.5" />
      <rect x="11" y="11" width="4" height="3" rx="0.5" />
    </svg>
  ),
};

export function LibraryViewSwitcher() {
  const { state, apply } = useLibraryUrl();
  return (
    <div
      role="group"
      aria-label="View mode"
      className="flex overflow-hidden rounded-lg border border-line"
    >
      {LIBRARY_VIEW_MODES.map((mode) => {
        const active = state.view === mode.value;
        return (
          <button
            key={mode.value}
            type="button"
            onClick={() => apply({ view: mode.value }, { keepPage: true })}
            aria-pressed={active}
            aria-label={`${mode.label} view`}
            title={`${mode.label} view`}
            className={`flex items-center gap-1.5 px-3 py-2.5 font-heading text-xs uppercase tracking-wide transition-colors ${
              active
                ? "bg-accent text-black"
                : "bg-background text-neutral-400 hover:text-white"
            }`}
          >
            {ICONS[mode.value]}
            <span className="hidden sm:inline">{mode.label}</span>
          </button>
        );
      })}
    </div>
  );
}
