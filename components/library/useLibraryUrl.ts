"use client";

import { useCallback, useMemo, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  emptyLibraryFilterState,
  parseLibrarySearchParams,
  serializeLibrarySearchParams,
  type LibraryFilterState,
  type SearchParamValue,
} from "@/lib/libraryParams";

// Single source of truth for /library filter state on the client: parse the
// current URL, and update it (push for discrete filter choices so Back/Forward
// step through filter states; replace while typing so the history isn't
// spammed per keystroke). Navigation happens without a full page reload —
// the server component re-renders with the new searchParams.

export type ApplyOptions = {
  history?: "push" | "replace";
  /** Keep the current page instead of resetting to 1 (view switches). */
  keepPage?: boolean;
};

export function useLibraryUrl() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const state = useMemo(() => {
    const raw: Record<string, SearchParamValue> = {};
    searchParams.forEach((value, key) => {
      if (!(key in raw)) raw[key] = value;
    });
    return parseLibrarySearchParams(raw);
  }, [searchParams]);

  const navigate = useCallback(
    (next: LibraryFilterState, history: "push" | "replace") => {
      const qs = serializeLibrarySearchParams(next);
      const href = `${pathname}${qs ? `?${qs}` : ""}`;
      startTransition(() => {
        if (history === "replace") router.replace(href, { scroll: false });
        else router.push(href, { scroll: false });
      });
    },
    [pathname, router]
  );

  const apply = useCallback(
    (partial: Partial<LibraryFilterState>, options: ApplyOptions = {}) => {
      const next: LibraryFilterState = { ...state, ...partial };
      // Changing any filter resets pagination to page 1.
      if (!options.keepPage && partial.page === undefined) next.page = 1;
      navigate(next, options.history ?? "push");
    },
    [state, navigate]
  );

  // Clear every filter but keep the chosen sort and view mode.
  const clearAll = useCallback(() => {
    navigate(
      { ...emptyLibraryFilterState(), sort: state.sort, view: state.view },
      "push"
    );
  }, [navigate, state.sort, state.view]);

  return { state, apply, clearAll, isPending };
}

/** Toggle a value inside a multi-select group (OR within the group). */
export function toggleValue(current: string[], value: string): string[] {
  return current.includes(value)
    ? current.filter((v) => v !== value)
    : [...current, value];
}
