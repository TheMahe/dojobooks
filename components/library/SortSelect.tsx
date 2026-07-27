"use client";

import { useId } from "react";
import {
  LIBRARY_SORT_OPTIONS,
  type LibrarySortValue,
} from "@/lib/libraryParams";
import { useLibraryUrl } from "./useLibraryUrl";

export function SortSelect() {
  const { state, apply } = useLibraryUrl();
  const id = useId();
  return (
    <label htmlFor={id} className="flex items-center gap-2 text-sm text-neutral-400">
      <span className="font-heading text-xs uppercase tracking-widest text-neutral-500">
        Sort
      </span>
      <select
        id={id}
        value={state.sort}
        onChange={(e) => apply({ sort: e.target.value as LibrarySortValue })}
        className="rounded-lg border border-line bg-background px-3 py-2.5 text-sm text-white focus:border-accent"
      >
        {LIBRARY_SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
